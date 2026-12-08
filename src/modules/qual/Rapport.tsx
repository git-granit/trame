import { PageHeader, useToast } from '../../ui'
import { useQual } from './store'
import { REPORTS } from './data'

export default function Rapport() {
  const { rep, setRep, signed, sign, openNc, openAction, openRisk } = useQual()
  const notify = useToast()
  const r = REPORTS[rep]
  const isSigned = !!signed[rep]
  const signs = r.signs.map(([role, n, st]) => {
    let s = st
    if (isSigned && role === "Responsable d'audit") s = 'Signé · ' + signed[rep]
    if (isSigned && role === 'Direction') s = 'Notifié'
    return { role, n, st: s, c: s.startsWith('À') || s.startsWith('En') ? 'var(--color-accent-700)' : 'var(--color-text)' }
  })
  return (
    <div className="page">
      <PageHeader kicker={r.kicker} title={r.title}>
        <div className="q-seg">{Object.keys(REPORTS).map((id) => <button key={id} className={rep === id ? 'on' : ''} onClick={() => setRep(id)}>{id}</button>)}</div>
        <button className="btn btn-secondary" onClick={() => notify(`Rapport ${r.id} exporté en PDF`)}>Exporter PDF</button>
        <button className="btn btn-primary" disabled={isSigned} onClick={() => { sign(rep); notify('Rapport signé et diffusé aux audités et à la direction') }}>{isSigned ? 'Rapport signé' : 'Signer et diffuser'}</button>
      </PageHeader>
      <div className="q-sheet" style={{ paddingTop: 4 }}>
        <div className="q-kpis" style={{ margin: 0 }}>
          {r.stats.map(([l, v, acc]) => <div key={l}><div className="l">{l}</div><div className="v" style={{ fontSize: 36, color: acc ? 'var(--color-accent)' : 'var(--color-text)' }}>{v}</div></div>)}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 24 }}>
          {([['Périmètre', r.perimetre], ["Équipe d'audit", r.equipe], ['Référentiel', r.referentiel]] as const).map(([k, v]) => (
            <div key={k} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><span className="q-cap">{k}</span><span style={{ fontSize: 13.5 }}>{v}</span></div>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}><h4 style={{ margin: 0 }}>Points forts</h4>
          {r.strengths.map((s) => <div key={s} style={{ display: 'flex', gap: 10, fontSize: 14 }}><span style={{ width: 6, height: 6, marginTop: 9, flex: 'none', background: 'var(--color-text)' }} />{s}</div>)}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}><h4 style={{ margin: 0 }}>Écarts et observations</h4>
          <table className="table" style={{ fontSize: 13 }}>
            <thead><tr><th>Type</th><th>Exigence</th><th>Constat</th><th>Suite donnée</th></tr></thead>
            <tbody>
              {r.findings.map((f) => (
                <tr key={f.c + f.t}>
                  <td><span className={'tag ' + (f.k.startsWith('NC') ? 'tag-accent' : 'tag-neutral')}>{f.k}</span></td>
                  <td style={{ fontWeight: 700 }}>§ {f.c}</td>
                  <td>{f.t}</td>
                  <td>{f.ref ? <button className="q-link" onClick={() => (f.typ === 'nc' ? openNc(f.ref!) : f.typ === 'a' ? openAction(f.ref!) : openRisk(f.ref!))}>{f.a}</button> : f.a}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ background: 'var(--color-surface)', padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ fontSize: 11, letterSpacing: '.08em', textTransform: 'uppercase', fontWeight: 800 }}>Conclusion</span>
          <span style={{ fontSize: 14.5, lineHeight: 1.55 }}>{r.conclusion}</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', borderTop: '2px solid var(--color-divider)' }}>
          {signs.map((s) => (
            <div key={s.role} style={{ padding: '14px 16px 0 0', display: 'flex', flexDirection: 'column', gap: 3 }}>
              <span className="q-lbl">{s.role}</span><b style={{ fontSize: 14 }}>{s.n}</b><span style={{ fontSize: 12, fontWeight: 700, color: s.c }}>{s.st}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
