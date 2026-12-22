import { redirect } from 'next/navigation'
import { currentUser } from '@/auth'
import { Header } from '@/components/Header'
import { LoginForm } from '@/components/LoginForm'
import type { Params } from '@/lib/comments'

export const metadata = { title: 'Вход' }

export default async function LoginPage({ searchParams }: { searchParams: Promise<Params> }) {
  if (await currentUser()) redirect('/comments')
  const { next } = await searchParams
  return (
    <>
      <Header login>Вход</Header>
      <main className="wrap">
        <LoginForm next={typeof next === 'string' ? next : '/comments'} />
      </main>
    </>
  )
}
