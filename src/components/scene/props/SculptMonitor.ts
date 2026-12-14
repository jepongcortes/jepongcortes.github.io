import * as T from 'three'
import { black, box, cyan, edge, gold, group, mesh, metal, rubber, texture, tube, white } from '../kit'
import { sentinel } from './TurntableBust'
import { hasAsset } from '../../../config/site'

function screen(nodes: boolean) {
  if (!nodes && hasAsset('/textures/monitor-screen.png')) {
    const t = new T.TextureLoader().load('/textures/monitor-screen.png')
    t.colorSpace = T.SRGBColorSpace
    return t
  }
  return texture(960, 600, (c) => {
    c.fillStyle = '#101d2b'
    c.fillRect(0, 0, 960, 600)
    c.fillStyle = '#213447'
    c.fillRect(0, 0, 960, 48)
    c.fillRect(0, 51, 42, 510)
    c.fillRect(760, 52, 200, 510)
    c.font = 'bold 16px monospace'
    c.fillStyle = '#b7e7ff'
    c.fillText(
      nodes
        ? 'NODE EDITOR    /    MATERIAL GRAPH     +'
        : 'VIEWPORT    /    PERSPECTIVE    +     SHADED    WIREFRAME',
      22,
      29,
    )
    for (let i = 0; i < 18; i++) {
      c.fillStyle = i === 2 ? '#43ccfa' : '#67889e'
      c.fillRect(14, 72 + 26 * i, 13, 13)
      c.fillStyle = i % 4 ? '#527189' : '#92bbcd'
      c.fillRect(780, 70 + 26 * i, 40 + Math.cos(i * 83) * 25, 7)
      c.fillStyle = i % 4 ? '#304c63' : '#147bab'
      c.fillRect(853, 68 + 26 * i, 84, 14)
    }
    for (let i = 0; i < 75; i++) {
      c.fillStyle = i === 18 ? '#ffb055' : '#436481'
      c.fillRect(i * 13, 578, 4, 12)
    }
    c.save()
    c.beginPath()
    c.rect(45, 52, 710, 508)
    c.clip()
    for (let x = 50; x < 760; x += 26)
      for (let y = 62; y < 560; y += 26) {
        c.fillStyle = '#51738d'
        c.fillRect(x, y, 2, 2)
      }
    if (nodes) {
      const spots = [
        [80, 105],
        [72, 356],
        [281, 198],
        [325, 427],
        [490, 108],
        [601, 314],
      ]
      ;[
        [0, 2],
        [1, 2],
        [1, 3],
        [2, 4],
        [2, 5],
        [3, 5],
        [4, 5],
      ].forEach(([i, j]) => {
        const [x, y] = spots[i],
          [a, b] = spots[j]
        c.beginPath()
        c.moveTo(x + 112, y + 55)
        c.bezierCurveTo(x + 205, y + 55, a - 70, b + 49, a, b + 49)
        c.strokeStyle = i % 2 ? '#ffac4b' : '#5ee5ff'
        c.lineWidth = 3
        c.stroke()
      })
      spots.forEach(([x, y], i) => {
        c.fillStyle = '#34485e'
        c.fillRect(x, y, 122, 118)
        c.fillStyle = ['#228cb2', '#b57835', '#218ec0'][i % 3]
        c.fillRect(x, y, 122, 23)
        c.fillStyle = '#ecf9ff'
        c.font = '13px monospace'
        c.fillText(['Texture', 'Normal', 'Mix', 'AO', 'Roughness', 'Output'][i], x + 10, y + 17)
        for (let j = 0; j < 4; j++) {
          c.fillStyle = '#859fb2'
          c.fillRect(x + 20, y + 40 + j * 20, 67, 5)
          c.fillStyle = '#81edff'
          c.fillRect(x - 4, y + 39 + j * 20, 8, 8)
          c.fillRect(x + 117, y + 39 + j * 20, 8, 8)
        }
      })
    } else {
      const bust = sentinel()
      bust.rotation.set(0.18, 0.62, 0)
      bust.updateMatrixWorld()
      const faces: { v: T.Vector3[]; z: number }[] = []
      bust.traverse((o) => {
        if (!(o instanceof T.Mesh)) return
        const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry
        for (let i = 0; i < g.attributes.position.count; i += 3) {
          const v = [0, 1, 2].map((j) =>
            new T.Vector3().fromBufferAttribute(g.attributes.position, i + j).applyMatrix4(o.matrixWorld),
          )
          if (v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).z * o.matrixWorld.determinant() >= 0)
            faces.push({ v, z: v.reduce((a, b) => a + b.z / 3, 0) })
        }
      })
      faces
        .sort((a, b) => a.z - b.z)
        .forEach(({ v, z }) => {
          c.beginPath()
          v.forEach(({ x, y }) => c.lineTo(396 + x * 222, 610 - y * 222))
          c.closePath()
          c.fillStyle = 'hsl(200 46% ' + (23 + z * 24) + '%)'
          c.fill()
          c.strokeStyle = '#89deff'
          c.lineWidth = 1.1
          c.stroke()
        })
    }
    c.restore()
  })
}
export function SculptMonitor() {
  const p = new T.Group()
  for (const s of [-1, 1]) {
    const g = group(p, [s * 1.145, 0, 0], [0, -s * 0.23, 0])
    box(g, rubber, [0, 0.061, 0], [1.04, 0.12, 0.68], 0.049)
    box(g, metal, [0, 0.774, -0.13], [0.2, 1.6, 0.175], 0.035)
    box(g, metal, [0, 1.952, 0], [2.319, 1.54, 0.128], 0.063)
    box(g, black, [0, 1.952, 0.055], [2.29, 1.51, 0.096], 0.045)
    const map = screen(s === 1)
    const scr = group(g, [0, 1.977, 0.107], undefined, 'display' + s)
    mesh(
      scr,
      new T.PlaneGeometry(2.205, 1.373),
      new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: 'white', emissiveIntensity: 1.1 }),
      [0, 0, 0],
    )
    box(g, cyan, [0.988, 1.244, 0.108], [0.093, 0.012, 0.008])
    tube(g, black, [
      [0.46, 1.29, -0.11],
      [0.38, 0.41, -0.14],
      [0.16, 0.112, -0.38],
      [0, 0.058, -0.52],
    ])
  }
  const k = group(p, [0, 0, 1.83], [-0.07, 0, 0])
  box(k, metal, [0, 0.105, 0], [2.31, 0.13, 0.86], 0.047)
  box(k, black, [0, 0.166, 0], [2.25, 0.035, 0.803], 0.018)
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 15; j++) {
      if (i === 4 && j > 4 && j < 10) continue
      const space = i === 4 && j === 4
      box(
        k,
        (j === 0 && i === 0) || (j === 14 && i === 3) ? gold : j % 5 === 0 || i === 4 ? edge : '#374455',
        [(space ? 0 : j - 7) * 0.146, 0.204, (i - 2) * 0.148],
        [space ? 0.86 : 0.129, 0.061, 0.128],
        0.013,
      )
      if (!space) box(k, white, [(j - 7) * 0.146, 0.236, (i - 2) * 0.148], [0.032, 0.002, 0.012])
    }
  return p
}
