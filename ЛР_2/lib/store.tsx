'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'
import { createStore, useStore } from 'zustand'
import { localId, type Comment, type Page } from './comments'

type Feed = Page & { key: string }

type State = {
  added: Comment[]
  edits: Record<string, string>
  removed: Record<string, number>
  liked: Record<string, boolean>
  feed?: Feed
  setFeed: (page: Feed) => void
  add: (comment: Comment) => void
  edit: (id: string, text: string) => void
  remove: (comment: Comment) => void
  like: (id: string) => void
}

function createComments() {
  return createStore<State>(set => ({
    added: [], edits: {}, removed: {}, liked: {},
    setFeed: feed => set({ feed }),
    add: comment => set(state => ({ added: [comment, ...state.added] })),
    edit: (id, body) => set(state => ({ edits: { ...state.edits, [id]: body } })),
    remove: ({ id, postId }) => set(state => localId(id)
      ? { added: state.added.filter(item => item.id !== id) }
      : { removed: { ...state.removed, [id]: postId } }),
    like: id => set(state => ({ liked: { ...state.liked, [id]: !state.liked[id] } })),
  }))
}

const Store = createContext<ReturnType<typeof createComments> | null>(null)

export function CommentsProvider({ children }: { children: ReactNode }) {
  const [store] = useState(createComments)
  return <Store.Provider value={store}>{children}</Store.Provider>
}

export function useComments<T>(select: (state: State) => T) {
  return useStore(useContext(Store)!, select)
}

export function useRecord(id: string, original?: Comment) {
  const item = useComments(s => original ?? s.added.find(c => c.id === id))
  const removed = useComments(s => s.removed[id])
  const text = useComments(s => s.edits[id])
  if (!item || removed) return null
  return text ? { ...item, body: text } : item
}
