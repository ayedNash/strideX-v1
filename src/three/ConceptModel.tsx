import { useEffect, useMemo } from 'react'
import {
  CanvasTexture,
  CatmullRomCurve3,
  DoubleSide,
  Float32BufferAttribute,
  Vector3,
} from 'three'
import type { Coordinates } from './product'

function lensSurface(x: number, t: number): Coordinates {
  const bend = Math.abs(x)
  const top = 0.33 - 0.12 * bend ** 2
  const base = -0.38 + 0.23 * bend ** 4 + 0.26 * Math.exp(-42 * x * x)
  return [
    x * 1.13,
    base + t * (top - base),
    0.52 - 0.58 * x * x - 0.09 * (1 - t),
  ]
}

function Tube({
  points,
  radius,
  color,
}: {
  points: Coordinates[]
  radius: number
  color: string
}) {
  const curve = useMemo(
    () => new CatmullRomCurve3(points.map((p) => new Vector3(...p))),
    [points],
  )
  return (
    <mesh>
      <tubeGeometry args={[curve, 48, radius, 10, false]} />
      <meshStandardMaterial color={color} metalness={0.7} roughness={0.27} />
    </mesh>
  )
}

function createHudTexture(readout?: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  if (readout !== undefined) {
    ctx.fillStyle = '#b9ffff'
    ctx.font = 'bold 34px monospace'
    readout.split('|').forEach((line, i) => {
      ctx.fillText(line, i % 2 ? 545 : 82, 72 + Math.floor(i / 2) * 57, 395)
    })
    return new CanvasTexture(canvas)
  }
  ctx.fillStyle = '#56f4ff' 
  ctx.font = 'bold 24px monospace'
  ctx.fillText('PACER DEMO', 120, 78)
  ctx.fillText('PACE  MIN/KM', 560, 78)
  ctx.fillStyle = '#e6ffff'
  ctx.font = 'bold 44px monospace'
  ctx.fillText('ON TARGET', 120, 148)
  ctx.font = 'bold 70px monospace'
  ctx.fillText('5:30', 560, 159)
  ctx.fillStyle = '#56f4ff'
  ctx.fillRect(120, 177, 228, 5)
  return new CanvasTexture(canvas)
}

export function ConceptModel({ hud, readout, brightness = 1 }: { hud: boolean; readout?: string; brightness?: number }) {
  const texture = useMemo(() => createHudTexture(readout), [readout])
  useEffect(() => () => texture.dispose(), [texture])
  const { position, uv, indices, brow } = useMemo(() => {
    const positions: number[] = [],
      indices: number[] = [],
      brow: Coordinates[] = []
    const uvs: number[] = []
    for (let i = 0; i <= 56; i++) {
      const x = i / 28 - 1
      positions.push(...lensSurface(x, 0), ...lensSurface(x, 1))
      uvs.push(i / 56, 0, i / 56, 1)
      brow.push(lensSurface(x, 1))
      if (i < 56) {
        const a = i * 2
        indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
      }
    }
    return { uv: new Float32BufferAttribute(uvs, 2), position: new Float32BufferAttribute(positions, 3), indices, brow }
  }, [])
  return (
    <group>
      <mesh>
        <bufferGeometry
          onUpdate={(geometry) => geometry.computeVertexNormals()}
        >
          <primitive object={uv} attach="attributes-uv" />
          <primitive object={position} attach="attributes-position" />
          <bufferAttribute
            attach="index"
            args={[new Uint16Array(indices), 1]}
          />
        </bufferGeometry>
        <meshPhysicalMaterial
          color="#367e98"
          metalness={0.7}
          roughness={0.15}
          emissive={hud ? '#ffffff' : '#000000'}
          emissiveMap={texture}
          emissiveIntensity={brightness}
          clearcoat={1}
          iridescence={0.42}
          side={DoubleSide}
        />
      </mesh>
      <Tube points={brow} radius={0.048} color="#242b33" />
      {[-1, 1].map((sign) => (
        <group key={sign}>
          <Tube
            points={[
              [1.11 * sign, 0.2, -0.04],
              [1.13 * sign, 0.17, -0.24],
              [1.07 * sign, 0.12, -0.7],
              [0.98 * sign, 0.04, -1.05],
              [0.88 * sign, -0.07, -1.19],
            ]}
            radius={0.057}
            color="#282d32"
          />
          <Tube
            points={[
              [1.16 * sign, 0.19, -0.1],
              [1.165 * sign, 0.17, -0.23],
              [1.145 * sign, 0.165, -0.33],
            ]}
            radius={0.015}
            color="#2cc2de"
          />
          <Tube
            points={[
              [0, -0.105, 0.43],
              [0.075 * sign, -0.135, 0.435],
              [0.15 * sign, -0.27, 0.39],
            ]}
            radius={0.034}
            color="#20242b"
          />
        </group>
      ))}
    </group>
  )
}
