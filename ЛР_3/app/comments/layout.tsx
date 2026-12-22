import { currentUser } from '@/auth'
import { CommentsProvider } from '@/lib/store'

export default async function CommentsLayout({ children }: { children: React.ReactNode }) {
  const viewer = await currentUser()
  return <CommentsProvider key={viewer?.id ?? 'guest'} viewer={viewer}>{children}</CommentsProvider>
}
