import * as T from 'three'
import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { useAppStore } from '../../store/useAppStore'
import { texture } from './kit'

// Fade the shadow-receiving floor into the dark studio beyond the workbench.
function floorFalloff() {
  return texture(256, 256, (ctx) => {
    const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
    gradient.addColorStop(0, '#fff')
    gradient.addColorStop(0.3, '#b8b8b8')
    gradient.addColorStop(0.55, '#606060')
    gradient.addColorStop(0.8, '#1b1b1b')
    gradient.addColorStop(1, '#000')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 256, 256)
  })
}

export function FoundryLighting() {
  const { gl, scene } = useThree()
  const lampOn = useAppStore((s) => s.lampOn)
  const warmth = useRef(Number(lampOn))
  const falloff = useMemo(floorFalloff, [])
  const floor = useRef<T.MeshStandardMaterial>(null)
  const key = useRef<T.DirectionalLight>(null),
    fill = useRef<T.HemisphereLight>(null),
    rim = useRef<T.DirectionalLight>(null)
  useEffect(() => {
    const pm = new T.PMREMGenerator(gl),
      room = new RoomEnvironment(),
      env = pm.fromScene(room, 0.04)
    scene.environment = env.texture
    scene.environmentIntensity = 0.12
    pm.dispose()
    room.dispose()
    return () => {
      env.dispose()
      falloff.dispose()
      scene.environment = null
    }
  }, [gl, scene, falloff])
  useFrame(({ clock }, dt) => {
    const w = (warmth.current = T.MathUtils.damp(warmth.current, Number(lampOn), 7, dt))
    floor.current!.visible = w > 0.001
    floor.current!.opacity = w
    // Keep the cool studio light and add a broad warm key and bounce from the lamp.
    fill.current!.intensity = 0.2 + 0.64 * w
    fill.current!.color.setRGB(0.6 + 0.4 * w, 0.74, 1 - 0.8 * w)
    key.current!.color.setRGB(0.78 + 1.68 * w, 0.84 + 0.98 * w, 0.97 - 0.14 * w)
    rim.current!.intensity = 1.16 - 0.62 * w + 0.12 * Math.sin(clock.elapsedTime * 1.4)
  })
  return (
    <>
      <mesh position={[-1.5, -1.06, 0.25]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow renderOrder={-1}>
        <planeGeometry args={[26, 22]} />
        <meshStandardMaterial
          ref={floor}
          alphaMap={falloff}
          color="#a88d43"
          roughness={1}
          transparent
          depthWrite={false}
        />
      </mesh>
      <hemisphereLight ref={fill} groundColor="#87745a" />
      <directionalLight
        ref={key}
        position={[-6, 7, 6]}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-normalBias={0.017}
        shadow-bias={-0.00025}
        shadow-camera-near={0.5}
        shadow-camera-far={22}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
      />
      <directionalLight ref={rim} position={[3, 3, -5]} color="#64bbff" />
      <pointLight position={[0.2, 1, -1]} intensity={1.02} distance={2.51} color="#36b5fa" />
    </>
  )
}
