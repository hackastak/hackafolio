import { createRing, type Ring } from "./ring"
import type { Pose } from "./spring"

export type Stage = Readonly<{
  width: number
  height: number
  bookWidth: number
  bookHeight: number
  bookDepth: number
  narrow: boolean
}>

export type Pointer = Readonly<{ x: number; y: number }>

const NARROW_MAX = 760
/** Base tilt per book (deg), cycled when there are more than 12 books. */
const TILTS = [-16, 12, -8, 15, -13, 9, -18, 11, -6, 17, -12, 7]

export function bookSize(viewportWidth: number) {
  const width =
    viewportWidth < NARROW_MAX
      ? Math.min(0.3 * viewportWidth, 140)
      : Math.min(230, Math.max(130, 0.128 * viewportWidth))
  return { width, height: width * 1.327, depth: width * 0.085 }
}

export function measureStage(width: number, height: number): Stage {
  const book = bookSize(width)
  return { width, height, bookWidth: book.width, bookHeight: book.height, bookDepth: book.depth, narrow: width < NARROW_MAX }
}

export function ringFor(stage: Stage): Ring {
  const { width: W, height: H, bookWidth: BW, bookHeight: BH } = stage
  // Keep the complete hardcover inside the stage, including parallax, bob,
  // hover scale, and the book's half-width/height. The ring itself is a smooth
  // ellipse; header clearance comes from its size rather than bending its path.
  const marginX = 0.6 * BW + 30
  const marginY = 0.6 * BH + 24
  return createRing({
    cx: W / 2,
    cy: H / 2,
    rx: Math.max(0, W / 2 - marginX),
    ry: Math.max(0, H / 2 - marginY),
    exponent: 1,
  })
}

export const seedOf = (i: number) => Math.sin(i * 91.7) * 0.5 + 0.5
export const tiltOf = (i: number) => TILTS[i % TILTS.length]

/** Hidden, tiny, at the headline: where every book starts before the intro burst. */
export function introPose(stage: Stage): Pose {
  return { x: stage.width / 2, y: stage.height / 2, z: 0, rx: 0, ry: 0, rz: 0, s: 0.15, o: 0, open: 0 }
}

type OrbitContext = Readonly<{
  stage: Stage
  ring: Ring
  index: number
  /** Ring slot this book sits in; differs from `index` after a shuffle. */
  slot: number
  /** Extra tilt (deg) on top of the base tilt, set by a shuffle. */
  tiltOffset: number
  count: number
  phase: number
  time: number
  pointer: Pointer | null
  hovered: boolean
}>

/** Target pose for one book in the orbit: ring slot, parallax, bob, tilt, repel, and hover. */
export function orbitPose({ stage, ring, index, slot, tiltOffset, count, phase, time, pointer, hovered }: OrbitContext): Pose {
  const { width: W, height: H, bookWidth: BW } = stage
  const seed = seedOf(index)
  const home = ring.pointAt(phase / (2 * Math.PI) + slot / count)
  let { x, y } = home
  let s = 1

  const mx = pointer ? pointer.x / W : 0.5
  const my = pointer ? pointer.y / H : 0.5
  const depth = 0.6 + seed * 0.8
  x += (mx - 0.5) * -38 * depth
  y += (my - 0.5) * -26 * depth + Math.sin(time * 0.7 + index * 1.7) * 5

  // Cursor repel, measured from the book's current target (after parallax and bob). A hovered book stays put.
  if (pointer && !hovered) {
    const ex = x - pointer.x
    const ey = y - pointer.y
    const d = Math.hypot(ex, ey)
    const radius = 1.25 * BW
    if (d > 0 && d < radius) {
      const push = (1 - d / radius) * 0.35 * BW
      x += (ex / d) * push
      y += (ey / d) * push
    }
  }

  const rz = tiltOf(index) + tiltOffset + Math.sin(time * 0.5 + index * 1.3) * 2
  return {
    x,
    y,
    z: hovered ? 70 : 0,
    rx: (my - 0.5) * -16,
    ry: (mx - 0.5) * 22,
    rz: hovered ? rz * 0.45 : rz,
    s: hovered ? s * 1.07 : s,
    o: 1,
    open: hovered ? 0.06 : 0,
  }
}

