import { useRef, useState } from 'react'

export type Author = {
  fullName: string
  username: string
}

export type Comment = {
  id: number
  body: string
  postId: number
  user: Author & { id: number, avatar?: string }
  likes: number
  liked?: boolean
}

const initialComments: Comment[] = [
  {
    id: 8, postId: 12, likes: 24,
    user: { id: 1, fullName: 'Анна Волкова', username: 'anna.volkova', avatar: 'peak' },
    body: 'Никогда не задумывалась, как сильно меняется цвет океана в зависимости от глубины. Особенно впечатлили снимки из космоса!',
  },
  {
    id: 7, postId: 8, likes: 16,
    user: { id: 2, fullName: 'Михаил Орлов', username: 'm.orlov', avatar: 'forest' },
    body: 'Был на Камчатке прошлым летом. Вживую эти вулканы выглядят ещё масштабнее, чем на фотографиях.',
  },
  {
    id: 6, postId: 12, likes: 9,
    user: { id: 3, fullName: 'София Морозова', username: 'sofia.m', avatar: 'ocean' },
    body: 'А где можно посмотреть спутниковые снимки в полном разрешении?',
  },
  {
    id: 5, postId: 5, likes: 31,
    user: { id: 4, fullName: 'Илья Соколов', username: 'ilya.sokolov', avatar: 'sky' },
    body: 'Видел северное сияние в Териберке. Сначала казалось, что это просто светлое облако, а потом всё небо стало зелёным.',
  },
  {
    id: 4, postId: 8, likes: 7,
    user: { id: 5, fullName: 'Мария Белова', username: 'masha.b', avatar: 'hills' },
    body: 'Хотелось бы почитать о том, как вулканологи заранее узнают о приближении извержения.',
  },
  {
    id: 3, postId: 3, likes: 13,
    user: { id: 6, fullName: 'Артём Лебедев', username: 'art.lebedev', avatar: 'dunes' },
    body: 'Получается, пыль из Сахары пересекает Атлантику и удобряет леса Амазонии. Удивительная связь двух континентов.',
  },
  {
    id: 2, postId: 5, likes: 5,
    user: { id: 7, fullName: 'Вера Лукина', username: 'vera.l', avatar: 'clouds' },
    body: 'Спасибо за карту наблюдений! Сохраню её для следующей поездки на север.',
  },
  {
    id: 1, postId: 3, likes: 18,
    user: { id: 8, fullName: 'Даниил Ким', username: 'dan.kim', avatar: 'lake' },
    body: 'Интересно было бы увидеть такой же материал о том, как меняются границы пустынь за десятилетия.',
  },
]

export function useComments() {
  const [comments, setComments] = useState(initialComments)
  // Удаление записей не должно освобождать их идентификаторы
  const nextId = useRef(initialComments[0].id + 1)

  function add(body: string, postId: number, author: Author) {
    const id = nextId.current++
    const user = comments.find(item => item.user.username === author.username &&
      item.user.fullName === author.fullName)?.user ?? { id, ...author }
    const comment = { id, body, postId, user, likes: 0 }
    setComments(list => [comment, ...list])
  }

  function update(id: number, patch: Partial<Pick<Comment, 'body' | 'likes' | 'liked'>>) {
    setComments(list => list.map(item => item.id === id ? { ...item, ...patch } : item))
  }

  function remove(id: number) {
    setComments(list => list.filter(item => item.id !== id))
  }

  return { comments, add, update, remove }
}
