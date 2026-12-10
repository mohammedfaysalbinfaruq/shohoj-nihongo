import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { ChangeEvent, DragEvent } from 'react'
import {
  IconAlert,
  IconBook,
  IconBookmark,
  IconClose,
  IconDownload,
  IconExternal,
  IconEye,
  IconFile,
  IconInfo,
  IconNote,
  IconPen,
  IconTrash,
  IconUpload,
} from '../components/icons'
import { bn, bnDateTime, bnFileSize } from '../lib/format'
import {
  addBook,
  addNote,
  deleteBook,
  deleteBookmark,
  deleteNote,
  getBook,
  isLibrarySupported,
  listBookmarks,
  listBooks,
  listNotes,
  MAX_BOOK_BYTES,
  updateNote,
} from '../lib/libraryDb'
import type { BookMeta, Bookmark, Note } from '../lib/libraryDb'

type PendingStatus = 'checking' | 'saving' | 'done' | 'error'

interface PendingUpload {
  key: string
  name: string
  size: number
  status: PendingStatus
  message?: string
}

const STATUS_LABEL: Record<PendingStatus, string> = {
  checking: 'যাচাই হচ্ছে…',
  saving: 'সংরক্ষণ হচ্ছে…',
  done: 'সংরক্ষিত হয়েছে',
  error: 'যোগ করা যায়নি',
}

const STORAGE_ERROR =
  'এই ব্রাউজারে লোকাল স্টোরেজ পাওয়া যায়নি। প্রাইভেট/ইনকগনিটো মোড বন্ধ করে আবার চেষ্টা করুন।'

