import { create } from 'zustand'
import { lenses, type Lens } from '../config/site'
import { tracks } from '../data/consulting.json'

export const routes = [
  'work',
  'cv',
  'consulting',
  'contact',
  ...tracks.flatMap(({ slug }) => ['consulting/' + slug, 'contact/' + slug]),
]
export function route() {
  const hash = location.hash.slice(1)
  return routes.includes(hash) ? hash : ''
}
export const modes = ['PBR', 'Clay', 'Wireframe'] as const
export type Shader = (typeof modes)[number]
function read(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* Session only */
  }
}
const stored = read('lens') as Lens
export const useAppStore = create<{
  filter: string
  lens: Lens
  setLens: (l: Lens) => void
  panel: string
  shader: Shader
  lampOn: boolean
  lite: boolean
  setLite: (b: boolean) => void
  reset: number
  ready: boolean
  hover: number
  toggleLight: () => void
}>((set) => ({
  filter: 'All',
  lens: lenses.includes(stored) ? stored : 'All',
  setLens: (lens) => {
    save('lens', lens)
    set({ lens, filter: 'All' })
  },
  panel: route(),
  shader: 'PBR',
  lampOn: false,
  lite: matchMedia('(prefers-reduced-motion: reduce)').matches || read('view') === '2d',
  setLite: (lite) => {
    save('view', lite ? '2d' : '3d')
    set({ lite, ready: false, hover: -1 })
  },
  reset: 0,
  ready: false,
  hover: -1,
  toggleLight: () => set((s) => ({ lampOn: !s.lampOn })),
}))
export const update = useAppStore.setState
export const go = (path = '') => {
  if (location.hash.slice(1) !== path) location.hash = path
  update({ panel: path, hover: -1 })
}
window.addEventListener('hashchange', () => update({ panel: route(), hover: -1 }))
