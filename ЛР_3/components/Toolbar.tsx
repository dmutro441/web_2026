import { useViewer } from '@/lib/store'
import { useRef, useTransition, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowDownWideNarrow, ChevronDown, Layers, Plus, RefreshCw, X } from 'lucide-react'
import { href, type Query } from '@/lib/comments'

type Props = {
  query: Query
  posts: number[]
  loading: string | null
  refresh: () => void
}

export function Toolbar({ query, posts, loading, refresh }: Props) {
  const viewer = useViewer()
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const menu = useRef<HTMLDivElement>(null)
  const suggestions = [...new Set(posts)].sort((a, b) => a - b).slice(0, 10)

  function navigate(next: Query) {
    menu.current?.hidePopover()
    startTransition(() => router.push(href(next)))
  }

  function filter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = new FormData(event.currentTarget).get('postId')
    navigate({ ...query, postId: Number(value) || undefined })
  }

  return (
    <div className="toolbar">
      <button className="secondary picker" popoverTarget="filter" disabled={pending}
        aria-label={query.postId ? 'Публикация № ' + query.postId : 'Все публикации'}>
        <Layers size={18} />
        <span>{query.postId ? <><span className="prefix">Публикация </span>№ {query.postId}</> : 'Все публикации'}</span>
        <ChevronDown size={16} />
      </button>
      <div className="filter" id="filter" popover="auto" ref={menu}>
        <form onSubmit={filter}>
          <label htmlFor="postFilter">Номер публикации</label>
          <div className="filterLine">
            <input id="postFilter" type="number" name="postId" placeholder="Например, 12"
              min="1" max={Number.MAX_SAFE_INTEGER} defaultValue={query.postId} />
            <button className="primary">Показать</button>
          </div>
        </form>
        <button className="all" onClick={() => navigate({ ...query, postId: undefined })}>
          Все публикации
        </button>
        {suggestions.map(id => (
          <button key={id} onClick={() => navigate({ ...query, postId: id })}>Публикация № {id}</button>
        ))}
      </div>
      <label className="sort">
        <ArrowDownWideNarrow size={19} />
        <select aria-label="Сортировка" value={query.sort} disabled={pending}
          onChange={event => navigate({ ...query, sort: event.target.value as Query['sort'] })}>
          <option value="new">Сначала новые</option>
          <option value="old">Сначала старые</option>
          <option value="popular">По популярности</option>
        </select>
        <ChevronDown size={16} />
      </label>
      {query.postId && (
        <Link className="icon" aria-label="Сбросить фильтр" title="Сбросить фильтр"
          href={href({ sort: query.sort })}><X size={20} /></Link>
      )}
      <button className="icon" onClick={refresh} disabled={!!loading || pending}
        title="Обновить ленту" aria-label="Обновить ленту">
        <RefreshCw className={loading === 'refresh' || pending ? 'spin' : ''} size={19} />
      </button>
      {viewer && (
        <Link className="primary add" href={href(query, '/new')} prefetch={false}>
          <Plus size={21} />Добавить комментарий
        </Link>
      )}
    </div>
  )
}
