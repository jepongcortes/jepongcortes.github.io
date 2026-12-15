import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import { hasAsset } from '../../config/site'
const draco = new DRACOLoader().setDecoderPath('/draco/')
const loader = new GLTFLoader().setDRACOLoader(draco)
const manifest: Promise<Record<string, string | null>> = fetch('/models/manifest.json')
  .then((r) => r.json())
  .catch(() => ({}))

export async function loadModel(path: string, height: number) {
  if (!hasAsset(path)) throw Error('Model unavailable')
  const { scene } = await loader.loadAsync(path)
  const bounds = new T.Box3().setFromObject(scene),
    size = bounds.getSize(new T.Vector3()),
    center = bounds.getCenter(new T.Vector3())
  if (bounds.isEmpty() || size.y <= 0 || !Number.isFinite(size.length())) throw Error('Empty model')
  const model = new T.Group()
  scene.position.sub(new T.Vector3(center.x, bounds.min.y, center.z))
  model.add(scene)
  model.scale.setScalar(height / Math.max(size.y, size.x * 0.82, size.z * 0.82))
  scene.traverse((o) => {
    if (o instanceof T.Mesh) {
      o.castShadow = true
      o.receiveShadow = true
    }
  })
  return model
}

export async function fillSlot(root: T.Group, live: () => boolean) {
  const files = await manifest
  // Match the original turntable bust's measured height, including its antennae.
  for (const [key, height] of Object.entries({ heroBust: 2.597, resinPrinterModel: 1, gameProp: 0.55 })) {
    const slot = root.getObjectByName(key),
      file = files?.[key]
    if (!slot || typeof file !== 'string' || !file) continue
    try {
      const model = await loadModel(file.startsWith('/') ? file : '/models/' + file, height)
      if (live()) {
        slot.clear()
        slot.add(model)
      }
    } catch {
      /* Keep the procedural asset mounted on any decode failure. */
    }
  }
}

const clay = new T.MeshStandardMaterial({ color: '#c1b7af', roughness: 0.86 })
// Barycentric coordinates expose triangle edges with pixel-width antialiasing.
// Opaque faces keep hidden edges out of view and preserve depth for the next mesh.
function wireShader(color: string) {
  const mat = new T.MeshBasicMaterial({ color })
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'attribute vec3 corner; varying vec3 vCorner; varying float shade;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n vCorner = corner; shade = 0.38 + 0.62 * abs(dot(normalize(normalMatrix * normal), normalize(vec3(-0.3,0.55,0.8))));',
      )
    shader.fragmentShader =
      'varying vec3 vCorner; varying float shade;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        'vec3 delta=fwidth(vCorner); vec3 ramp=smoothstep(vec3(0.),delta*0.85,vCorner); float edge=1.0-min(ramp.x,min(ramp.y,ramp.z)); diffuseColor.rgb=shade*mix(vec3(0.009,0.024,0.043), diffuseColor.rgb,edge*0.74);',
      )
  }
  return mat
}
const wire = wireShader('#55c7ff'),
  selectedWire = wireShader('#ffcc80')
function topology(source: T.BufferGeometry) {
  const geo = source.index ? source.toNonIndexed() : source
  const count = geo.attributes.position.count
  const corners = new Uint8Array(count * 3)
  for (let i = 0; i < count; i++) corners[i * 3 + (i % 3)] = 1
  geo.setAttribute('corner', new T.BufferAttribute(corners, 3))
  return geo
}
export function finish(root: T.Object3D, mode: string, hover = false, warm = false) {
  root.traverse((o) => {
    if (!(o instanceof T.Mesh)) return
    if (o.userData.shadow) {
      o.visible = mode !== 'Wireframe'
      return
    }
    const original = (o.userData.pbr ??= o.material)
    if (mode === 'Wireframe') {
      o.userData.solid ??= o.geometry
      o.geometry = o.userData.topology ??= topology(o.geometry)
      o.material = hover ? selectedWire : wire
      return
    }
    if (o.userData.solid) o.geometry = o.userData.solid
    const src = mode === 'Clay' ? clay : original
    if (!hover) {
      o.material = src
      return
    }
    const highlight = (m: T.Material) => {
      if (!(m instanceof T.MeshStandardMaterial)) return m
      const tint = warm ? '#ffae53' : '#38bdf8'
      if (m.emissiveMap && m.emissiveMap !== m.map) {
        // Apply the hover tint after the map so unlit armor highlights and the lights stay on.
        const mat = m.clone()
        mat.onBeforeCompile = (shader) => {
          shader.uniforms.hoverTint = { value: new T.Color(tint).multiplyScalar(0.25) }
          shader.fragmentShader =
            'uniform vec3 hoverTint;\n' +
            shader.fragmentShader.replace(
              '#include <emissivemap_fragment>',
              '#include <emissivemap_fragment>\ntotalEmissiveRadiance += hoverTint;',
            )
        }
        return mat
      }
      if (m.emissive.getHex() !== 0) return m
      const mat = m.clone()
      mat.emissive.set(tint)
      mat.emissiveIntensity = 0.25
      return mat
    }
    o.material = o.userData[mode] ??= Array.isArray(src) ? src.map(highlight) : highlight(src)
  })
}
