import cv from '../data/cv.json'
declare const __ASSETS__: string[]
export const hasAsset = (path: string) => __ASSETS__.includes(path)
export const site = { ...cv, formEndpoint: '', bookingUrl: '', pdf: '/cv/John_Paul_Cortes_CV.pdf' }
export const lenses = ['All', '3D Art', 'AI & Auto'] as const
export type Lens = (typeof lenses)[number]
export function ranked<T extends { track: string }>(items: T[], lens: Lens) {
  return [...items].sort((a, b) => Number(b.track === lens) - Number(a.track === lens))
}
