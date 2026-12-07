export type Coordinates = [number, number, number]

export interface ProductPart {
  id: string
  name: string
  description: string
  conceptPosition?: Coordinates
  modelPosition?: Coordinates
  meshName?: string
  technicalInfo?: string
}

// Coordinates below describe the illustrated exterior only. Add modelPosition
// in the normalized viewer coordinate system after inspecting the approved GLB.
export const parts: ProductPart[] = [
  {
    id: 'lens',
    name: 'Lens',
    description:
      'The curved shield represents the viewing area in this exterior study. Lens material and optical specifications are to be confirmed.',
    conceptPosition: [0.52, 0.03, 0.43],
  },
  {
    id: 'frame',
    name: 'Frame',
    description:
      'The upper frame follows the brow line and supports the lens. The final construction and weight are to be confirmed.',
    conceptPosition: [-0.62, 0.29, 0.4],
  },
  {
    id: 'temples',
    name: 'Temple arms',
    description:
      'The arms extend from the frame towards the ears. Their final fit and dimensions are to be confirmed.',
    conceptPosition: [1.06, 0.13, -0.54],
  },
  {
    id: 'nose',
    name: 'Nose support',
    description:
      'The central support illustrates how the frame could rest on the nose. Fit and material specifications are to be confirmed.',
    conceptPosition: [0, -0.13, 0.48],
  },
  {
    id: 'display',
    name: 'AR display',
    description:
      'The proposed heads-up display would bring pace, speed and other training information into view. Its optical layout is to be confirmed.',
  },
  {
    id: 'housing',
    name: 'Electronics housing',
    description:
      'The concept requires a housing for its electronics. Its location and internal layout are to be confirmed.',
  },
]

export const views: Record<string, Coordinates> = {
  'Three-quarter': [2.15, 1.02, 3.25],
  Front: [0, 0.07, 3.9],
  Rear: [0, 0.07, -3.9],
  Left: [-3.9, 0.07, 0],
  Right: [3.9, 0.07, 0],
}

export const modelUrl = Object.keys(
  import.meta.glob('/public/models/stridex.glb', { query: '?url' }),
).length
  ? import.meta.env.BASE_URL + 'models/stridex.glb'
  : undefined
