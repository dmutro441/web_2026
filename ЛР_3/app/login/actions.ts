'use server'

import { AuthError } from 'next-auth'
import { redirect } from 'next/navigation'
import { signIn, signOut } from '@/auth'
import { loginSchema, fieldErrors } from '@/lib/validation'

export async function login(next: string, previous: Record<string, string>, form: FormData) {
  const result = loginSchema.safeParse(Object.fromEntries(form))
  if (!result.success) return fieldErrors(result.error)
  try {
    await signIn('credentials', { ...result.data, redirect: false })
  } catch (error) {
    if (error instanceof AuthError) return { form: 'Неверный логин или пароль' }
    throw error
  }
  redirect(/^\/comments(?:\/new|\/[\w-]+\/edit)?(?:\?.*)?$/.test(next) ? next : '/comments')
}

export async function logout() {
  await signOut({ redirectTo: '/comments' })
}
