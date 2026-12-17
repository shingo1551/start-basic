import { openDB, DBSchema, IDBPDatabase } from 'idb'

export type Post = {
  id?: number
  title: string
  body: string
  createdAt: number
}

interface SampleDB extends DBSchema {
  posts: {
    key: number
    value: Post
    indexes: { 'by-title': string; 'by-createdAt': number }
  }
}

let _db: IDBPDatabase<SampleDB> | null = null

function getDb(): IDBPDatabase<SampleDB> {
  if (typeof window === 'undefined') {
    throw new Error('IndexedDB is only available in the browser')
  }
  if (!_db) {
    throw new Error('Database not initialized. Call initDb() first.')
  }
  return _db
}

export async function initDb(): Promise<IDBPDatabase<SampleDB>> {
  if (typeof window === 'undefined') {
    throw new Error('IndexedDB is only available in the browser')
  }
  if (_db) return _db

  _db = await openDB<SampleDB>('SampleDB', 1, {
    upgrade(database) {
      const store = database.createObjectStore('posts', {
        keyPath: 'id',
        autoIncrement: true,
      })
      store.createIndex('by-title', 'title')
      store.createIndex('by-createdAt', 'createdAt')
    },
  })

  return _db
}

export async function addPost(post: Omit<Post, 'id' | 'createdAt'>): Promise<Post> {
  const db = getDb()
  const id = await db.add('posts', {
    ...post,
    createdAt: Date.now(),
  })
  return { ...post, id, createdAt: Date.now() }
}

export async function getPost(id: number): Promise<Post | undefined> {
  const db = getDb()
  return db.get('posts', id)
}

export async function listPosts(): Promise<Post[]> {
  const db = getDb()
  const all = await db.getAllFromIndex('posts', 'by-createdAt', IDBKeyRange.lowerBound(0))
  return all.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
}

export async function updatePost(id: number, patch: Partial<Omit<Post, 'id'>>): Promise<Post> {
  const db = getDb()
  const existing = await db.get('posts', id)
  if (!existing) {
    throw new Error(`Post ${id} not found`)
  }
  await db.put('posts', { ...existing, ...patch, id } as Post)
  return { ...existing, ...patch } as Post
}

export async function deletePost(id: number): Promise<void> {
  const db = getDb()
  await db.delete('posts', id)
}

export async function clearPosts(): Promise<void> {
  const db = getDb()
  await db.clear('posts')
}