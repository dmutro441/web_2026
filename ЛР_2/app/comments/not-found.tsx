import Link from 'next/link'
import { Header } from '@/components/Header'

export default function NotFound() {
  return (
    <>
      <Header>Орбита</Header>
      <main className="wrap empty">
        <h2>Страница не найдена</h2>
        <p>Проверьте номер публикации или комментария.</p>
        <Link className="primary" href="/comments">Все комментарии</Link>
      </main>
    </>
  )
}
