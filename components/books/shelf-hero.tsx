"use client"

import "./shelf.css"
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from "react"
import type { ShelfEngine } from "@/lib/books/shelf/engine"
import { countByTopic } from "@/lib/books/filter"
import { Book3D } from "./book-3d"
import { useBooks } from "./books-state"
import { topicById, topics, type Book } from "./content"
import { FocusPanel } from "./focus-panel"
import { LayoutSwitch } from "./layout-switch"
import { ShelfContext, type ShelfControls } from "./shelf-context"
import { TopicChips } from "./topic-chips"
import { useFocusView } from "./use-focus-view"
import { useOnScreen } from "./use-on-screen"
import { useReducedMotion } from "./use-reduced-motion"
import { useShelfGestures } from "./use-shelf-gestures"
import { useShelfLoop, type ShelfLiveInputs } from "./use-shelf-loop"
import { useToastMessage } from "./use-toast-message"

type ShelfHeroProps = {
  /** Every book; those marked `featured` get first claim on the orbit. */
  books: ReadonlyArray<Book>
  /** Server-rendered headline copy, centered inside the orbit. */
  children: ReactNode
  /** Corner counter, bottom right (e.g. "64 books · 6 topics"); hidden on phones. */
  counter: string
}

const THROW_TOASTS = ["Nice throw.", "Whoosh.", "That one flew.", "Easy, it's a hardcover.", "Boomerang book."]
const SHUFFLE_TOASTS = ["Shuffled.", "Fresh order.", "Shelf remixed.", "New lineup."]
const HINT = "Drag to throw · Scroll to spin · Click to open"
const HINT_GRID = "Drag to throw · Click to open"
const HINT_REDUCED = "Click a book to open it"

/**
 * Full-viewport hero: featured books orbit the headline as CSS 3D hardcovers.
 * Books can be dragged and thrown; scrolling or dragging empty space spins the
 * ring. The Orbit/Grid switch morphs the stage into a grid of every book, and
 * the topic chips and header search filter it. Clicking a book opens it in
 * the focus view.
 */
