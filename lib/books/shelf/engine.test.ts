import { describe, expect, it } from "vitest"
import { bookSize, createShelfEngine, gridHeight, measureStage, type Pose, type ShelfInputs } from "./engine"

const W = 1440
const H = 900
const N = 12
const stage = measureStage(W, H)

const base: ShelfInputs = { stage, pointer: null, hovered: null, drag: null, layout: "orbit", active: null, focus: null, reducedMotion: false }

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
      expect(Math.hypot(p.x - W / 2, p.y - H / 2)).toBeGreaterThan(0.25 * H)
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

  it("keeps orbit books inside the stage at every sampled angle and viewport size", () => {
    for (const sample of [
      measureStage(1440, 900),
      measureStage(900, 700),
      measureStage(375, 740),
    ]) {
      const inputs = { ...base, stage: sample }
      const poses = run(createShelfEngine(N), inputs, 18)
      const horizontalRadius = sample.bookWidth * 0.6
      const verticalRadius = sample.bookHeight * 0.6
      for (const pose of poses) {
        expect(pose.x - horizontalRadius).toBeGreaterThanOrEqual(0)
        expect(pose.x + horizontalRadius).toBeLessThanOrEqual(sample.width)
        expect(pose.y - verticalRadius).toBeGreaterThanOrEqual(0)
        expect(pose.y + verticalRadius).toBeLessThanOrEqual(sample.height)
      }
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

const dist = (a: Pose, b: Pose) => Math.hypot(a.x - b.x, a.y - b.y)

describe("drag and throw", () => {
  /** Settle, then drag book `i` rightward at `speed` px/frame for 12 frames. Returns the engine and the last drag point. */
  function dragRight(i: number, speed: number) {
    const engine = createShelfEngine(N)
    const home = run(engine, base, 5)[i]
    let x = home.x
    let poses: ReadonlyArray<Pose> = []
    for (let f = 0; f < 12; f++) {
      x += speed
      poses = engine.tick(1 / 60, { ...base, drag: { index: i, x, y: home.y } })
    }
    return { engine, x, y: home.y, poses }
  }

  it("pins the dragged book under the pointer and lifts it", () => {
    const { x, y, poses } = dragRight(2, 10)
    expect(poses[2].x).toBeCloseTo(x, 0)
    expect(poses[2].y).toBeCloseTo(y, 0)
    expect(poses[2].z).toBeGreaterThan(40)
  })

  it("tilts the dragged book with its velocity", () => {
    const right = dragRight(2, 25).poses[2]
    const control = settled({}, 5 + 12 / 60)[2]
    expect(right.rz - control.rz).toBeGreaterThan(8)
  })

  it("carries the release velocity, then springs back home", () => {
    const { engine, x } = dragRight(2, 30)
    const flying = run(engine, base, 0.1)[2]
    expect(flying.x).toBeGreaterThan(x + 40)

    const control = createShelfEngine(N)
    run(control, base, 5 + 12 / 60 + 0.1)
    const home = run(control, base, 4)[2]
    const back = run(engine, base, 4)[2]
    expect(dist(back, home)).toBeLessThan(2)
    expect(back.z).toBeCloseTo(0, 0)
  })

  it("leaves the other books alone", () => {
    const { poses } = dragRight(2, 30)
    const control = settled({}, 5 + 12 / 60)
    poses.forEach((p, i) => {
      if (i !== 2) expect(dist(p, control[i])).toBeLessThan(1)
    })
  })
})

describe("spin", () => {
  const motion = (a: ReadonlyArray<Pose>, b: ReadonlyArray<Pose>) => Math.max(...a.map((p, i) => dist(p, b[i])))

  it("advances the ring phase, and the extra spin decays back to the drift", () => {
    const engine = createShelfEngine(N)
    const control = createShelfEngine(N)
    run(engine, base, 5)
    run(control, base, 5)

    engine.spin(3)
    const fastA = run(engine, base, 0.5)
    const fastB = run(engine, base, 0.5)
    const fast = motion(fastA, fastB)

    run(engine, base, 6)
    const slowA = run(engine, base, 0.5)
    const slowB = run(engine, base, 0.5)
    const slow = motion(slowA, slowB)

    run(control, base, 7)
    const driftA = run(control, base, 0.5)
    const driftB = run(control, base, 0.5)
    const drift = motion(driftA, driftB)

    expect(fast).toBeGreaterThan(3 * slow)
    expect(Math.abs(slow - drift)).toBeLessThan(0.25 * drift)
  })

  it("spins backward for a negative impulse", () => {
    const forward = createShelfEngine(N)
    const backward = createShelfEngine(N)
    run(forward, base, 5)
    run(backward, base, 5)
    forward.spin(4)
    backward.spin(-4)
    const f = run(forward, base, 2)
    const b = run(backward, base, 2)
    expect(motion(f, b)).toBeGreaterThan(50)
  })

  it("is ignored under reduced motion", () => {
    const engine = createShelfEngine(N)
    const first = engine.tick(1 / 60, { ...base, reducedMotion: true })
    engine.spin(5)
    expect(run(engine, { ...base, reducedMotion: true }, 1)).toEqual(first)
  })
})

describe("shuffle", () => {
  it("reorders the books on the ring and changes their tilts", () => {
    const control = createShelfEngine(N)
    const engine = createShelfEngine(N)
    run(control, base, 5)
    run(engine, base, 5)
    let seed = 1
    engine.shuffle(() => ((seed = (seed * 16807) % 2147483647) / 2147483647))
    const shuffled = run(engine, base, 5)
    const plain = run(control, base, 5)

    const moved = shuffled.filter((p, i) => dist(p, plain[i]) > 20)
    expect(moved.length).toBeGreaterThan(N / 2)
    expect(shuffled.some((p, i) => Math.abs(p.rz - plain[i].rz) > 4)).toBe(true)

    // Still one book per slot: every shuffled book sits near some unshuffled slot.
    for (const p of shuffled) expect(Math.min(...plain.map((q) => dist(p, q)))).toBeLessThan(60)
  })
})

describe("reduced motion and drag", () => {
  it("ignores drags", () => {
    const engine = createShelfEngine(N)
    const first = engine.tick(1 / 60, { ...base, reducedMotion: true })
    const later = run(engine, { ...base, reducedMotion: true, drag: { index: 0, x: 10, y: 10 } }, 1)
    expect(later).toEqual(first)
  })
})

describe("grid layout", () => {
  const ALL = 30
  const featured = Array.from({ length: ALL }, (_, i) => i < N)
  const grid = (inputs: Partial<ShelfInputs> = {}, seconds = 5) =>
    run(createShelfEngine(ALL, featured), { ...base, layout: "grid", ...inputs }, seconds)

  it("lays out every active book, not just the featured ones, in 6 columns", () => {
    const poses = grid()
    expect(poses.every((p) => p.o > 0.95)).toBe(true)
    expect(new Set(poses.map((p) => Math.round(p.x))).size).toBe(6)
    expect(new Set(poses.map((p) => Math.round(p.y))).size).toBe(5)
    for (const p of poses) {
      expect(p.x).toBeGreaterThan(0)
      expect(p.x).toBeLessThan(W)
      expect(p.y).toBeGreaterThan(0.35 * H)
    }
  })

  it("uses 3 columns on narrow viewports", () => {
    const poses = grid({ stage: measureStage(375, 740) })
    expect(new Set(poses.map((p) => Math.round(p.x))).size).toBe(3)
  })

  it("reports a stage height tall enough for every row", () => {
    const poses = grid()
    const bottom = Math.max(...poses.map((p) => p.y + (stage.bookHeight * p.s) / 2))
    expect(gridHeight(stage, ALL)).toBeGreaterThan(bottom)
    expect(gridHeight(stage, N)).toBe(H)
  })

  it("drops filtered-out books below the stage, faded out, and keeps the rest in the grid", () => {
    const active = Array.from({ length: ALL }, (_, i) => i % 3 === 0)
    const poses = grid({ active })
    poses.forEach((p, i) => {
      if (active[i]) {
        expect(p.o).toBeGreaterThan(0.95)
        expect(p.y).toBeLessThan(H)
      } else {
        expect(p.o).toBeLessThan(0.02)
        expect(p.y).toBeGreaterThan(H)
      }
    })
    const shown = poses.filter((_, i) => active[i])
    expect(new Set(shown.map((p) => Math.round(p.y))).size).toBe(2)
  })

  it("kicks every book when the layout changes, so the morph has energy", () => {
    const engine = createShelfEngine(ALL, featured)
    run(engine, base, 5)
    const before = run(engine, base, 0.05)
    const morph = run(engine, { ...base, layout: "grid" }, 0.05)
    const moved = morph.filter((p, i) => Math.abs(p.rz - before[i].rz) > 2)
    expect(moved.length).toBeGreaterThan(ALL / 2)
  })
})

describe("orbit with a filter", () => {
  const ALL = 30
  const featured = Array.from({ length: ALL }, (_, i) => i < N)

  it("orbits only the featured books when nothing is filtered", () => {
    const poses = run(createShelfEngine(ALL, featured), base, 5)
    poses.forEach((p, i) => {
      if (i < N) expect(p.o).toBeGreaterThan(0.95)
      else expect(p.o).toBeLessThan(0.02)
    })
  })

  it("re-spaces the active books evenly around the ring", () => {
    const active = Array.from({ length: ALL }, (_, i) => i < 6)
    const filtered = run(createShelfEngine(ALL, featured), { ...base, active }, 5)
    const six = run(createShelfEngine(6), base, 5)
    six.forEach((p, i) => expect(dist(filtered[i], p)).toBeLessThan(1))
    filtered.slice(6).forEach((p) => {
      expect(p.o).toBeLessThan(0.02)
      expect(p.y).toBeGreaterThan(H)
    })
  })

  it("fills the ring with non-featured matches when few featured books match", () => {
    const active = Array.from({ length: ALL }, (_, i) => i === 0 || i >= 20)
    const poses = run(createShelfEngine(ALL, featured), { ...base, active }, 5)
    const shown = poses.filter((p) => p.o > 0.95)
    expect(shown.length).toBe(11)
    expect(poses[0].o).toBeGreaterThan(0.95)
  })

  it("orbits at most 12 books", () => {
    const poses = run(createShelfEngine(ALL), base, 6)
    expect(poses.filter((p) => p.o > 0.95).length).toBe(12)
  })
})

describe("focus view", () => {
  const ALL = 30
  const featured = Array.from({ length: ALL }, (_, i) => i < N)
  const inViewport = (p: Pose) => p.x > 0 && p.x < W && p.y > 0 && p.y < H

  function focusOn(index: number, open = true, seconds = 3, inputs: Partial<ShelfInputs> = {}) {
    const engine = createShelfEngine(ALL, featured)
    run(engine, base, 5)
    return { engine, poses: run(engine, { ...base, ...inputs, focus: { index, open } }, seconds) }
  }

  it("moves the focused book left of center, scales it up, and opens the cover", () => {
    const p = focusOn(3).poses[3]
    expect(p.x).toBeLessThan(0.45 * W)
    expect(p.x).toBeGreaterThan(0.2 * W)
    expect(Math.abs(p.y - 0.52 * H)).toBeLessThan(0.05 * H)
    expect(p.s).toBeGreaterThan(1.2)
    expect(p.o).toBeGreaterThan(0.95)
    expect(p.open).toBeGreaterThan(0.95)
  })

  it("waits a beat before swinging the cover open", () => {
    expect(focusOn(3, true, 0.2).poses[3].open).toBeLessThan(0.1)
  })

  it("keeps the cover shut when the take is closed", () => {
    expect(focusOn(3, false).poses[3].open).toBeLessThan(0.02)
  })

  it("sends every other book out of the viewport, faded", () => {
    const { poses } = focusOn(3)
    poses.forEach((p, i) => {
      if (i === 3) return
      expect(p.o).toBeLessThan(0.02)
      expect(inViewport(p)).toBe(false)
    })
  })

  it("can focus a book that is not on the ring", () => {
    const p = focusOn(20).poses[20]
    expect(p.o).toBeGreaterThan(0.95)
    expect(p.open).toBeGreaterThan(0.95)
  })

  it("puts the focused book at top center on phones", () => {
    const phone = measureStage(375, 740)
    const p = focusOn(3, true, 3, { stage: phone }).poses[3]
    expect(p.x).toBeCloseTo(375 / 2, 0)
    expect(p.y).toBeLessThan(0.4 * 740)
  })

  it("restarts the beat when stepping to another book", () => {
    const { engine } = focusOn(3)
    const next = run(engine, { ...base, focus: { index: 4, open: true } }, 0.2)
    expect(next[4].open).toBeLessThan(0.1)
    expect(run(engine, { ...base, focus: { index: 4, open: true } }, 3)[4].open).toBeGreaterThan(0.95)
  })

  it("returns every book to the orbit after closing", () => {
    const { engine } = focusOn(3)
    const back = run(engine, base, 5)
    back.forEach((p, i) => {
      if (i < N) expect(p.o).toBeGreaterThan(0.95)
      else expect(p.o).toBeLessThan(0.02)
    })
  })

  it("under reduced motion, jumps straight to the open book with no swing", () => {
    const engine = createShelfEngine(ALL, featured)
    const poses = engine.tick(1 / 60, { ...base, reducedMotion: true, focus: { index: 3, open: true } })
    expect(poses[3].open).toBe(1)
    expect(poses[3].s).toBeGreaterThan(1.2)
    poses.forEach((p, i) => {
      if (i !== 3) expect(p.o).toBe(0)
    })
  })
})

describe("phones", () => {
  it("uses a safe ellipse that spans the phone without leaving the stage", () => {
    const phone = measureStage(375, 740)
    const poses = settled({ stage: phone }, 6)
    const ys = poses.map((p) => p.y)
    expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThan(0.4 * 740)
    for (const pose of poses) {
      expect(pose.y - phone.bookHeight * 0.6).toBeGreaterThanOrEqual(0)
      expect(pose.y + phone.bookHeight * 0.6).toBeLessThanOrEqual(phone.height)
    }
  })
})
