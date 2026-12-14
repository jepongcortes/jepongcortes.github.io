import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Grid } from '@react-three/drei'
import { Bloom, EffectComposer } from '@react-three/postprocessing'
import { useEffect, useRef, useState } from 'react'
import { NoToneMapping } from 'three'
import { update, useAppStore } from '../../store/useAppStore'
import { CameraRig } from './CameraRig'
import { FoundryLighting } from './FoundryLighting'
import { StudioDiorama } from './StudioDiorama'

function Telemetry() {
  const { gl } = useThree()
  const data = useRef({ frames: 0, last: 0 })
  useEffect(() => {
    const lost = (e: Event) => {
      e.preventDefault()
      useAppStore.getState().setLite(true)
    }
    gl.domElement.addEventListener('webglcontextlost', lost)
    const id = requestAnimationFrame(() => update({ ready: true }))
    return () => {
      cancelAnimationFrame(id)
      gl.domElement.removeEventListener('webglcontextlost', lost)
    }
  }, [gl])
  useFrame(({ clock }) => {
    gl.info.autoReset = false
    const stats = data.current
    if (stats.frames < 3) stats.last = clock.elapsedTime
    const elapsed = clock.elapsedTime - stats.last
    if (elapsed > 0.65) {
      const el = document.getElementById('stats')
      if (el)
        el.textContent =
          Math.round((stats.frames - 2) / elapsed) +
          ' FPS   /   ' +
          (gl.info.render.triangles / 1000).toFixed(1) +
          'K TRIS   /   ' +
          gl.info.render.calls +
          ' CALLS'
      stats.frames = 0
      stats.last = clock.elapsedTime
    }
    stats.frames++
    gl.info.reset()
  }, -2)
  return null
}
export default function StudioCanvas() {
  const day = useAppStore((s) => s.day)
  const [supported] = useState(() => {
    try {
      const test = document.createElement('canvas').getContext('webgl2')
      if (!test) return false
      test.getExtension('WEBGL_lose_context')?.loseContext()
      return true
    } catch {
      return false
    }
  })
  useEffect(() => {
    if (!supported) useAppStore.getState().setLite(true)
  }, [supported])
  if (!supported) return null
  const low = matchMedia('(max-width: 760px)').matches || navigator.hardwareConcurrency <= 4
  return (
    <Canvas
      orthographic
      shadows
      dpr={[1, low ? 1.5 : 2]}
      camera={{ near: 0.1, far: 90, position: [-5, 8, 14] }}
      gl={{ antialias: true, alpha: true, toneMapping: NoToneMapping }}
    >
      <CameraRig />
      <FoundryLighting />
      <Grid
        position={[0, -1.05, 0]}
        args={[120, 120]}
        cellSize={0.71}
        sectionSize={3.55}
        cellThickness={0.56}
        sectionThickness={0.79}
        cellColor={day ? '#536279' : '#273546'}
        sectionColor={day ? '#8295ad' : '#37485c'}
        fadeDistance={38}
        fadeStrength={1.6}
        infiniteGrid
      />
      <StudioDiorama />
      <EffectComposer multisampling={low ? 0 : 2}>
        <Bloom intensity={0.53} luminanceThreshold={1.1} mipmapBlur levels={4} />
      </EffectComposer>
      <Telemetry />
    </Canvas>
  )
}
