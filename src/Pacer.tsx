import { createContext, memo, useContext, useEffect, useRef, useState } from 'react'
import {
  Activity,
  Bike,
  ChevronDown,
  Eye,
  EyeOff,
  Footprints,
  HeartPulse,
  Pause,
  Play,
  RotateCcw,
  ScanLine,
  Timer,
} from 'lucide-react'
import { clock, gap, metric, sports, status } from './simulation/pacing'
import { useSession } from './simulation/useSession'
import './simulation/pacer.css'

const SessionContext = createContext<ReturnType<typeof useSession> | null>(null)
function usePacer() {
  const session = useContext(SessionContext)
  if (!session) throw new Error('Pacer controls need a simulation session.')
  return session
}

type SettingsProps = Pick<
  ReturnType<typeof useSession>,
  'sport' | 'current' | 'target' | 'configure' | 'selectSport'
>
const Controls = memo(function Controls({
  sport,
  current,
  target,
  configure,
  selectSport,
}: SettingsProps) {
  const config = sports[sport]
  return (
    <div className="sx-pacer-controls">
      <h3>Training setup</h3>
      <div className="sx-pacer-sports" role="group" aria-label="Activity mode">
        <button
          type="button"
          aria-pressed={sport === 'running'}
          onClick={() => selectSport('running')}
        >
          <Footprints size={17} /> Running
        </button>
        <button
          type="button"
          aria-pressed={sport === 'cycling'}
          onClick={() => selectSport('cycling')}
        >
          <Bike size={18} /> Cycling
        </button>
      </div>
      <p className="sx-pacer-sport-copy">
        {sport === 'running'
          ? 'Set a kilometre split and follow your pacer along the course.'
          : 'Ride at your chosen speed and preview directions in your field of view.'}
      </p>
      <label className="sx-pacer-control-label" htmlFor="sx-target">
        Target {config.metric}
      </label>
      <div className="sx-select-wrap">
        <select
          id="sx-target"
          value={target}
          onChange={(e) => configure('target', Number(e.target.value))}
        >
          {config.targets.map((v) => (
            <option key={v} value={v}>
              {metric(sport, v)} {config.unit}
            </option>
          ))}
        </select>
        <ChevronDown size={15} aria-hidden="true" />
      </div>
      <div className="sx-current-row">
        <label className="sx-pacer-control-label" htmlFor="sx-current">
          Current {config.metric}
        </label>
        <span>
          {metric(sport, current)} {config.unit}
        </span>
      </div>
      <input
        id="sx-current"
        type="range"
        min={config.min}
        max={config.max}
        value={current}
        step={config.step}
        aria-valuetext={metric(sport, current) + ' ' + config.unit}
        onChange={(e) => configure('current', Number(e.target.value))}
      />
      <div className="sx-pacer-range-bounds">
        <span>{metric(sport, config.min)}</span>
        <span>{metric(sport, config.max)}</span>
      </div>
      <Playback />
    </div>
  )
})

function Playback() {
  const { toggle, active, session, reset } = usePacer()
  return (
    <div className="sx-pacer-buttons">
      <button type="button" className="sx-start" onClick={toggle}>
        {active ? <Pause size={16} /> : <Play size={16} />}{' '}
        {active
          ? 'Pause simulation'
          : session.seconds
            ? 'Resume simulation'
            : 'Start simulation'}
      </button>
      <button
        type="button"
        className="sx-reset"
        onClick={reset}
        aria-label="Reset simulation"
        title="Reset simulation"
      >
        <RotateCcw size={17} />
      </button>
    </div>
  )
}

function RouteVideo({ sport, active, reset, rate }: {
  sport: string; active: boolean; reset: boolean; rate: number
}) {
  const video = useRef<HTMLVideoElement>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const clip = video.current
    if (!clip) return
    let cancelled = false
    if (active) clip.play()?.catch(() => { if (!cancelled) setFailed(true) })
    else {
      if (!clip.paused) clip.pause()
      if (reset && clip.currentTime) clip.currentTime = 0
    }
    return () => { cancelled = true }
  }, [active, reset])
  useEffect(() => {
    if (video.current) video.current.playbackRate = Math.max(0.65, Math.min(1.6, rate))
  }, [rate])
  return failed ? null : <video ref={video} className="sx-route-video" src={import.meta.env.BASE_URL + 'routes/' + sport + '.mp4'}
    poster={import.meta.env.BASE_URL + 'routes/' + sport + '.webp'} preload="none" muted loop playsInline aria-hidden="true"
    onError={() => setFailed(true)} />
}

