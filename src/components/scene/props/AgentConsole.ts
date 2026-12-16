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
  lit,
  mesh,
  metal,
  ring,
  rod,
  rubber,
  slab,
  texture,
} from '../kit'
export function AgentConsole() {
  const p = new T.Group()
  slab(p, black, [0, 0.015, 0], 2.2, 0.182, 1.49)
  slab(p, metal, [0, 0.205, 0], 2.17, 0.067, 1.45)
  slab(p, rubber, [0, 0.28, 0], 2.08, 0.028, 1.37)
  box(p, cyan, [-0.51, 0.16, 0.76], [0.55, 0.02, 0.01])
  const display = group(p, [0.43, 0.752, -0.483], [-0.335, 0, 0], 'terminal')
  box(display, black, [0, 0, 0], [1.15, 0.795, 0.1], 0.048)
  const map = texture(448, 300, (c) => {
    c.fillStyle = '#082538'
    c.fillRect(0, 0, 448, 300)
    c.fillStyle = '#58e7ff'
    c.font = 'bold 27px monospace'
    c.fillText('>_ PLAY TEST', 21, 41)
    for (let i = 0; i < 12; i++) {
      c.fillStyle = i % 3 ? '#2dc6ef' : '#ff9630'
      c.fillRect(22 + (i % 3) * 14, 65 + i * 18, 128 + 67 * Math.cos(i * 53), 6)
      c.fillStyle = '#1a98ba'
      c.fillRect(282 + i * 11, 255, 7, -60 - 55 * Math.cos(i * 26))
    }
  })
  mesh(
    display,
    new T.PlaneGeometry(1.021, 0.685),
    new T.MeshStandardMaterial({ map, emissive: 'white', emissiveMap: map }),
    [0, 0, 0.059],
  )
  const scan = group(display, [0, 0.2, 0.064], undefined, 'scan')
  box(scan, cyan, [0, 0, 0], [1, 0.007, 0.002])
  const pad = group(p, [0.24, 0.421, 0.317], [-0.14, -0.04, 0])
  box(pad, black, [0, 0, 0], [1.01, 0.18, 0.407], 0.074)
  for (const s of [-1, 1]) {
    ball(pad, rubber, [s * 0.444, 0.004, 0.092], [0.201, 0.154, 0.32], [0, s * 0.336, 0])
    cyl(pad, metal, [s * 0.165, 0.125, 0.061], 0.09, 0.096)
    cyl(pad, black, [s * 0.165, 0.186, 0.061], 0.095, 0.04)
  }
  for (const a of [0, Math.PI / 2])
    box(pad, edge, [-0.424, 0.167, -0.02], [0.216, 0.074, 0.069], 0.012, [0, a, 0])
  ;[amber, cyan, lit('#f54048'), lit('#6af788')].forEach((m, i) =>
    cyl(
      pad,
      m,
      [0.435 + 0.084 * Math.cos((i * Math.PI) / 2), 0.163, 0.083 * Math.sin((i * Math.PI) / 2)],
      0.032,
      0.041,
    ),
  )
  const base = group(p, [-0.624, 0.338, -0.176])
  const glow = new T.PointLight('#17c5ff', 1.51, 2.41)
  glow.position.y = 0.828
  base.add(glow)
  cyl(base, black, [0, 0, 0], 0.424, 0.076)
  for (let i = 0; i < 3; i++) ring(base, cyan, [0, 0.041 + i * 0.011, 0], 0.364 - i * 0.08)
  const holo = group(base, [0, 0.626, 0], undefined, 'float')
  const slot = group(holo, [0, -0.24, 0], undefined, 'gameProp')
  const cube = group(slot, [0, 0.24, 0], [0.29, 0.36, 0.22])
  box(
    cube,
    new T.MeshBasicMaterial({ color: '#17b6ff', transparent: true, opacity: 0.28 }),
    [0, 0, 0],
    [0.473, 0.473, 0.473],
  )
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const a: [number, number, number] = [s * 0.24, t * 0.24, 0]
        a.splice(i, 0, a.pop()!)
        const d: [number, number, number] = [0.018, 0.018, 0.018]
        d[i] = 0.5
        box(cube, cyan, a, d)
      }
      box(holo, cyan, [0.455 * s, t * 0.355, 0.136 * t], [0.073, 0.073, 0.073])
      rod(holo, cyan, [0.455 * s, t * 0.355, 0.136 * t], [s * 0.21, t * 0.21, 0.04], 0.006)
    }
  return p
}
