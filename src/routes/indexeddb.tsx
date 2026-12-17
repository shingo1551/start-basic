import { createFileRoute } from '@tanstack/react-router'
import * as React from 'react'
import {
  addPost,
  clearPosts,
  deletePost,
  getPost,
  initDb,
  listPosts,
  updatePost,
} from '~/utils/db'
import type { Post } from '~/utils/db'

export const Route = createFileRoute('/indexeddb')({
  component: IndexedDBComponent,
})

function IndexedDBComponent() {
  const [posts, setPosts] = React.useState<Post[]>([])
  const [status, setStatus] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(false)
  const [title, setTitle] = React.useState('')
  const [body, setBody] = React.useState('')
  const [editingId, setEditingId] = React.useState<number | null>(null)
  const [editTitle, setEditTitle] = React.useState('')

  React.useEffect(() => {
    initDb().then(loadPosts).catch((err) => {
      setStatus(`Error: ${err.message}`)
    })
  }, [])

  async function loadPosts() {
    setLoading(true)
    try {
      const data = await listPosts()
      setPosts(data)
      setStatus(null)
    } catch (err) {
      setStatus(`Failed to load posts: ${(err as Error).message}`)
    } finally {
      setLoading(false)
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    setLoading(true)
    try {
      await addPost({ title, body })
      setTitle('')
      setBody('')
      await loadPosts()
      setStatus('Post created successfully')
    } catch (err) {
      setStatus(`Failed to create post: ${(err as Error).message}`)
    } finally {
      setLoading(false)
    }
  }

  async function handleUpdate(id: number) {
    if (!editTitle.trim()) return
    setLoading(true)
    try {
      await updatePost(id, { title: editTitle })
      setEditingId(null)
      setEditTitle('')
      await loadPosts()
      setStatus('Post updated successfully')
    } catch (err) {
      setStatus(`Failed to update post: ${(err as Error).message}`)
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm('Delete this post?')) return
    setLoading(true)
    try {
      await deletePost(id)
      await loadPosts()
      setStatus('Post deleted successfully')
    } catch (err) {
      setStatus(`Failed to delete post: ${(err as Error).message}`)
    } finally {
      setLoading(false)
    }
  }

  async function handleClear() {
    if (!window.confirm('Delete all posts?')) return
    setLoading(true)
    try {
      await clearPosts()
      await loadPosts()
      setStatus('All posts cleared successfully')
    } catch (err) {
      setStatus(`Failed to clear posts: ${(err as Error).message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">IndexedDB Sample (idb)</h1>
        <p className="text-sm text-gray-600">
          Client-side CRUD with IndexedDB using the{' '}
          <a
            href="https://github.com/jakearchibald/idb"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            idb
          </a>
          library.
        </p>
      </div>

      {status && (
        <div
          className="p-3 rounded bg-blue-50 text-blue-800 text-sm border border-blue-100"
        >
          {status}
        </div>
      )}

      {/* Create Form */}
      <form onSubmit={handleCreate} className="space-y-3 p-4 border rounded bg-gray-50">
        <h2 className="text-lg font-semibold">Create Post</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border rounded px-2 py-1"
              placeholder="Enter title"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Body</label>
            <input
              type="text"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full border rounded px-2 py-1"
              placeholder="Enter body"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="md:col-span-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Add Post'}
          </button>
        </div>
      </form>

      {/* Posts List */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Posts ({posts.length})</h2>
        {loading ? (
          <p className="text-sm text-gray-500">Loading...</p>
        ) : posts.length === 0 ? (
          <p className="text-sm text-gray-500">No posts yet. Create one above.</p>
        ) : (
          <ul className="divide-y divide-gray-200">
            {posts.map((post) => (
              <li key={post.id} className="p-3 border rounded flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <div className="font-medium">{post.title}</div>
                  <div className="text-sm text-gray-500">{post.body}</div>
                  <div className="text-xs text-gray-400 mt-1">
                    {new Date(post.createdAt || 0).toLocaleString()}
                  </div>
                </div>
                <div className="flex gap-2">
                  {editingId === post.id ? (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="border rounded px-2 py-1 text-sm"
                        defaultValue={post.title}
                        autoFocus
                      />
                      <button
                        onClick={() => handleUpdate(post.id!)}
                        disabled={loading}
                        className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 disabled:opacity-50"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => {
                          setEditingId(null)
                          setEditTitle('')
                        }}
                        className="text-gray-500 hover:text-gray-700 text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        onClick={() => {
                          setEditingId(post.id!)
                          setEditTitle(post.title)
                        }}
                        className="text-sm text-blue-600 hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(post.id!)}
                        className="text-sm text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
        <button
          onClick={handleClear}
          disabled={loading || posts.length === 0}
          className="text-sm text-red-600 hover:underline disabled:opacity-50 mt-2"
        >
          Clear All Posts
        </button>
      </div>
    </div>
  )
}