function HUD() {
  const { sport, current, target, session, active } = usePacer()
  const [motion, setMotion] = useState(() => !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  const [visible, setVisible] = useState(true)
  const config = sports[sport]
  const offset = gap(session)
  const pacing = status(offset)
  const separation =
    Math.abs(offset) < 0.05
      ? '0.0'
      : (offset > 0 ? '+' : '−') + Math.abs(offset).toFixed(1)
  return (
    <div className={'sx-hud sx-' + sport} id="hud">
      <div className="sx-hud-head">
        <h3>
          <ScanLine size={18} /> AR HUD preview
        </h3>
        <button type="button" aria-pressed={motion} onClick={() => setMotion(!motion)}>Route motion {motion ? 'on' : 'off'}</button>
        <button
          type="button"
          role="switch"
          aria-checked={visible}
          aria-label="Show HUD"
          onClick={() => setVisible(!visible)}
        >
          {visible ? <Eye size={15} /> : <EyeOff size={15} />} HUD{' '}
          {visible ? 'on' : 'off'}
        </button>
      </div>
      <div
        className="sx-hud-road"
        role="group"
        aria-label={'Simulated ' + sport + ' environment'}
      >
        {motion && <RouteVideo key={sport} sport={sport} active={active} reset={session.seconds === 0}
          rate={sport === 'running' ? 330/current : current/25} />}
        {visible && (
          <div className="sx-hud-overlay">
            <div className="sx-hud-upper">
              <div>
                <small>Current {config.metric}</small>
                <strong>
                  {metric(sport, current)} <em>{config.unit}</em>
                </strong>
                <span>
                  Target {metric(sport, target)} {config.unit}
                </span>
              </div>

            </div>
            <div
              className="sx-pacer-ghost"
              aria-hidden="true"
              style={{
                transform:
                  'translate(-50%, -50%) scale(' +
                  (1 + Math.tanh(offset / 35) * 0.35) +
                  ')',
              }}
            >
              {sport === 'running' ? <Footprints /> : <Bike />}
            </div>
            <div className="sx-hud-pacing">
              {pacing} · {(session.athlete / 1000).toFixed(2)} km
            </div>
            <div className="sx-hud-lower">
              <span>
                <HeartPulse size={16} /> {sport === 'running' ? 148 : 136} bpm
              </span>
              <span>
                <Timer size={16} /> {clock(session.seconds)}
              </span>
            </div>
          </div>
        )}
      </div>
      <div className="sx-pacer-results">
        <div>
          <small>Distance</small>
          <strong>
            {(session.athlete / 1000).toFixed(3)} <em>km</em>
          </strong>
        </div>
        <div>
          <small>Pacer gap</small>
          <strong>
            {separation} <em>m</em>
          </strong>
        </div>
        <div>
          <small>Elapsed</small>
          <strong>{clock(session.seconds)}</strong>
        </div>
      </div>
      <div className="sx-gap-track" aria-hidden="true">
        <i />
        <b style={{ left: 50 + 46 * Math.tanh(offset / 40) + '%' }} />
      </div>
      <div className="sx-feedback">
        <span role="status">
          <Activity size={14} />
          {pacing}
        </span>
        <span>Relative to virtual pacer</span>
      </div>
    </div>
  )
}

export default function Pacer() {
  const simulation = useSession()
  return (
    <section className="sx-pacer" id="pacer" aria-labelledby="pacer-title">
      <div className="sx-pacer-inner">
        <header>
          <p className="sx-pacer-kicker">Virtual pacing</p>
          <h2 id="pacer-title">Meet Your Virtual Pacer.</h2>
          <p>
            Choose your activity, set a target and see how a change in speed
            shifts your position.
          </p>
        </header>
        <SessionContext.Provider value={simulation}>
          <div className="sx-pacer-console">
            <Controls
              sport={simulation.sport}
              target={simulation.target}
              current={simulation.current}
              selectSport={simulation.selectSport}
              configure={simulation.configure}
            />
            <HUD />
          </div>
        </SessionContext.Provider>
        <details className="sx-route-credits"><summary>Route video credits</summary>
          <p>Running footage from <a href="https://commons.wikimedia.org/wiki/File:Tokyo_Running_Hyperlapse_-_The_Tokyo_Imperial_Palace_5k_Loop_Hyperlapse.webm">Tokyo Imperial Palace 5k Loop</a> by Hikosaemon. Cycling footage from <a href="https://commons.wikimedia.org/wiki/File:Japan_Cycling_Tour_-_Bike_Ride_in_Japanese_Countryside_-_Nagoya,_Japan_(4K).webm">Bike Ride in Japanese Countryside</a> by 4K Japan Walk. Both excerpts were trimmed, muted, resized and slowed under <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>.</p>
        </details>
        <p className="sx-pacer-note">
          Recorded route · Simulated workout data.
        </p>
      </div>
    </section>
  )
}
