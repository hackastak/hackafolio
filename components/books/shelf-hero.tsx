"use client"

import "./shelf.css"
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react"
import { Book3D } from "./book-3d"
import { topicById, type Book } from "./content"
import { useReducedMotion } from "./use-reduced-motion"
import { useShelfLoop, type ShelfLiveInputs } from "./use-shelf-loop"

type ShelfHeroProps = {
  books: ReadonlyArray<Book>
  /** Server-rendered headline copy, centered inside the orbit. */
  children: ReactNode
  /** Corner hint, bottom left; hidden on phones. */
  hint: string
}

/**
 * Full-viewport hero: featured books orbit the headline as CSS 3D hardcovers.
 * Clicking a book scrolls to its card in the list below (the focus view
 * replaces this in #44).
 */
export function ShelfHero({ books, children, hint }: ShelfHeroProps) {
  const reducedMotion = useReducedMotion()
  const heroRef = useRef<HTMLElement>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)
  const slotRefs = useRef<Array<HTMLElement | null>>([])
  const bookRefs = useRef<Array<HTMLElement | null>>([])
  const shadowRefs = useRef<Array<HTMLElement | null>>([])
  const inputsRef = useRef<ShelfLiveInputs>({ pointer: null, hovered: null })
  const [hovered, setHovered] = useState<number | null>(null)
  const [pointerInside, setPointerInside] = useState(false)

  useShelfLoop({ count: books.length, reducedMotion, heroRef, slotRefs, bookRefs, shadowRefs, inputsRef })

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
    inputsRef.current = { ...inputsRef.current, hovered: index }
    setHovered(index)
  }

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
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
    const card = document.getElementById(`card-${book.slug}`)
    const target = card ?? document.getElementById("all-books")
    target?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" })
    card?.focus({ preventScroll: true })
  }

  const hoveredBook = hovered === null ? null : books[hovered]

  return (
    <section
      ref={heroRef}
      aria-label="Featured books"
      data-layout={reducedMotion ? "grid" : "orbit"}
      className="shelf-hero relative h-[100svh] min-h-[620px] overflow-hidden"
      onPointerMove={onPointerMove}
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
        {hint}
      </p>

      <div
        ref={tooltipRef}
        aria-hidden="true"
        className="shelf-tooltip"
        data-show={hoveredBook !== null && pointerInside && !reducedMotion}
      >
        {hoveredBook && (
          <>
            <strong className="font-semibold">{hoveredBook.title}</strong>
            <span className="opacity-70"> · {hoveredBook.author}</span>
          </>
        )}
      </div>
    </section>
  )
}
