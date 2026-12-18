import { gridPoses, introPose, orbitPose, ringFor, type Pointer, type Stage } from "./layouts"
import type { Ring } from "./ring"
import { stepBody, ZERO, type Body, type Pose } from "./spring"

export { bookSize, measureStage, type Pointer, type Stage } from "./layouts"
export type { Pose } from "./spring"

export type ShelfInputs = Readonly<{
  stage: Stage
  /** Cursor position in stage pixels, or null when it is outside the stage. */
  pointer: Pointer | null
  hovered: number | null
  reducedMotion: boolean
}>

export type ShelfEngine = {
  /** Advance by `dt` seconds and return one pose per book. */
  tick: (dt: number, inputs: ShelfInputs) => ReadonlyArray<Pose>
}

const MAX_DT = 0.033
const DRIFT = 0.035 // rad/s
const RELEASE_AT = 0.25 // s
const RELEASE_STAGGER = 0.07 // s per book

/**
 * All shelf motion lives here, framework-free. The renderer calls `tick` once
 * per animation frame and writes the poses to the DOM.
 */
export function createShelfEngine(count: number): ShelfEngine {
  let time = 0
  let phase = 0
  let bodies: ReadonlyArray<Body> | null = null
  let ring: Ring | null = null
  let ringStage: Stage | null = null

  function ringOf(stage: Stage): Ring {
    if (!ring || ringStage !== stage) {
      ring = ringFor(stage)
      ringStage = stage
    }
    return ring
  }

  function tick(rawDt: number, { stage, pointer, hovered, reducedMotion }: ShelfInputs): ReadonlyArray<Pose> {
    if (reducedMotion) {
      const poses = gridPoses(stage, count)
      bodies = poses.map((p) => ({ p, v: ZERO }))
      return poses
    }

    const dt = Math.min(Math.max(rawDt, 0), MAX_DT)
    time += dt
    phase += DRIFT * dt
    const start = introPose(stage)
    const current = bodies ?? Array.from({ length: count }, () => ({ p: start, v: ZERO }))
    const activeRing = ringOf(stage)

    const next = current.map((body, index) => {
      const released = time >= RELEASE_AT + index * RELEASE_STAGGER
      const target = released
        ? orbitPose({ stage, ring: activeRing, index, count, phase, time, pointer, hovered: hovered === index })
        : start
      return stepBody(body, target, dt)
    })
    bodies = next
    return next.map((b) => b.p)
  }

  return { tick }
}
