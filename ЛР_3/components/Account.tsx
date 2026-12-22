'use client'

import Link from 'next/link'
import { LogIn, LogOut } from 'lucide-react'
import { logout } from '@/app/login/actions'
import { useViewer } from '@/lib/store'

export function Account() {
  const viewer = useViewer()
  if (!viewer) return <Link className="access" href="/login"><LogIn size={17} />Войти</Link>
  return (
    <form className="account" action={logout}>
      <div>{viewer.fullName}<small>{viewer.role === 'admin' ? 'Администратор' : 'Пользователь'}</small></div>
      <button className="access"><LogOut size={17} />Выйти</button>
    </form>
  )
}
