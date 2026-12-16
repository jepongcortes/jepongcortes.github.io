import * as T from 'three'
import { amber, black, cyl, edge, group, metal, ring, std } from '../kit'

export function PrintFigurine() {
  const root = new T.Group()
  cyl(root, black, [0, 0.03, 0], 0.99, 0.06)
  cyl(root, amber, [0, 0.072, 0], 0.96, 0.024)
  cyl(root, metal, [0, 0.104, 0], 0.98, 0.04, 0.94)
  cyl(root, std('#252c37', 0.84, 0.08), [0, 0.13, 0], 0.92, 0.012)
  ring(root, edge, [0, 0.135, 0], 0.875, 0.008)
  group(root, [0, 0.136, 0], undefined, 'printFigurine')
  return root
}
