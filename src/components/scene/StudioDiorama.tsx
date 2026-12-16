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
import { StudioDossier } from './props/StudioDossier'
import { DeskLamp } from './props/DeskLamp'
import { SculptMonitor } from './props/SculptMonitor'
import { AgentConsole } from './props/AgentConsole'
import { PrintFigurine } from './props/PrintFigurine'
import { figurinePosition, stations } from './stations'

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
    [3.59, -1.046, 3.55, 2.27],
    [figurinePosition[0], figurinePosition[2], 2.56, 2.56],
    [figurinePosition[0], figurinePosition[2], 1.24, 1.4, 0.139],
    [-1.79, 1.87, 3.05, 1.76],
    [0.07, 0.7, 4, 3.3],
    [1.2, -1.78, 2.6, 1.65],
    [-1, -1.76, 2.48, 1.66],
    [0, 0.12, 3.18, 1.33, 0.051],
    [1.13, 1.12, 0.65, 1, 0.051],
  ]) {
    const plane = mesh(p, new T.PlaneGeometry(w, h), ao, [x, y ?? 0.018, z], [-Math.PI / 2, 0, 0])
    plane.userData.shadow = true
    plane.raycast = () => {}
  }
  slab(p, black, [0, -0.805, 0], 9.28, 0.21, 4.93, 0.36)
  slab(p, metal, [0, -0.602, 0], 9.62, 0.081, 5.25, 0.36)
  slab(p, black, [0, -0.498, 0], 9.58, 0.239, 5.206, 0.33)
  slab(p, '#516072', [0, -0.245, 0], 9.7, 0.059, 5.3, 0.346)
  slab(p, std('#312f2e', 0.82, 0.13), [0, -0.169, 0], 9.715, 0.151, 5.32, 0.34)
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
  slab(p, std('#202124', 0.86, 0.1), [0.07, 0.007, 0.737], 2.918, 0.027, 1.955, 0.126)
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

type Station = (typeof stations)[number]
const builders = {
  'turntable-bust': TurntableBust,
  'print-figurine': PrintFigurine,
  'agent-console': AgentConsole,
  'sculpt-monitor': SculptMonitor,
  'studio-dossier': StudioDossier,
  'desk-lamp': () => new DeskLamp(useAppStore.getState().lampOn),
}
function select(station: Station) {
  const s = useAppStore.getState()
  if (s.panel) return
  if (station.id === 'desk-lamp') s.toggleLight()
  else go(station.path)
}
function Piece({ station }: { station?: Station }) {
  const hover = useAppStore((s) => s.hover === station?.pin),
    mode = useAppStore((s) => s.shader)
  const root = useMemo(() => batch(station ? builders[station.id]() : desk()), [station])
  const warm = station?.id === 'studio-dossier'
  useEffect(() => {
    let live = true
    fillSlot(root, () => live).then(() => {
      const state = useAppStore.getState()
      if (live) finish(root, state.shader, state.hover === station?.pin, warm)
    })
    return () => {
      live = false
    }
  }, [root, station, warm])
  useEffect(() => finish(root, mode, hover, warm), [root, mode, hover, warm])
  const pin = useRef<HTMLButtonElement | null>(null)
  const v = useMemo(() => new T.Vector3(), [])
  useFrame(({ clock, camera, size }, dt) => {
    const t = clock.elapsedTime
    if (!station) return
    if (station.id === 'turntable-bust') {
      const spin = root.getObjectByName('spin')!
      if (!hover)
        spin.rotation.y += Math.min(dt, 0.045) * (0.034 + 0.26 * (1 - Math.cos(spin.rotation.y - bustStartAngle)))
    }
    if (station.id === 'agent-console') {
      const g = root.getObjectByName('float')!
      g.position.y = 0.663 + Math.sin(t * 1.85) * 0.075
      g.rotation.y = t * 0.46
      root.getObjectByName('scan')!.position.y = 0.287 - ((t * 0.235) % 0.574)
      const term = root.getObjectByName('terminal')!
      term.rotation.x = -0.335 + 0.011 * Math.sin(t * 1.9)
    }
    if (station.id === 'sculpt-monitor' && mode === 'PBR')
      for (const n of [-1, 1]) {
        const m = root.getObjectByName('display' + n)!.children[0] as T.Mesh<
          T.BufferGeometry,
          T.MeshStandardMaterial
        >
        m.material.emissiveIntensity = 0.98 + 0.083 * Math.sin(t * 1.72 + n)
      }
    if (root instanceof DeskLamp) root.updateLamp(useAppStore.getState().lampOn, dt)
    if (!pin.current?.isConnected) pin.current = document.querySelector('[data-pin="' + station.pin + '"]')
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
              if (!useAppStore.getState().panel) update({ hover: station.pin })
            },
            onPointerOut: () => {
              if (useAppStore.getState().hover === station.pin) update({ hover: -1 })
            },
            onClick: (e: { stopPropagation: () => void; delta: number }) => {
              e.stopPropagation()
              if (e.delta < 5) select(station)
            },
          }
        : {})}
    />
  )
}
export function StudioDiorama() {
  return (
    <>
      {stations.map((station) => (
        <Piece key={station.id} station={station} />
      ))}
      <Piece />
    </>
  )
}
