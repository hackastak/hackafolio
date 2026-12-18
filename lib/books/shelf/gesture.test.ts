import { describe, expect, it } from "vitest"
import { DRAG_THRESHOLD, isDrag, throwSpeed } from "./gesture"

describe("isDrag", () => {
  it("treats a press that moves less than 6px as a click", () => {
    expect(DRAG_THRESHOLD).toBe(6)
    expect(isDrag(0, 0)).toBe(false)
    expect(isDrag(3, 4)).toBe(false)
    expect(isDrag(5.9, 0)).toBe(false)
  })

  it("treats 6px or more in any direction as a drag", () => {
    expect(isDrag(6, 0)).toBe(true)
    expect(isDrag(0, -6)).toBe(true)
    expect(isDrag(-5, 5)).toBe(true)
  })
})

describe("throwSpeed", () => {
  it("measures px/s over the recent samples", () => {
    const samples = [
      { x: 0, y: 0, t: 0 },
      { x: 30, y: 40, t: 50 },
    ]
    expect(throwSpeed(samples)).toBeCloseTo(1000, 5)
  })

  it("ignores samples older than 100ms before the last one", () => {
    const samples = [
      { x: -1000, y: 0, t: 0 },
      { x: 0, y: 0, t: 200 },
      { x: 10, y: 0, t: 250 },
    ]
    expect(throwSpeed(samples)).toBeCloseTo(200, 5)
  })

  it("is zero with fewer than two samples", () => {
    expect(throwSpeed([])).toBe(0)
    expect(throwSpeed([{ x: 1, y: 1, t: 1 }])).toBe(0)
  })
})
