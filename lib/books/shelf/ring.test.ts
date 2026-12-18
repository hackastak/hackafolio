import { describe, expect, it } from "vitest"
import { createRing } from "./ring"

const ring = createRing({ cx: 720, cy: 477, rx: 605, ry: 387 })

/** Path length between u0 and u1, walked in tiny steps along the ring. */
function arcLength(u0: number, u1: number, steps = 400): number {
  let total = 0
  let prev = ring.pointAt(u0)
  for (let i = 1; i <= steps; i++) {
    const next = ring.pointAt(u0 + ((u1 - u0) * i) / steps)
    total += Math.hypot(next.x - prev.x, next.y - prev.y)
    prev = next
  }
  return total
}

describe("createRing", () => {
  it("spaces points evenly by arc length", () => {
    const n = 12
    const lengths = Array.from({ length: n }, (_, k) => arcLength(k / n, (k + 1) / n))
    const mean = lengths.reduce((a, b) => a + b, 0) / n
    for (const length of lengths) expect(Math.abs(length - mean) / mean).toBeLessThan(0.01)
  })

  it("stays inside its bounding box and reaches every edge", () => {
    const pts = Array.from({ length: 720 }, (_, i) => ring.pointAt(i / 720))
    const xs = pts.map((p) => p.x)
    const ys = pts.map((p) => p.y)
    expect(Math.min(...xs)).toBeCloseTo(720 - 605, 0)
    expect(Math.max(...xs)).toBeCloseTo(720 + 605, 0)
    expect(Math.min(...ys)).toBeCloseTo(477 - 387, 0)
    expect(Math.max(...ys)).toBeCloseTo(477 + 387, 0)
  })

  it("wraps u outside [0, 1)", () => {
    expect(ring.pointAt(1.25)).toEqual(ring.pointAt(0.25))
    expect(ring.pointAt(-0.25)).toEqual(ring.pointAt(0.75))
  })
})
