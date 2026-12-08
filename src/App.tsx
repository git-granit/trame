import { useRef, useState, type ReactNode } from 'react'
import { Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { INDEX, MODS } from './nav'
import { ToastProvider } from './ui'
import Dash from './modules/dash'
import Pat from './modules/pat'
import Ged from './modules/ged'
import Qual from './modules/qual'
import Wf from './modules/wf'
import Admin from './modules/admin'
import Processus from './modules/processus/Processus'
import { ProcProvider } from './modules/processus/store'

const MODULES: { id: string; render: (tab: string) => ReactNode }[] = [
  { id: 'dash', render: (t) => <Dash tab={t} /> },
  { id: 'pat', render: (t) => <Pat tab={t} /> },
  { id: 'proc', render: (t) => <Processus tab={t} /> },
  { id: 'ged', render: (t) => <Ged tab={t} /> },
  { id: 'qual', render: (t) => <Qual tab={t} /> },
  { id: 'wf', render: (t) => <Wf tab={t} /> },
  { id: 'admin', render: (t) => <Admin tab={t} /> },
]

function Shell() {
  const visited = useRef(new Set<string>())
  const lastTab = useRef<Record<string, string>>({})
  const { mod = 'dash', tab } = useParams()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const m = MODS.find((x) => x.id === mod)
  if (!m) return <Navigate to="/dash" replace />
  const curTab = tab ?? m.subs[0]?.[0] ?? ''
  const go = (mm: string, tt?: string) => { setQ(''); nav(tt ? `/${mm}/${tt}` : `/${mm}`) }
  const ql = q.trim().toLowerCase()
  const results = ql ? INDEX.filter((r) => (r[0] + ' ' + r[1]).toLowerCase().includes(ql)).slice(0, 7) : []

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark" />
          <div className="brand-name">Trame</div>
          <div className="brand-sub">Données<br />techniques</div>
        </div>
        <nav className="nav-list">
          {MODS.map((x) => {
            const act = x.id === mod
            const Icon = x.icon
            return (
              <div key={x.id}>
                <button className={'nav-item' + (act ? ' active' : '')} style={{ width: '100%' }} onClick={() => go(x.id)}>
                  <Icon size={18} />
                  {x.label}
                  {x.id === 'wf' && <span className="badge">4</span>}
                </button>
                {act && x.subs.length > 0 && (
                  <div className="subnav">
                    {x.subs.map(([id, label]) => (
                      <button key={id} className={curTab === id ? 'active' : ''} onClick={() => go(x.id, id)}>{label}</button>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </nav>
        <div className="sidebar-foot">Système de management</div>
      </aside>
      <div className="main">
        <header className="topbar">
          <div className="search">
            <input className="input" placeholder="Rechercher un processus, un document, une action…" value={q} onChange={(e) => setQ(e.target.value)} />
            {results.length > 0 && (
              <div className="search-results">
                {results.map((r, i) => (
                  <button key={i} onClick={() => go(r[2], r[3])}><span className="search-kind">{r[0]}</span>{r[1]}</button>
                ))}
              </div>
            )}
          </div>
          <div style={{ flex: 1 }} />
          <button className="btn btn-secondary btn-icon" aria-label="Notifications" onClick={() => go('admin', 'notifs')}><Bell size={18} /></button>
          <button className="avatar" style={{ border: 0, cursor: 'pointer' }} aria-label="Mon profil" onClick={() => go('admin', 'profil')}>GM</button>
        </header>
        <div className="content">
          {MODULES.map(({ id, render }) => {
            if (!visited.current.has(id) && id !== mod) return null
            visited.current.add(id)
            const active = id === mod
            if (active) lastTab.current[id] = curTab
            const t = lastTab.current[id] ?? MODS.find((x) => x.id === id)?.subs[0]?.[0] ?? ''
            return <div key={id} style={{ display: active ? 'block' : 'none', position: 'absolute', inset: 0 }}>{render(t)}</div>
          })}
        </div>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <ProcProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/proc/carto" replace />} />
          <Route path="/:mod/:tab?" element={<Shell />} />
        </Routes>
      </ProcProvider>
    </ToastProvider>
  )
}
