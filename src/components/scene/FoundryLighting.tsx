import * as T from 'three'
import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { useAppStore } from '../../store/useAppStore'

export function FoundryLighting() {
  const { gl, scene } = useThree()
  const day = useAppStore((s) => s.day),
    v = useRef(Number(day))
  const key = useRef<T.DirectionalLight>(null),
    lamp = useRef<T.PointLight>(null),
    fill = useRef<T.HemisphereLight>(null),
    rim = useRef<T.DirectionalLight>(null)
  useEffect(() => {
    const pm = new T.PMREMGenerator(gl),
      room = new RoomEnvironment(),
      env = pm.fromScene(room, 0.04)
    scene.environment = env.texture
    pm.dispose()
    room.dispose()
    return () => {
      env.dispose()
      scene.environment = null
    }
  }, [gl, scene])
  useFrame(({ clock }, dt) => {
    const d = (v.current = T.MathUtils.damp(v.current, Number(day), 4.5, dt))
    scene.environmentIntensity = 0.125 + d * 0.19
    fill.current!.intensity = 0.23 + d * 0.34
    key.current!.intensity = 1.12 + d * 0.68
    key.current!.color.setRGB(0.83 + 0.17 * d, 0.873 + 0.07 * d, 1 - 0.116 * d)
    rim.current!.intensity = 1.26 - 0.68 * d + 0.12 * Math.sin(clock.elapsedTime * 1.4)
    lamp.current!.intensity = 6.4 - 5 * d
    lamp.current!.color.setRGB(1, 0.364 + 0.551 * d, 0.093 + 0.71 * d)
  })
  return (
    <>
      <hemisphereLight ref={fill} color="#c9dfff" groundColor="#4e536e" />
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
      <pointLight ref={lamp} position={[-3.435, 2.53, -0.21]} distance={5} />
      <pointLight position={[2.125, 1.166, 1.22]} intensity={1.51} distance={2.41} color="#17c5ff" />
      <pointLight position={[0.2, 1, -1]} intensity={1.02} distance={2.51} color="#36b5fa" />
      <pointLight position={[3.505, 1.14, -0.643]} intensity={1.02} distance={1.77} color="#ff6326" />
    </>
  )
}
