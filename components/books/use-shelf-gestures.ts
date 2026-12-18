"use client"

import { useEffect, useRef, useState, type PointerEvent, type RefObject } from "react"
import type { ShelfEngine } from "@/lib/books/shelf/engine"
import { isDrag, throwSpeed, type Sample } from "@/lib/books/shelf/gesture"
import type { ShelfLiveInputs } from "./use-shelf-loop"

/** Pointer speed (px/s) at release that counts as a throw worth a toast. */
const THROW_TOAST_SPEED = 900
/** Ring spin (rad/s) added per px of empty-space drag, and per px of wheel delta. */
const DRAG_SPIN = 0.012
const WHEEL_SPIN = 0.004
/** A click this soon (ms) after a drag ends is the drag's own release, not a real click. */
const CLICK_GUARD_MS = 350

type Press =
  | { kind: "book"; pointerId: number; index: number; startX: number; startY: number; offsetX: number; offsetY: number; dragging: boolean; samples: Sample[] }
  | { kind: "space"; pointerId: number; startX: number; startY: number; lastX: number; dragging: boolean }

type GestureOptions = {
  heroRef: RefObject<HTMLElement | null>
  inputsRef: RefObject<ShelfLiveInputs>
  engineRef: RefObject<ShelfEngine | null>
  /** True under reduced motion or while a book is open: no drag, throw, or spin. */
  disabled: boolean
  onThrow: () => void
}

const stagePoint = (hero: HTMLElement, event: { clientX: number; clientY: number }) => {
  const rect = hero.getBoundingClientRect()
  return { x: event.clientX - rect.left, y: event.clientY - rect.top }
}

/**
 * Drag-and-throw for books, drag-to-spin on empty space, and wheel-to-spin.
 * A press that moves under 6px stays a click. Everything is off while `disabled`.
 */
export function useShelfGestures({ heroRef, inputsRef, engineRef, disabled, onThrow }: GestureOptions) {
  const press = useRef<Press | null>(null)
  const dragEndedAt = useRef(-Infinity)
  const [dragging, setDragging] = useState(false)

  useEffect(() => {
    const hero = heroRef.current
    if (!hero || disabled) return
    const onWheel = (event: WheelEvent) => {
      const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1
      const delta = Math.max(-120, Math.min(120, (event.deltaY + event.deltaX) * scale))
      engineRef.current?.spin(delta * WHEEL_SPIN)
    }
    // Passive: the page still scrolls; the ring spins along with it.
    hero.addEventListener("wheel", onWheel, { passive: true })
    return () => hero.removeEventListener("wheel", onWheel)
  }, [heroRef, engineRef, disabled])

  const setDrag = (drag: ShelfLiveInputs["drag"]) => {
    inputsRef.current = { ...inputsRef.current, drag, hovered: drag ? null : inputsRef.current.hovered }
  }

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    const hero = heroRef.current
    if (!hero || disabled || event.button !== 0) return
    const target = event.target as Element
    const { x, y } = stagePoint(hero, event)
    const book = target.closest<HTMLElement>("[data-index]")
    if (book) {
      const rect = book.getBoundingClientRect()
      const center = stagePoint(hero, { clientX: rect.left + rect.width / 2, clientY: rect.top + rect.height / 2 })
      press.current = {
        kind: "book",
        pointerId: event.pointerId,
        index: Number(book.dataset.index),
        startX: x,
        startY: y,
        offsetX: center.x - x,
        offsetY: center.y - y,
        dragging: false,
        samples: [{ x, y, t: event.timeStamp }],
      }
    } else if (!target.closest("a, button, input, select, textarea")) {
      press.current = { kind: "space", pointerId: event.pointerId, startX: x, startY: y, lastX: x, dragging: false }
    }
  }

  /** Call from the hero's pointermove. Returns true while a drag is in progress. */
  const onDragMove = (event: PointerEvent<HTMLElement>): boolean => {
    const hero = heroRef.current
    const current = press.current
    if (!hero || !current || current.pointerId !== event.pointerId) return false
    const { x, y } = stagePoint(hero, event)
    if (!current.dragging) {
      if (!isDrag(x - current.startX, y - current.startY)) return false
      hero.setPointerCapture(event.pointerId)
      if (current.kind === "book") setDragging(true)
    }
    if (current.kind === "book") {
      press.current = { ...current, dragging: true, samples: [...current.samples.slice(-8), { x, y, t: event.timeStamp }] }
      setDrag({ index: current.index, x: x + current.offsetX, y: y + current.offsetY })
    } else {
      engineRef.current?.spin((x - current.lastX) * DRAG_SPIN)
      press.current = { ...current, dragging: true, lastX: x }
    }
    return true
  }

  const end = (event: PointerEvent<HTMLElement>, cancelled: boolean) => {
    const current = press.current
    if (!current || current.pointerId !== event.pointerId) return
    press.current = null
    if (!current.dragging) return
    dragEndedAt.current = performance.now()
    if (current.kind === "book") {
      setDrag(null)
      setDragging(false)
      if (!cancelled && throwSpeed(current.samples) >= THROW_TOAST_SPEED) onThrow()
    }
  }

  /** Book click handler guard: false right after a drag, so a release never opens the book. */
  const allowClick = () => performance.now() - dragEndedAt.current > CLICK_GUARD_MS

  return {
    dragging,
    allowClick,
    onPointerDown,
    onDragMove,
    onPointerUp: (event: PointerEvent<HTMLElement>) => end(event, false),
    onPointerCancel: (event: PointerEvent<HTMLElement>) => end(event, true),
  }
}
