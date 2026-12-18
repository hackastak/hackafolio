"use client"

import { useMemo, useState } from "react"
import { Search } from "lucide-react"
import { countByTopic, filterBooks } from "@/lib/books/filter"
import { BookCard } from "./book-card"
import type { Book, Topic } from "./content"
import { TopicChips } from "./topic-chips"
import { useTopicParam } from "./use-topic-param"

type BookBrowserProps = {
  books: ReadonlyArray<Book>
  topics: ReadonlyArray<Topic>
}

/**
 * Searchable, topic-filtered list of every book, grouped by topic. It renders
 * the full list on the server, so the page is crawlable and works without JS.
 */
export function BookBrowser({ books, topics }: BookBrowserProps) {
  const [query, setQuery] = useState("")
  const [topic, setTopic] = useTopicParam()

  const counts = useMemo(() => countByTopic(books), [books])
  const visible = useMemo(() => filterBooks(books, { query, topic }), [books, query, topic])
  const sections = topics
    .map((t) => ({ topic: t, books: visible.filter((b) => b.topic === t.id) }))
    .filter((s) => s.books.length > 0)

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <TopicChips topics={topics} counts={counts} total={books.length} selected={topic} onSelect={setTopic} />
        <label className="relative block lg:w-72">
          <span className="sr-only">Search books by title, author, or topic</span>
          <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Search ${books.length} books`}
            className="w-full rounded-full border border-border bg-card py-2 pr-4 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
      </div>

      <p className="mt-6 font-mono text-xs text-muted-foreground" aria-live="polite">
        {visible.length === books.length ? `${books.length} books` : `${visible.length} of ${books.length} books`}
      </p>

      {sections.length === 0 ? (
        <p role="status" className="mt-10 rounded-md border border-dashed border-border p-10 text-center text-muted-foreground">
          {query.trim() === ""
            ? "No books in this topic yet."
            : <>No books match &ldquo;{query.trim()}&rdquo;. Try a title, an author, or a topic.</>}
        </p>
      ) : (
        sections.map((section) => (
          <section key={section.topic.id} aria-labelledby={`topic-${section.topic.id}`} className="mt-10">
            <h2 id={`topic-${section.topic.id}`} className="mb-4 flex items-center gap-3 text-lg font-semibold text-foreground">
              <span aria-hidden="true" className="h-3 w-3 rounded-sm" style={{ backgroundColor: section.topic.color }} />
              {section.topic.label}
              <span className="font-mono text-xs font-normal text-muted-foreground">{section.books.length}</span>
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {section.books.map((book) => (
                <li key={book.slug}>
                  <BookCard book={book} topic={section.topic} />
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  )
}
