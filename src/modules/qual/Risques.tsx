import { useState } from 'react'
import { Dialog, Field, PageHeader, useToast } from '../../ui'
import { useQual } from './store'
import { PROCS } from './data'

const bg = (s: number) => (s >= 15 ? 'var(--color-accent)' : s >= 8 ? 'var(--color-accent-300)' : s >= 4 ? 'var(--color-neutral-300)' : 'var(--color-neutral-200)')
const OneToFive = [1, 2, 3, 4, 5]

function RiskDialog({ onClose }: { onClose: () => void }) {
  const { addRisk } = useQual()
  const notify = useToast()
  const [kind, setKind] = useState<'r' | 'o'>('r')
  const [t, setT] = useState('')
  const [p, setP] = useState('P-04')
  const [pr, setPr] = useState(3)
  const [g, setG] = useState(3)
  const [tr, setTr] = useState('Réduire')
  const save = () => {
    if (!t.trim()) { notify("Renseignez l'intitulé"); return }
    const ref = addRisk({ kind, t: t.trim(), p, pr, g, tr })
    onClose()
    notify(`${ref} ajouté au registre`)
  }
  const trs = kind === 'r' ? ['Réduire', 'Éviter', 'Transférer', 'Accepter', 'Surveiller'] : ['Saisir', 'Surveiller']
  return (
    <Dialog title="Ajouter au registre" onClose={onClose}
      actions={<><button className="btn btn-secondary" onClick={onClose}>Annuler</button><button className="btn btn-primary" onClick={save}>Ajouter</button></>}>
      <Field label="Nature">
        <div className="seg">
          {([['r', 'Risque'], ['o', 'Opportunité']] as const).map(([k, l]) => <label key={k} className="seg-opt"><input type="radio" name="kind" checked={kind === k} onChange={() => { setKind(k); setTr(k === 'r' ? 'Réduire' : 'Saisir') }} />{l}</label>)}
        </div>
      </Field>
      <Field label="Intitulé"><input className="input" autoFocus value={t} onChange={(e) => setT(e.target.value)} placeholder="ex. Indisponibilité du serveur GMAO" /></Field>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <Field label="Processus"><select className="input" value={p} onChange={(e) => setP(e.target.value)}>{PROCS.map((x) => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Traitement"><select className="input" value={tr} onChange={(e) => setTr(e.target.value)}>{trs.map((x) => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Probabilité (1-5)"><select className="input" value={pr} onChange={(e) => setPr(Number(e.target.value))}>{OneToFive.map((x) => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Gravité (1-5)"><select className="input" value={g} onChange={(e) => setG(Number(e.target.value))}>{OneToFive.map((x) => <option key={x}>{x}</option>)}</select></Field>
      </div>
      <span className="text-muted" style={{ fontSize: 12 }}>Criticité : <b style={{ color: 'var(--color-text)' }}>{pr * g}</b> / 25</span>
    </Dialog>
  )
}

function ReassessDialog({ onClose, refId }: { onClose: () => void; refId: string }) {
  const { risks, reassess } = useQual()
  const notify = useToast()
  const r = risks.find((x) => x.ref === refId)!
  const [pr, setPr] = useState(r.pr)
  const [g, setG] = useState(r.g)
  return (
    <Dialog title={`Réévaluer ${r.ref}`} onClose={onClose}
      actions={<><button className="btn btn-secondary" onClick={onClose}>Annuler</button><button className="btn btn-primary" onClick={() => { reassess(r.ref, pr, g); onClose(); notify(`${r.ref} réévalué — prochaine revue dans 3 mois`) }}>Enregistrer la cotation</button></>}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <Field label="Probabilité (1-5)"><select className="input" value={pr} onChange={(e) => setPr(Number(e.target.value))}>{OneToFive.map((x) => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Gravité (1-5)"><select className="input" value={g} onChange={(e) => setG(Number(e.target.value))}>{OneToFive.map((x) => <option key={x}>{x}</option>)}</select></Field>
      </div>
      <span className="text-muted" style={{ fontSize: 12 }}>Nouvelle criticité : <b style={{ color: 'var(--color-text)' }}>{pr * g}</b> / 25</span>
    </Dialog>
  )
}

export default function Risques() {
  const { risks, rSel, detail, rf, setRf, openRisk, openAction, back, goExt } = useQual()
  const notify = useToast()
  const [dlg, setDlg] = useState<null | 'add' | 'reassess'>(null)

  if (detail === 'r') {
    const r = risks.find((x) => x.ref === rSel) ?? risks[0]
    const sc = r.pr * r.g
    const res = Math.max(2, Math.round(sc / 3))
    const causes = ['Nomenclature hors gabarit', 'Import manuel des fichiers', "Doublons d'équipements entre opérations"]
    const cons = ['Plans de maintenance erronés', "Retard du contrat d'exploitation", 'Perte de confiance des exploitants']
    return (
      <div className="page">
        <div className="page-head">
          <div>
            <button className="q-back" onClick={back}>← Registre</button>
            <div className="kicker" style={{ margin: '4px 0 2px' }}>{r.ref} · {r.kind === 'o' ? 'Opportunité' : 'Risque'} · {r.p}</div>
            <h2 style={{ margin: 0 }}>{r.t}</h2>
          </div>
          <div className="spacer" />
          <div className="row">
            <button className="btn btn-secondary" onClick={() => goExt('/proc/editor')}>Analyse Bowtie</button>
            <button className="btn btn-primary" onClick={() => setDlg('reassess')}>Réévaluer</button>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', borderTop: '2px solid var(--color-divider)', borderBottom: '2px solid var(--color-divider)' }}>
            <div style={{ padding: '16px 20px 16px 0', borderRight: '1px solid var(--color-divider)' }}><div className="q-lbl" style={{ fontSize: 12 }}>Criticité brute</div><div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 40, color: 'var(--color-accent)' }}>{sc}</div><div style={{ fontSize: 12 }}>P {r.pr} × G {r.g}</div></div>
            <div style={{ padding: '16px 20px', borderRight: '1px solid var(--color-divider)' }}><div className="q-lbl" style={{ fontSize: 12 }}>Criticité résiduelle visée</div><div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 40 }}>{res}</div><div style={{ fontSize: 12 }}>après mesures de maîtrise</div></div>
            <div style={{ padding: 20 }}><div className="q-lbl" style={{ fontSize: 12 }}>Traitement</div><div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 40 }}>{r.tr}</div><div style={{ fontSize: 12 }}>Responsable : J. Petit</div></div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 32 }}>
            {([['Causes', causes], ['Conséquences', cons]] as const).map(([h, list]) => (
              <div key={h} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><h5 style={{ margin: 0 }}>{h}</h5>{list.map((c) => <div key={c} style={{ fontSize: 13.5, padding: '7px 0', borderBottom: '1px solid var(--color-divider)' }}>{c}</div>)}</div>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}><h5 style={{ margin: 0 }}>Mesures de maîtrise</h5>
            <table className="table" style={{ fontSize: 13 }}>
              <thead><tr><th>Mesure</th><th>Type</th><th>Action</th><th>Statut</th></tr></thead>
              <tbody>
                <tr><td>Contrôle automatique des formats à l'import</td><td>Préventive</td><td>{r.act !== '—' ? <button className="q-link accent" onClick={() => openAction(r.act)}>{r.act}</button> : '—'}</td><td>Planifiée</td></tr>
                <tr><td>Sauvegarde complète avant chaque import</td><td>Protection</td><td>—</td><td>En place</td></tr>
                <tr><td>Double validation qualité du dossier</td><td>Préventive</td><td>—</td><td>En place</td></tr>
              </tbody>
            </table>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}><h5 style={{ margin: 0 }}>Historique de cotation</h5>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 110, borderBottom: '2px solid var(--color-text)' }}>
              {r.hist.map((h) => (
                <div key={h.d} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: 4, height: '100%', justifyContent: 'flex-end' }}>
                  <b style={{ fontSize: 11 }}>{h.v}</b><div style={{ height: (h.v / 25) * 100 + '%', background: h.v >= 15 ? 'var(--color-accent)' : 'var(--color-text)' }} />
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10 }}>{r.hist.map((h) => <span key={h.d} className="q-lbl" style={{ flex: 1 }}>{h.d}</span>)}</div>
          </div>
        </div>
        {dlg === 'reassess' && <ReassessDialog refId={r.ref} onClose={() => setDlg(null)} />}
      </div>
    )
  }

  const cnt: Record<string, number> = {}
  risks.forEach((r) => { const k = r.pr + '-' + r.g; cnt[k] = (cnt[k] || 0) + 1 })
  const list = risks.filter((r) => !rf || rf === r.pr + '-' + r.g)
  return (
    <div className="page">
      <PageHeader kicker="ISO 9001 § 6.1 Actions face aux risques et opportunités" title="Risques & opportunités">
        <button className="btn btn-secondary" onClick={() => goExt('/proc/editor')}>Analyse Bowtie</button>
        <button className="btn btn-primary" onClick={() => setDlg('add')}>Ajouter</button>
      </PageHeader>
      <div className="q-split">
        <div className="l">
          <h5 style={{ margin: 0 }}>Matrice de criticité</h5>
          <div className="q-matrix">
            {[5, 4, 3, 2, 1].map((p) => (
              <div style={{ display: 'contents' }} key={p}>
                <div style={{ fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', color: 'var(--color-neutral-700)' }}>{p}</div>
                {OneToFive.map((g) => {
                  const k = p + '-' + g
                  return <button key={k} className={'q-cell' + (rf === k ? ' f' : '')} style={{ background: bg(p * g), color: p * g >= 15 ? 'var(--color-bg)' : 'var(--color-text)' }} onClick={() => setRf(rf === k ? null : k)} aria-label={`Probabilité ${p}, gravité ${g}`}>{cnt[k] || ''}</button>
                })}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingLeft: 27 }} className="q-lbl"><span>Gravité 1</span><span>5</span></div>
          <span className="text-muted" style={{ fontSize: 12 }}>Probabilité en ordonnée. Cliquez une case pour filtrer.</span>
        </div>
        <div className="r">
          <table className="table" style={{ fontSize: 13 }}>
            <thead><tr><th>Réf.</th><th>Intitulé</th><th>Processus</th><th>P × G</th><th>Traitement</th><th>Action</th></tr></thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.ref} className="q-clickrow" onClick={() => openRisk(r.ref)}>
                  <td><span className={'tag ' + (r.kind === 'o' ? 'tag-neutral' : 'tag-accent')}>{r.ref}</span></td>
                  <td style={{ fontWeight: 600 }}>{r.t}</td><td>{r.p}</td>
                  <td style={{ fontWeight: 800, color: r.pr * r.g >= 15 ? 'var(--color-accent-700)' : 'var(--color-text)' }}>{`${r.pr} × ${r.g} = ${r.pr * r.g}`}</td>
                  <td>{r.tr}</td><td style={{ fontWeight: 700, color: 'var(--color-accent-700)' }}>{r.act}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {rf && <button className="btn btn-ghost" style={{ marginTop: 8 }} onClick={() => setRf(null)}>Afficher tous les risques</button>}
          {list.length === 0 && <p className="text-muted">Aucun risque dans cette case.</p>}
        </div>
      </div>
      {dlg === 'add' && <RiskDialog onClose={() => setDlg(null)} />}
    </div>
  )
}
