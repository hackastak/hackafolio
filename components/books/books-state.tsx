"use client"

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react"
import type { Layout } from "@/lib/books/shelf/engine"
import { filterBooks } from "@/lib/books/filter"
import type { Book, TopicId } from "./content"
import { useTopicParam } from "./use-topic-param"

export type BooksState = {
  books: ReadonlyArray<Book>
  query: string
  setQuery: (query: string) => void
  topic: TopicId | null
  setTopic: (topic: TopicId | null) => void
  /** Books passing the topic and search filter, in catalog order. */
  visible: ReadonlyArray<Book>
  layout: Layout
  setLayout: (layout: Layout) => void
  /** Show one book: scrolls to its card in the list. */
  openBook: (slug: string) => void
}

const BooksContext = createContext<BooksState | null>(null)

function scrollToCard(slug: string) {
  const card = document.getElementById(`card-${slug}`)
  const target = card ?? document.getElementById("all-books")
  const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  target?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "center" })
  card?.focus({ preventScroll: true })
}

/** Filter, search, and layout state shared by the header search, the 3D stage, and the list. */
export function BooksProvider({ books, children }: { books: ReadonlyArray<Book>; children: ReactNode }) {
  const [query, setQuery] = useState("")
  const [topic, setTopic] = useTopicParam()
  const [layout, setLayout] = useState<Layout>("orbit")
  const visible = useMemo(() => filterBooks(books, { query, topic }), [books, query, topic])
  const openBook = useCallback((slug: string) => scrollToCard(slug), [])

  const value = useMemo<BooksState>(
    () => ({ books, query, setQuery, topic, setTopic, visible, layout, setLayout, openBook }),
    [books, query, topic, setTopic, visible, layout, openBook],
  )
  return <BooksContext.Provider value={value}>{children}</BooksContext.Provider>
}

export function useBooks(): BooksState {
  const state = useContext(BooksContext)
  if (!state) throw new Error("useBooks must be used inside <BooksProvider>")
  return state
}
