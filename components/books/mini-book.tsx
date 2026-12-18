"use client"

import { useEffect, useState, type CSSProperties } from "react"
import Image from "next/image"
import { topicById } from "./content"
import { useShelf } from "./shelf-context"

const FLIP_EVERY_MS = 2600

/**
 * A tiny book set inline in the headline. It flips through the featured covers
 * and shuffles the shelf when pressed. Not rendered under reduced motion.
 */
export function MiniBook() {
  const { books, reducedMotion, shuffle } = useShelf()
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (reducedMotion || books.length < 2) return
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") setIndex((i) => (i + 1) % books.length)
    }, FLIP_EVERY_MS)
    return () => clearInterval(timer)
  }, [reducedMotion, books.length])

  if (reducedMotion || books.length === 0) return null
  const book = books[index % books.length]

  return (
    <button
      type="button"
      className="mini-book pointer-events-auto"
      aria-label="Shuffle the shelf"
      title="Shuffle the shelf"
      onClick={() => {
        shuffle()
        setIndex((i) => (i + 1) % books.length)
      }}
    >
      <span key={book.slug} className="mini-book-cover" style={{ "--topic": topicById(book.topic).color } as CSSProperties}>
        {book.cover && <Image src={book.cover} alt="" fill sizes="48px" />}
      </span>
    </button>
  )
}
