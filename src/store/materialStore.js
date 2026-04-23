import { create } from 'zustand'

export const MATERIAL_TYPES = ['Glass', 'Metal', 'Standard']

export const useMaterialStore = create((set) => ({
  type: 'Standard',
  color: '#88c0ff',
  absorption: 0.4,
  roughness: 0.2,
  ior: 1.5,
  set: (patch) => set(patch),
}))
