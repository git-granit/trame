import { useState } from 'react'
import { Dialog, Field, PageHeader, useToast } from '../../ui'
import { useQual } from './store'
import { PROCS, type Level } from './data'

const POS: Record<Level, number> = { Faible: 25, Moyen: 50, Élevé: 78 }

function PartyDialog({ onClose }: { onClose: () => void }) {
  const { addParty } = useQual()
  const notify = useToast()
  const [n, setN] = useState('')
  const [e, setE] = useState('')
  const [pr, setPr] = useState('P-04')
  const [interet, setInteret] = useState<Level>('Moyen')
  const [infl, setInfl] = useState<Level>('Moyen')
  const save = () => {
    if (!n.trim()) { notify('Renseignez le nom de la partie intéressée'); return }
    const lvl: Level = interet === 'Élevé' && infl === 'Élevé' ? 'Élevé' : interet === 'Faible' && infl === 'Faible' ? 'Faible' : 'Moyen'
    // Légère dispersion pour éviter des pastilles superposées
    const jit = (Math.random() - 0.5) * 8
    addParty({ n: n.trim(), e: e.trim() || 'À préciser', pr, lvl, x: POS[interet] + jit, y: 100 - POS[infl] + jit })
    onClose()
    notify(`Partie intéressée « ${n.trim()} » ajoutée`)
  }
  const lv = (v: Level, set: (l: Level) => void) => <select className="input" value={v} onChange={(ev) => set(ev.target.value as Level)}>{(['Faible', 'Moyen', 'Élevé'] as Level[]).map((x) => <option key={x}>{x}</option>)}</select>
  return (
    <Dialog title="Ajouter une partie intéressée" onClose={onClose}
      actions={<><button className="btn btn-secondary" onClick={onClose}>Annuler</button><button className="btn btn-primary" onClick={save}>Ajouter</button></>}>
      <Field label="Partie intéressée"><input className="input" autoFocus value={n} onChange={(ev) => setN(ev.target.value)} placeholder="ex. Locataires" /></Field>
      <Field label="Besoins et attentes"><input className="input" value={e} onChange={(ev) => setE(ev.target.value)} placeholder="ex. Information sur les interventions" /></Field>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
        <Field label="Processus"><select className="input" value={pr} onChange={(ev) => setPr(ev.target.value)}>{PROCS.map((x) => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Intérêt">{lv(interet, setInteret)}</Field>
        <Field label="Influence">{lv(infl, setInfl)}</Field>
      </div>
    </Dialog>
  )
}

export default function Parties() {
  const { parties } = useQual()
  const [dlg, setDlg] = useState(false)
  return (
    <div className="page">
      <PageHeader kicker="ISO 9001 § 4.2 Besoins et attentes des parties intéressées" title="Parties prenantes">
        <button className="btn btn-primary" onClick={() => setDlg(true)}>Ajouter une partie</button>
      </PageHeader>
      <div className="q-split">
        <div className="l" style={{ gap: 8 }}>
          <h5 style={{ margin: 0 }}>Influence × intérêt</h5>
          <div className="q-quad">
            <div style={{ borderRight: '1px solid var(--color-divider)', borderBottom: '1px solid var(--color-divider)' }}>Satisfaire</div>
            <div style={{ borderBottom: '1px solid var(--color-divider)', background: 'var(--color-accent-100)', color: 'var(--color-accent-800)' }}>Gérer étroitement</div>
            <div style={{ borderRight: '1px solid var(--color-divider)', display: 'flex', alignItems: 'flex-end' }}>Surveiller</div>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>Informer</div>
            {parties.map((p) => <div key={p.n} className="q-dot" title={p.n} style={{ left: p.x + '%', top: p.y + '%', padding: '3px 6px', color: 'var(--color-bg)' }}>{p.short}</div>)}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }} className="q-lbl"><span>Intérêt faible</span><span>Intérêt fort →</span></div>
        </div>
        <div className="r">
          <table className="table" style={{ fontSize: 13 }}>
            <thead><tr><th>Partie intéressée</th><th>Besoins et attentes</th><th>Processus</th><th>Niveau</th><th>Revue</th></tr></thead>
            <tbody>
              {parties.map((p) => (
                <tr key={p.n}>
                  <td style={{ fontWeight: 700 }}>{p.n}</td><td>{p.e}</td><td>{p.pr}</td>
                  <td><span className={'tag ' + (p.lvl === 'Élevé' ? 'tag-accent' : 'tag-neutral')}>{p.lvl}</span></td>
                  <td style={{ color: 'var(--color-neutral-700)' }}>{p.r}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {dlg && <PartyDialog onClose={() => setDlg(false)} />}
    </div>
  )
}
