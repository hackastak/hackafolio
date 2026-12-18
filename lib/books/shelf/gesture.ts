/** A press that travels less than this (px) is a click, not a drag. */
export const DRAG_THRESHOLD = 6

export type Sample = Readonly<{ x: number; y: number; t: number }>

const WINDOW_MS = 100

export function isDrag(dx: number, dy: number): boolean {
  return Math.hypot(dx, dy) >= DRAG_THRESHOLD
}

/** Pointer speed in px/s over the last 100ms of samples (`t` in ms). */
export function throwSpeed(samples: ReadonlyArray<Sample>): number {
  if (samples.length < 2) return 0
  const last = samples[samples.length - 1]
  const first = samples.find((s) => last.t - s.t <= WINDOW_MS) ?? last
  const dt = last.t - first.t
  if (dt <= 0) return 0
  return (Math.hypot(last.x - first.x, last.y - first.y) / dt) * 1000
}
