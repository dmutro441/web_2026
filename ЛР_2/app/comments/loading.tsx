import { Header } from '@/components/Header'

export default function Loading() {
  return (
    <>
      <Header>Комментарии</Header>
      <main className="wrap" aria-busy="true">
        <p className="loading" role="status">Загружаем данные…</p>
        {[1, 2, 3].map(key => (
          <div className="skeleton" key={key} aria-hidden="true"><span /><i /><i /></div>
        ))}
      </main>
    </>
  )
}
