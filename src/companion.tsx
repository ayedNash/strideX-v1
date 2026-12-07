import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Activity, House, ScanLine, Glasses, History } from 'lucide-react'
import Viewer from './Viewer'
import {useSession} from './simulation/useSession'
import {clock,gap,metric,sports,status} from './simulation/pacing'
import './fonts.css'
import './styles.css'
import './companion.css'

const base = import.meta.env.BASE_URL

const tabs = [['Home',House],['Train',Activity],['HUD',ScanLine],['Activities',History],['Device',Glasses]] as const
type Tab = typeof tabs[number][0]
const workouts = [
  {name:'Morning tempo',sport:'Running',day:'Monday',km:5,minutes:27,hr:[126,142,155,158,147]},
  {name:'Coastal ride',sport:'Cycling',day:'Wednesday',km:24,minutes:60,hr:[113,129,145,138,121]},
  {name:'Recovery run',sport:'Running',day:'Friday',km:4,minutes:26,hr:[111,122,128,130,117]},
]
const fields = ['Pace or speed','Distance','Elapsed time','Heart rate','Navigation'] as const
function Companion(){
 const [tab,show]=useState<Tab>('Home')
 const s=useSession(), config=sports[s.sport]
 const [enabled,setEnabled]=useState<boolean[]>(fields.map(()=>true))
 const [detail,setDetail]=useState(true),[brightness,setBrightness]=useState(85),[connected,connect]=useState(true)
 const values=[metric(s.sport,s.current)+' '+config.unit,(s.session.athlete/1000).toFixed(2)+' km',clock(s.session.seconds),s.sport==='running'?'148 bpm':'136 bpm','Right '+Math.ceil(150-s.session.athlete%150)+' m']
 const lines=[status(gap(s.session)),...values.filter((_,i)=>enabled[i])].slice(0,detail?6:2)
 const selectSport=<label>Activity<select value={s.sport} onChange={e=>s.selectSport(e.target.value as typeof s.sport)}><option value="running">Running</option><option value="cycling">Cycling</option></select></label>
 return <main className="comp"><header><a href={base} className="brand"><img src={base + 'favicon.svg'} width="32" alt=""/><span>STRIDE<i>X</i></span></a><a href={base}>Back to showroom</a></header>
 <div className="comp-wrap"><aside><p>COMPANION APP</p><nav aria-label="Companion navigation">{tabs.map(([name,Icon])=><button key={name} aria-current={tab===name?'page':undefined} onClick={()=>show(name)}><Icon size={19}/>{name}</button>)}</nav></aside>
 <section className="comp-content"><small>Concept demo · Simulated data</small><h1>{tab==='Home'?'Training overview':tab==='HUD'?'Lens display':tab}</h1>
 {tab==='Home'&&<><div className="comp-feature"><small>FEATURED WORKOUT</small><h2>Morning tempo</h2><p>5 km · Running · Target 5:30 min/km</p><button onClick={()=>{s.selectSport('running');s.configure('target',330);show('Train')}}>Set up a run</button></div><h2>Sample week</h2><div className="comp-stats"><strong>33 km</strong><span>3 activities · 113 minutes</span></div><button onClick={()=>show('Device')}>Glasses · {connected?'Connected':'Disconnected'}</button></>}
 {tab==='Train'&&<div className="comp-panel">{selectSport}<label>Target {config.metric}<select value={s.target} onChange={e=>s.configure('target',Number(e.target.value))}>{config.targets.map(v=><option value={v} key={v}>{metric(s.sport,v)} {config.unit}</option>)}</select></label><label>Current {config.metric} · {values[0]}<input type="range" min={config.min} max={config.max} step={config.step} value={s.current} onChange={e=>s.configure('current',Number(e.target.value))}/></label><p>{values[1]} · {values[2]} · {lines[0]}</p><div><button onClick={s.toggle}>{s.active?'Pause':s.session.seconds?'Resume':'Start'} workout</button> <button onClick={s.reset}>Reset</button></div></div>}
 {tab==='HUD'&&<div className="comp-panel">{selectSport}<label>Layout<select value={detail?'Detailed':'Minimal'} onChange={e=>setDetail(e.target.value==='Detailed')}><option>Detailed</option><option>Minimal</option></select></label>{fields.map((f,i)=><label key={f}><input type="checkbox" checked={enabled[i]} onChange={()=>setEnabled(enabled.map((v,j)=>j===i?!v:v))}/> {f}</label>)}<label>Brightness · {brightness}%<input type="range" min="10" max="100" value={brightness} onChange={e=>setBrightness(+e.target.value)}/></label><button onClick={()=>{setEnabled(fields.map(()=>true));setDetail(true);setBrightness(85)}}>Restore defaults</button></div>}
 {tab==='Activities'&&workouts.map(w=><details key={w.name}><summary>{w.name} · {w.km} km</summary><p>{w.day} · {w.sport} · {w.minutes} minutes · {w.sport==='Running'?metric('running',w.minutes*60/w.km)+' min/km':(w.km*60/w.minutes)+' km/h'}</p><h3>Heart rate through the session</h3><div className="comp-bars">{w.hr.map((b,i)=><div key={i}><i style={{height:b-90}}/>{b} bpm</div>)}</div></details>)}
 {tab==='Device'&&<div className="comp-panel"><img src={base + 'images/product/hero-small.webp'} width="360" alt="StrideX concept glasses"/><h2>StrideX glasses</h2><p>{connected?'Connected · Demo battery 82%':'Disconnected · Lens feed paused'}</p><button onClick={()=>connect(!connected)}>{connected?'Disconnect':'Connect'} demo glasses</button><button onClick={()=>show('HUD')}>Display preferences</button></div>}
 {(tab==='Train'||tab==='HUD')&&<><h2>Lens preview</h2><div className="comp-readout">{connected?lines.join(' · '):'Demo glasses disconnected'}</div><Viewer readout={connected?lines.join('|'):''} brightness={brightness/100}/></>}</section></div></main>
}
createRoot(document.getElementById('root')!).render(<Companion/>)

