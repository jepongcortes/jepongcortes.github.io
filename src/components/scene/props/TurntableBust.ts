import * as T from 'three'
import {
  amber,
  black,
  box,
  cyl,
  edge,
  gold,
  group,
  ivory,
  metal,
  plate,
  ring,
  rod,
  rubber,
  std,
  tube,
} from '../kit'

// Tapered cross sections follow the brow, crown and back of the shell.
function shell(p: T.Group, m: T.Material, rings: number[][], n = 16) {
  const vertices: number[] = [],
    indices: number[] = []
  rings.forEach(([y, w, d, z], j) => {
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n,
        k = j * n + i,
        l = j * n + ((i + 1) % n)
      vertices.push(w * Math.sin(a), y, z + d * Math.cos(a))
      if (j) indices.push(k - n, l - n, k, k, l - n, l)
    }
  })
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  geo.setAttribute('uv', new T.Float32BufferAttribute(new Array((vertices.length / 3) * 2).fill(0), 2))
  p.add(new T.Mesh(geo, m))
}
export function sentinel() {
  const root = new T.Group(),
    dark = std('#1c2533'),
    steel = std('#89929a', 0.34, 0.62)
  cyl(root, black, [0, 0.36, 0], 0.31, 0.7, 0.26)
  shell(root, dark, [
    [0.08, 0.39, 0.25, 0],
    [0.4, 0.79, 0.39, 0],
    [0.75, 0.97, 0.39, 0],
    [1, 0.46, 0.28, 0],
    [1.22, 0.29, 0.26, 0],
  ])
  shell(root, ivory, [
    [0.13, 0.34, 0.26, 0.03],
    [0.45, 0.62, 0.42, 0.03],
    [0.67, 0.77, 0.46, 0.04],
    [0.77, 0.68, 0.46, 0.03],
    [0.89, 0.46, 0.35, 0],
  ])
  for (let i = 0; i < 5; i++) cyl(root, i === 3 ? gold : metal, [0, 1 + i * 0.072, 0], 0.285, 0.045)
  for (const s of [-1, 1]) {
    const side = group(root)
    side.scale.x = s
    const shoulder = group(side, [0.79, 0.66, 0], [0, 0, -0.27])
    cyl(shoulder, rubber, [0, -0.085, 0], 0.325, 0.31, 0.36)
    cyl(shoulder, steel, [0, 0.01, 0], 0.39, 0.09)
    cyl(shoulder, ivory, [0, 0.145, 0], 0.414, 0.19, 0.365)
    cyl(shoulder, ivory, [0, 0.285, 0], 0.367, 0.09, 0.245)
    cyl(shoulder, gold, [0, 0.34, 0], 0.18, 0.024)
    box(shoulder, gold, [0, 0.155, 0.394], [0.23, 0.115, 0.035], 0.01)
    for (let i = 0; i < 3; i++)
      box(shoulder, black, [-0.08 + i * 0.07, 0.155, 0.415], [0.025, 0.084, 0.01], 0, [0, 0, -0.3])
    plate(
      side,
      ivory,
      [0.24, 0.75, 0.26],
      [
        [0, 0],
        [0.28, -0.04],
        [0.56, 0.14],
        [0.4, 0.34],
        [0.11, 0.37],
      ],
      0.115,
      0.026,
      [0.08, 0.31, 0],
    )
    tube(
      side,
      black,
      [
        [0.22, 1.34, 0.13],
        [0.37, 1.11, 0.19],
        [0.45, 0.94, 0.31],
        [0.18, 0.73, 0.49],
      ],
      0.052,
    )
    for (let i = 0; i < 3; i++)
      rod(side, metal, [0.08, 0.38 + 0.075 * i, 0.46], [0.34, 0.47 + 0.075 * i, 0.42], 0.022)
  }
  plate(
    root,
    dark,
    [0, 0.4, 0.467],
    [
      [-0.17, 0.29],
      [0, 0],
      [0.17, 0.29],
    ],
    0.048,
  )
  box(root, amber, [0, 0.6, 0.525], [0.115, 0.036, 0.01])
  const head = group(root, [0, 1.19, 0.05], [0.055, -0.1, 0])
  shell(head, dark, [
    [0, 0.19, 0.19, 0.08],
    [0.25, 0.39, 0.415, 0.06],
    [0.6, 0.486, 0.53, 0.024],
    [0.95, 0.47, 0.48, -0.04],
    [1.17, 0.3, 0.3, -0.04],
    [1.2, 0, 0, 0],
  ])
  shell(head, ivory, [
    [0.68, 0.51, 0.594, 0],
    [0.76, 0.525, 0.6, 0],
    [1.04, 0.47, 0.52, -0.025],
    [1.2, 0.34, 0.4, -0.025],
    [1.27, 0.15, 0.21, -0.025],
    [1.28, 0, 0, 0],
  ])
  for (const s of [-1, 1]) {
    const side = group(head)
    side.scale.x = s
    plate(
      side,
      ivory,
      [0, 0, 0.41],
      [
        [0, 0.025],
        [0.16, 0.025],
        [0.31, 0.17],
        [0.34, 0.32],
        [0.17, 0.445],
        [0, 0.33],
      ],
      0.12,
      0.019,
      [0.12, 0.26, 0],
    )
    plate(
      side,
      steel,
      [0.16, 0.03, 0.36],
      [
        [0, 0],
        [0.21, 0.09],
        [0.35, 0.34],
        [0.325, 0.49],
        [0.12, 0.28],
      ],
      0.08,
      0.018,
      [0, 0.75, 0],
    )
    plate(
      side,
      ivory,
      [0.228, 0.13, 0.47],
      [
        [0, 0.02],
        [0.19, 0.095],
        [0.32, 0.42],
        [0.255, 0.54],
        [0.055, 0.29],
      ],
      0.05,
      0.015,
      [0, 0.91, 0],
    )
    plate(
      side,
      ivory,
      [0, 0.5, 0.54],
      [
        [0, 0.06],
        [0.14, 0.078],
        [0.51, 0.21],
        [0.43, 0.36],
        [0.1, 0.29],
      ],
      0.073,
      0.012,
      [0, 0.44, 0],
    )
    rod(side, amber, [0.048, 0.488, 0.565], [0.27, 0.568, 0.484], 0.025)
    rod(side, amber, [0.27, 0.568, 0.484], [0.37, 0.596, 0.397], 0.017)
    for (let i = 0; i < 3; i++)
      rod(side, black, [0.046, 0.11 + 0.055 * i, 0.58], [0.135, 0.14 + 0.055 * i, 0.55], 0.014)
    const ear = group(side, [0.475, 0.58, -0.083], [0, 0, -Math.PI / 2])
    ;[black, steel, ivory, metal, gold, black].forEach((m, i) =>
      cyl(ear, m, [0, i * 0.038, 0], [0.285, 0.265, 0.227, 0.151, 0.127, 0.087][i], 0.055),
    )
    box(side, ivory, [0.47, 0.68, -0.356], [0.13, 0.61, 0.17], 0.035, [0.31, 0, 0])
    box(side, gold, [0.47, 0.85, -0.31], [0.14, 0.075, 0.18], 0.01, [0.31, 0, 0])
    rod(side, metal, [0.46, 0.78, -0.32], [0.46, 1.38, -0.54], 0.024)
    tube(
      side,
      steel,
      [
        [0.23, 0.79, 0.546],
        [0.21, 1.06, 0.425],
        [0.16, 1.234, 0.23],
        [0.16, 1.26, -0.16],
        [0.185, 1.1, -0.445],
      ],
      0.013,
    )
    tube(
      side,
      gold,
      [
        [0.39, 0.79, 0.402],
        [0.36, 1, 0.33],
        [0.28, 1.207, 0.195],
      ],
      0.022,
    )
  }
  box(head, metal, [0, 0.8, 0.6], [0.108, 0.176, 0.055], 0.012, [0.22, 0, 0])
  return root
}
// Start just before the face passes the studio camera so both recessed eyes are visible.
export const bustStartAngle = -0.07

export function TurntableBust() {
  const p = new T.Group()
  cyl(p, black, [0, 0.08, 0], 1.08, 0.16)
  cyl(p, metal, [0, 0.18, 0], 1.04, 0.09)
  cyl(p, amber, [0, 0.246, 0], 1.01, 0.045)
  cyl(p, rubber, [0, 0.305, 0], 1.028, 0.076, 0.965)
  ring(p, edge, [0, 0.35, 0], 0.88, 0.016)
  for (let i = 0; i < 40; i++) {
    const a = (i * Math.PI) / 20
    box(p, i % 5 ? edge : gold, [0.95 * Math.sin(a), 0.347, 0.95 * Math.cos(a)], [0.019, 0.01, 0.068], 0, [
      0,
      a,
      0,
    ])
  }
  const pivot = group(p, [0, 0.355, 0], [0, bustStartAngle, 0], 'spin')
  cyl(pivot, metal, [0, 0.075, 0], 0.45, 0.15, 0.365)
  const slot = group(pivot, [0, 0.1, 0], undefined, 'heroBust')
  slot.add(sentinel())
  return p
}
