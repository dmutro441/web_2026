import { CommentsProvider } from '@/lib/store'

export default function CommentsLayout({ children }: { children: React.ReactNode }) {
  return <CommentsProvider>{children}</CommentsProvider>
}
