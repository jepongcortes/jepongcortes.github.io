import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export type V = [number, number, number]
export type Paint = T.Material | string
export const black = '#0c1119',
  metal = '#435065',
  rubber = '#171e29',
  edge = '#738497',
  white = '#dedfd9',
  gold = '#ec8126'
export function std(color: string, roughness = 0.47, metalness = 0.36) {
  return new T.MeshStandardMaterial({ color, metalness, roughness })
}
export function lit(color: string, intensity = 2.8) {
  return new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity })
}
export const cyan = lit('#18caff', 2.1),
  amber = lit('#ff941c', 2.3),
  ivory = std(white, 0.35, 0.24)
const paints = new Map<string, T.Material>()
export function paint(m: Paint) {
  if (typeof m !== 'string') return m
  if (!paints.has(m)) paints.set(m, std(m))
  return paints.get(m)!
}
export function place<O extends T.Object3D>(parent: T.Object3D, obj: O, pos: V, rot?: V) {
  parent.add(obj)
  obj.position.set(...pos)
  if (rot) obj.rotation.set(...rot)
  return obj
}
export function group(parent: T.Object3D, pos: V = [0, 0, 0], rot?: V, name = '') {
  const g = place(parent, new T.Group(), pos, rot)
  g.name = name
  return g
}
export function mesh(p: T.Object3D, geo: T.BufferGeometry, m: Paint, pos: V, rot?: V) {
  const o = place(p, new T.Mesh(geo, paint(m)), pos, rot)
  o.castShadow = !o.material.transparent
  o.receiveShadow = true
  return o
}
export function box(p: T.Object3D, m: Paint, pos: V, d: V, r = 0, rot?: V) {
  return mesh(p, r ? new RoundedBoxGeometry(...d, 1, r) : new T.BoxGeometry(...d), m, pos, rot)
}
export function cyl(p: T.Object3D, m: Paint, pos: V, r: number, h: number, rt = r, rot?: V, n = 32) {
  return mesh(p, new T.CylinderGeometry(rt, r, h, n), m, pos, rot)
}
export function ball(p: T.Object3D, m: Paint, pos: V, size: V, rot?: V) {
  const b = mesh(p, new T.SphereGeometry(1, 24, 14), m, pos, rot)
  b.scale.set(...size)
  return b
}
export function rod(p: T.Object3D, m: Paint, a: V, b: V, r: number) {
  const v = new T.Vector3(...b).sub(new T.Vector3(...a))
  const o = cyl(p, m, [a[0] + v.x / 2, a[1] + v.y / 2, a[2] + v.z / 2], r, v.length(), r, undefined, 12)
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())
  return o
}
export function tube(p: T.Object3D, m: Paint, points: V[], radius = 0.025) {
  return mesh(
    p,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v))),
      points.length * 6,
      radius,
      7,
    ),
    m,
    [0, 0, 0],
  )
}
export function ring(p: T.Object3D, m: Paint, pos: V, r: number, w = 0.01, rot: V = [Math.PI / 2, 0, 0]) {
  return mesh(p, new T.TorusGeometry(r, w, 6, 56), m, pos, rot)
}
export function plate(
  p: T.Object3D,
  m: Paint,
  pos: V,
  outline: number[][],
  depth: number,
  bevel = 0.015,
  rot?: V,
) {
  const shape = new T.Shape(outline.map(([x, y]) => new T.Vector2(x, y)))
  return mesh(
    p,
    new T.ExtrudeGeometry(shape, { depth, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1 }),
    m,
    pos,
    rot,
  )
}
export function slab(p: T.Object3D, m: Paint, pos: V, w: number, h: number, d: number, c = 0.18) {
  const a = w / 2,
    b = d / 2
  return plate(
    p,
    m,
    pos,
    [
      [a - c, b],
      [a, b - c],
      [a, c - b],
      [a - c, -b],
      [c - a, -b],
      [-a, c - b],
      [-a, b - c],
      [c - a, b],
    ],
    h,
    0.018,
    [-Math.PI / 2, 0, 0],
  )
}
export function texture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d')!)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
export function label(
  p: T.Object3D,
  text: string,
  pos: V,
  width: number,
  color = '#cee8f4',
  rot: V = [-Math.PI / 2, 0, 0],
) {
  const map = texture(512, 80, (c) => {
    c.fillStyle = color
    c.font = 'bold 62px monospace'
    c.textAlign = 'center'
    c.fillText(text, 256, 62, 500)
  })
  return mesh(
    p,
    new T.PlaneGeometry(width, width / 6.4),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    pos,
    rot,
  )
}
// Batch stationary parts within each animated pivot while keeping the real triangle edges.
export function batch(root: T.Group) {
  const bins = new Map<T.Material, T.BufferGeometry[]>()
  root.updateWorldMatrix(true, true)
  const inv = root.matrixWorld.clone().invert()
  function visit(o: T.Object3D) {
    if (o !== root && o instanceof T.Group && o.name) {
      batch(o)
      return
    }
    if (o instanceof T.Mesh && !o.material.transparent) {
      const geo: T.BufferGeometry = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry
      const transform = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld)
      geo.applyMatrix4(transform)
      if (transform.determinant() < 0) {
        for (const attribute of Object.values(geo.attributes)) {
          const arr = attribute.array
          for (let i = 0; i < attribute.count; i += 3)
            for (let j = 0; j < attribute.itemSize; j++) {
              const a = i * attribute.itemSize + j,
                b = a + attribute.itemSize,
                t = arr[a]
              arr[a] = arr[b]
              arr[b] = t
            }
        }
      }
      if (!bins.has(o.material)) bins.set(o.material, [])
      bins.get(o.material)!.push(geo)
      o.removeFromParent()
    } else [...o.children].forEach(visit)
  }
  visit(root)
  bins.forEach((gs, m) => mesh(root, mergeGeometries(gs), m, [0, 0, 0]))
  return root
}
