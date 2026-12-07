import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { m, LazyMotion, domAnimation, MotionConfig } from 'motion/react'
import {
  Activity,
  AudioLines,
  Bike,
  Box,
  ChevronDown,
  ChevronsDown,
  Crosshair,
  Eye,
  Footprints,
  Glasses,
  Layers3,
  Menu,
  Navigation,
  Plus,
  Radio,
  ScanLine,
  Timer,
  UserRound,
  X,
} from 'lucide-react'
import Pitch from './Pitch'
import { faq, features, nav, research, specs, team } from './data'

const base = import.meta.env.BASE_URL
const Viewer = lazy(() => import('./Viewer'))
const Pacer = lazy(() => import('./Pacer'))
const featureIcons = [ScanLine, Activity, AudioLines, Navigation, Radio, Bike]
function Brand() {
  return (
    <a href="#overview" className="brand" aria-label="StrideX overview">
      <img src={base + 'favicon.svg'} alt="" width="38" height="31" />
      <span>
        STRIDE<i>X</i>
      </span>
    </a>
  )
}
export function Navbar() {
  const [open, setOpen] = useState(false),
    [active, setActive] = useState('overview'),
    [scrolled, setScrolled] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    function update() {
      setScrolled(window.scrollY > 24)
      const id = [...nav]
        .reverse()
        .find(
          ([, id]) =>
            (document.getElementById(id)?.getBoundingClientRect().top ??
              Infinity) < 160,
        )?.[1]
      setActive(id ?? 'overview')
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  return (
    <header
      className={'topbar ' + (scrolled ? 'solid' : '')}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          setOpen(false)
          trigger.current?.focus()
        }
      }}
    >
      <div className="shell topbar-inner">
        <Brand />
        <nav
          aria-label="Main navigation"
          id="main-nav"
          className={open ? 'nav open' : 'nav'}
        >
          {nav.map(([label, id]) => (
            <a
              key={id}
              aria-current={active === id ? 'location' : undefined}
              href={'#' + id}
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          ))}
          <a href={base + 'app/'}>App Demo</a>
        </nav>
        <a className="nav-cta" href="#showroom" onClick={() => setOpen(false)}>
          <Box size={16} />
          Explore 3D
        </a>
        <button
          ref={trigger}
          className="menu-button"
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-expanded={open}
          aria-controls="main-nav"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  )
}
function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="eyebrow">
      <span />
      {children}
    </div>
  )
}
function Hero() {
  return (
    <section id="overview" className="hero">
      <div className="shell hero-main">
        <m.div
          className="hero-copy"
          initial={{ y: 12 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Eyebrow>AR SPORTS EYEWEAR</Eyebrow>
          <h1>
            See Your Pace.
            <br />
            <em>
              Break Your <br />
              Limits.
            </em>
          </h1>
          <p>
            Discover StrideX, an innovative AR sports glasses concept designed
            to transform how you run, cycle and train through real-time
            performance information and virtual pacing technology.
          </p>
          <div className="actions">
            <a className="action primary" href="#technology">
              Explore StrideX <ChevronsDown size={17} />
            </a>
            <a className="action secondary" href="#showroom">
              <Box size={18} />
              View in 3D
            </a>
            <a className="hero-pitch-link" href="#pitch">Watch pitch</a>
          </div>
        </m.div>
        <figure className="product-stage">
          <div className="stage-grid" />
          <div className="stage-image">
            <img
              alt="Concept rendering of graphite wraparound sports glasses with a cyan reflective shield lens"
              src={base + 'images/product/hero.webp'}
              srcSet={base + 'images/product/hero-small.webp 720w, ' + base + 'images/product/hero.webp 1536w'}
              sizes="(max-width: 760px) 100vw, 59vw"
              fetchPriority="high"
            />
          </div>
          <div className="stage-label">
            <span className="signal" />
            PROTOTYPE CONCEPT
          </div>
          <figcaption>
            <Crosshair size={14} /> STRIDEX <span>/</span> CONCEPT RENDER
          </figcaption>
          <span className="stage-corner" />
        </figure>
      </div>
      <div className="hero-rail">
        <div className="shell rail-inner">
          <div>
            <ScanLine />
            <span>
              <small>DISPLAY SYSTEM</small>
              <strong>AR Heads-Up Display</strong>
            </span>
          </div>
          <div>
            <Activity />
            <span>
              <small>PACING SYSTEM</small>
              <strong>Virtual Pacer</strong>
            </span>
          </div>
          <div>
            <Footprints />
            <span>
              <small>ACTIVITY MODES</small>
              <strong>Running + Cycling</strong>
            </span>
          </div>
          <a
            className="scroll-link"
            href="#research"
            aria-label="Scroll to customer research"
          >
            <ChevronsDown size={20} />
          </a>
        </div>
      </div>
    </section>
  )
}
function Research() {
  return (
    <section className="shell block" id="research">
      <Eyebrow>CUSTOMER RESEARCH</Eyebrow>
      <div className="split-heading">
        <h2>The athlete’s challenge.</h2>
        <p>
          Checking a screen can break the rhythm of a session. Here’s what
          runners and cyclists reported.
        </p>
      </div>
      <div className="research-grid">
        {research.results.map(({ percent, label }) => (
          <div className="research-item" key={label}>
            <strong>
              {percent}
              <em>%</em>
            </strong>
            <div className="meter">
              <span style={{ width: percent + '%' }} />
            </div>
            <p>{label}</p>
          </div>
        ))}
      </div>
      <p className="footnote">
        Preliminary customer research · {research.sample} respondents ·{' '}
        {research.period}
      </p>
    </section>
  )
}
function Technology() {
  return (
    <section className="section-band" id="technology">
      <div className="shell block technology">
        <div>
          <Eyebrow>THE TECHNOLOGY</Eyebrow>
          <h2>
            Your Performance.
            <br />
            <em>Right in Your Line of Sight.</em>
          </h2>
        </div>
        <div>
          <p>
            StrideX brings the idea of a training partner into a pair of sports
            glasses. A proposed heads-up display keeps pace, distance and
            guidance in view while your hands stay free.
          </p>
          <div className="text-links">
            <a href="#showroom">
              <Box />
              Explore the frame
            </a>
            <a href="#pacer">
              <Activity />
              Try the Virtual Pacer
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
function Features() {
  return (
    <section id="features" className="shell block">
      <Eyebrow>PRODUCT FEATURES</Eyebrow>
      <h2>Designed for the session.</h2>
      <div className="feature-list">
        {features.map(([title, desc], i) => {
          const Icon = featureIcons[i]
          return (
            <article key={title}>
              <Icon />
              <div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            </article>
          )
        })}
      </div>
      <div className="workflow">
        <Eyebrow>PROPOSED WORKFLOW</Eyebrow>
        <h3>How it works</h3>
        <ol>
          {[
            'Connect compatible devices',
            'Select running or cycling',
            'Set your training target',
            'Begin your activity',
            'Follow the pacing guidance',
          ].map((s, i) => (
            <li key={s}>
              <b>0{i + 1}</b>
              {s}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
function Specs() {
  return (
    <section id="specifications" className="section-band">
      <div className="shell block">
        <Eyebrow>SPECIFICATIONS</Eyebrow>
        <h2>Technical specifications.</h2>
        <p className="intro">
          The current development brief defines the concept. Hardware details
          will be updated as they are verified.
        </p>
        <dl className="spec-table">
          {specs.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
function About() {
  return (
    <section className="shell block" id="about">
      <Eyebrow>ABOUT PACENOVA</Eyebrow>
      <div className="split-heading">
        <h2>PaceNova Technologies.</h2>
        <p>
          StrideX is an ENT600 New Product Development project at Universiti
          Teknologi MARA (UiTM), Perlis.
        </p>
      </div>
      <div className="about-grid">
        <article>
          <Eye />
          <h3>Project vision</h3>
          <p>
            Explore how wearable displays could bring pacing guidance into an
            athlete’s line of sight.
          </p>
        </article>
        <article>
          <Glasses />
          <h3>Project mission</h3>
          <p>
            Design and evaluate a hands-free sports eyewear concept for runners
            and cyclists.
          </p>
        </article>
        <article>
          <Layers3 />
          <h3>Concept validation</h3>
          <p>
            The preliminary research concerns the concept. Respondents did not
            physically test a functional prototype. Purchase intent, price and
            feature preferences await verified results.
          </p>
        </article>
      </div>
      <details className="team-panel">
        <summary>
          Project team <Plus />
        </summary>
        <div className="team-grid">
          {team.map((m, i) => (
            <article key={i}>
              {m.photo ? (
                <img src={m.photo} alt={m.name} />
              ) : (
                <UserRound aria-label="Photo pending" />
              )}
              <small>Team member {i + 1}</small>
              <strong>{m.name}</strong>
              <p>
                {m.position}
                <br />
                {m.responsibility}
              </p>
            </article>
          ))}
        </div>
      </details>
    </section>
  )
}
export function FAQ() {
  return (
    <section className="section-band">
      <div className="shell block faq">
        <div>
          <Eyebrow>SUPPORT</Eyebrow>
          <h2>Frequently asked questions.</h2>
        </div>
        <div>
          {faq.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <ChevronDown size={18} />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
function Footer() {
  return (
    <>
      <section className="shell block final-cta">
        <Eyebrow>EXPLORE STRIDEX</Eyebrow>
        <h2>
          Discover the Future of
          <br />
          <em>Sports Performance.</em>
        </h2>
        <div className="actions">
          <a className="action primary" href="#showroom">
            <Box size={17} />
            Explore 3D
          </a>
          <a className="action secondary" href="#pacer">
            <Timer size={17} />
            Experience Virtual Pacer
          </a>
        </div>
      </section>
      <footer>
        <div className="shell">
          <div className="footer-row">
            <Brand />
            <nav aria-label="Footer navigation">
              {nav.map(([s, id]) => (
                <a key={id} href={'#' + id}>
                  {s}
                </a>
              ))}
            </nav>
          </div>
          <p>
            StrideX is an NPD prototype concept under development. All product
            visuals and training demonstrations are illustrative.
          </p>
          <small>© 2026 PaceNova Technologies · ENT600 · UiTM Perlis</small>
        </div>
      </footer>
    </>
  )
}
export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <a href="#main" className="skip">
          Skip to content
        </a>
        <Navbar />
        <main id="main">
          <Hero />
          <Pitch />
          <Research />
          <Technology />
          <Suspense
            fallback={
              <p id="showroom" className="shell">
                Loading showroom…
              </p>
            }
          >
            <Viewer />
          </Suspense>
          <Suspense
            fallback={
              <p id="pacer" className="shell">
                Loading simulator…
              </p>
            }
          >
            <Pacer />
          </Suspense>
          <Features />
          <Specs />
          <About />
          <FAQ />
          <Footer />
        </main>
      </LazyMotion>
    </MotionConfig>
  )
}
