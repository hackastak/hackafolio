import { gridPoses, introPose, orbitPose, ringFor, tiltOf, type Pointer, type Stage } from "./layouts"
import type { Ring } from "./ring"
import { stepBody, ZERO, type Body, type Pose } from "./spring"

export { bookSize, measureStage, type Pointer, type Stage } from "./layouts"
export type { Pose } from "./spring"

/** A book held by the pointer: `x`/`y` is where its center should be, in stage pixels. */
export type Drag = Readonly<{ index: number; x: number; y: number }>

export type ShelfInputs = Readonly<{
  stage: Stage
  /** Cursor position in stage pixels, or null when it is outside the stage. */
  pointer: Pointer | null
  hovered: number | null
  drag: Drag | null
  reducedMotion: boolean
}>

export type ShelfEngine = {
  /** Advance by `dt` seconds and return one pose per book. */
  tick: (dt: number, inputs: ShelfInputs) => ReadonlyArray<Pose>
  /** Add ring spin in rad/s (sign is direction). It decays back to the idle drift. */
  spin: (impulse: number) => void
  /** Deal the books into new ring slots with fresh random tilts and a hop. */
  shuffle: (random?: () => number) => void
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
 */
export function createShelfEngine(count: number): ShelfEngine {
  let time = 0
  let phase = 0
  let spinVelocity = 0
  let bodies: ReadonlyArray<Body> | null = null
  let ring: Ring | null = null
  let ringStage: Stage | null = null
  let slots: ReadonlyArray<number> = Array.from({ length: count }, (_, i) => i)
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

  function tick(rawDt: number, { stage, pointer, hovered, drag, reducedMotion }: ShelfInputs): ReadonlyArray<Pose> {
    if (reducedMotion) {
      const poses = gridPoses(stage, count)
      bodies = poses.map((p) => ({ p, v: ZERO }))
      spinVelocity = 0
      held = null
      return poses
    }

    const dt = Math.min(Math.max(rawDt, 0), MAX_DT)
    time += dt
    phase += (DRIFT + spinVelocity) * dt
    spinVelocity *= Math.exp(-SPIN_DECAY * dt)

    const released = dt > 0 ? trackDrag(drag, dt) : null
    if (released !== null) loose = loose.map((l, i) => (i === released ? LOOSE_FOR : l))
    loose = loose.map((l) => Math.max(0, l - dt))

    const start = introPose(stage)
    const kick = pendingKick
    pendingKick = null
    const current = (bodies ?? Array.from({ length: count }, () => ({ p: start, v: ZERO }))).map((body, i) =>
      kick ? { p: body.p, v: { ...body.v, ...kick[i] } } : body,
    )
    const activeRing = ringOf(stage)

    const next = current.map((body, index) => {
      const ready = time >= RELEASE_AT + index * RELEASE_STAGGER
      const target = ready
        ? orbitPose({
            stage,
            ring: activeRing,
            index,
            slot: slots[index],
            tiltOffset: tiltOffsets[index],
            count,
            phase,
            time,
            pointer,
            hovered: hovered === index,
          })
        : start
      if (held && held.index === index) return heldBody(body, target, dt)
      return stepBody(body, target, dt, loose[index] / LOOSE_FOR)
    })
    bodies = next
    return next.map((b) => b.p)
  }

  function spin(impulse: number) {
    spinVelocity = clamp(spinVelocity + impulse, -MAX_SPIN, MAX_SPIN)
  }

  function shuffle(random: () => number = Math.random) {
    slots = deal(count, random)
    tiltOffsets = slots.map((_, i) => (random() - 0.5) * SHUFFLE_TILT - tiltOf(i) * 0.3)
    pendingKick = slots.map(() => ({ y: -(250 + random() * 250), rz: (random() - 0.5) * 600, s: 1.5 }))
  }

  return { tick, spin, shuffle }
}
