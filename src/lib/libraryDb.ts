/**
 * Local-first library storage for Shohoj Nihongo.
 *
 * Everything lives in the browser's IndexedDB: uploaded PDFs, bookmarks and
 * personal notes. There is no backend, no account and no network call — a book
 * the learner adds never leaves their device.
 */

export interface LibraryBook {
  id: string
  name: string
  size: number
  addedAt: number
  lastOpenedAt: number | null
  blob: Blob
}

/** A book without its file payload, used for lists and cards. */
export type BookMeta = Omit<LibraryBook, 'blob'>

export interface Bookmark {
  id: string
  bookId: string
  bookName: string
  page: number
  label: string
  createdAt: number
}

export interface Note {
  id: string
  bookId: string | null
  bookName: string | null
  text: string
  createdAt: number
  updatedAt: number
}

type StoreName = 'books' | 'bookmarks' | 'notes'

const DB_NAME = 'shohoj-nihongo'
const DB_VERSION = 1

/** Largest PDF we accept, in bytes. Larger files would strain browser storage. */
export const MAX_BOOK_BYTES = 100 * 1024 * 1024

let dbPromise: Promise<IDBDatabase> | null = null

export function isLibrarySupported(): boolean {
  return typeof indexedDB !== 'undefined'
}

function openDb(): Promise<IDBDatabase> {
  if (!isLibrarySupported()) {
    return Promise.reject(new Error('এই ব্রাউজারে লোকাল স্টোরেজ পাওয়া যায়নি'))
  }
  if (dbPromise) return dbPromise

  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains('books')) {
        const books = db.createObjectStore('books', { keyPath: 'id' })
        books.createIndex('addedAt', 'addedAt')
      }
      if (!db.objectStoreNames.contains('bookmarks')) {
        const bookmarks = db.createObjectStore('bookmarks', { keyPath: 'id' })
        bookmarks.createIndex('bookId', 'bookId')
      }
      if (!db.objectStoreNames.contains('notes')) {
        const notes = db.createObjectStore('notes', { keyPath: 'id' })
        notes.createIndex('bookId', 'bookId')
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('লোকাল ডেটাবেস খোলা যায়নি'))
    request.onblocked = () => reject(new Error('অন্য একটি ট্যাবে ডেটাবেস খোলা আছে — সেটি বন্ধ করুন'))
  })

  // A failed open must not poison the cached promise for later attempts.
  dbPromise.catch(() => {
    dbPromise = null
  })

  return dbPromise
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('লোকাল ডেটাবেস অনুরোধ ব্যর্থ হয়েছে'))
  })
}

function transactionDone(tx: IDBTransaction): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error('লোকাল ডেটাবেসে লেখা যায়নি'))
    tx.onabort = () => reject(tx.error ?? new Error('লোকাল ডেটাবেসে লেখা বাতিল হয়েছে'))
  })
}

async function readAll<T>(storeName: StoreName): Promise<T[]> {
  const db = await openDb()
  const tx = db.transaction(storeName, 'readonly')
  const result = await requestResult(tx.objectStore(storeName).getAll() as IDBRequest<T[]>)
  await transactionDone(tx)
  return result
}

async function putRecord<T>(storeName: StoreName, value: T): Promise<void> {
  const db = await openDb()
  const tx = db.transaction(storeName, 'readwrite')
  tx.objectStore(storeName).put(value as unknown as Record<string, unknown>)
  await transactionDone(tx)
}

async function deleteRecord(storeName: StoreName, id: string): Promise<void> {
  const db = await openDb()
  const tx = db.transaction(storeName, 'readwrite')
  tx.objectStore(storeName).delete(id)
  await transactionDone(tx)
}

export function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

/* ------------------------------------------------------------------- books */

export async function listBooks(): Promise<BookMeta[]> {
  const records = await readAll<LibraryBook>('books')
  return records
    .map(({ blob: _blob, ...meta }) => meta)
    .sort((a, b) => b.addedAt - a.addedAt)
}

export async function getBook(id: string): Promise<LibraryBook | null> {
  const db = await openDb()
  const tx = db.transaction('books', 'readonly')
  const record = await requestResult(tx.objectStore('books').get(id) as IDBRequest<LibraryBook | undefined>)
  await transactionDone(tx)
  return record ?? null
}

export async function addBook(file: File): Promise<BookMeta> {
  const record: LibraryBook = {
    id: newId(),
    name: file.name,
    size: file.size,
    addedAt: Date.now(),
    lastOpenedAt: null,
    blob: file,
  }
  await putRecord('books', record)
  const { blob: _blob, ...meta } = record
  return meta
}

export async function touchBook(id: string): Promise<void> {
  const book = await getBook(id)
  if (!book) return
  await putRecord('books', { ...book, lastOpenedAt: Date.now() })
}

/**
 * Removes a book together with its bookmarks. Notes are personal writing, so
 * they are kept — they simply stop pointing at the deleted book.
 */
export async function deleteBook(id: string): Promise<void> {
  const db = await openDb()
  const tx = db.transaction(['books', 'bookmarks', 'notes'], 'readwrite')

  tx.objectStore('books').delete(id)

  const bookmarkIndex = tx.objectStore('bookmarks').index('bookId')
  const bookmarkCursor = bookmarkIndex.openCursor(IDBKeyRange.only(id))
  bookmarkCursor.onsuccess = () => {
    const cursor = bookmarkCursor.result
    if (!cursor) return
    tx.objectStore('bookmarks').delete(cursor.primaryKey)
    cursor.continue()
  }

  const notes = await requestResult(tx.objectStore('notes').getAll() as IDBRequest<Note[]>)
  for (const note of notes) {
    if (note.bookId === id) {
      tx.objectStore('notes').put({ ...note, bookId: null, updatedAt: Date.now() })
    }
  }

  await transactionDone(tx)
}

/* --------------------------------------------------------------- bookmarks */

export async function listBookmarks(): Promise<Bookmark[]> {
  const records = await readAll<Bookmark>('bookmarks')
  return records.sort((a, b) => b.createdAt - a.createdAt)
}

export async function addBookmark(input: {
  bookId: string
  bookName: string
  page: number
  label: string
}): Promise<Bookmark> {
  const bookmark: Bookmark = {
    id: newId(),
    bookId: input.bookId,
    bookName: input.bookName,
    page: input.page,
    label: input.label.trim(),
    createdAt: Date.now(),
  }
  await putRecord('bookmarks', bookmark)
  return bookmark
}

export async function deleteBookmark(id: string): Promise<void> {
  await deleteRecord('bookmarks', id)
}

/* ------------------------------------------------------------------- notes */

export async function listNotes(): Promise<Note[]> {
  const records = await readAll<Note>('notes')
  return records.sort((a, b) => b.updatedAt - a.updatedAt)
}

export async function addNote(input: {
  text: string
  bookId: string | null
  bookName: string | null
}): Promise<Note> {
  const now = Date.now()
  const note: Note = {
    id: newId(),
    bookId: input.bookId,
    bookName: input.bookName,
    text: input.text.trim(),
    createdAt: now,
    updatedAt: now,
  }
  await putRecord('notes', note)
  return note
}

export async function updateNote(id: string, text: string): Promise<Note | null> {
  const notes = await readAll<Note>('notes')
  const existing = notes.find((note) => note.id === id)
  if (!existing) return null
  const updated: Note = { ...existing, text: text.trim(), updatedAt: Date.now() }
  await putRecord('notes', updated)
  return updated
}

export async function deleteNote(id: string): Promise<void> {
  await deleteRecord('notes', id)
}
