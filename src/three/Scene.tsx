import {
  Suspense,
  useEffect,
  useRef,
  type RefObject,
  type ComponentRef,
} from 'react'
import { Canvas, useFrame, useThree, type RootState } from '@react-three/fiber'
import {
  Center,
  OrbitControls,
  Resize,
  useGLTF,
  useProgress,
} from '@react-three/drei'
import { MathUtils, PMREMGenerator, Vector3 } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { ConceptModel } from './ConceptModel'
import { modelUrl, parts, views } from './product'

export interface SceneProps {
  view: { name: string; revision: number }
  zoom: { factor: number; revision: number }
  rotate: boolean
  reducedMotion: boolean
  readout?: string
  brightness?: number
  hud: boolean
  selected: string
  showPins: boolean
  onSelect: (id: string) => void
  onFailure: () => void
  onInteract: () => void
  touch: boolean
}

function Studio() {
  const { gl, scene } = useThree()
  useEffect(() => {
    const studio = new RoomEnvironment()
    const generator = new PMREMGenerator(gl)
    const reflections = generator.fromScene(studio, 0.04)
    scene.environment = reflections.texture
    return () => {
      scene.environment = null
      reflections.dispose()
      generator.dispose()
      studio.dispose()
    }
  }, [gl, scene])
  return (
    <>
      <ambientLight intensity={0.65} />
      <directionalLight position={[2, 4, 3]} intensity={3} />
      <directionalLight position={[-3, 2, -2]} color="#54ddff" intensity={2} />
    </>
  )
}

function ApprovedModel({ url }: { url: string }) {
  const { scene } = useGLTF(url, false, false)
  return (
    <Resize width scale={2.4}>
      <Center>
        <primitive object={scene} />
      </Center>
    </Resize>
  )
}

function CameraRig({
  view,
  zoom,
  rotate,
  reducedMotion,
  touch,
  onInteract,
}: SceneProps) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null)
  const { camera, invalidate, size } = useThree()
  const destination = useRef<Vector3 | null>(null)
  useEffect(() => {
    const direction = new Vector3(...views[view.name])
    destination.current = direction.multiplyScalar(
      Math.max(1, (1.28 * size.height) / size.width),
    )
    invalidate()
  }, [view, size.width, size.height, invalidate])
  useEffect(() => {
    if (!zoom.revision) return
    const from = (destination.current ?? camera.position).clone()
    destination.current = from.setLength(
      MathUtils.clamp(from.length() * zoom.factor, 2.2, 9),
    )
    invalidate()
  }, [zoom, camera, invalidate])
  useFrame((_, delta) => {
    const goal = destination.current
    if (!goal) return
    camera.position.lerp(
      goal,
      reducedMotion ? 1 : 1 - Math.exp(-12 * Math.min(delta, 0.1)),
    )
    if (camera.position.distanceToSquared(goal) < 0.00005) {
      camera.position.copy(goal)
      destination.current = null
    }
    controls.current?.update()
    invalidate()
  })
  return (
    <OrbitControls
      ref={controls}
      enabled={touch || rotate}
      enableRotate={touch}
      enableZoom={touch}
      enablePan={false}
      enableDamping={!reducedMotion}
      minDistance={2.2}
      maxDistance={9}
      minPolarAngle={0.18}
      maxPolarAngle={Math.PI - 0.18}
      autoRotate={rotate}
      autoRotateSpeed={0.9}
      onStart={() => {
        destination.current = null
        onInteract()
      }}
    />
  )
}

const pinnedParts = parts.filter((part) =>
  modelUrl ? part.modelPosition : part.conceptPosition,
)

function PinPositions({
  host,
  showPins,
}: {
  host: RefObject<HTMLDivElement | null>
  showPins: boolean
}) {
  const point = useRef(new Vector3())
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => invalidate(), [showPins, invalidate])
  useFrame(({ camera, size }) => {
    if (!host.current || !showPins) return
    pinnedParts.forEach((part, index) => {
      const button = host.current?.children[index] as
        HTMLButtonElement | undefined
      const position = modelUrl ? part.modelPosition : part.conceptPosition
      if (!button || !position) return
      const p = point.current.set(...position).project(camera)
      button.style.left = ((p.x + 1) * size.width) / 2 + 'px'
      button.style.top = ((1 - p.y) * size.height) / 2 + 'px'
      button.style.visibility = p.z >= -1 && p.z <= 1 ? 'visible' : 'hidden'
    })
  })
  return null
}
function ContextGuard({ onFailure }: Pick<SceneProps, 'onFailure'>) {
  const { gl } = useThree()
  useEffect(() => {
    const lost = (event: Event) => {
      event.preventDefault()
      onFailure()
    }
    gl.domElement.addEventListener('webglcontextlost', lost)
    return () => gl.domElement.removeEventListener('webglcontextlost', lost)
  }, [gl, onFailure])
  return null
}

function Progress() {
  const { active, progress } = useProgress()
  return active ? (
    <span className="sx-loading" role="status">
      Loading model {Math.round(progress)}%
    </span>
  ) : null
}

export function clearModelCache() {
  if (modelUrl) useGLTF.clear(modelUrl)
}

export default function Scene(props: SceneProps) {
  const host = useRef<HTMLDivElement>(null)
  const pins = useRef<HTMLDivElement>(null)
  const visible = useRef(true)
  const canvasState = useRef<RootState | null>(null)
  useEffect(() => {
    if (!host.current || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting
      canvasState.current?.setFrameloop(
        entry.isIntersecting ? (props.rotate ? 'always' : 'demand') : 'never',
      )
      if (entry.isIntersecting) canvasState.current?.invalidate()
    })
    observer.observe(host.current)
    return () => observer.disconnect()
  }, [props.rotate])
  return (
    <div className={'sx-canvas' + (props.touch ? ' sx-touch' : '')} ref={host}>
      <Canvas
        dpr={[1, 1.5]}
        frameloop={props.rotate && visible.current ? 'always' : 'demand'}
        camera={{
          fov: 35,
          position: views['Three-quarter'],
          near: 0.1,
          far: 40,
        }}
        gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
        onCreated={(state) => {
          canvasState.current = state
        }}
      >
        <Studio />
        <CameraRig {...props} />
        <ContextGuard onFailure={props.onFailure} />
        <Suspense fallback={null}>
          {modelUrl ? <ApprovedModel url={modelUrl} /> : <ConceptModel hud={props.hud} readout={props.readout} brightness={props.brightness} />}
          <PinPositions host={pins} showPins={props.showPins} />
        </Suspense>
      </Canvas>
      <div className="sx-pins" ref={pins} hidden={!props.showPins}>
        {pinnedParts.map((part, i) => (
          <button
            key={part.id}
            className="sx-pin"
            aria-label={'Inspect ' + part.name}
            title={part.name}
            aria-pressed={props.selected === part.id}
            onClick={() => props.onSelect(part.id)}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <Progress />
    </div>
  )
}
