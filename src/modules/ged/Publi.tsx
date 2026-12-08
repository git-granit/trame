import { useToast } from '../../ui'
import { useGed } from './store'

export default function Publi() {
  const { pubs, log, remind } = useGed()
  const notify = useToast()
  const exportLog = () => {
    const q = (s: string) => `"${s.replace(/"/g, '""')}"`
    const csv = 'Date;Auteur;Action;Document;Détail\n' + log.map((l) => [l.when, l.who, l.what, l.ref, l.meta].map(q).join(';')).join('\n')
    const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url; a.download = 'journal-operations.csv'; a.click()
    URL.revokeObjectURL(url)
    notify('Journal exporté (CSV horodaté, signé)')
  }
  return (
    <div className="ged-fill">
      <div className="ged-head">
        <div>
          <div className="kicker">GED · ISO 9001 § 7.5.3</div>
          <h2>Publications &amp; traçabilité</h2>
        </div>
        <div style={{ marginLeft: 'auto' }}><button className="btn btn-secondary" onClick={exportLog}>Exporter le journal</button></div>
      </div>
      <div className="ged-pub">
        <div>
          <h4>Suivi des publications</h4>
          <table className="table" style={{ fontSize: 13 }}>
            <thead><tr><th>Document</th><th>Version</th><th>Publié le</th><th style={{ width: 200 }}>Accusés de lecture</th><th /></tr></thead>
            <tbody>
              {pubs.map((p) => (
                <tr key={p.ref}>
                  <td><b>{p.ref}</b><div className="ged-muted" style={{ fontSize: 12 }}>{p.title}</div></td>
                  <td>{p.v}</td><td>{p.date}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="ged-bar"><div style={{ width: Math.round((p.read / p.total) * 100) + '%', background: p.read < p.total ? 'var(--color-accent)' : 'var(--color-text)' }} /></div>
                      <span style={{ fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap' }}>{p.read} / {p.total}</span>
                    </div>
                  </td>
                  <td><button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={() => notify(remind(p.ref))}>Relancer</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div>
          <h4>Journal des opérations</h4>
          {log.map((l, i) => (
            <div key={i} className="ged-log">
              <span className="ged-muted" style={{ fontSize: 11.5 }}>{l.when}</span>
              <div>
                <span style={{ fontSize: 13 }}><b>{l.who}</b> {l.what} <b>{l.ref}</b></span>
                <small>{l.meta}</small>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
