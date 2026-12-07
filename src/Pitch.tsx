import { useCallback, useState } from 'react'
import { Play } from 'lucide-react'
import './pitch.css'

const base = import.meta.env.BASE_URL

const video = base + 'pitch/stridex.mp4'
const fallbackVideo = base + 'pitch/stridex.webm'
const poster = base + 'pitch/poster.webp'

export default function Pitch() {
  const [started, setStarted] = useState(false)
  const [source, setSource] = useState(video)
  const [failed, setFailed] = useState(false)
  const focusVideo = useCallback((player: HTMLVideoElement | null) => {
    player?.focus({ preventScroll: true })
  }, [])

  return (
    <section
      className="pitch section-band"
      id="pitch"
      aria-labelledby="pitch-title"
    >
      <div className="shell block">
        <header>
          <p className="eyebrow"><span /> Product concept pitch</p>
          <h2 id="pitch-title">Watch the StrideX pitch</h2>
          <p>
            See how PaceNova envisions AR glasses and a companion app working
            together for runners and cyclists.
          </p>
        </header>
        <div className="pitch-player">
          {started && !failed ? (
            <video
              key={source}
              ref={focusVideo}
              tabIndex={0}
              aria-label="StrideX product concept pitch"
              src={source}
              poster={poster}
              controls
              preload="metadata"
              autoPlay
              playsInline
              onError={() => {
                if (source === video) setSource(fallbackVideo)
                else setFailed(true)
              }}
            >
              <track
                kind="captions"
                src={base + 'pitch/captions-en.vtt'}
                srcLang="en"
                label="English"
              />
            </video>
          ) : (
            <>
              <img src={poster} alt="" width={1280} height={720} loading="lazy" />
              {failed ? (
                <div className="pitch-message">
                  <p role="status">The pitch couldn’t play in this browser.</p>
                  <a className="action secondary" href={video}>Open the MP4</a>
                </div>
              ) : (
                <button
                  type="button"
                  className="pitch-play"
                  onClick={() => setStarted(true)}
                >
                  <Play size={20} aria-hidden="true" />
                  Play pitch <span>1:12</span>
                </button>
              )}
            </>
          )}
        </div>
        <div className="actions pitch-actions">
          <a className="action primary" href="#pacer">Try the Virtual Pacer</a>
          <a className="action secondary" href={base + 'app/'}>Open the App Demo</a>
        </div>
      </div>
    </section>
  )
}
