import { useState } from 'react'
import { Dialog, Field, PageHeader, useToast } from '../../ui'
import { useQual } from './store'
import { type Gravite } from './data'

const ISHI: [string, string[], boolean?][] = [
  ['Méthode', ['Gabarit non contractuel', "Pas de contrôle à l'import"], true],
  ["Main-d'œuvre", ['Entreprises non formées', 'Turnover chez le titulaire']],
  ['Matériel', ['Versions AutoCAD hétérogènes']],
  ['Milieu', ['Délais de réception serrés']],
  ['Matière', ['Gabarit v1 ambigu']],
]
const STEPS = ['Déclarée', 'Analyse', 'Action en cours', 'Vérification', 'Clôturée']

export function NcDialog({ onClose }: { onClose: () => void }) {
  const { addNc } = useQual()
  const notify = useToast()
  const [t, setT] = useState('')
  const [o, setO] = useState('Contrôle réception')
  const [p, setP] = useState('P-04')
  const [g, setG] = useState<Gravite>('Mineure')
  const [auto, setAuto] = useState(true)
  const save = () => {
    const r = addNc({ t: t.trim(), o, p, g, auto })
    onClose()
    notify(auto ? `${r.ref} déclarée — action ${r.aid} créée et assignée` : `${r.ref} déclarée`)
  }
  return (
    <Dialog title="Déclarer une non-conformité" onClose={onClose} width={520}
      actions={<><button className="btn btn-secondary" onClick={onClose}>Annuler</button><button className="btn btn-primary" onClick={save}>Enregistrer</button></>}>
      <Field label="Description"><input className="input" autoFocus value={t} onChange={(e) => setT(e.target.value)} placeholder="ex. Notices manquantes sur le lot CVC" /></Field>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <Field label="Origine">
          <select className="input" value={o} onChange={(e) => setO(e.target.value)}>
            {['Contrôle réception', 'Audit interne', 'Réclamation client', 'Revue de processus'].map((x) => <option key={x}>{x}</option>)}
          </select>
        </Field>
        <Field label="Processus">
          <select className="input" value={p} onChange={(e) => setP(e.target.value)}>
            {['P-03', 'P-04', 'P-05', 'P-07'].map((x) => <option key={x}>{x}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Gravité">
        <div className="seg">
          {(['Mineure', 'Majeure', 'Critique'] as Gravite[]).map((x) => <label key={x} className="seg-opt"><input type="radio" name="grav" checked={g === x} onChange={() => setG(x)} />{x}</label>)}
        </div>
      </Field>
      <label style={{ display: 'flex', gap: 10, fontSize: 13, alignItems: 'center' }}>
        <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} style={{ accentColor: 'var(--color-accent)', width: 16, height: 16 }} />
        Créer automatiquement une action corrective
      </label>
    </Dialog>
  )
}

export default function Nc() {
  const { ncs, ncSel, detail, openNc, openAction, openRisk, back, goExt } = useQual()
  const notify = useToast()
  const [dlg, setDlg] = useState(false)
  const gc = (g: string) => (g === 'Mineure' ? 'tag-neutral' : 'tag-accent')

  if (detail === 'nc') {
    const n = ncs.find((x) => x.ref === ncSel) ?? ncs[0]
    const stage = n.s === 'Clôturée' ? 4 : n.s === 'En vérification' ? 3 : n.s === 'Action en cours' ? 2 : 1
    const sameProc = n.p
    return (
      <div className="page">
        <div className="page-head">
          <div>
            <button className="q-back" onClick={back}>← Non-conformités</button>
            <div className="row" style={{ gap: 10, margin: '4px 0 2px' }}><span className="kicker">{n.ref} · § 10.2</span><span className={'tag ' + gc(n.g)}>{n.g}</span></div>
            <h2 style={{ margin: 0 }}>{n.t}</h2>
          </div>
          <div className="spacer" />
          <div className="row">
            {n.a !== '—' && <button className="btn btn-secondary" onClick={() => openAction(n.a)}>Action {n.a}</button>}
            <button className="btn btn-primary" onClick={() => notify(`${n.ref} : clôture proposée — circuit « Clôture d'action »`)}>Proposer la clôture</button>
          </div>
        </div>
        <div className="q-steps">
          {STEPS.map((l, i) => (
            <div key={l} style={{ background: i === stage ? 'var(--color-accent)' : i < stage ? 'var(--color-text)' : 'transparent', color: i <= stage ? 'var(--color-bg)' : 'var(--color-text)' }}>{i + 1}. {l}</div>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 300px', gap: 0 }}>
          <div style={{ paddingRight: 32, display: 'flex', flexDirection: 'column', gap: 20, minWidth: 0 }}>
            <div className="q-kpis" style={{ gridTemplateColumns: 'repeat(4,minmax(0,1fr))', margin: 0 }}>
              {[['Origine', n.o], ['Processus', sameProc], ['Détectée par', 'G. Martin'], ['Date', n.d + '/2026']].map(([l, v]) => (
                <div key={l} style={{ padding: '10px 14px' }}><div className="q-lbl">{l}</div><div style={{ fontSize: 13.5, fontWeight: 700 }}>{v}</div></div>
              ))}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><h5 className="q-h5">Constat</h5>
              <p style={{ margin: 0, maxWidth: 720 }}>{n.constat ?? `${n.t}. Écart relevé lors de : ${n.o.toLowerCase()} (processus ${n.p}). Analyse à compléter par le pilote de processus.`}</p></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><h5 className="q-h5">Action immédiate (curatif)</h5>
              <p style={{ margin: 0 }}>{n.curatif ?? "Isolement des éléments concernés et information du pilote de processus ; traitement de fond via l'action liée."}</p></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}><h5 className="q-h5">Analyse des causes · Ishikawa (5M)</h5>
              <div className="q-ishi">
                {ISHI.map(([k, v, root]) => (
                  <div key={k} style={{ background: root ? 'var(--color-accent-100)' : 'transparent' }}>
                    <span style={{ fontSize: 10, letterSpacing: '.08em', textTransform: 'uppercase', fontWeight: 800, color: 'var(--color-accent-700)' }}>{k}</span>
                    {v.map((x) => <span key={x} style={{ fontSize: 12.5 }}>{x}</span>)}
                  </div>
                ))}
              </div>
              <span className="text-muted" style={{ fontSize: 12 }}>Cause racine retenue : <b style={{ color: 'var(--color-text)' }}>le gabarit n'est pas une exigence contractuelle du marché.</b></span>
            </div>
          </div>
          <div style={{ borderLeft: '2px solid var(--color-divider)', padding: '0 0 0 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span className="kicker">Éléments liés</span>
            <button className="q-link-item" onClick={() => goExt('/pat/livraisons')}><b>OP-2026-014</b> · Livraison Jean-Moulin</button>
            {n.a !== '—' && <button className="q-link-item" onClick={() => openAction(n.a)}><b>{n.a}</b> · Action corrective</button>}
            <button className="q-link-item" onClick={() => goExt('/ged/lib')}><b>CH-DT-002</b> · Charte de nommage</button>
            <button className="q-link-item" onClick={() => openRisk('R-04')}><b>R-04</b> · DOE incomplets</button>
            <span style={{ fontSize: 13, fontWeight: 800, marginTop: 6 }}>Pièces jointes</span>
            <span style={{ fontSize: 12.5 }}>Capture_calques_CVC-03.png · Rapport_controle_formats.pdf</span>
            <span style={{ fontSize: 13, fontWeight: 800, marginTop: 6 }}>Coût de non-qualité estimé</span>
            <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 26 }}>{n.cout ?? 'À estimer'}</span>
          </div>
        </div>
      </div>
    )
  }

  const open = ncs.filter((n) => n.s !== 'Clôturée')
  const stats: [string, string | number, string][] = [
    ['Ouvertes', open.length, 'var(--color-accent)'],
    ['Majeures', open.filter((n) => n.g !== 'Mineure').length, 'var(--color-text)'],
    ['Délai moyen de traitement', '23 j', 'var(--color-text)'],
    ['Récurrence 12 mois', '2', 'var(--color-text)'],
  ]
  return (
    <div className="page">
      <PageHeader kicker="ISO 9001 § 10.2 Non-conformité et action corrective" title="Non-conformités">
        <button className="btn btn-primary" onClick={() => setDlg(true)}>Déclarer une non-conformité</button>
      </PageHeader>
      <div className="q-kpis">
        {stats.map(([l, v, c]) => <div key={l}><div className="l">{l}</div><div className="v" style={{ color: c }}>{v}</div></div>)}
      </div>
      <table className="table">
        <thead><tr><th>Réf.</th><th>Description</th><th>Origine</th><th>Processus</th><th>Gravité</th><th>Action liée</th><th>Statut</th><th>Date</th></tr></thead>
        <tbody>
          {ncs.map((n) => (
            <tr key={n.ref} className="q-clickrow" onClick={() => openNc(n.ref)}>
              <td style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{n.ref}</td>
              <td style={{ fontWeight: 600 }}>{n.t}</td>
              <td>{n.o}</td>
              <td>{n.p}</td>
              <td><span className={'tag ' + gc(n.g)}>{n.g}</span></td>
              <td style={{ fontWeight: 700, color: 'var(--color-accent-700)' }}>{n.a}</td>
              <td>{n.s}</td>
              <td style={{ whiteSpace: 'nowrap', color: 'var(--color-neutral-700)' }}>{n.d}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {dlg && <NcDialog onClose={() => setDlg(false)} />}
    </div>
  )
}
