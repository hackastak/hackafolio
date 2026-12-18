export type Point = { x: number; y: number }

export type RingSpec = {
  cx: number
  cy: number
  rx: number
  ry: number
  /** Superellipse exponent per axis. 0.5 gives a rounded rectangle. */
  exponent?: number
  samples?: number
}

export type Ring = {
  /** Point at fraction `u` of the ring's length; wraps outside [0, 1). */
  pointAt: (u: number) => Point
}

const signedPow = (value: number, exponent: number) => Math.sign(value) * Math.abs(value) ** exponent

/**
 * A superellipse ring parameterized by arc length, so `pointAt(k / n)` spaces
 * n books evenly no matter how sharp the corners are. Starts at the top center
 * and runs clockwise.
 */
export function createRing({ cx, cy, rx, ry, exponent = 0.5, samples = 720 }: RingSpec): Ring {
  const points: Point[] = []
  for (let i = 0; i <= samples; i++) {
    const theta = -Math.PI / 2 + (2 * Math.PI * i) / samples
    points.push({ x: cx + rx * signedPow(Math.cos(theta), exponent), y: cy + ry * signedPow(Math.sin(theta), exponent) })
  }

  const cumulative = [0]
  for (let i = 1; i < points.length; i++) {
    cumulative.push(cumulative[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y))
  }
  const total = cumulative[cumulative.length - 1]

  function pointAt(u: number): Point {
    const wrapped = ((u % 1) + 1) % 1
    const target = wrapped * total
    let lo = 0
    let hi = cumulative.length - 1
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1
      if (cumulative[mid] <= target) lo = mid
      else hi = mid
    }
    const span = cumulative[hi] - cumulative[lo] || 1
    const t = (target - cumulative[lo]) / span
    return { x: points[lo].x + (points[hi].x - points[lo].x) * t, y: points[lo].y + (points[hi].y - points[lo].y) * t }
  }

  return { pointAt }
}
