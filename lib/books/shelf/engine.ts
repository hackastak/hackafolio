import { fallenPose, focusPose, gridHeight, outwardPose, gridPoses, introPose, orbitPose, ringFor, seedOf, tiltOf, type Layout, type Pointer, type Stage } from "./layouts"
import type { Ring } from "./ring"
import { stepBody, ZERO, type Body, type Pose } from "./spring"

export { bookSize, gridHeight, measureStage, type Layout, type Pointer, type Stage } from "./layouts"
export type { Pose } from "./spring"

/** The opened book, and whether its cover should be open ("My take"). */
export type Focus = Readonly<{ index: number; open: boolean }>

/** A book held by the pointer: `x`/`y` is where its center should be, in stage pixels. */
export type Drag = Readonly<{ index: number; x: number; y: number }>

export type ShelfInputs = Readonly<{
  stage: Stage
  /** Cursor position in stage pixels, or null when it is outside the stage. */
  pointer: Pointer | null
  hovered: number | null
  drag: Drag | null
  layout: Layout
  /** Which books pass the current topic and search filter, by index; null means all of them. */
  active: ReadonlyArray<boolean> | null
  /** The book open in the focus view, or null. Overrides the layout while set. */
  focus: Focus | null
  reducedMotion: boolean
}>

export type ShelfEngine = {
  /** Advance by `dt` seconds and return one pose per book. */
  tick: (dt: number, inputs: ShelfInputs) => ReadonlyArray<Pose>
  /** Add ring spin in rad/s (sign is direction). It decays back to the idle drift. */
  spin: (impulse: number) => void
  /** Deal the books into new ring slots with fresh random tilts and a hop. */
  shuffle: (random?: () => number) => void
  /** Whether a book has a place on the stage (on the ring or in the grid) for this layout and filter. */
  isOnStage: (index: number, layout: Layout, active: ReadonlyArray<boolean> | null) => boolean
}

const MAX_DT = 0.033
const DRIFT = 0.035 // rad/s
const SPIN_DECAY = 2.5 // 1/s
const MAX_SPIN = 6 // rad/s
const RELEASE_AT = 0.25 // s
const RELEASE_STAGGER = 0.07 // s per book
const MAX_THROW = 3200 // px/s
const LOOSE_FOR = 0.7 // s a thrown book flies on soft springs
const DRAG_LIFT = 90 // px toward the viewer
const SHUFFLE_TILT = 26 // deg, full range
const MAX_ORBIT = 12
const COVER_BEAT = 0.45 // s after focusing before the cover swings open

const clamp = (value: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, value))

/** Fisher-Yates shuffle that never returns the identity order (for n > 1). */
function deal(count: number, random: () => number): number[] {
  const order = Array.from({ length: count }, (_, i) => i)
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  if (count > 1 && order.every((slot, i) => slot === i)) return order.map((_, i) => (i + 1) % count)
  return order
}

/**
 * All shelf motion lives here, framework-free. The renderer calls `tick` once
 * per animation frame and writes the poses to the DOM.
 *
 * `featured` marks the books that get first claim on the orbit's 12 places
 * (default: all). The grid shows every active book.
 */
