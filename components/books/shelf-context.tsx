"use client"

import { createContext, useContext } from "react"
import type { Book } from "./content"

export type ShelfControls = {
  books: ReadonlyArray<Book>
  reducedMotion: boolean
  /** Reorder the orbit with random tilts and show a toast. */
  shuffle: () => void
}

export const ShelfContext = createContext<ShelfControls | null>(null)

/** Shelf controls for server-rendered copy inside the hero (the headline's mini book). */
export function useShelf(): ShelfControls {
  const shelf = useContext(ShelfContext)
  if (!shelf) throw new Error("useShelf must be used inside <ShelfHero>")
  return shelf
}