export type Layout = "orbit" | "grid"

const GRID_MAX_SCALE = 0.78
const GRID_MIN_SCALE = 0.5
/** Top edge of the first grid row, as a fraction of the stage height (clears the shrunk headline and the controls). */
const GRID_TOP = 0.5

type GridMetrics = { cols: number; rows: number; s: number; cellW: number; cellH: number; top: number; height: number }

function gridMetrics(stage: Stage, count: number): GridMetrics {
  const { width: W, height: H, bookWidth: BW, bookHeight: BH, narrow } = stage
  const cols = narrow ? 3 : 6
  const rows = Math.max(1, Math.ceil(count / cols))
  const fit = Math.min(GRID_MAX_SCALE, (0.24 * H) / BH, (0.6 * H) / (rows * BH * 1.15))
  const s = Math.min(Math.max(fit, GRID_MIN_SCALE), (0.94 * W) / (cols * BW * 1.25))
  const cellW = BW * s * 1.25
  const cellH = BH * s * 1.15
  // Center the rows around 66% of the stage, but never above the headline and controls.
  const top = Math.max(0.66 * H - ((rows - 1) * cellH) / 2, GRID_TOP * H + (BH * s) / 2)
  const bottom = top + (rows - 1) * cellH + (BH * s) / 2
  const height = bottom <= 0.96 * H ? H : Math.ceil(bottom + 0.08 * H)
  return { cols, rows, s, cellW, cellH, top, height }
}

/** Stage height the grid needs for `count` books: the viewport, or taller when the rows overflow it. */
export function gridHeight(stage: Stage, count: number): number {
  return gridMetrics(stage, count).height
}

/** Centered grid of `count` books, 6 columns (3 on phones), in the lower part of the stage. */
export function gridPoses(stage: Stage, count: number): Pose[] {
  const { cols, s, cellW, cellH, top } = gridMetrics(stage, count)
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / cols)
    const inRow = Math.min(cols, count - row * cols)
    const col = i % cols
    return { x: stage.width / 2 + (col - (inRow - 1) / 2) * cellW, y: top + row * cellH, z: 0, rx: 0, ry: 0, rz: 0, s, o: 1, open: 0 }
  })
}

/** Where a filtered-out (or off-ring) book goes: straight down past `floor`, spun and faded. */
export function fallenPose(stage: Stage, index: number, x: number, floor: number): Pose {
  const spin = seedOf(index) > 0.5 ? 1 : -1
  return { x, y: floor + stage.bookHeight, z: 0, rx: 25, ry: 0, rz: tiltOf(index) + spin * 75, s: 0.85, o: 0, open: 0 }
}

/**
 * The opened book: left of center and large on wide screens (the panel sits to
 * its right), top center on phones (the panel sits below). `open` is the cover
 * amount, 0 to 1.
 */
export function focusPose(stage: Stage, open: number): Pose {
  const { width: W, height: H, bookHeight: BH, narrow } = stage
  const s = narrow ? Math.min(1.15, (0.34 * H) / BH) : Math.min(1.5, (0.55 * H) / BH)
  const x = narrow ? W / 2 : 0.34 * W
  const y = narrow ? 0.29 * H : 0.52 * H
  return { x, y, z: 120, rx: 0, ry: -8 * (1 - open), rz: -2 * (1 - open), s, o: 1, open }
}

/** Where the other books go while one is open: straight out from the center, past the edge, faded. */
export function outwardPose(stage: Stage, index: number, from: Pose): Pose {
  const { width: W, height: H } = stage
  const dx = from.x - W / 2
  const dy = from.y - H / 2
  const angle = Math.hypot(dx, dy) > 1 ? Math.atan2(dy, dx) : seedOf(index) * 2 * Math.PI
  const reach = 0.75 * Math.hypot(W, H)
  return {
    x: W / 2 + Math.cos(angle) * reach,
    y: H / 2 + Math.sin(angle) * reach,
    z: 0,
    rx: 0,
    ry: 0,
    rz: tiltOf(index) * 2,
    s: 0.8,
    o: 0,
    open: 0,
  }
}