export function createShelfEngine(count: number, featured?: ReadonlyArray<boolean>): ShelfEngine {
  let time = 0
  let phase = 0
  let spinVelocity = 0
  let bodies: ReadonlyArray<Body> | null = null
  let ring: Ring | null = null
  let ringStage: Stage | null = null
  /** Ring order among the orbiting books; a shuffle randomizes it. */
  let rank: ReadonlyArray<number> = Array.from({ length: count }, (_, i) => i)
  let lastLayout: Layout | null = null
  let focusedIndex: number | null = null
  let focusedAt = 0
  let tiltOffsets: ReadonlyArray<number> = Array.from({ length: count }, () => 0)
  let loose: ReadonlyArray<number> = Array.from({ length: count }, () => 0)
  let held: { index: number; x: number; y: number; vx: number; vy: number } | null = null
  let pendingKick: ReadonlyArray<Partial<Pose>> | null = null

  function ringOf(stage: Stage): Ring {
    if (!ring || ringStage !== stage) {
      ring = ringFor(stage)
      ringStage = stage
    }
    return ring
  }

  /** Track the held book's position and a smoothed velocity. Returns the index released this frame, if any. */
  function trackDrag(drag: Drag | null, dt: number): number | null {
    if (drag && held && held.index === drag.index) {
      const vx = clamp((drag.x - held.x) / dt, -MAX_THROW, MAX_THROW)
      const vy = clamp((drag.y - held.y) / dt, -MAX_THROW, MAX_THROW)
      held = { index: drag.index, x: drag.x, y: drag.y, vx: 0.6 * vx + 0.4 * held.vx, vy: 0.6 * vy + 0.4 * held.vy }
      return null
    }
    const released = held ? held.index : null
    held = drag ? { index: drag.index, x: drag.x, y: drag.y, vx: 0, vy: 0 } : null
    return released
  }

  function heldBody(body: Body, target: Pose, dt: number): Body {
    if (!held) return body
    const tilted: Pose = {
      ...target,
      z: DRAG_LIFT,
      rz: target.rz + clamp(held.vx * 0.012, -35, 35),
      rx: clamp(-held.vy * 0.008, -25, 25),
      ry: clamp(held.vx * 0.006, -20, 20),
      s: 1.08,
      o: 1,
      open: 0,
    }
    const stepped = stepBody(body, tilted, dt)
    return { p: { ...stepped.p, x: held.x, y: held.y }, v: { ...stepped.v, x: held.vx, y: held.vy } }
  }

  const isFeatured = (i: number) => featured?.[i] ?? true

  /** Books on screen for this layout, in slot order. */
  function membersOf(layout: Layout, active: ShelfInputs["active"]): number[] {
    const pool = Array.from({ length: count }, (_, i) => i).filter((i) => active === null || active[i])
    if (layout === "grid") return pool
    const chosen = [...pool.filter(isFeatured), ...pool.filter((i) => !isFeatured(i))].slice(0, MAX_ORBIT)
    return chosen.sort((a, b) => rank[a] - rank[b])
  }

  function staticPoses(stage: Stage, active: ShelfInputs["active"]): Pose[] {
    const members = membersOf("grid", active)
    const grid = gridPoses(stage, members.length)
    const floor = gridHeight(stage, members.length)
    const slotOf = new Map(members.map((index, k) => [index, k]))
    return Array.from({ length: count }, (_, i) => {
      const k = slotOf.get(i)
      return k === undefined ? fallenPose(stage, i, stage.width / 2, floor) : grid[k]
    })
  }

  function layoutKick(): ReadonlyArray<Partial<Pose>> {
    return Array.from({ length: count }, (_, i) => {
      const seed = seedOf(i + 7)
      return { y: -(220 + seed * 320), rz: (seed - 0.5) * 520 + (i % 2 ? 90 : -90), s: 1.2 }
    })
  }

  function tick(rawDt: number, inputs: ShelfInputs): ReadonlyArray<Pose> {
    const { stage, pointer, hovered, drag, layout, active, focus, reducedMotion } = inputs
    if (reducedMotion) {
      const grid = staticPoses(stage, active)
      const poses = focus
        ? grid.map((p, i) => (i === focus.index ? focusPose(stage, focus.open ? 1 : 0) : { ...p, o: 0 }))
        : grid
      bodies = poses.map((p) => ({ p, v: ZERO }))
      spinVelocity = 0
      held = null
      lastLayout = layout
      return poses
    }

    const dt = Math.min(Math.max(rawDt, 0), MAX_DT)
    time += dt
    phase += (DRIFT + spinVelocity) * dt
    spinVelocity *= Math.exp(-SPIN_DECAY * dt)

    const released = dt > 0 ? trackDrag(drag, dt) : null
    if (released !== null) loose = loose.map((l, i) => (i === released ? LOOSE_FOR : l))
    loose = loose.map((l) => Math.max(0, l - dt))

    if (focus?.index !== focusedIndex) {
      focusedIndex = focus?.index ?? null
      focusedAt = time
    }
    if (lastLayout !== null && layout !== lastLayout && bodies) pendingKick = layoutKick()
    lastLayout = layout

    const members = membersOf(layout, active)
    const slotOf = new Map(members.map((index, k) => [index, k]))
    const grid = layout === "grid" ? gridPoses(stage, members.length) : null
    const floor = layout === "grid" ? gridHeight(stage, members.length) : stage.height

    const start = introPose(stage)
    const kick = pendingKick
    pendingKick = null
    const current = (bodies ?? Array.from({ length: count }, () => ({ p: start, v: ZERO }))).map((body, i) =>
      kick ? { p: body.p, v: { ...body.v, ...kick[i] } } : body,
    )
    const activeRing = ringOf(stage)

    const targetOf = (body: Body, index: number): Pose => {
      if (focus) {
        if (index !== focus.index) return outwardPose(stage, index, body.p)
        return focusPose(stage, focus.open && time - focusedAt >= COVER_BEAT ? 1 : 0)
      }
      const k = slotOf.get(index)
      if (k === undefined) return fallenPose(stage, index, body.p.x, floor)
      if (time < RELEASE_AT + k * RELEASE_STAGGER) return start
      if (grid) {
        const cell = grid[k]
        return hovered === index ? { ...cell, z: 50, s: cell.s * 1.08, open: 0.06 } : cell
      }
      return orbitPose({
        stage,
        ring: activeRing,
        index,
        slot: k,
        tiltOffset: tiltOffsets[index],
        count: members.length,
        phase,
        time,
        pointer,
        hovered: hovered === index,
      })
    }

    const next = current.map((body, index) => {
      const target = targetOf(body, index)
      if (held && held.index === index && !focus) return heldBody(body, target, dt)
      return stepBody(body, target, dt, loose[index] / LOOSE_FOR)
    })
    bodies = next
    return next.map((b) => b.p)
  }

  function spin(impulse: number) {
    spinVelocity = clamp(spinVelocity + impulse, -MAX_SPIN, MAX_SPIN)
  }

  function shuffle(random: () => number = Math.random) {
    rank = deal(count, random)
    tiltOffsets = rank.map((_, i) => (random() - 0.5) * SHUFFLE_TILT - tiltOf(i) * 0.3)
    pendingKick = rank.map(() => ({ y: -(250 + random() * 250), rz: (random() - 0.5) * 600, s: 1.5 }))
  }

  const isOnStage = (index: number, layout: Layout, active: ReadonlyArray<boolean> | null) =>
    membersOf(layout, active).includes(index)

  return { tick, spin, shuffle, isOnStage }
}
