import type { Author } from '@/lib/comments'

const pictures = ['peak', 'forest', 'ocean', 'sky', 'hills', 'dunes', 'clouds', 'lake', 'moon']

export function Avatar({ user }: { user: Author }) {
  const picture = user.avatar ?? pictures[user.id % pictures.length]
  return <img className="avatar" src={`/avatars/${picture}.jpg`} alt="" />
}
