'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ChevronDown, RefreshCw } from 'lucide-react'
import { href, type Comment, type Query, type Page } from '@/lib/comments'
import { useComments } from '@/lib/store'
import { Toolbar } from './Toolbar'
import { CommentCard } from './CommentCard'

export function Count({ total, query }: { total: number, query: Query }) {
  const match = (postId: number) => !query.postId || query.postId === postId
  const created = useComments(s => s.added.filter(c => match(c.postId)).length)
  const removed = useComments(s => Object.values(s.removed).filter(match).length)
  const refreshed = useComments(s => s.feed?.key === href(query) ? s.feed.total : total)
  return <sup>{Math.max(0, refreshed + created - removed)}</sup>
}

export function CommentList({ initial, query }: { initial: Page, query: Query }) {
  const { feed, setFeed, added, removed, liked } = useComments(state => state)
  const [loading, setLoading] = useState<'refresh' | 'more' | null>(null)
  const [error, setError] = useState<'refresh' | 'more' | null>(null)
  const request = useRef<AbortController | null>(null)
  useEffect(() => () => request.current?.abort(), [])

  const key = href(query)
  const page = feed?.key === key ? feed : initial

  const local = added.filter(c => !query.postId || c.postId === query.postId)
  const remote = page.comments.filter(c => !removed[c.id])
  const visible = query.sort === 'old' ? [...remote, ...local.reverse()] : [...local, ...remote]
  if (query.sort === 'popular') {
    const score = (c: Comment) => c.likes + Number(!!liked[c.id])
    visible.sort((a, b) => score(b) - score(a))
  }

  async function load(mode: 'refresh' | 'more') {
    if (loading) return
    const controller = new AbortController()
    request.current = controller
    setLoading(mode)
    setError(null)
    try {
      const url = new URL('/api' + key, location.origin)
      if (mode === 'refresh') url.searchParams.set('refresh', '1')
      else url.searchParams.set('skip', String(page.nextSkip))
      const response = await fetch(url, { signal: controller.signal })
      if (!response.ok) throw new Error()
      const next: Page = await response.json()
      const previous = mode === 'more' ? page.comments : []
      const items = new Map([...previous, ...next.comments].map(c => [c.id, c]))
      setFeed({ ...next, key, comments: [...items.values()] })
    } catch {
      if (!controller.signal.aborted) setError(mode)
    } finally {
      setLoading(null)
    }
  }

  return (
    <>
      <Toolbar query={query} posts={visible.map(c => c.postId)} loading={loading}
        refresh={() => load('refresh')} />
      {loading === 'refresh' && <p className="notice" role="status">Обновляем ленту…</p>}
      {error === 'refresh' && <p role="alert">Не удалось обновить ленту. Попробуйте ещё раз.</p>}
      {visible.map(item => <CommentCard key={item.id} item={item} query={query} />)}
      {!visible.length && page.nextSkip === null && (
        <div className="empty">
          <h2>Пока нет комментариев</h2>
          <p>Добавьте первый комментарий или выберите другую публикацию.</p>
          {query.postId && <Link className="secondary" href="/comments">Сбросить фильтр</Link>}
        </div>
      )}
      <footer className="more">
        {error === 'more' && <p role="alert">Не удалось загрузить следующую часть. Попробуйте ещё раз.</p>}
        {page.nextSkip !== null && (
          <button className="secondary" onClick={() => load('more')} disabled={!!loading}>
            {loading === 'more' ? <><RefreshCw className="spin" size={17} />Загрузка…</>
              : <>Загрузить ещё<ChevronDown size={17} /></>}
          </button>
        )}
      </footer>
    </>
  )
}
