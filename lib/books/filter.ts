import { topicById, topics, type Book, type TopicId } from "@/components/books/content"

export type BookFilter = {
  query: string
  topic: TopicId | null
}

/** Lowercase, strip accents, and trim, so "Renée " matches "renee". */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
}

function matchesQuery(book: Book, query: string): boolean {
  const haystack = normalize(`${book.title} ${book.author} ${topicById(book.topic).label}`)
  return haystack.includes(query)
}

/** Books matching both the topic (if any) and the search query. Never mutates input. */
export function filterBooks(books: ReadonlyArray<Book>, { query, topic }: BookFilter): ReadonlyArray<Book> {
  const q = normalize(query)
  return books.filter((book) => (topic === null || book.topic === topic) && (q === "" || matchesQuery(book, q)))
}

export function countByTopic(books: ReadonlyArray<Book>): Record<TopicId, number> {
  const counts = Object.fromEntries(topics.map((t) => [t.id, 0])) as Record<TopicId, number>
  for (const book of books) counts[book.topic] += 1
  return counts
}

export function isTopicId(value: string | null): value is TopicId {
  return value !== null && topics.some((t) => t.id === value)
}
