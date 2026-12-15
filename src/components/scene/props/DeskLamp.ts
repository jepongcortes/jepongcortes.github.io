import * as T from 'three'
import { amber, black, cyl, edge, gold, group, lit, metal, ring, rod, rubber, tube } from '../kit'

function buildArm(p: T.Group, indicator: T.MeshStandardMaterial) {
  cyl(p, rubber, [0, 0.094, 0], 0.5, 0.178, 0.439)
  cyl(p, metal, [0, 0.202, 0], 0.388, 0.101, 0.267)
  cyl(p, indicator, [0, 0.262, 0], 0.26, 0.029)
  cyl(p, black, [0, 0.429, 0], 0.144, 0.32)
  for (const z of [-0.087, 0.087]) {
    rod(p, metal, [0, 0.53, z], [-0.548, 2, z], 0.066)
    rod(p, rubber, [-0.548, 2, z], [0.318, 3.455, z], 0.072)
  }
  rod(p, edge, [0.18, 0.56, 0], [-0.379, 2.036, 0], 0.036)
  rod(p, edge, [-0.382, 2.005, 0], [0.43, 3.416, 0], 0.034)
  tube(
    p,
    black,
    [
      [0, 0.236, -0.16],
      [-0.704, 1.93, -0.126],
      [-0.476, 2.292, -0.126],
      [0.225, 3.618, -0.096],
      [0.63, 3.493, 0],
    ],
    0.037,
  )
  for (const [x, y] of [
    [0, 0.524],
    [-0.524, 2],
    [0.35, 3.45],
  ]) {
    cyl(p, rubber, [x, y, 0], 0.157, 0.334, 0.157, [Math.PI / 2, 0, 0])
    cyl(p, gold, [x, y, 0.181], 0.107, 0.041, 0.107, [Math.PI / 2, 0, 0])
    cyl(p, edge, [x, y, 0.218], 0.049, 0.032, 0.049, [Math.PI / 2, 0, 0])
  }
  rod(p, metal, [0.35, 3.45, 0], [0.8, 3.21, 0], 0.08)
}

// The shade opens along local -Y. Tilt it toward the front of the desk when lit.
const down = new T.Quaternion()
const desk = new T.Quaternion().setFromEuler(new T.Euler(-0.74, 0, 0.37))

export class DeskLamp extends T.Group {
  private readonly indicator = amber.clone()
  private readonly bulb = lit('#ffd193', 0)
  private readonly shade = group(this, [0.8, 3.21, 0.069], undefined, 'shade')
  private readonly beam = new T.SpotLight('#ffa353', 0, 6, 0.88, 0.65)

  constructor(on: boolean) {
    super()
    this.indicator.color.set('#71421d')
    this.bulb.color.set('#9c9894')
    buildArm(this, this.indicator)
    const shade = this.shade
    cyl(shade, rubber, [0, 0.069, 0], 0.198, 0.41, 0.18)
    cyl(shade, gold, [0, 0.231, 0], 0.189, 0.063)
    cyl(shade, metal, [0, -0.093, 0], 0.315, 0.132, 0.197)
    cyl(shade, rubber, [0, -0.318, 0], 0.539, 0.317, 0.313)
    ring(shade, gold, [0, -0.485, 0], 0.526, 0.037)
    cyl(shade, this.bulb, [0, -0.507, 0], 0.492, 0.039)
    this.beam.position.y = -0.55
    this.beam.target.position.y = -1.55
    shade.add(this.beam, this.beam.target)
    this.updateLamp(on)
  }

  updateLamp(on: boolean, dt?: number) {
    this.bulb.emissiveIntensity = on ? 5 : 0
    this.indicator.emissiveIntensity = on ? amber.emissiveIntensity : 0
    this.beam.intensity = on ? 9 : 0
    this.shade.quaternion.slerp(on ? desk : down, dt === undefined ? 1 : 1 - Math.exp(-7 * dt))
  }
}
