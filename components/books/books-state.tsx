"use client"

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react"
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
  /** Slug of the book open in the focus view, or null. */
  focused: string | null
  /** Open one book in the focus view (from the stage, search, or prev/next). */
  openBook: (slug: string) => void
  closeBook: () => void
  /** The element that had keyboard focus when the focus view opened (read once on close). */
  takeOpener: () => HTMLElement | null
}

const BooksContext = createContext<BooksState | null>(null)

/** Filter, search, and layout state shared by the header search, the 3D stage, and the list. */
export function BooksProvider({ books, children }: { books: ReadonlyArray<Book>; children: ReactNode }) {
  const [query, setQuery] = useState("")
  const [topic, setTopic] = useTopicParam()
  const [layout, setLayout] = useState<Layout>("orbit")
  const visible = useMemo(() => filterBooks(books, { query, topic }), [books, query, topic])
  const [focused, setFocused] = useState<string | null>(null)
  const openerRef = useRef<HTMLElement | null>(null)
  const isOpen = useRef(false)

  const openBook = useCallback((slug: string) => {
    if (!isOpen.current) openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    isOpen.current = true
    setFocused(slug)
  }, [])
  const closeBook = useCallback(() => {
    isOpen.current = false
    setFocused(null)
  }, [])
  const takeOpener = useCallback(() => {
    const opener = openerRef.current
    openerRef.current = null
    return opener
  }, [])

  const value = useMemo<BooksState>(
    () => ({ books, query, setQuery, topic, setTopic, visible, layout, setLayout, focused, openBook, closeBook, takeOpener }),
    [books, query, topic, setTopic, visible, layout, focused, openBook, closeBook, takeOpener],
  )
  return <BooksContext.Provider value={value}>{children}</BooksContext.Provider>
}

export function useBooks(): BooksState {
  const state = useContext(BooksContext)
  if (!state) throw new Error("useBooks must be used inside <BooksProvider>")
  return state
}
