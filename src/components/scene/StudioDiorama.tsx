import * as T from 'three'
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { go, update, useAppStore } from '../../store/useAppStore'
import {
  ball,
  batch,
  black,
  box,
  cyan,
  cyl,
  edge,
  gold,
  label,
  metal,
  rubber,
  slab,
  std,
  tube,
  mesh,
  texture,
} from './kit'
import { fillSlot, finish } from './GlbSlot'
import { bustStartAngle, TurntableBust } from './props/TurntableBust'
import { ResinPrinter } from './props/ResinPrinter'
import { StudioDossier } from './props/StudioDossier'
import { DeskLamp } from './props/DeskLamp'
import { SculptMonitor } from './props/SculptMonitor'
import { AgentConsole } from './props/AgentConsole'
import { stations } from './stations'

function desk() {
  const p = new T.Group()
  const shadow = texture(128, 128, (c) => {
    const grad = c.createRadialGradient(64, 64, 5, 64, 64, 64)
    grad.addColorStop(0, '#010206')
    grad.addColorStop(0.52, '#010206dc')
    grad.addColorStop(1, '#01020600')
    c.fillStyle = grad
    c.fillRect(0, 0, 128, 128)
  })
  const ao = new T.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false })
  for (const [x, z, w, h, y] of [
    [0, 0, 15, 9, -1.01],
    [-2.548, 0.189, 3.5, 3.3],
    [-4.23, -1.16, 1.8, 1.88],
    [3.59, -1.06, 3.53, 3.13],
    [2.8, 1.34, 3.55, 2.27],
    [-1.79, 1.87, 3.05, 1.76],
    [0.07, 0.7, 4, 3.3],
    [1.2, -1.78, 2.6, 1.65],
    [-1, -1.76, 2.48, 1.66],
    [0, 0.12, 3.18, 1.33, 0.051],
    [1.13, 1.12, 0.65, 1, 0.051],
    [2.22, -0.8, 1.12, 1.2],
  ]) {
    const plane = mesh(p, new T.PlaneGeometry(w, h), ao, [x, y ?? 0.018, z], [-Math.PI / 2, 0, 0])
    plane.userData.shadow = true
    plane.raycast = () => {}
  }
  slab(p, black, [0, -0.805, 0], 9.28, 0.21, 4.93, 0.36)
  slab(p, metal, [0, -0.602, 0], 9.62, 0.081, 5.25, 0.36)
  slab(p, black, [0, -0.498, 0], 9.58, 0.239, 5.206, 0.33)
  slab(p, '#516072', [0, -0.245, 0], 9.7, 0.059, 5.3, 0.346)
  slab(p, std('#202630', 0.76, 0.17), [0, -0.169, 0], 9.715, 0.151, 5.32, 0.34)
  for (const s of [-1, 1]) {
    for (const z of [-1, 1]) {
      box(p, cyan, [s * 3.162, -0.353, z * 2.612], [2.24, 0.049, 0.035])
      box(p, cyan, [s * 4.797, -0.352, z * 1.708], [0.024, 0.044, 1.025])
      for (let j = 0; j < 3; j++)
        box(p, gold, [s * (4.27 - j * 0.126), 0.004, z * 2.395], [0.069, 0.01, 0.237], 0, [0, -0.41, 0])
      cyl(p, edge, [s * 4.55, 0.01, z * 2.241], 0.061, 0.012)
      cyl(p, black, [s * 4.55, 0.018, z * 2.241], 0.035, 0.008, 0.035, undefined, 6)
    }
    for (let j = 0; j < 13; j++)
      box(p, metal, [s * 4.806, -0.365, (j - 6) * 0.136], [0.054, 0.184, 0.053], 0, [-0.284, 0, 0])
    box(p, black, [s * 4.61, 0.002, 0], [0.012, 0.008, 4.184])
    for (let i = 0; i < 15; i++) box(p, metal, [s * (1.91 - i * 0.064), -0.363, 2.615], [0.031, 0.149, 0.043])
  }
  box(p, rubber, [0, -0.374, 2.629], [1.6, 0.275, 0.066], 0.024)
  label(p, 'F O U N D R Y    /    0 1', [0, -0.372, 2.67], 1.35, '#b0cbdc', [0, 0, 0])
  for (let i = 0; i < 34; i++)
    box(p, i % 5 ? metal : edge, [0.072 + i * 0.049, 0.008, 2.491], [0.012, 0.008, i % 5 ? 0.062 : 0.106])
  slab(p, '#141c27', [0.07, 0.007, 0.737], 2.918, 0.027, 1.955, 0.126)
  ball(p, metal, [1.139, 0.134, 1.117], [0.186, 0.125, 0.326], [0, -0.3, 0])
  box(p, cyan, [1.163, 0.246, 1.013], [0.021, 0.018, 0.117], 0, [0, -0.3, 0])
  for (let i = 0; i < 3; i++)
    tube(
      p,
      i === 1 ? '#914225' : black,
      [
        [-0.46 + i * 0.06, 0.3, -1.713],
        [-0.76, 0.13, -1.029 + i * 0.098],
        [-1.491 + i * 0.073, 0.065, -0.859],
        [-2.944, 0.071, -1.575 + i * 0.116],
        [-3.825, 0.04, -1.49],
      ],
      0.034,
    )
  tube(
    p,
    black,
    [
      [3.832, 0.385, -0.624],
      [4.537, 0.126, 0.11],
      [4.299, 0.062, 0.887],
      [3.557, 0.109, 1.165],
    ],
    0.048,
  )
  tube(
    p,
    black,
    [
      [-4.035, 0.219, -1.11],
      [-4.418, 0.136, 0.041],
      [-3.963, 0.064, 1.215],
      [-3.535, 0.043, 1.102],
      [-3.4, 0.092, 0.323],
    ],
    0.041,
  )
  return p
}
const builders = [TurntableBust, ResinPrinter, AgentConsole, SculptMonitor, StudioDossier, DeskLamp, desk]
export function select(i: number) {
  const s = useAppStore.getState()
  if (s.panel) return
  if (i === 5) s.toggleLight(true)
  else go(stations[i].path)
}
function Piece({ i }: { i: number }) {
  const station = stations[i],
    hover = useAppStore((s) => s.hover === i),
    mode = useAppStore((s) => s.shader)
  const root = useMemo(() => batch(builders[i]()), [i])
  useEffect(() => {
    let live = true
    fillSlot(root, () => live).then(() => {
      if (live) finish(root, useAppStore.getState().shader, useAppStore.getState().hover === i, i === 4)
    })
    return () => {
      live = false
    }
  }, [root, i])
  useEffect(() => finish(root, mode, hover, i === 4), [root, mode, hover, i])
  const pin = useRef<HTMLButtonElement | null>(null)
  const v = useMemo(() => new T.Vector3(), [])
  useFrame(({ clock, camera, size }, dt) => {
    const t = clock.elapsedTime
    if (i === 0) {
      const spin = root.getObjectByName('spin')!
      if (!hover)
        spin.rotation.y += Math.min(dt, 0.045) * (0.034 + 0.26 * (1 - Math.cos(spin.rotation.y - bustStartAngle)))
    }
    if (i === 1) {
      root.getObjectByName('lift')!.position.y = 1.9 + 0.183 * Math.sin(t * 1.25)
      const vat = root.getObjectByName('vat')!.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>
      if (mode === 'PBR') vat.material.emissiveIntensity = 1.84 + 0.29 * Math.sin(t * 2.36)
    }
    if (i === 2) {
      const g = root.getObjectByName('float')!
      g.position.y = 0.663 + Math.sin(t * 1.85) * 0.075
      g.rotation.y = t * 0.46
      root.getObjectByName('scan')!.position.y = 0.287 - ((t * 0.235) % 0.574)
      const term = root.getObjectByName('terminal')!
      term.rotation.x = -0.335 + 0.011 * Math.sin(t * 1.9)
    }
    if (i === 3 && mode === 'PBR')
      for (const n of [-1, 1]) {
        const m = root.getObjectByName('display' + n)!.children[0] as T.Mesh<
          T.BufferGeometry,
          T.MeshStandardMaterial
        >
        m.material.emissiveIntensity = 0.98 + 0.083 * Math.sin(t * 1.72 + n)
      }
    if (i === 5) {
      const day = useAppStore.getState().day
      const shade = root.getObjectByName('shade')!
      shade.rotation.z = T.MathUtils.damp(shade.rotation.z, day ? 0.42 : hover ? 0.61 : 0.55, 7, dt)
      if (mode === 'PBR') {
        const globe = root.getObjectByName('bulb')!.children[0] as T.Mesh<
          T.BufferGeometry,
          T.MeshStandardMaterial
        >
        const m = globe.material
        m.emissiveIntensity = T.MathUtils.damp(m.emissiveIntensity, day ? 0.08 : 5, 5.5, dt)
      }
    }
    if (!station) return
    if (!pin.current?.isConnected) pin.current = document.querySelector('[data-pin="' + i + '"]')
    if (pin.current) {
      v.fromArray(station.anchor)
      root.localToWorld(v)
      v.project(camera)
      pin.current.style.transform =
        'translate(-50%,-50%) translate(' +
        ((1 + v.x) * size.width) / 2 +
        'px,' +
        ((1 - v.y) * size.height) / 2 +
        'px)'
    }
  })
  return (
    <primitive
      object={root}
      position={station?.pos ?? [0, 0, 0]}
      rotation={[0, station?.angle ?? 0, 0]}
      {...(station
        ? {
            onPointerOver: (e: { stopPropagation: () => void }) => {
              e.stopPropagation()
              if (!useAppStore.getState().panel) update({ hover: i })
            },
            onPointerOut: () => {
              if (useAppStore.getState().hover === i) update({ hover: -1 })
            },
            onClick: (e: { stopPropagation: () => void; delta: number }) => {
              e.stopPropagation()
              if (e.delta < 5) select(i)
            },
          }
        : {})}
    />
  )
}
export function StudioDiorama() {
  return (
    <>
      {builders.map((_, i) => (
        <Piece key={i} i={i} />
      ))}
    </>
  )
}
