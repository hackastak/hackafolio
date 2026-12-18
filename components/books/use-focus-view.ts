"use client"

import { useCallback, useEffect, useState } from "react"
import type { Book } from "./content"
import { useBooks } from "./books-state"

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))

type FocusViewOptions = {
  books: ReadonlyArray<Book>
  /** Where focus goes on close: the book's own button if it is still on the stage, else null. */
  returnTarget: (index: number) => HTMLElement | null
}

/**
 * Focus view behavior: which book is open, the "My take" cover toggle,
 * prev/next through the filtered list, Esc and arrow keys, scroll lock, and
 * moving keyboard focus back when it closes.
 */
export function useFocusView({ books, returnTarget }: FocusViewOptions) {
  const { focused, openBook, closeBook, takeOpener, visible } = useBooks()
  const [coverOpen, setCoverOpen] = useState(true)
  const index = focused === null ? null : books.findIndex((book) => book.slug === focused)
  const focusIndex = index === null || index < 0 ? null : index

  const open = useCallback(
    (slug: string) => {
      setCoverOpen(true)
      openBook(slug)
    },
    [openBook],
  )

  const close = useCallback(() => {
    const target = focusIndex === null ? null : returnTarget(focusIndex)
    const opener = takeOpener()
    closeBook()
    ;(target ?? opener)?.focus({ preventScroll: true })
  }, [focusIndex, returnTarget, takeOpener, closeBook])

  const step = useCallback(
    (delta: number) => {
      if (focused === null || visible.length === 0) return
      const at = visible.findIndex((book) => book.slug === focused)
      const next = visible[(Math.max(at, 0) + delta + visible.length) % visible.length]
      setCoverOpen(true)
      openBook(next.slug)
    },
    [focused, visible, openBook],
  )

  // Opening from anywhere (search, a scrolled-down grid) jumps to the stage, and the page stops scrolling.
  const isOpen = focusIndex !== null
  useEffect(() => {
    if (!isOpen) return
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: "auto" })
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = "hidden"
    return () => {
      root.style.overflow = previous
    }
  }, [isOpen])

  useEffect(() => {
    if (focusIndex === null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (isTyping(event.target)) return
        event.preventDefault()
        close()
      } else if ((event.key === "ArrowLeft" || event.key === "ArrowRight") && !isTyping(event.target)) {
        event.preventDefault()
        step(event.key === "ArrowLeft" ? -1 : 1)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [focusIndex, close, step])

  const position = focused === null ? 0 : visible.findIndex((book) => book.slug === focused) + 1

  return {
    focusIndex,
    coverOpen,
    toggleCover: () => setCoverOpen((value) => !value),
    open,
    close,
    prev: () => step(-1),
    next: () => step(1),
    position,
    total: visible.length,
  }
}
