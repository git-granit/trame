import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Dialog, Field, PageHeader, useToast } from '../../ui'
import { useProc } from './store'
import './Revues.css'

type Decision = { t: string; a: string }
type Review = { id: number; proc: string; date: string; title: string; status: 'Réalisée' | 'Planifiée'; lead: string; decisions: Decision[] }
const INIT: Review[] = [
  { id: 1, proc: 'P-04', date: '02/07/2026', title: 'Revue T2 — Collecte des données techniques', status: 'Réalisée', lead: 'G. Martin', decisions: [{ t: 'Automatiser le contrôle des formats DWG', a: 'AC-031' }, { t: 'Former les entreprises au gabarit de nomenclature', a: 'AC-029' }, { t: 'Réviser la procédure PR-DT-003', a: 'AC-021' }] },
  { id: 2, proc: 'P-05', date: '24/10/2026', title: 'Revue T3 — Intégration au référentiel', status: 'Planifiée', lead: 'J. Petit', decisions: [{ t: "Objectif : délai d'intégration à 15 j", a: 'AC-024' }] },
  { id: 3, proc: 'P-07', date: '12/11/2026', title: "Revue T3 — Contrat d'exploitation", status: 'Planifiée', lead: 'A. Leroy', decisions: [{ t: 'Standardiser le contrat type', a: 'AC-018' }] },
  { id: 4, proc: 'P-03', date: '18/06/2026', title: 'Revue T2 — Réception des livraisons', status: 'Réalisée', lead: 'J. Petit', decisions: [{ t: 'Ajouter un contrôle à la réception', a: 'AC-015' }] },
]
const fmt = (iso: string) => iso.split('-').reverse().join('/')

