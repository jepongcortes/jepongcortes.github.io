import * as T from 'three'
import {
  amber,
  ball,
  black,
  box,
  cyan,
  cyl,
  edge,
  group,
  ivory,
  label,
  lit,
  metal,
  rubber,
  slab,
} from '../kit'
export function ResinPrinter() {
  const p = new T.Group()
  slab(p, black, [0, 0, 0], 1.59, 0.14, 1.58)
  slab(p, metal, [0, 0.15, 0], 1.65, 0.48, 1.63)
  slab(p, black, [0, 0.645, 0], 1.63, 0.115, 1.61)
  box(p, rubber, [0, 0.385, 0.82], [1.23, 0.345, 0.052], 0.024)
  box(p, lit('#1da4cc', 1), [-0.155, 0.385, 0.852], [0.6, 0.207, 0.012])
  label(p, 'UV  68%', [-0.16, 0.38, 0.862], 0.52, '#ffffff', [0, 0, 0])
  cyl(p, edge, [0.35, 0.38, 0.88], 0.105, 0.096, 0.105, [Math.PI / 2, 0, 0])
  for (let i = 0; i < 9; i++) box(p, black, [-0.828, 0.366, (i - 4) * 0.116], [0.01, 0.207, 0.047])
  const vat = group(p, [0, 0.812, 0.019], undefined, 'vat')
  box(vat, cyan.clone(), [0, 0, 0], [1.27, 0.08, 1.22], 0.03)
  for (const s of [-1, 1]) {
    box(p, metal, [s * 0.26, 1.69, -0.53], [0.146, 1.74, 0.19])
    box(p, edge, [s * 0.26, 1.69, -0.41], [0.046, 1.74, 0.042])
  }
  const lift = group(p, [0, 1.94, 0], undefined, 'lift')
  box(lift, rubber, [0, 0.08, -0.21], [0.68, 0.17, 0.7], 0.04)
  box(lift, edge, [0, 0, 0], [1.17, 0.119, 1.1], 0.026)
  cyl(lift, ivory, [0, -0.27, 0], 0.19, 0.39, 0.31)
  const cover = new T.MeshStandardMaterial({
    color: '#ff691b',
    emissive: '#fb4005',
    emissiveIntensity: 0.23,
    transparent: true,
    opacity: 0.54,
    roughness: 0.19,
    metalness: 0.15,
    depthWrite: false,
    side: T.DoubleSide,
  })
  slab(p, cover, [0, 0.79, 0], 1.56, 1.93, 1.54, 0.135)
  for (const s of [-1, 1])
    for (const z of [-1, 1]) box(p, lit('#fa6116', 0.56), [s * 0.701, 1.749, z * 0.71], [0.025, 1.91, 0.025])
  slab(p, lit('#e05614', 0.56), [0, 2.718, 0], 1.54, 0.031, 1.53, 0.13)
  box(p, amber, [0, 0.706, 0.834], [0.96, 0.02, 0.02])
  const base = group(p, [-1.285, 0, 0.62])
  cyl(base, black, [0, 0.076, 0], 0.347, 0.148)
  cyl(base, cyan, [0, 0.155, 0], 0.311, 0.025)
  const toy = group(base, [0, 0.18, 0], undefined, 'resinPrinterModel')
  ball(toy, ivory, [0, 0.297, 0], [0.166, 0.205, 0.159])
  ball(toy, ivory, [0, 0.613, 0], [0.269, 0.244, 0.234])
  ball(toy, rubber, [0, 0.603, 0.145], [0.217, 0.137, 0.122])
  for (const s of [-1, 1]) {
    ball(toy, cyan, [s * 0.093, 0.6, 0.254], [0.017, 0.039, 0.017])
    cyl(toy, ivory, [s * 0.167, 0.86, 0], 0.084, 0.23, 0.025, [0, 0, -s * 0.24])
    ball(toy, ivory, [s * 0.188, 0.289, 0], [0.072, 0.132, 0.07], [0, 0, s * 0.3])
    ball(toy, ivory, [s * 0.106, 0.085, 0.033], [0.091, 0.099, 0.13])
  }
  return p
}
