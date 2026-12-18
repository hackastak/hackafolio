"use client"

import { useMemo } from "react"
import { countByTopic } from "@/lib/books/filter"
import { BookCard } from "./book-card"
import { useBooks } from "./books-state"
import type { Topic } from "./content"
import { TopicChips } from "./topic-chips"

type BookBrowserProps = {
  topics: ReadonlyArray<Topic>
}

/**
 * Topic-filtered list of every book, grouped by topic. Search lives in the
 * header and the filter is shared with the 3D stage. It renders the full list
 * on the server, so the page is crawlable and works without JS.
 */
export function BookBrowser({ topics }: BookBrowserProps) {
  const { books, query, topic, setTopic, visible } = useBooks()
  const counts = useMemo(() => countByTopic(books), [books])
  const sections = topics
    .map((t) => ({ topic: t, books: visible.filter((b) => b.topic === t.id) }))
    .filter((s) => s.books.length > 0)

  return (
    <div>
      <TopicChips topics={topics} counts={counts} total={books.length} selected={topic} onSelect={setTopic} />

      <p className="mt-6 font-mono text-xs text-muted-foreground" aria-live="polite">
        {visible.length === books.length ? `${books.length} books` : `${visible.length} of ${books.length} books`}
      </p>

      {sections.length === 0 ? (
        <p role="status" className="mt-10 rounded-md border border-dashed border-border p-10 text-center text-muted-foreground">
          {query.trim() === ""
            ? "No books in this topic yet."
            : <>No books match &ldquo;{query.trim()}&rdquo;. Try a title, an author, or a topic (search is at the top of the page).</>}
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
