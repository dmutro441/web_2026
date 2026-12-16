import { useState } from 'react'
import { ArrowDownWideNarrow, ChevronDown, Layers, Plus } from 'lucide-react'
import { useComments, type Author } from './comments'
import { CommentCard } from './CommentCard'
import { CommentDialog, type DialogState } from './CommentDialog'
import s from './App.module.css'

export default function App() {
  const { comments, add, update, remove } = useComments()
  const [dialog, setDialog] = useState<DialogState | null>(null)
  const [filter, setFilter] = useState(0)
  const [sort, setSort] = useState('new')

  const posts = [...new Set(comments.map(item => item.postId))].sort((a, b) => a - b)
  const visible = comments.filter(item => !filter || item.postId === filter)
  if (sort === 'old') visible.reverse()
  if (sort === 'popular') visible.sort((a, b) => b.likes - a.likes)

  function submit(body: string, postId: number, author: Author) {
    if (!dialog) return
    if (dialog.action === 'add') {
      add(body, postId, author)
      if (filter) setFilter(postId)
      setSort('new')
    } else if (dialog.action === 'edit') {
      update(dialog.comment.id, { body })
    } else {
      remove(dialog.comment.id)
      if (visible.length === 1) setFilter(0)
    }
    setDialog(null)
  }

  return (
    <>
      <header className={s.hero}>
        <div className={s.wrap}>
          <div className={s.brand}><img src="/orbit.svg" alt="" />Орбита</div>
          <div className={s.planet} aria-hidden="true">
            <img src="/earth.jpg" alt="" />
          </div>
          <h1>Комментарии<sup>{visible.length}</sup></h1>
        </div>
      </header>

      <main className={s.wrap}>
        <div className={s.toolbar}>
          <label>
            <Layers size={18} />
            <select aria-label="Публикация" value={filter}
              onChange={event => setFilter(Number(event.target.value))}>
              <option value={0}>Все публикации</option>
              {posts.map(id => <option key={id} value={id}>Публикация № {id}</option>)}
            </select>
            <ChevronDown size={16} />
          </label>
          <label>
            <ArrowDownWideNarrow size={19} />
            <select aria-label="Сортировка" value={sort} onChange={event => setSort(event.target.value)}>
              <option value="new">Сначала новые</option>
              <option value="old">Сначала старые</option>
              <option value="popular">По популярности</option>
            </select>
            <ChevronDown size={16} />
          </label>
          <button className={s.primary} onClick={() => setDialog({ action: 'add', postId: filter })}>
            <Plus size={21} /> Добавить комментарий
          </button>
        </div>

        {visible.length === 0 && <p className={s.empty}>Комментариев пока нет. Добавьте первый!</p>}
        {visible.map(item => (
          <CommentCard key={item.id} comment={item}
            onEdit={() => setDialog({ action: 'edit', comment: item })}
            onDelete={() => setDialog({ action: 'delete', comment: item })}
            onFilter={() => setFilter(item.postId)}
            onLike={() => update(item.id, {
              liked: !item.liked, likes: item.likes + (item.liked ? -1 : 1),
            })}
          />
        ))}
      </main>

      {dialog && <CommentDialog dialog={dialog} onClose={() => setDialog(null)} onSubmit={submit} />}
    </>
  )
}
