import { currentUser } from '@/auth'
import { ApiError, deleteComment } from '@/lib/api'
import { validId } from '@/lib/comments'
import { commentId } from '@/lib/validation'

function failure(status: number, error: string) {
  return Response.json({ error }, { status })
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser()
  if (!user) return failure(401, 'Войдите в систему')
  if (user.role !== 'admin') return failure(403, 'Удалять комментарии может только администратор')

  const result = commentId.safeParse((await params).id)
  if (!result.success) return failure(400, 'Неверный номер комментария')
  try {
    if (validId(result.data)) await deleteComment(result.data)
    return new Response(null, { status: 204 })
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return failure(404, 'Комментарий не найден')
    return failure(502, 'Не удалось удалить комментарий. Попробуйте ещё раз.')
  }
}