export function Library() {
  const [books, setBooks] = useState<BookMeta[]>([])
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
  const [notes, setNotes] = useState<Note[]>([])
  const [pending, setPending] = useState<PendingUpload[]>([])
  const [loading, setLoading] = useState(true)
  const [storageError, setStorageError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [preview, setPreview] = useState<{ book: BookMeta; url: string } | null>(null)

  const [noteText, setNoteText] = useState('')
  const [noteBookId, setNoteBookId] = useState('')
  const [editing, setEditing] = useState<{ id: string; text: string } | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const objectUrls = useRef<string[]>([])

  const refresh = useCallback(async () => {
    const [nextBooks, nextBookmarks, nextNotes] = await Promise.all([
      listBooks(),
      listBookmarks(),
      listNotes(),
    ])
    setBooks(nextBooks)
    setBookmarks(nextBookmarks)
    setNotes(nextNotes)
  }, [])

  useEffect(() => {
    let alive = true
    if (!isLibrarySupported()) {
      setStorageError(STORAGE_ERROR)
      setLoading(false)
      return
    }
    void (async () => {
      try {
        const [nextBooks, nextBookmarks, nextNotes] = await Promise.all([
          listBooks(),
          listBookmarks(),
          listNotes(),
        ])
        if (!alive) return
        setBooks(nextBooks)
        setBookmarks(nextBookmarks)
        setNotes(nextNotes)
      } catch {
        if (alive) setStorageError(STORAGE_ERROR)
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  // Release every blob URL this page created, so large PDFs are not held in memory.
  useEffect(
    () => () => {
      objectUrls.current.forEach((url) => URL.revokeObjectURL(url))
      objectUrls.current = []
    },
    [],
  )

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 4000)
    return () => window.clearTimeout(timer)
  }, [notice])

  useEffect(() => {
    if (!preview) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPreview(null)
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [preview])

  const openPicker = useCallback(() => {
    if (!isLibrarySupported()) {
      setStorageError(STORAGE_ERROR)
      return
    }
    fileInputRef.current?.click()
  }, [])

  const handleFiles = useCallback(
    async (fileList: FileList | null) => {
      if (!fileList || fileList.length === 0) return
      if (!isLibrarySupported()) {
        setStorageError(STORAGE_ERROR)
        return
      }

      const entries = Array.from(fileList).map((file) => ({
        file,
        entry: {
          key: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          size: file.size,
          status: 'checking' as PendingStatus,
        },
      }))

      setPending((current) => [...entries.map((item) => item.entry), ...current])

      for (const { file, entry } of entries) {
        const update = (patch: Partial<PendingUpload>) =>
          setPending((current) =>
            current.map((item) => (item.key === entry.key ? { ...item, ...patch } : item)),
          )

        const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name)
        if (!isPdf) {
          update({ status: 'error', message: 'শুধু PDF ফাইল সমর্থিত' })
          continue
        }
        if (file.size === 0) {
          update({ status: 'error', message: 'ফাইলটি খালি' })
          continue
        }
        if (file.size > MAX_BOOK_BYTES) {
          update({ status: 'error', message: '১০০ MB-এর চেয়ে বড়' })
          continue
        }

        update({ status: 'saving' })
        try {
          await addBook(file)
          update({ status: 'done' })
          await refresh()
          window.setTimeout(() => {
            setPending((current) => current.filter((item) => item.key !== entry.key))
          }, 1600)
        } catch {
          update({ status: 'error', message: 'ডিভাইসে সংরক্ষণ করা যায়নি' })
        }
      }
    },
    [refresh],
  )

  const onFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    void handleFiles(files)
    event.target.value = ''
  }

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragActive(false)
    void handleFiles(event.dataTransfer?.files ?? null)
  }

  const openPreview = useCallback(
    async (book: BookMeta) => {
      try {
        const record = await getBook(book.id)
        if (!record) {
          await refresh()
          setNotice('বইটি আর পাওয়া যায়নি — সম্ভবত মুছে ফেলা হয়েছে।')
          return
        }
        const url = URL.createObjectURL(record.blob)
        objectUrls.current.push(url)
        setPreview({ book, url })
      } catch {
        setNotice('প্রিভিউ খোলা যায়নি — আবার চেষ্টা করুন।')
      }
    },
    [refresh],
  )

  const closePreview = useCallback(() => {
    setPreview((current) => {
      if (current) URL.revokeObjectURL(current.url)
      return null
    })
  }, [])

  const removeBook = useCallback(
    async (id: string) => {
      try {
        await deleteBook(id)
        setConfirmDeleteId(null)
        await refresh()
        setNotice('বইটি ও তার বুকমার্ক মুছে ফেলা হয়েছে।')
      } catch {
        setNotice('বই মোছা যায়নি — আবার চেষ্টা করুন।')
      }
    },
    [refresh],
  )

  const removeBookmark = useCallback(
    async (id: string) => {
      try {
        await deleteBookmark(id)
        await refresh()
      } catch {
        setNotice('বুকমার্ক মোছা যায়নি।')
      }
    },
    [refresh],
  )

  const saveNote = useCallback(async () => {
    const text = noteText.trim()
    if (!text) return
    const linkedBook = books.find((book) => book.id === noteBookId) ?? null
    try {
      await addNote({ text, bookId: linkedBook?.id ?? null, bookName: linkedBook?.name ?? null })
      setNoteText('')
      setNoteBookId('')
      await refresh()
      setNotice('নোট সংরক্ষিত হয়েছে।')
    } catch {
      setNotice('নোট সংরক্ষণ করা যায়নি।')
    }
  }, [books, noteBookId, noteText, refresh])

  const saveEdit = useCallback(async () => {
    if (!editing) return
    const text = editing.text.trim()
    if (!text) return
    try {
      await updateNote(editing.id, text)
      setEditing(null)
      await refresh()
    } catch {
      setNotice('নোট আপডেট করা যায়নি।')
    }
  }, [editing, refresh])

  const removeNote = useCallback(
    async (id: string) => {
      try {
        await deleteNote(id)
        await refresh()
      } catch {
        setNotice('নোট মোছা যায়নি।')
      }
    },
    [refresh],
  )

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="page-head__eyebrow">
            <span className="jp">本棚</span> · আমার সংগ্রহ
          </p>
          <h1>লাইব্রেরি</h1>
          <p className="page-head__sub bn">
            আপনার জাপানি বই, বুকমার্ক ও নোট — সব আপনার ডিভাইসেই সংরক্ষিত, কোথাও আপলোড হয় না।
          </p>
        </div>
      </header>

      {storageError ? (
        <div className="note" role="alert">
          <IconAlert size={15} />
          <span>{storageError}</span>
        </div>
      ) : null}

      {notice ? (
        <div className="lib-toast" role="status">
          {notice}
        </div>
      ) : null}

      {/* ---------------------------------------------------------- my books */}
      <section>
        <div className="section-head">
          <h2>
            আমার জাপানি বই<span className="section-head__jp">私の本</span>
          </h2>
          <span className="lib-count">{bn(books.length)}টি বই</span>
        </div>

        <div
          className={`uploader${dragActive ? ' uploader--drag' : ''}`}
          role="button"
          tabIndex={0}
          aria-label="PDF আপলোড করুন — ফাইল টেনে ছেড়ে দিন অথবা ফাইল বাছুন"
          onClick={openPicker}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              openPicker()
            }
          }}
          onDragEnter={(event) => {
            event.preventDefault()
            setDragActive(true)
          }}
          onDragOver={(event) => {
            event.preventDefault()
            setDragActive(true)
          }}
          onDragLeave={(event) => {
            event.preventDefault()
            setDragActive(false)
          }}
          onDrop={onDrop}
        >
          <span className="uploader__glyph">
            <IconUpload size={20} />
          </span>
          <span className="uploader__title">
            {dragActive ? 'এখানে ছেড়ে দিন' : 'PDF এখানে টেনে ছেড়ে দিন'}
          </span>
          <span className="uploader__hint">
            অথবা ফাইল বাছুন · শুধু PDF · সর্বোচ্চ ১০০ MB · বই আপনার ব্রাউজারেই থাকে
          </span>
          <span className="btn btn--primary uploader__cta">PDF বাছুন</span>
        </div>
        <input
          ref={fileInputRef}
          className="sr-only"
          type="file"
          accept="application/pdf,.pdf"
          multiple
          onChange={onFileInputChange}
          aria-label="PDF ফাইল বাছুন"
        />

        {pending.length > 0 ? (
          <div className="upload-list" aria-live="polite">
            {pending.map((item) => (
              <div key={item.key} className="upload-item">
                <span className="upload-item__icon">
                  <IconFile size={16} />
                </span>
                <span className="upload-item__body">
                  <span className="upload-item__name" title={item.name}>
                    {item.name}
                  </span>
                  <span className="upload-item__meta">{bnFileSize(item.size)}</span>
                </span>
                <span
                  className={`upload-item__status${
                    item.status === 'done'
                      ? ' is-done'
                      : item.status === 'error'
                        ? ' is-error'
                        : ''
                  }`}
                >
                  {item.status === 'checking' || item.status === 'saving' ? (
                    <span className="spinner" aria-hidden="true" />
                  ) : null}
                  {item.status === 'error' && item.message
                    ? item.message
                    : STATUS_LABEL[item.status]}
                </span>
              </div>
            ))}
          </div>
        ) : null}

        {loading ? (
          <p className="bn small muted" style={{ marginTop: 12 }}>
            লোড হচ্ছে…
          </p>
        ) : books.length > 0 ? (
          <div className="book-grid" style={{ marginTop: 14 }}>
            {books.map((book) => (
              <article key={book.id} className="book-card">
                <div className="book-card__cover">
                  <span className="book-card__glyph serif-jp">本</span>
                  <span className="book-card__tag">PDF</span>
                </div>
                <div>
                  <h3 className="book-card__name" title={book.name}>
                    {book.name}
                  </h3>
                  <p className="book-card__meta">
                    {bnFileSize(book.size)} · {bnDateTime(book.addedAt)}
                  </p>
                </div>
                {confirmDeleteId === book.id ? (
                  <div className="book-card__confirm">
                    <span className="book-card__confirm-text">
                      বইটি ও এর বুকমার্ক মুছে যাবে। নিশ্চিত?
                    </span>
                    <div className="book-card__confirm-actions">
                      <button
                        type="button"
                        className="btn btn--sm btn--danger"
                        onClick={() => void removeBook(book.id)}
                      >
                        হ্যাঁ, মুছুন
                      </button>
                      <button
                        type="button"
                        className="btn btn--sm btn--quiet"
                        onClick={() => setConfirmDeleteId(null)}
                      >
                        বাতিল
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="book-card__actions">
                    <Link className="btn btn--sm btn--primary" to={`/library/book/${book.id}`}>
                      <IconBook size={14} /> খুলুন
                    </Link>
                    <button
                      type="button"
                      className="btn btn--sm btn--quiet"
                      onClick={() => void openPreview(book)}
                    >
                      <IconEye size={14} /> প্রিভিউ
                    </button>
                    <button
                      type="button"
                      className="btn btn--sm btn--quiet"
                      onClick={() => setConfirmDeleteId(book.id)}
                    >
                      <IconTrash size={14} /> মুছুন
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className="empty" style={{ marginTop: 14 }}>
            <span className="empty__glyph">
              <IconFile size={18} />
            </span>
            <p className="empty__title">এখনও কোনো বই যোগ করা হয়নি</p>
            <p className="empty__text">
              আপনার প্রথম জাপানি PDF যোগ করুন। ফাইলটি শুধু এই ডিভাইসেই সংরক্ষিত থাকবে।
            </p>
            <button type="button" className="btn btn--sm btn--primary" onClick={openPicker}>
              <IconUpload size={14} /> প্রথম বই যোগ করুন
            </button>
          </div>
        )}
      </section>

      {/* --------------------------------------------------------- bookmarks */}
      <section className="card card--pad">
        <div className="section-head">
          <h2>
            বুকমার্ক<span className="section-head__jp">栞</span>
          </h2>
          <span className="lib-count">{bn(bookmarks.length)}টি</span>
        </div>

        {bookmarks.length > 0 ? (
          <div className="bm-list">
            {bookmarks.map((bookmark) => (
              <div key={bookmark.id} className="bm-item">
                <span className="bm-item__mark">
                  <IconBookmark size={15} />
                </span>
                <div className="bm-item__body">
                  <p className="bm-item__title" title={bookmark.bookName}>
                    {bookmark.label || bookmark.bookName}
                  </p>
                  <p className="bm-item__meta">
                    {bookmark.label ? <span className="tag">{bookmark.bookName}</span> : null}
                    <span>পৃষ্ঠা {bn(bookmark.page)}</span>
                    <span>·</span>
                    <span>{bnDateTime(bookmark.createdAt)}</span>
                  </p>
                </div>
                <div className="bm-item__actions">
                  <Link
                    className="btn btn--sm btn--quiet"
                    to={`/library/book/${bookmark.bookId}?page=${bookmark.page}`}
                  >
                    খুলুন
                  </Link>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`${bookmark.bookName} — পৃষ্ঠা ${bn(bookmark.page)} বুকমার্ক মুছুন`}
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
            <p className="empty__title">কোনো বুকমার্ক নেই</p>
            <p className="empty__text">
              বই খুলে পছন্দের পৃষ্ঠায় বুকমার্ক দিন — সেগুলো এখানে জমা থাকবে।
            </p>
            {books.length > 0 ? (
              <Link className="btn btn--sm btn--outline" to={`/library/book/${books[0].id}`}>
                বই খুলুন
              </Link>
            ) : null}
          </div>
        )}
      </section>

      {/* ------------------------------------------------------------- notes */}
      <section className="card card--pad">
        <div className="section-head">
          <h2>
            ব্যক্তিগত নোট<span className="section-head__jp">ノート</span>
          </h2>
          <span className="lib-count">{bn(notes.length)}টি</span>
        </div>

        <div className="note-form">
          <label className="field">
            <span className="field__label">নতুন নোট</span>
            <textarea
              className="textarea"
              value={noteText}
              maxLength={2000}
              placeholder="যা শিখলেন লিখে রাখুন — নতুন শব্দ, ব্যাকরণ বা অনুভূতি…"
              onChange={(event) => setNoteText(event.target.value)}
            />
          </label>
          <div className="note-form__row">
            <label className="field" style={{ flex: '1 1 200px' }}>
              <span className="field__label">বইয়ের সঙ্গে যুক্ত করুন (ঐচ্ছিক)</span>
              <select
                className="select"
                value={noteBookId}
                onChange={(event) => setNoteBookId(event.target.value)}
              >
                <option value="">কোনো বইয়ের সঙ্গে যুক্ত নয়</option>
                {books.map((book) => (
                  <option key={book.id} value={book.id}>
                    {book.name}
                  </option>
                ))}
              </select>
            </label>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
              <span className="note-form__count">{bn(noteText.length)}/২০০০</span>
              <button
                type="button"
                className="btn btn--primary"
                disabled={noteText.trim().length === 0}
                onClick={() => void saveNote()}
              >
                নোট সংরক্ষণ করুন
              </button>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 14 }}>
          {notes.length > 0 ? (
            notes.map((note) => (
              <div key={note.id} className="note-item">
                {editing?.id === note.id ? (
                  <>
                    <textarea
                      className="textarea"
                      value={editing.text}
                      maxLength={2000}
                      onChange={(event) => setEditing({ id: note.id, text: event.target.value })}
                    />
                    <div className="note-item__actions">
                      <button
                        type="button"
                        className="btn btn--sm btn--primary"
                        onClick={() => void saveEdit()}
                      >
                        সংরক্ষণ
                      </button>
                      <button
                        type="button"
                        className="btn btn--sm btn--quiet"
                        onClick={() => setEditing(null)}
                      >
                        বাতিল
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="note-item__text">{note.text}</p>
                    <div className="note-item__meta">
                      {note.bookName ? (
                        <span className="tag">{note.bookName}</span>
                      ) : (
                        <span className="tag">সাধারণ নোট</span>
                      )}
                      <span>{bnDateTime(note.updatedAt)}</span>
                      <div className="note-item__actions">
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label="নোট সম্পাদনা করুন"
                          onClick={() => setEditing({ id: note.id, text: note.text })}
                        >
                          <IconPen size={14} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label="নোট মুছুন"
                          onClick={() => void removeNote(note.id)}
                        >
                          <IconTrash size={14} />
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))
          ) : (
            <div className="empty">
              <span className="empty__glyph">
                <IconNote size={17} />
              </span>
              <p className="empty__title">এখনও কোনো নোট নেই</p>
              <p className="empty__text">
                পড়ার সময় নতুন শব্দ বা ব্যাকরণ লিখে রাখুন — নোটগুলো এই ডিভাইসেই থাকবে।
              </p>
            </div>
          )}
        </div>
      </section>

      <div className="note">
        <IconInfo size={15} />
        <span>
          সব PDF, বুকমার্ক ও নোট আপনার ব্রাউজারের IndexedDB-তে সংরক্ষিত। কোনো সার্ভার, লগইন বা
          সাবস্ক্রিপশন নেই — ব্রাউজার ডেটা মুছলে এগুলোও মুছে যাবে।
        </span>
      </div>

      <p className="footer-note bn">
        <span className="jp">本を読む、心を養う</span>
        বই পড়ুন, মন গড়ুন — প্রতিদিন একটু একটু করে।
      </p>

      {preview ? (
        <div
          className="dialog"
          role="dialog"
          aria-modal="true"
          aria-label={`${preview.book.name} — প্রিভিউ`}
          onClick={(event) => {
            if (event.target === event.currentTarget) closePreview()
          }}
        >
          <div className="dialog__panel">
            <div className="dialog__head">
              <div style={{ minWidth: 0 }}>
                <p className="dialog__title">{preview.book.name}</p>
                <p className="dialog__sub">
                  {bnFileSize(preview.book.size)} · {bnDateTime(preview.book.addedAt)}
                </p>
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label="প্রিভিউ বন্ধ করুন"
                onClick={closePreview}
              >
                <IconClose size={15} />
              </button>
            </div>
            <div className="dialog__frame">
              <iframe src={preview.url} title={`${preview.book.name} — PDF প্রিভিউ`} />
            </div>
            <div className="dialog__actions">
              <a className="btn btn--sm btn--outline" href={preview.url} target="_blank" rel="noreferrer">
                <IconExternal size={14} /> নতুন ট্যাবে খুলুন
              </a>
              <a className="btn btn--sm btn--outline" href={preview.url} download={preview.book.name}>
                <IconDownload size={14} /> ডাউনলোড
              </a>
              <button type="button" className="btn btn--sm btn--primary" onClick={closePreview}>
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
