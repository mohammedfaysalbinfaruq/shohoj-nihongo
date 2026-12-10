import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import type { FormEvent } from 'react'
import {
  IconAlert,
  IconArrowLeft,
  IconBookmark,
  IconDownload,
  IconExternal,
  IconFile,
  IconTrash,
} from '../components/icons'
import { bn, bnDateTime, bnFileSize, toLatinDigits } from '../lib/format'
import {
  addBookmark,
  deleteBook,
  deleteBookmark,
  getBook,
  listBookmarks,
  touchBook,
} from '../lib/libraryDb'
import type { Bookmark, LibraryBook } from '../lib/libraryDb'

type Status = 'loading' | 'ready' | 'missing' | 'error'

export function Reader() {
  const { bookId = '' } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const jumpPage = useMemo(() => {
    const raw = searchParams.get('page')
    if (!raw) return 0
    const parsed = Number.parseInt(toLatinDigits(raw), 10)
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0
  }, [searchParams])

  const [book, setBook] = useState<LibraryBook | null>(null)
  const [url, setUrl] = useState<string | null>(null)
  const [status, setStatus] = useState<Status>('loading')
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
  const [pageInput, setPageInput] = useState('১')
  const [labelInput, setLabelInput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    if (jumpPage > 0) setPageInput(bn(jumpPage))
  }, [jumpPage])

  useEffect(() => {
    let alive = true
    let createdUrl: string | null = null

    void (async () => {
      try {
        const record = await getBook(bookId)
        if (!alive) return
        if (!record) {
          setStatus('missing')
          return
        }
        createdUrl = URL.createObjectURL(record.blob)
        setBook(record)
        setUrl(createdUrl)
        setStatus('ready')
        void touchBook(record.id)
        const all = await listBookmarks()
        if (alive) setBookmarks(all.filter((item) => item.bookId === record.id))
      } catch {
        if (alive) setStatus('error')
      }
    })()

    return () => {
      alive = false
      if (createdUrl) URL.revokeObjectURL(createdUrl)
    }
  }, [bookId])

  const frameSrc = useMemo(() => {
    if (!url) return null
    return jumpPage > 0 ? `${url}#page=${jumpPage}&view=FitH` : `${url}#view=FitH`
  }, [url, jumpPage])

  const submitBookmark = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      if (!book) return
      const page = Number.parseInt(toLatinDigits(pageInput.trim()), 10)
      if (!Number.isFinite(page) || page < 1) {
        setError('সঠিক পৃষ্ঠা নম্বর দিন — ১ বা তার বেশি।')
        return
      }
      try {
        const bookmark = await addBookmark({
          bookId: book.id,
          bookName: book.name,
          page,
          label: labelInput,
        })
        setBookmarks((current) => [bookmark, ...current])
        setLabelInput('')
        setError(null)
      } catch {
        setError('বুকমার্ক সংরক্ষণ করা যায়নি — আবার চেষ্টা করুন।')
      }
    },
    [book, labelInput, pageInput],
  )

  const removeBookmark = useCallback(async (id: string) => {
    try {
      await deleteBookmark(id)
      setBookmarks((current) => current.filter((item) => item.id !== id))
    } catch {
      setError('বুকমার্ক মোছা যায়নি।')
    }
  }, [])

  const removeBook = useCallback(async () => {
    if (!book) return
    try {
      await deleteBook(book.id)
      navigate('/library', { replace: true })
    } catch {
      setError('বই মোছা যায়নি — আবার চেষ্টা করুন।')
    }
  }, [book, navigate])

  if (status === 'missing' || status === 'error') {
    return (
      <div className="page">
        <div className="empty" style={{ marginTop: 8 }}>
          <span className="empty__glyph">
            <IconFile size={18} />
          </span>
          <p className="empty__title">
            {status === 'missing' ? 'বইটি পাওয়া যায়নি' : 'বইটি খোলা যায়নি'}
          </p>
          <p className="empty__text">
            {status === 'missing'
              ? 'সম্ভবত এটি মুছে ফেলা হয়েছে, অথবা অন্য ব্রাউজারে যোগ করা হয়েছিল। বইগুলো শুধু যেখানে যোগ করা হয়েছে সেই ডিভাইসেই থাকে।'
              : 'লোকাল স্টোরেজ থেকে ফাইলটি পড়া যায়নি। আবার চেষ্টা করুন।'}
          </p>
          <Link className="btn btn--sm btn--primary" to="/library">
            লাইব্রেরিতে ফিরে যান
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="reader-head">
        <Link className="btn btn--sm btn--quiet" to="/library">
          <IconArrowLeft size={14} /> লাইব্রেরি
        </Link>
      </div>

      <header className="page-head">
        <div>
          <p className="page-head__eyebrow">
            <span className="jp">読書</span> · পাঠ
          </p>
          <h1>{book ? book.name : 'বই খোলা হচ্ছে…'}</h1>
          {book ? (
            <p className="page-head__sub bn">
              {bnFileSize(book.size)} · যোগ করা হয়েছে {bnDateTime(book.addedAt)}
            </p>
          ) : null}
        </div>
      </header>

      {error ? (
        <div className="note" role="alert">
          <IconAlert size={15} />
          <span>{error}</span>
        </div>
      ) : null}

      {frameSrc ? (
        <section className="card card--flush">
          <div className="reader-frame">
            <iframe src={frameSrc} title={book ? `${book.name} — পাঠ` : 'PDF পাঠ'} />
          </div>
          <div className="reader-actions">
            <a className="btn btn--sm btn--outline" href={url ?? '#'} target="_blank" rel="noreferrer">
              <IconExternal size={14} /> নতুন ট্যাবে খুলুন
            </a>
            <a className="btn btn--sm btn--outline" href={url ?? '#'} download={book?.name}>
              <IconDownload size={14} /> ডাউনলোড
            </a>
            {confirmDelete ? (
              <>
                <button type="button" className="btn btn--sm btn--danger" onClick={() => void removeBook()}>
                  হ্যাঁ, বইটি মুছুন
                </button>
                <button
                  type="button"
                  className="btn btn--sm btn--quiet"
                  onClick={() => setConfirmDelete(false)}
                >
                  বাতিল
                </button>
              </>
            ) : (
              <button
                type="button"
                className="btn btn--sm btn--quiet"
                onClick={() => setConfirmDelete(true)}
              >
                <IconTrash size={14} /> বই মুছুন
              </button>
            )}
          </div>
          <p className="reader-hint">
            মোবাইল ব্রাউজারে PDF ইনলাইন না দেখালে “নতুন ট্যাবে খুলুন” ব্যবহার করুন — ফাইলটি
            ডিভাইসেই আছে, ইন্টারনেট লাগবে না।
          </p>
        </section>
      ) : (
        <p className="bn small muted">লোড হচ্ছে…</p>
      )}

      <section className="card card--pad">
        <div className="section-head">
          <h2>
            বুকমার্ক<span className="section-head__jp">栞</span>
          </h2>
          <span className="lib-count">{bn(bookmarks.length)}টি</span>
        </div>

        <form className="bm-form" onSubmit={submitBookmark}>
          <label className="field">
            <span className="field__label">পৃষ্ঠা</span>
            <input
              className="input"
              type="text"
              inputMode="numeric"
              value={pageInput}
              onChange={(event) => setPageInput(event.target.value)}
              placeholder="১"
            />
          </label>
          <label className="field" style={{ flex: '1 1 220px' }}>
            <span className="field__label">নাম (ঐচ্ছিক)</span>
            <input
              className="input"
              type="text"
              value={labelInput}
              maxLength={80}
              onChange={(event) => setLabelInput(event.target.value)}
              placeholder="যেমন: কানা টেবিল"
            />
          </label>
          <button type="submit" className="btn btn--primary">
            <IconBookmark size={15} /> বুকমার্ক করুন
          </button>
        </form>

        {bookmarks.length > 0 ? (
          <div className="bm-list">
            {bookmarks.map((bookmark) => (
              <div key={bookmark.id} className="bm-item">
                <span className="bm-item__mark">
                  <IconBookmark size={15} />
                </span>
                <div className="bm-item__body">
                  <p className="bm-item__title">{bookmark.label || `পৃষ্ঠা ${bn(bookmark.page)}`}</p>
                  <p className="bm-item__meta">
                    <span>পৃষ্ঠা {bn(bookmark.page)}</span>
                    <span>·</span>
                    <span>{bnDateTime(bookmark.createdAt)}</span>
                  </p>
                </div>
                <div className="bm-item__actions">
                  <a className="btn btn--sm btn--quiet" href={`${url ?? ''}#page=${bookmark.page}`}>
                    যান
                  </a>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`পৃষ্ঠা ${bn(bookmark.page)} বুকমার্ক মুছুন`}
                    onClick={() => void removeBookmark(bookmark.id)}
                  >
                    <IconTrash size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty">
            <span className="empty__glyph">
              <IconBookmark size={17} />
            </span>
            <p className="empty__title">এই বইয়ে কোনো বুকমার্ক নেই</p>
            <p className="empty__text">
              উপরে পৃষ্ঠা নম্বর লিখে বুকমার্ক করুন — লাইব্রেরি পাতায় সব বুকমার্ক একসঙ্গে দেখা যাবে।
            </p>
          </div>
        )}
      </section>
    </div>
  )
}
