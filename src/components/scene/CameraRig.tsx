import * as T from 'three'
import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
import type { OrbitControls as Controls } from 'three-stdlib'
import { useAppStore } from '../../store/useAppStore'
import { stations } from './stations'

export function CameraRig() {
  const ref = useRef<Controls>(null),
    moving = useRef(false),
    first = useRef(true)
  const dest = useRef(new T.Vector3()),
    eye = useRef(new T.Vector3()),
    zoom = useRef(1)
  const {
    camera,
    size: { width: w, height: h },
  } = useThree()
  const { panel, lens, reset } = useAppStore()
  useLayoutEffect(() => {
    const ctrl = ref.current!
    const focus = stations.find((s) => s.path === panel)
    const phone = w < 760
    const base = Math.min(w / (phone ? 11.55 : 13.84), h / (phone ? 10.9 : w <= 940 ? 10.86 : 9.1))
    // Lower the viewing angle to see the figurine's face beneath the fringe.
    const figurine = focus?.id === 'print-figurine' && (!phone || h >= 546)
    const dir = (figurine ? new T.Vector3(-9, 2.65, 14) : new T.Vector3(-6.61, 8.82, 14)).normalize()
    const right = new T.Vector3().crossVectors(camera.up, dir).normalize()
    const up = new T.Vector3().crossVectors(dir, right)
    const goal = dest.current.set(0, 1.015, 0)
    if (panel && phone && focus && h >= 546) {
      goal.fromArray(focus.focus)
      zoom.current = figurine ? Math.min(w / 5.3, h / 11.4) : Math.min(w / 6.8, h / 13.5)
      goal.addScaledVector(up, (-h * 0.33) / zoom.current)
    } else if (panel && !phone) {
      const available = w - Math.min(w * 0.44, 590)
      zoom.current = figurine
        ? Math.min(available / 4.4, h / 4)
        : focus
          ? Math.min(available / 6.45, h / 5.75)
          : Math.min(available / 11.7, h / 8.04)
      if (focus) goal.fromArray(focus.focus)
      goal.addScaledVector(right, (w - available) / 2 / zoom.current)
    } else {
      zoom.current = base
      goal.addScaledVector(up, phone ? 0.35 : w <= 940 ? -0.48 : -0.185)
      if (lens !== 'All') {
        goal.addScaledVector(right, lens === '3D Art' ? -0.381 : 0.381)
        zoom.current *= 1.035
      }
    }
    eye.current.copy(goal).addScaledVector(dir, 20)
    moving.current = true
    if (first.current) {
      camera.zoom = zoom.current
      camera.position.copy(eye.current)
      ctrl.target.copy(dest.current)
      camera.updateProjectionMatrix()
      ctrl.update()
      first.current = false
    }
  }, [w, h, panel, lens, reset, camera])
  useFrame((_, dt) => {
    if (!moving.current || !ref.current) return
    const ctrl = ref.current,
      k = 1 - Math.exp(-Math.min(dt, 0.24) * 7.3)
    ctrl.target.lerp(dest.current, k)
    camera.position.lerp(eye.current, k)
    camera.zoom = T.MathUtils.lerp(camera.zoom, zoom.current, k)
    camera.updateProjectionMatrix()
    ctrl.update()
    if (
      camera.position.distanceToSquared(eye.current) < 0.00001 &&
      Math.abs(camera.zoom - zoom.current) < 0.02
    )
      moving.current = false
  })
  return (
    <OrbitControls
      ref={ref}
      makeDefault
      enableDamping
      dampingFactor={0.14}
      enablePan={false}
      rotateSpeed={0.65}
      minPolarAngle={0.35}
      maxPolarAngle={1.425}
      minAzimuthAngle={-1.49}
      maxAzimuthAngle={1.44}
      minZoom={Math.min(w, h) / 18}
      maxZoom={Math.max(w, h) / 3}
      onStart={() => {
        moving.current = false
      }}
    />
  )
}
