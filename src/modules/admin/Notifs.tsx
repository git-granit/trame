import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '../../ui'
import { useAdmin } from './store'

export default function Notifs() {
  const { notifs, setNotifs } = useAdmin()
  const nav = useNavigate()
  const [f, setF] = useState('Toutes')
  const unread = notifs.filter((n) => !n.read).length
  const list = notifs.filter((n) => f === 'Toutes' || !n.read)
  return (
    <div className="page">
      <PageHeader kicker={`${unread} non lues`} title="Centre de notifications">
        <div className="seg">
          {['Toutes', 'Non lues'].map((l) => <label key={l} className="seg-opt"><input type="radio" name="nf" checked={f === l} onChange={() => setF(l)} />{l}</label>)}
        </div>
        <button className="btn btn-secondary" onClick={() => setNotifs((l) => l.map((n) => ({ ...n, read: true })))}>Tout marquer comme lu</button>
      </PageHeader>
      <div>
        {list.map((n) => (
          <button key={n.t} className="adm-notif" onClick={() => { setNotifs((l) => l.map((x) => (x === n ? { ...x, read: true } : x))); nav(`/${n.mod}/${n.tab}`) }}>
            <span style={{ width: 10, height: 10, background: n.read ? 'transparent' : 'var(--color-accent)' }} />
            <span style={{ fontSize: 10, letterSpacing: '.08em', textTransform: 'uppercase', fontWeight: 800, color: 'var(--color-accent-700)' }}>{n.k}</span>
            <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}><span style={{ fontSize: 14, fontWeight: n.read ? 500 : 800 }}>{n.t}</span><span className="text-muted" style={{ fontSize: 12 }}>{n.m}</span></span>
            <span className="text-muted" style={{ fontSize: 12, whiteSpace: 'nowrap' }}>{n.w}</span>
          </button>
        ))}
        {list.length === 0 && <p className="text-muted">Aucune notification non lue.</p>}
      </div>
    </div>
  )
}