export default function Revues() {
  const { procs } = useProc()
  const nav = useNavigate()
  const notify = useToast()
  const [list, setList] = useState<Review[]>(INIT)
  const [sel, setSel] = useState(1)
  const [dlg, setDlg] = useState<null | 'plan' | 'dec'>(null)
  const [f, setF] = useState({ proc: 'P-04', date: '2026-11-20', lead: 'G. Martin', title: '' })
  const [d, setD] = useState({ t: '', a: '' })
  const rv = list.find((r) => r.id === sel) ?? list[0]
  const l1 = procs.filter((p) => p.level === 1)

  const plan = () => {
    const p = l1.find((x) => x.code === f.proc)
    const r: Review = { id: Date.now(), proc: f.proc, date: fmt(f.date), title: f.title.trim() || `Revue T4 — ${p?.title ?? f.proc}`, status: 'Planifiée', lead: f.lead || 'À désigner', decisions: [] }
    setList((l) => [...l, r]); setSel(r.id); setDlg(null)
    notify('Revue planifiée — invitation envoyée aux participants')
  }
  const addDec = () => {
    const a = d.a.trim().toUpperCase() || 'AC-' + String(32 + rv.decisions.length).padStart(3, '0')
    setList((l) => l.map((r) => (r.id === rv.id ? { ...r, decisions: [...r.decisions, { t: d.t.trim(), a }] } : r)))
    setDlg(null); setD({ t: '', a: '' })
    notify(`Décision enregistrée — action ${a} créée dans le plan d'actions`)
  }
  const close = () => { setList((l) => l.map((r) => (r.id === rv.id ? { ...r, status: 'Réalisée' } : r))); notify('Revue clôturée') }

  return (
    <div className="page" style={{ paddingBottom: 0 }}>
      <PageHeader kicker="ISO 9001 · 9.1 Surveillance, mesure, analyse" title="Revues de processus">
        <button className="btn btn-primary" onClick={() => setDlg('plan')}>Planifier une revue</button>
      </PageHeader>
      <div className="rev-wrap" style={{ margin: '0 -32px' }}>
        <div className="rev-list">
          {list.map((r) => (
            <button key={r.id} className={'rev-item' + (r.id === rv.id ? ' sel' : '')} onClick={() => setSel(r.id)}>
              <div style={{ display: 'flex', width: '100%', fontSize: 11, color: 'var(--color-neutral-700)' }}><b style={{ color: 'var(--color-text)' }}>{r.proc}</b><span style={{ marginLeft: 'auto' }}>{r.date}</span></div>
              <span style={{ fontSize: 14, fontWeight: 700 }}>{r.title}</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: r.status === 'Planifiée' ? 'var(--color-accent-700)' : 'var(--color-neutral-700)' }}>{r.status}</span>
            </button>
          ))}
        </div>
        <div className="rev-detail">
          <div>
            <div style={{ fontSize: 12, color: 'var(--color-neutral-700)' }}>{rv.proc} · {rv.date} · animée par {rv.lead}</div>
            <h3 style={{ margin: '4px 0 0' }}>{rv.title}</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h5>Données d'entrée</h5>
            <table className="table" style={{ fontSize: 13 }}>
              <thead><tr><th>Indicateur</th><th>Cible</th><th>T2</th><th>T3</th><th>Tendance</th></tr></thead>
              <tbody>
                <tr><td>Complétude DOE à J+30</td><td>95 %</td><td>89 %</td><td><b>92 %</b></td><td>↑</td></tr>
                <tr><td>Délai d'intégration GMAO</td><td>15 j</td><td>24 j</td><td><b style={{ color: 'var(--color-accent-700)' }}>21 j</b></td><td>↑</td></tr>
                <tr><td>NC réception</td><td>≤ 3</td><td>6</td><td><b>4</b></td><td>↑</td></tr>
              </tbody>
            </table>
          </div>
          <div className="rev-3">
            <div><b className="l">Audits &amp; NC</b>4 NC sur la période, dont 1 majeure (NC-014). Audit interne A-07 : 2 observations.</div>
            <div><b className="l">Risques</b>R-06 réévalué à 16. Nouvelle opportunité O-03 : contrôle automatique des formats.</div>
            <div><b className="l">Parties prenantes</b>Exploitants : demande d'un format unique de nomenclature.</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center' }}><h5>Décisions</h5><button className="btn btn-ghost" style={{ marginLeft: 'auto' }} onClick={() => setDlg('dec')}>+ Ajouter une décision</button></div>
            {rv.decisions.length === 0 && <div style={{ fontSize: 13, color: 'var(--color-neutral-700)' }}>Aucune décision enregistrée.</div>}
            {rv.decisions.map((x) => (
              <div className="rev-dec" key={x.t + x.a}><span style={{ fontSize: 13.5, fontWeight: 600, flex: 1 }}>{x.t}</span><span className="tag tag-accent">{x.a}</span></div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={() => notify('Compte-rendu généré et versé dans la GED (EN-QU-023)')}>Générer le compte-rendu</button>
            <button className="btn btn-secondary" onClick={() => nav('/qual/actions')}>Voir le plan d'actions</button>
            {rv.status === 'Planifiée' && <button className="btn btn-secondary" onClick={close}>Clôturer la revue</button>}
          </div>
        </div>
      </div>
      {dlg === 'plan' && (
        <Dialog title="Planifier une revue" onClose={() => setDlg(null)} actions={<><button className="btn btn-ghost" onClick={() => setDlg(null)}>Annuler</button><button className="btn btn-primary" onClick={plan}>Planifier</button></>}>
          <Field label="Processus"><select className="select" value={f.proc} onChange={(e) => setF({ ...f, proc: e.target.value })}>{l1.map((p) => <option key={p.id} value={p.code}>{p.code} — {p.title}</option>)}</select></Field>
          <Field label="Date"><input className="input" type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
          <Field label="Animateur"><input className="input" value={f.lead} onChange={(e) => setF({ ...f, lead: e.target.value })} /></Field>
          <Field label="Intitulé (facultatif)"><input className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
        </Dialog>
      )}
      {dlg === 'dec' && (
        <Dialog title="Ajouter une décision" onClose={() => setDlg(null)} actions={<><button className="btn btn-ghost" onClick={() => setDlg(null)}>Annuler</button><button className="btn btn-primary" disabled={!d.t.trim()} onClick={addDec}>Enregistrer</button></>}>
          <Field label="Décision"><input className="input" autoFocus value={d.t} onChange={(e) => setD({ ...d, t: e.target.value })} /></Field>
          <Field label="Action liée (ex. AC-031, vide = nouvelle action)"><input className="input" value={d.a} onChange={(e) => setD({ ...d, a: e.target.value })} /></Field>
        </Dialog>
      )}
    </div>
  )
}
