'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import Link from 'next/link'
import { Header } from '@/components/Header'

export default function ErrorPage({ reset }: { reset: () => void }) {
  const [pending, start] = useTransition()
  const router = useRouter()
  return (
    <>
      <Header>Орбита</Header>
      <main className="wrap empty" role="alert">
        <h2>Не удалось загрузить данные</h2>
        <p>Проверьте подключение к интернету и повторите попытку.</p>
        <button className="primary" disabled={pending} onClick={() => start(() => {
          router.refresh()
          reset()
        })}>{pending ? 'Загрузка…' : 'Повторить'}</button>
        <Link href="/comments">К комментариям</Link>
      </main>
    </>
  )
}
