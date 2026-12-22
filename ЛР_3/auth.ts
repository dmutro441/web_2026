import 'server-only'
import { scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { redirect } from 'next/navigation'
import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import { originals } from './lib/orbita'
import { loginSchema } from './lib/validation'
import type { Viewer } from './lib/comments'

const derive = promisify<string, string, number, Buffer>(scrypt)
const accounts = [
  {
    login: 'user', author: originals[0].user,
    salt: '3c61489edc28bc6c870d36e2eaa87d60',
    hash: 'c5b11791fa3cb54ec7a8c4d31cceded5461567cd1deaf2846ccc1da2eb974988',
  },
  {
    login: 'admin', author: originals[1].user,
    salt: '2df4f9c764e875bb851571f331462749',
    hash: 'f0b8c7bee2591d29d79e86d0f2f35c432e5d22a2df81aa20b67517ab75994c4c',
  },
] as const

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  pages: { signIn: '/login' },
  session: { strategy: 'jwt', maxAge: 8 * 60 * 60 },
  providers: [Credentials({
    async authorize(credentials) {
      const result = loginSchema.safeParse(credentials)
      if (!result.success) return null
      const account = accounts.find(a => a.login === result.data.username)
      const { salt, hash } = account ?? accounts[0]
      const key = await derive(result.data.password, salt, 32)
      if (!timingSafeEqual(key, Buffer.from(hash, 'hex')) || !account) return null
      return { id: String(account.author.id), name: account.author.username }
    },
  })],
})

export async function currentUser(): Promise<Viewer | null> {
  const session = await auth()
  const account = accounts.find(a => a.author.username === session?.user?.name)
  return account ? { ...account.author, role: account.login } : null
}

export async function requireUser(path: string) {
  const user = await currentUser()
  if (!user) redirect('/login?next=' + encodeURIComponent(path))
  return user
}
