"use client"

import "./shelf.css"
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from "react"
import type { ShelfEngine } from "@/lib/books/shelf/engine"
import { Book3D } from "./book-3d"
import { topicById, type Book } from "./content"
import { ShelfContext, type ShelfControls } from "./shelf-context"
import { useReducedMotion } from "./use-reduced-motion"
import { useShelfGestures } from "./use-shelf-gestures"
import { useShelfLoop, type ShelfLiveInputs } from "./use-shelf-loop"
import { useToastMessage } from "./use-toast-message"

type ShelfHeroProps = {
  books: ReadonlyArray<Book>
  /** Server-rendered headline copy, centered inside the orbit. */
  children: ReactNode
  /** Corner counter, bottom right (e.g. "64 books · 6 topics"); hidden on phones. */
  counter: string
}

const THROW_TOASTS = ["Nice throw.", "Whoosh.", "That one flew.", "Easy, it's a hardcover.", "Boomerang book."]
const SHUFFLE_TOASTS = ["Shuffled.", "Fresh order.", "Shelf remixed.", "New lineup."]
const HINT = "Drag to throw · Scroll to spin · Click to open"
const HINT_REDUCED = "Click a book to find it below"

/**
 * Full-viewport hero: featured books orbit the headline as CSS 3D hardcovers.
 * Books can be dragged and thrown; scrolling or dragging empty space spins the
 * ring. Clicking a book scrolls to its card in the list below (the focus view
 * replaces this in #44).
 */
export function ShelfHero({ books, children, counter }: ShelfHeroProps) {
  const reducedMotion = useReducedMotion()
  const heroRef = useRef<HTMLElement>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)
  const slotRefs = useRef<Array<HTMLElement | null>>([])
  const bookRefs = useRef<Array<HTMLElement | null>>([])
  const shadowRefs = useRef<Array<HTMLElement | null>>([])
  const inputsRef = useRef<ShelfLiveInputs>({ pointer: null, hovered: null, drag: null })
  const engineRef = useRef<ShelfEngine | null>(null)
  const toastCount = useRef(0)
  const [hovered, setHovered] = useState<number | null>(null)
  const [pointerInside, setPointerInside] = useState(false)
  const [toast, showToast] = useToastMessage()

  useShelfLoop({ count: books.length, reducedMotion, heroRef, slotRefs, bookRefs, shadowRefs, inputsRef, engineRef })

  const pick = useCallback((list: ReadonlyArray<string>) => list[toastCount.current++ % list.length], [])
  const gestures = useShelfGestures({
    heroRef,
    inputsRef,
    engineRef,
    reducedMotion,
    onThrow: () => showToast(pick(THROW_TOASTS)),
  })

  const shuffle = useCallback(() => {
    if (reducedMotion) return
    engineRef.current?.shuffle()
    showToast(pick(SHUFFLE_TOASTS))
  }, [reducedMotion, showToast, pick])

  const controls = useMemo<ShelfControls>(() => ({ books, reducedMotion, shuffle }), [books, reducedMotion, shuffle])

  // A scroll under a still cursor would leave a stale pointer; drop it until the next move.
  useEffect(() => {
    const onScroll = () => {
      if (!inputsRef.current.pointer) return
      inputsRef.current = { ...inputsRef.current, pointer: null }
      setPointerInside(false)
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const setHover = (index: number | null) => {
    if (inputsRef.current.drag) return
    inputsRef.current = { ...inputsRef.current, hovered: index }
    setHovered(index)
  }

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    gestures.onDragMove(event)
    const rect = event.currentTarget.getBoundingClientRect()
    const pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top }
    inputsRef.current = { ...inputsRef.current, pointer }
    if (tooltipRef.current) tooltipRef.current.style.transform = `translate(${pointer.x + 16}px, ${pointer.y + 18}px)`
    if (!pointerInside) setPointerInside(true)
  }

  const onPointerLeave = () => {
    inputsRef.current = { ...inputsRef.current, pointer: null, hovered: null }
    setPointerInside(false)
    setHovered(null)
  }

  const openBook = (book: Book) => {
    if (!gestures.allowClick()) return
    const card = document.getElementById(`card-${book.slug}`)
    const target = card ?? document.getElementById("all-books")
    target?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" })
    card?.focus({ preventScroll: true })
  }

  const hoveredBook = hovered === null ? null : books[hovered]

  return (
    <ShelfContext.Provider value={controls}>
      <section
        ref={heroRef}
        aria-label="Featured books"
        data-layout={reducedMotion ? "grid" : "orbit"}
        data-dragging={gestures.dragging}
        className="shelf-hero relative h-[100svh] min-h-[620px] overflow-hidden"
        onPointerDown={gestures.onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={gestures.onPointerUp}
        onPointerCancel={gestures.onPointerCancel}
        onPointerLeave={onPointerLeave}
      >
        <div aria-hidden="true" className="shelf-dots absolute inset-0" />

        {/* Copy comes first in the DOM so its CTA is the first tab stop; z-10 keeps it above the books. */}
        <div className="shelf-copy pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center">
          {children}
        </div>

        <div className="shelf-stage absolute inset-0">
          {books.map((book, i) => (
            <div key={book.slug} className="shelf-slot" ref={(el) => { slotRefs.current[i] = el }}>
              <div aria-hidden="true" className="shelf-shadow" ref={(el) => { shadowRefs.current[i] = el }} />
              <Book3D
                book={book}
                topic={topicById(book.topic)}
                index={i}
                eager={i < 6}
                ref={(el) => { bookRefs.current[i] = el }}
                onClick={() => openBook(book)}
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
              />
            </div>
          ))}
        </div>

        <p className="pointer-events-none absolute bottom-6 left-6 z-10 hidden font-mono text-xs text-muted-foreground md:block">
          {reducedMotion ? HINT_REDUCED : HINT}
        </p>
        <p className="pointer-events-none absolute right-6 bottom-6 z-10 hidden font-mono text-xs text-muted-foreground md:block">
          {counter}
        </p>

        <div role="status" aria-live="polite" className="shelf-toast" data-show={toast !== null}>
          {toast && <span key={toast.id}>{toast.text}</span>}
        </div>

        <div
          ref={tooltipRef}
          aria-hidden="true"
          className="shelf-tooltip"
          data-show={hoveredBook !== null && pointerInside && !reducedMotion && !gestures.dragging}
        >
          {hoveredBook && (
            <>
              <strong className="font-semibold">{hoveredBook.title}</strong>
              <span className="opacity-70"> · {hoveredBook.author}</span>
            </>
          )}
        </div>
      </section>
    </ShelfContext.Provider>
  )
}