export function ShelfHero({ books, children, counter }: ShelfHeroProps) {
  const reducedMotion = useReducedMotion()
  const { visible, layout, topic, setTopic } = useBooks()
  const heroRef = useRef<HTMLElement>(null)
  const sizerRef = useRef<HTMLDivElement>(null)
  const wakeRef = useRef<() => void>(() => {})
  const tooltipRef = useRef<HTMLDivElement>(null)
  const slotRefs = useRef<Array<HTMLElement | null>>([])
  const bookRefs = useRef<Array<HTMLElement | null>>([])
  const shadowRefs = useRef<Array<HTMLElement | null>>([])
  const inputsRef = useRef<ShelfLiveInputs>({ pointer: null, hovered: null, drag: null, layout: "orbit", active: null, focus: null })
  const engineRef = useRef<ShelfEngine | null>(null)
  const toastCount = useRef(0)
  const [hovered, setHovered] = useState<number | null>(null)
  const [pointerInside, setPointerInside] = useState(false)
  const [toast, showToast] = useToastMessage()
  const onScreen = useOnScreen(heroRef)

  const featured = useMemo(() => books.map((book) => book.featured === true), [books])
  const featuredBooks = useMemo(() => books.filter((book) => book.featured), [books])
  const counts = useMemo(() => countByTopic(books), [books])
  const effectiveLayout = reducedMotion ? "grid" : layout

  const returnTarget = useCallback(
    (index: number) => {
      const { layout: current, active } = inputsRef.current
      const onStage = engineRef.current?.isOnStage(index, reducedMotion ? "grid" : current, active) ?? false
      return onStage ? bookRefs.current[index] : null
    },
    [reducedMotion],
  )
  const focus = useFocusView({ books, returnTarget })
  const focusedBook = focus.focusIndex === null ? null : books[focus.focusIndex]

  useShelfLoop({ featured, reducedMotion, heroRef, sizerRef, slotRefs, bookRefs, shadowRefs, inputsRef, engineRef, wakeRef })

  // Feed the filter, layout, and focus to the loop. `active` is null when nothing is filtered out.
  const { focusIndex, coverOpen } = focus
  useEffect(() => {
    const shown = new Set(visible.map((book) => book.slug))
    const active = shown.size === books.length ? null : books.map((book) => shown.has(book.slug))
    const focusInput = focusIndex === null ? null : { index: focusIndex, open: coverOpen }
    inputsRef.current = { ...inputsRef.current, layout, active, focus: focusInput, hovered: focusInput ? null : inputsRef.current.hovered }
    wakeRef.current()
  }, [visible, layout, books, focusIndex, coverOpen])

  const pick = useCallback((list: ReadonlyArray<string>) => list[toastCount.current++ % list.length], [])
  const gestures = useShelfGestures({
    heroRef,
    inputsRef,
    engineRef,
    disabled: reducedMotion || focusIndex !== null,
    onThrow: () => showToast(pick(THROW_TOASTS)),
  })

  const shuffle = useCallback(() => {
    if (reducedMotion) return
    engineRef.current?.shuffle()
    showToast(pick(SHUFFLE_TOASTS))
  }, [reducedMotion, showToast, pick])

  const controls = useMemo<ShelfControls>(
    () => ({ books: featuredBooks, reducedMotion, shuffle }),
    [featuredBooks, reducedMotion, shuffle],
  )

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

  const openBook = (book: Book, index: number) => {
    if (index === focusIndex) focus.toggleCover()
    else if (gestures.allowClick()) focus.open(book.slug)
  }

  const hoveredBook = hovered === null ? null : books[hovered]

  return (
    <ShelfContext.Provider value={controls}>
      <section
        ref={heroRef}
        aria-label="Bookshelf"
        data-layout={effectiveLayout}
        data-dragging={gestures.dragging}
        data-focus={focusIndex !== null}
        data-onscreen={onScreen}
        className="shelf-hero relative isolate h-[100svh] min-h-[620px] overflow-hidden"
        onPointerDown={gestures.onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={gestures.onPointerUp}
        onPointerCancel={gestures.onPointerCancel}
        onPointerLeave={onPointerLeave}
      >
        <div aria-hidden="true" className="shelf-dots absolute inset-0" />
        <div ref={sizerRef} aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[100svh] min-h-[620px]" />

        {/* Copy comes first in the DOM so its CTA is the first tab stop; z-10 keeps it above the books. */}
        <div className="shelf-copy pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-col items-center justify-center px-6 text-center">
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
                eager={book.featured === true}
                ref={(el) => { bookRefs.current[i] = el }}
                onClick={() => openBook(book, i)}
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
              />
            </div>
          ))}
        </div>

        <p className="shelf-corner pointer-events-none absolute top-20 left-6 z-10 font-mono text-xs text-muted-foreground">
          {reducedMotion ? HINT_REDUCED : effectiveLayout === "grid" ? HINT_GRID : HINT}
        </p>
        <p className="shelf-corner pointer-events-none absolute top-20 right-6 z-10 font-mono text-xs text-muted-foreground">
          {counter}
        </p>

        {visible.length === 0 && (
          <p role="status" className="shelf-empty absolute inset-x-0 z-10 px-6 text-center text-muted-foreground">
            No books match. Try another topic or search.
          </p>
        )}

        <div className="shelf-controls absolute inset-x-0 z-20 flex flex-col items-center gap-3 px-4">
          <TopicChips
            topics={topics}
            counts={counts}
            total={books.length}
            selected={topic}
            onSelect={setTopic}
            label="Filter the shelf by topic"
            className="shelf-chips max-w-5xl justify-center rounded-3xl bg-background/70 p-2 backdrop-blur"
          />
          {!reducedMotion && <LayoutSwitch className="shelf-switch" />}
        </div>

        {focusedBook && (
          <>
            <div aria-hidden="true" className="shelf-backdrop" onClick={focus.close} />
            <FocusPanel
              book={focusedBook}
              topic={topicById(focusedBook.topic)}
              position={focus.position}
              total={focus.total}
              coverOpen={coverOpen}
              onToggleCover={focus.toggleCover}
              onPrev={focus.prev}
              onNext={focus.next}
              onClose={focus.close}
            />
          </>
        )}

        <div role="status" aria-live="polite" className="shelf-toast" data-show={toast !== null}>
          {toast && <span key={toast.id}>{toast.text}</span>}
        </div>

        <div
          ref={tooltipRef}
          aria-hidden="true"
          className="shelf-tooltip"
          data-show={hoveredBook !== null && pointerInside && !reducedMotion && !gestures.dragging && focusIndex === null}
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
