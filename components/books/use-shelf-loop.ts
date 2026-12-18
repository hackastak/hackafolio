"use client"

import { useEffect, type RefObject } from "react"
import { createShelfEngine, gridHeight, measureStage, type Pose, type ShelfEngine, type ShelfInputs, type Stage } from "@/lib/books/shelf/engine"

export type ShelfLiveInputs = Omit<ShelfInputs, "stage" | "reducedMotion">

type ShelfLoopOptions = {
  /** Which books may orbit first; one entry per book. */
  featured: ReadonlyArray<boolean>
  reducedMotion: boolean
  heroRef: RefObject<HTMLElement | null>
  /** Viewport-sized box inside the hero; the stage is measured from it, since the hero grows in grid mode. */
  sizerRef: RefObject<HTMLElement | null>
  /** Flat wrapper per book: carries opacity and z-index so the 3D book itself is never flattened. */
  slotRefs: RefObject<Array<HTMLElement | null>>
  bookRefs: RefObject<Array<HTMLElement | null>>
  shadowRefs: RefObject<Array<HTMLElement | null>>
  /** Read every frame; update it from event handlers, never through React state. */
  inputsRef: RefObject<ShelfLiveInputs>
  /** Set to the live engine so gestures can spin and shuffle it; null while unmounted. */
  engineRef: RefObject<ShelfEngine | null>
  /** Set to a function that paints again; needed after input changes when the loop is idle (reduced motion). */
  wakeRef: RefObject<() => void>
}

/** Below this opacity a book is hidden outright, so it can't be clicked or tabbed to. */
const HIDDEN_BELOW = 0.02

function paintSlot(el: HTMLElement, p: Pose) {
  el.style.opacity = String(Math.max(0, Math.min(1, p.o)))
  el.style.zIndex = String(1000 + Math.round(p.z * 10))
  el.style.visibility = p.o < HIDDEN_BELOW ? "hidden" : ""
}

function paintBook(el: HTMLElement, p: Pose, stage: Stage) {
  const { bookWidth: BW, bookHeight: BH } = stage
  el.style.transform =
    `translate3d(${p.x - BW / 2}px, ${p.y - BH / 2}px, ${p.z}px) ` +
    `rotateZ(${p.rz}deg) rotateX(${p.rx}deg) rotateY(${p.ry}deg) scale(${p.s})`
  el.style.setProperty("--open", p.open.toFixed(4))
  el.style.setProperty("--gx", `${(p.ry * 3).toFixed(1)}%`)
}

function paintShadow(el: HTMLElement, p: Pose, stage: Stage) {
  const lift = Math.max(0, Math.min(1, p.z / 120))
  const x = p.x - stage.bookWidth * 0.45 + lift * 14
  const y = p.y + stage.bookHeight * 0.42 * p.s + lift * 34
  el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${p.s * (1 - lift * 0.2)})`
  el.style.opacity = String(Math.max(0, 0.55 - lift * 0.3))
}

const activeCount = (inputs: ShelfLiveInputs, count: number) =>
  inputs.active ? inputs.active.filter(Boolean).length : count

/**
 * Runs the shelf engine in one requestAnimationFrame loop and writes poses
 * straight to the DOM. No React state changes per frame. Pauses while the
 * hero is off screen. Under reduced motion it paints on demand (mount,
 * resize, wake) instead of looping. In grid mode it grows the hero to fit.
 */
export function useShelfLoop(options: ShelfLoopOptions) {
  const { featured, reducedMotion, heroRef, sizerRef, slotRefs, bookRefs, shadowRefs, inputsRef, engineRef, wakeRef } = options

  useEffect(() => {
    const hero = heroRef.current
    const sizer = sizerRef.current
    if (!hero || !sizer) return

    const count = featured.length
    const engine = createShelfEngine(count, featured)
    engineRef.current = engine
    let stage = measureStage(sizer.clientWidth, sizer.clientHeight)
    let raf = 0
    let last = 0
    let visible = false
    let height = 0

    const fitHeight = (inputs: ShelfLiveInputs) => {
      const grid = reducedMotion || inputs.layout === "grid"
      const wanted = grid ? gridHeight(stage, activeCount(inputs, count)) : stage.height
      if (wanted === height) return
      height = wanted
      hero.style.height = wanted > stage.height ? `${wanted}px` : ""
    }

    const frame = (now: number) => {
      const dt = last ? (now - last) / 1000 : 1 / 60
      last = now
      const inputs = inputsRef.current
      fitHeight(inputs)
      const poses = engine.tick(dt, { stage, reducedMotion, ...inputs })
      poses.forEach((pose, i) => {
        const slot = slotRefs.current[i]
        const book = bookRefs.current[i]
        const shadow = shadowRefs.current[i]
        if (slot) paintSlot(slot, pose)
        // Hidden books (filtered out, off the ring, or flown out) skip the 3D writes; most of the 64 are hidden in orbit.
        if (pose.o < HIDDEN_BELOW) return
        if (book) paintBook(book, pose, stage)
        if (shadow) paintShadow(shadow, pose, stage)
      })
      raf = reducedMotion ? 0 : requestAnimationFrame(frame)
    }

    const start = () => {
      if (raf) return
      last = 0
      raf = requestAnimationFrame(frame)
    }
    const stop = () => {
      cancelAnimationFrame(raf)
      raf = 0
    }

    const applySize = () => {
      stage = measureStage(sizer.clientWidth, sizer.clientHeight)
      hero.style.setProperty("--bw", `${stage.bookWidth}px`)
      hero.style.setProperty("--bh", `${stage.bookHeight}px`)
      hero.style.setProperty("--d", `${stage.bookDepth}px`)
      hero.style.setProperty("--H", `${stage.height}px`)
      height = 0
      if (visible) start()
    }

    wakeRef.current = () => {
      if (visible) start()
    }
    applySize()
    const resize = new ResizeObserver(applySize)
    resize.observe(sizer)
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
      else stop()
    })
    visibility.observe(hero)

    return () => {
      stop()
      engineRef.current = null
      wakeRef.current = () => {}
      resize.disconnect()
      visibility.disconnect()
    }
  }, [featured, reducedMotion, heroRef, sizerRef, slotRefs, bookRefs, shadowRefs, inputsRef, engineRef, wakeRef])
}
