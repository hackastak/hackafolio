"use client"

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react"
import Image from "next/image"
import { Search } from "lucide-react"
import { highlight } from "@/lib/books/highlight"
import { useBooks } from "./books-state"
import { topicById } from "./content"

const MAX_RESULTS = 8

function Highlighted({ text, query }: { text: string; query: string }) {
  return (
    <>
      {highlight(text, query).map((segment, i) =>
        segment.match ? (
          <mark key={i} className="rounded-sm bg-accent/25 text-foreground">
            {segment.text}
          </mark>
        ) : (
          <span key={i}>{segment.text}</span>
        ),
      )}
    </>
  )
}

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))

/**
 * Header search: filters the stage and list as you type, with a dropdown of
 * matches (cover thumbnail, highlighted title). Arrow keys pick, Enter opens,
 * Esc closes, and "/" focuses it from anywhere on the page.
 */
export function BookSearch() {
  const { books, query, setQuery, visible, openBook } = useBooks()
  const inputRef = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const listId = useId()

  const trimmed = query.trim()
  const results = trimmed === "" ? [] : visible.slice(0, MAX_RESULTS)
  const expanded = open && trimmed !== ""

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey || isTyping(event.target)) return
      event.preventDefault()
      inputRef.current?.focus()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const choose = (slug: string) => {
    setOpen(false)
    openBook(slug)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      if (results.length === 0) return
      setOpen(true)
      const step = event.key === "ArrowDown" ? 1 : -1
      setActive((i) => (i + step + results.length) % results.length)
    } else if (event.key === "Enter") {
      const pick = results[Math.min(active, results.length - 1)]
      if (pick) {
        event.preventDefault()
        choose(pick.slug)
      }
    } else if (event.key === "Escape") {
      if (expanded) setOpen(false)
      else setQuery("")
    }
  }

  const optionId = (i: number) => `${listId}-${i}`

  return (
    <div className="relative w-full max-w-xs">
      <label className="relative block">
        <span className="sr-only">Search books by title, author, or topic</span>
        <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={expanded && results.length > 0 ? optionId(active) : undefined}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setActive(0)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          placeholder={`Search ${books.length} books`}
          className="w-full rounded-full border border-border bg-card py-1.5 pr-9 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-search-cancel-button]:hidden"
        />
        <kbd aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded border border-border px-1.5 font-mono text-[10px] text-muted-foreground">
          /
        </kbd>
      </label>

      <p className="sr-only" aria-live="polite">
        {expanded ? (visible.length === 0 ? "No books match" : `${visible.length} ${visible.length === 1 ? "book matches" : "books match"}`) : ""}
      </p>
      <div
        className="absolute inset-x-0 top-full mt-2 overflow-hidden rounded-xl border border-border bg-card shadow-2xl max-sm:fixed max-sm:inset-x-4 max-sm:top-16"
        hidden={!expanded}
      >
        <ul id={listId} role="listbox" aria-label="Matching books" className="max-h-[60vh] overflow-y-auto py-1">
          {results.map((book, i) => (
            <li
              key={book.slug}
              id={optionId(i)}
              role="option"
              aria-selected={i === active}
              // mousedown, not click, so the input's blur doesn't close the list first.
              onMouseDown={(event) => {
                event.preventDefault()
                choose(book.slug)
              }}
              onMouseEnter={() => setActive(i)}
              className="flex cursor-pointer items-center gap-3 px-3 py-2 text-left aria-selected:bg-muted"
            >
              <span
                aria-hidden="true"
                className="relative h-10 w-[30px] shrink-0 overflow-hidden rounded-sm"
                style={{ backgroundColor: topicById(book.topic).color }}
              >
                {book.cover && <Image src={book.cover} alt="" fill sizes="30px" className="object-cover" />}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm text-foreground">
                  <Highlighted text={book.title} query={trimmed} />
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  <Highlighted text={book.author} query={trimmed} />
                </span>
              </span>
            </li>
          ))}
        </ul>
        {results.length === 0 ? (
          <p role="status" className="px-4 py-5 text-sm text-muted-foreground">
            No books match &ldquo;{trimmed}&rdquo;.
          </p>
        ) : (
          visible.length > results.length && (
            <p className="border-t border-border px-4 py-2 font-mono text-xs text-muted-foreground">
              {visible.length - results.length} more in the list below
            </p>
          )
        )}
      </div>
    </div>
  )
}
