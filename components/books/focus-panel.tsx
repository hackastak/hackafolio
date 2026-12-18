"use client"

import { useEffect, useId, useRef, type CSSProperties, type KeyboardEvent } from "react"
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { bookLink, type Book, type Topic } from "./content"

type FocusPanelProps = {
  book: Book
  topic: Topic
  /** 1-based place of this book in the current filtered list, and that list's length. */
  position: number
  total: number
  coverOpen: boolean
  onToggleCover: () => void
  onPrev: () => void
  onNext: () => void
  onClose: () => void
}

const button =
  "inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"

/**
 * Side panel for the open book: topic, title, author, meta row, blurb, and
 * Hunter's Why when there is one. A modal dialog: focus moves in on open and
 * Tab stays inside it until it closes.
 */
export function FocusPanel({ book, topic, position, total, coverOpen, onToggleCover, onPrev, onNext, onClose }: FocusPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const titleId = useId()

  // Move focus to the title on open and whenever the book changes, so a screen reader announces it.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true })
  }, [book.slug])

  const trapTab = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab" || !panelRef.current) return
    const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"))
    if (items.length === 0) return
    const first = items[0]
    const last = items[items.length - 1]
    if (event.shiftKey && (document.activeElement === first || document.activeElement === titleRef.current)) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="shelf-panel"
      style={{ "--topic": topic.color } as CSSProperties}
      onKeyDown={trapTab}
    >
      <div className="flex items-center justify-between gap-4">
        <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider" style={{ color: topic.color }}>
          <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ backgroundColor: topic.color }} />
          {topic.label}
        </span>
        <button type="button" onClick={onClose} aria-label="Close book" className={cn(button, "h-9 w-9 justify-center px-0 text-muted-foreground hover:bg-muted hover:text-foreground")}>
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>

      <h2 ref={titleRef} id={titleId} tabIndex={-1} className="mt-4 text-[clamp(1.5rem,2.6vw,2.25rem)] leading-tight font-semibold tracking-tight text-foreground focus:outline-none">
        {book.title}
      </h2>
      <p className="mt-2 text-muted-foreground">by {book.author}</p>
      <p className="mt-4 font-mono text-xs text-muted-foreground">
        {position} of {total}
        {book.featured && <> · featured</>}
        {book.why && <> · Hunter&apos;s take inside</>}
      </p>

      <p className="mt-5 leading-relaxed text-foreground/90">{book.blurb}</p>
      {book.why && (
        <blockquote className="mt-5 border-l-2 pl-4" style={{ borderColor: topic.color }}>
          <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Why I recommend it</p>
          <p className="mt-2 italic leading-relaxed text-foreground">{book.why}</p>
        </blockquote>
      )}

      <div className="mt-7 flex flex-wrap gap-3">
        <button type="button" aria-pressed={coverOpen} onClick={onToggleCover} className={cn(button, "bg-primary text-primary-foreground hover:bg-primary/90")}>
          <BookOpen aria-hidden="true" className="h-4 w-4" />
          My take
        </button>
        <a href={bookLink(book)} target="_blank" rel="noopener noreferrer" className={cn(button, "border border-border text-foreground hover:bg-muted")}>
          Get the book
          <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>

      <div className="mt-7 flex items-center justify-between border-t border-border pt-4">
        <button type="button" onClick={onPrev} className={cn(button, "px-3 text-muted-foreground hover:text-foreground")}>
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Previous<span className="sr-only"> book</span>
        </button>
        <span aria-hidden="true" className="font-mono text-xs text-muted-foreground">
          &larr; &rarr; keys · Esc
        </span>
        <button type="button" onClick={onNext} className={cn(button, "px-3 text-muted-foreground hover:text-foreground")}>
          Next<span className="sr-only"> book</span>
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
