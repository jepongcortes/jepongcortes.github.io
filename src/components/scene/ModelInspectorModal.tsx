import { useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import type { Group } from 'three'
import { modes, type Shader } from '../../store/useAppStore'
import { finish, loadModel } from './GlbSlot'
export default function ModelInspector({ src }: { src: string }) {
  const [model, set] = useState<Group>(),
    [error, fail] = useState(false),
    [mode, shade] = useState<Shader>('PBR')
  useEffect(() => {
    let live = true
    loadModel(src, 2)
      .then((o) => {
        if (live) set(o)
      })
      .catch(() => fail(true))
    return () => {
      live = false
    }
  }, [src])
  useEffect(() => {
    if (model) finish(model, mode)
  }, [mode, model])
  if (!model) return <p>{error ? 'This model is unavailable.' : 'Loading model…'}</p>
  return (
    <div className="inspector">
      <Canvas camera={{ position: [0, 0.5, 4], fov: 38 }} dpr={[1, 1.5]}>
        <ambientLight intensity={1.15} />
        <directionalLight intensity={2.4} position={[2, 4, 3]} />
        <directionalLight position={[-2, 3, -2]} intensity={2.5} color="#7dcaff" />
        <primitive object={model} position={[0, -1, 0]} />
        <OrbitControls autoRotate autoRotateSpeed={1.5} enablePan={false} />
      </Canvas>
      <div className="toolbar">
        {modes.map((m) => (
          <button key={m} onClick={() => shade(m)} aria-pressed={mode === m}>
            {m}
          </button>
        ))}
      </div>
    </div>
  )
}
