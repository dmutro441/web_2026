import { UserRound } from 'lucide-react'
import s from './App.module.css'

export function Avatar({ fullName, avatar }: { fullName: string, avatar?: string }) {
  if (avatar) return <img className={s.avatar} src={`/avatars/${avatar}.jpg`} alt="" />

  const initials = fullName.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('')
  return (
    <span className={s.avatar} aria-hidden="true">
      {initials.toUpperCase() || <UserRound size={22} />}
    </span>
  )
}
