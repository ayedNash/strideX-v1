import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  Box,
  Crosshair,
  Hand,
  Maximize,
  Minimize,
  Minus,
  Plus,
  RotateCcw,
  RotateCw,
  ScanLine,
} from 'lucide-react'
import { modelUrl, parts, views } from './three/product'
import './viewer.css'

const Scene = lazy(() => import('./three/Scene'))

class SceneBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

function canRender3D() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    if (!gl) return false
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}

const media = (query: string) => window.matchMedia?.(query).matches ?? false

export default function Viewer({ readout, brightness = 1 }: { readout?: string; brightness?: number } = {}) {
  const [mode, setMode] = useState<'poster' | 'live' | 'error'>('poster')
  const [active, setActive] = useState(parts[0].id)
  const [view, setView] = useState({ name: 'Three-quarter', revision: 0 })
  const [zoom, setZoom] = useState({ factor: 1, revision: 0 })
  const [rotate, setRotate] = useState(false)
  const [hud, setHud] = useState(true)
  const [pins, setPins] = useState(true)
  const [reduced, setReduced] = useState(() =>
    media('(prefers-reduced-motion: reduce)'),
  )
  const [coarse, setCoarse] = useState(() => media('(pointer: coarse)'))
  const [touch, setTouch] = useState(false)
  const [full, setFull] = useState(false)
  const [fullError, setFullError] = useState(false)
  const surface = useRef<HTMLDivElement>(null)
  const part = parts.find((item) => item.id === active)!
  const fail = useCallback(() => {
    setMode('error')
    setRotate(false)
  }, [])
  const stop = useCallback(() => setRotate(false), [])

  useEffect(() => {
    const fullscreen = () =>
      setFull(document.fullscreenElement === surface.current)
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    const pointer = window.matchMedia?.('(pointer: coarse)')
    const updateMotion = () => {
      setReduced(Boolean(motion?.matches))
      if (motion?.matches) setRotate(false)
    }
    const updatePointer = () => setCoarse(Boolean(pointer?.matches))
    document.addEventListener('fullscreenchange', fullscreen)
    motion?.addEventListener('change', updateMotion)
    pointer?.addEventListener('change', updatePointer)
    return () => {
      document.removeEventListener('fullscreenchange', fullscreen)
      motion?.removeEventListener('change', updateMotion)
      pointer?.removeEventListener('change', updatePointer)
    }
  }, [])

  const activate = async () => {
    if (!canRender3D()) {
      fail()
      return
    }
    if (mode === 'error' && modelUrl) {
      try {
        ;(await import('./three/Scene')).clearModelCache()
      } catch {
        fail()
        return
      }
    }
    setMode('live')
  }
  const preset = (name: string) => {
    stop()
    setView((v) => ({ name, revision: v.revision + 1 }))
  }
  const scale = (factor: number) =>
    setZoom((v) => ({ factor, revision: v.revision + 1 }))
  async function fullscreen() {
    try {
      if (full) await document.exitFullscreen()
      else await surface.current?.requestFullscreen()
      setFullError(false)
    } catch {
      setFullError(true)
    }
  }
  return (
    <section
      id="showroom"
      className="sx-showroom"
      aria-labelledby="showroom-title"
    >
      <div className="sx-shell">
        <header className="sx-heading">
          <p>
            <Box size={15} aria-hidden="true" /> Interactive showroom
          </p>
          <h2 id="showroom-title">Explore StrideX in Every Dimension.</h2>
        </header>
        <div className="sx-view-layout">
          <div className="sx-stage" ref={surface}>
            <div className="sx-stage-top">
              <span>
                {modelUrl ? 'Product model' : 'Concept visualization'}
              </span>
              {document.fullscreenEnabled && (
                <button
                  title={full ? 'Exit full screen' : 'Full screen'}
                  aria-label={full ? 'Exit full screen' : 'Full screen'}
                  onClick={fullscreen}
                >
                  {full ? <Minimize size={17} /> : <Maximize size={17} />}
                </button>
              )}
            </div>
            <div className="sx-display">
              {mode === 'live' ? (
                <SceneBoundary onError={fail}>
                  <Suspense
                    fallback={
                      <span className="sx-loading" role="status">
                        Opening 3D viewer…
                      </span>
                    }
                  >
                    <Scene
                      view={view}
                      zoom={zoom}
                      rotate={rotate}
                      reducedMotion={reduced}
                      selected={active}
                      hud={hud}
                      readout={readout}
                      brightness={brightness}
                      showPins={pins}
                      onSelect={setActive}
                      onFailure={fail}
                      onInteract={stop}
                      touch={!coarse || touch}
                    />
                  </Suspense>
                </SceneBoundary>
              ) : (
                <>
                  <img
                    loading="lazy"
                    className="sx-poster"
                    src={import.meta.env.BASE_URL + 'images/product/hero.webp'}
                    alt="Concept illustration of wraparound sports glasses"
                  />
                  <div className="sx-activate">
                    {mode === 'error' && (
                      <p role="status">
                        3D is unavailable. Explore the illustrated concept and
                        component guide.
                      </p>
                    )}
                    <button className="sx-open" onClick={activate}>
                      <Box size={17} />
                      {mode === 'error'
                        ? 'Retry 3D viewer'
                        : 'Launch 3D viewer'}
                    </button>
                  </div>
                </>
              )}
            </div>
            {fullError && (
              <p role="status">Full screen is unavailable in this browser.</p>
            )}
            {mode === 'live' && (
              <div className="sx-controlbar">
                <label>
                  <span>Camera</span>
                  <select
                    aria-label="Camera view"
                    value={view.name}
                    onChange={(e) => preset(e.target.value)}
                  >
                    {Object.keys(views).map((name) => (
                      <option key={name}>{name}</option>
                    ))}
                  </select>
                </label>
                <div className="sx-tools">
                  {!modelUrl && <button aria-label="Lens HUD preview" title="Toggle simulated lens HUD" aria-pressed={hud} onClick={() => setHud(!hud)}>HUD</button>}
                  <button
                    aria-label="Zoom out"
                    title="Zoom out"
                    onClick={() => scale(1.2)}
                  >
                    <Minus />
                  </button>
                  <button
                    aria-label="Zoom in"
                    title="Zoom in"
                    onClick={() => scale(1 / 1.2)}
                  >
                    <Plus />
                  </button>
                  <button
                    aria-label="Reset camera"
                    title="Reset camera"
                    onClick={() => preset('Three-quarter')}
                  >
                    <RotateCcw />
                  </button>
                  <button
                    aria-label="Auto rotate"
                    title="Auto rotate"
                    aria-pressed={rotate}
                    onClick={() => setRotate(!rotate)}
                  >
                    <RotateCw />
                  </button>
                  <button
                    aria-label="Show hotspots"
                    title="Show hotspots"
                    aria-pressed={pins}
                    onClick={() => setPins(!pins)}
                  >
                    <Crosshair />
                  </button>
                  {coarse && (
                    <button
                      aria-label="Touch rotation"
                      title="Touch rotation"
                      aria-pressed={touch}
                      onClick={() => setTouch(!touch)}
                    >
                      <Hand />
                    </button>
                  )}
                </div>
              </div>
            )}
            {mode === 'live' && (
              <p className="sx-instruction">
                {coarse
                  ? 'Enable touch rotation to drag the model. Disable it to scroll.'
                  : 'Drag to rotate · Use zoom controls to inspect'}
              </p>
            )}
          </div>
          <aside className="sx-inspect">
            <ScanLine size={25} aria-hidden="true" />
            <h3>Component guide</h3>
            <div
              className="sx-parts"
              role="group"
              aria-label="Select a component"
            >
              {parts.map((item) => (
                <button
                  key={item.id}
                  aria-pressed={active === item.id}
                  onClick={() => setActive(item.id)}
                >
                  {item.name}
                </button>
              ))}
            </div>
            <div aria-live="polite" className="sx-part-detail">
              <h4>{part.name}</h4>
              <p>{part.description}</p>
              {part.technicalInfo && <p>{part.technicalInfo}</p>}
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
