import { describe, expect, it } from "vitest"
import { bookSize, createShelfEngine, measureStage, type Pose, type ShelfInputs } from "./engine"

const W = 1440
const H = 900
const N = 12
const stage = measureStage(W, H)

const base: ShelfInputs = { stage, pointer: null, hovered: null, reducedMotion: false }

function run(engine: ReturnType<typeof createShelfEngine>, inputs: ShelfInputs, seconds: number) {
  let poses: ReadonlyArray<Pose> = []
  for (let i = 0; i < Math.round(seconds * 60); i++) poses = engine.tick(1 / 60, inputs)
  return poses
}

const settled = (inputs: Partial<ShelfInputs> = {}, seconds = 5) =>
  run(createShelfEngine(N), { ...base, ...inputs }, seconds)

describe("bookSize", () => {
  it("scales with the viewport and clamps to 130 to 230px", () => {
    expect(bookSize(1440).width).toBeCloseTo(184.32, 1)
    expect(bookSize(900).width).toBe(130)
    expect(bookSize(2400).width).toBe(230)
  })

  it("uses the phone size under 760px", () => {
    expect(bookSize(375).width).toBeCloseTo(112.5, 1)
    expect(bookSize(700).width).toBe(140)
  })

  it("keeps hardcover proportions", () => {
    const { width, height, depth } = bookSize(1440)
    expect(height / width).toBeCloseTo(1.327, 3)
    expect(depth / width).toBeCloseTo(0.085, 3)
  })
})

describe("intro", () => {
  it("starts every book small and hidden at the headline", () => {
    const poses = createShelfEngine(N).tick(1 / 60, base)
    for (const p of poses) {
      expect(Math.hypot(p.x - W / 2, p.y - H / 2)).toBeLessThan(20)
      expect(p.s).toBeLessThan(0.3)
      expect(p.o).toBeLessThan(0.1)
    }
  })

  it("bursts the books out to the ring", () => {
    for (const p of settled()) {
      expect(p.o).toBeGreaterThan(0.95)
      expect(Math.hypot(p.x - W / 2, p.y - 0.53 * H)).toBeGreaterThan(0.3 * H)
    }
  })
})

describe("orbit", () => {
  it("keeps drifting around the ring", () => {
    const engine = createShelfEngine(N)
    const a = run(engine, base, 5)
    const b = run(engine, base, 5)
    const moved = a.map((p, i) => Math.hypot(b[i].x - p.x, b[i].y - p.y))
    expect(Math.max(...moved)).toBeGreaterThan(10)
  })

  it("lifts and shrinks books crossing the top center so the header stays clear", () => {
    const topCenter = settled().filter((p) => Math.abs(p.x - W / 2) < 0.1 * W && p.y < 0.4 * H)
    expect(topCenter.length).toBeGreaterThan(0)
    for (const p of topCenter) {
      expect(p.s).toBeLessThan(0.9)
      expect(p.y).toBeLessThan(0.1 * H)
    }
  })

  it("tilts every book toward the cursor", () => {
    const right = settled({ pointer: { x: W, y: H / 2 } })
    const left = settled({ pointer: { x: 0, y: H / 2 } })
    const bottom = settled({ pointer: { x: W / 2, y: H } })
    for (const p of right) expect(p.ry).toBeGreaterThan(5)
    for (const p of left) expect(p.ry).toBeLessThan(-5)
    for (const p of bottom) expect(p.rx).toBeLessThan(-3)
  })

  it("pushes books away from a nearby cursor", () => {
    const home = settled()[4]
    const pointer = { x: home.x - 10, y: home.y }
    const pushed = settled({ pointer })[4]
    expect(Math.hypot(pushed.x - pointer.x, pushed.y - pointer.y)).toBeGreaterThan(0.1 * stage.bookWidth)
  })
})

describe("hover", () => {
  it("lifts the hovered book, scales it up, and cracks the cover open", () => {
    const poses = settled({ hovered: 3 })
    const others = poses.filter((_, i) => i !== 3)
    expect(poses[3].z).toBeCloseTo(70, -1)
    expect(poses[3].open).toBeCloseTo(0.06, 2)
    expect(poses[3].s).toBeGreaterThan(1)
    for (const p of others) {
      expect(p.z).toBeLessThan(poses[3].z)
      expect(p.open).toBeCloseTo(0, 2)
    }
  })
})

describe("reduced motion", () => {
  it("shows a static, upright grid that never moves", () => {
    const engine = createShelfEngine(N)
    const first = engine.tick(1 / 60, { ...base, reducedMotion: true })
    const later = run(engine, { ...base, reducedMotion: true, pointer: { x: W, y: 0 } }, 2)
    expect(later).toEqual(first)
    for (const p of first) {
      expect(p.o).toBe(1)
      expect(p.rz).toBe(0)
      expect(p.x).toBeGreaterThan(0)
      expect(p.x).toBeLessThan(W)
      expect(p.y).toBeGreaterThan(0)
      expect(p.y).toBeLessThan(H)
    }
    const rows = new Set(first.map((p) => Math.round(p.y)))
    expect(rows.size).toBe(2)
  })

  it("uses 3 columns on phones", () => {
    const phone = measureStage(375, 740)
    const poses = createShelfEngine(N).tick(1 / 60, { ...base, stage: phone, reducedMotion: true })
    expect(new Set(poses.map((p) => Math.round(p.x))).size).toBe(3)
  })
})
