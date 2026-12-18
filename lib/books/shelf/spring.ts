export const AXES = ["x", "y", "z", "rx", "ry", "rz", "s", "o", "open"] as const
export type Axis = (typeof AXES)[number]

/** Where a book is and how it looks: position (px), rotation (deg), scale, opacity, cover open (0 to 1). */
export type Pose = Readonly<Record<Axis, number>>

export type Body = Readonly<{ p: Pose; v: Pose }>

const STIFFNESS: Pose = { x: 120, y: 120, z: 140, rx: 160, ry: 160, rz: 120, s: 170, o: 90, open: 110 }
const DAMPING: Pose = { x: 17, y: 17, z: 20, rx: 18, ry: 18, rz: 15, s: 21, o: 19, open: 20 }
const SUBSTEPS = 4

export const ZERO: Pose = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 0, o: 0, open: 0 }

/** Advance one body toward its target with damped springs (semi-implicit Euler, 4 substeps). */
export function stepBody(body: Body, target: Pose, dt: number): Body {
  const h = dt / SUBSTEPS
  const p: Record<Axis, number> = { ...body.p }
  const v: Record<Axis, number> = { ...body.v }
  for (let step = 0; step < SUBSTEPS; step++) {
    for (const axis of AXES) {
      const accel = STIFFNESS[axis] * (target[axis] - p[axis]) - DAMPING[axis] * v[axis]
      v[axis] += accel * h
      p[axis] += v[axis] * h
    }
  }
  return { p, v }
}
