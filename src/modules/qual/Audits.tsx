import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Dialog, Field, PageHeader, useToast } from '../../ui'
import { useQual } from './store'
import { CH, MONTHS, QS, type Answer } from './data'

const OPTS: [Answer, string][] = [['C', 'C'], ['NC', 'NC'], ['O', 'Obs.'], ['NA', 'N/A']]

function PlanDialog({ onClose }: { onClose: () => void }) {
  const { addAudit } = useQual()
  const notify = useToast()
  const [kind, setKind] = useState('Interne')
  const [scope, setScope] = useState('')
  const [month, setMonth] = useState(10)
  const save = () => {
    const id = addAudit({ n: `${kind} · ${scope.trim() || 'À définir'}`, st: month, w: 0.9 })
    onClose()
    notify(`Audit ${id} ajouté au programme — invitation envoyée`)
  }
  return (
    <Dialog title="Planifier un audit" onClose={onClose}
      actions={<><button className="btn btn-secondary" onClick={onClose}>Annuler</button><button className="btn btn-primary" onClick={save}>Planifier</button></>}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <Field label="Type"><select className="input" value={kind} onChange={(e) => setKind(e.target.value)}>{['Interne', 'Fournisseur', 'Suivi'].map((x) => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Mois"><select className="input" value={month} onChange={(e) => setMonth(Number(e.target.value))}>{MONTHS.map((m, i) => <option key={m} value={i}>{m} 2026</option>)}</select></Field>
      </div>
      <Field label="Périmètre"><input className="input" autoFocus value={scope} onChange={(e) => setScope(e.target.value)} placeholder="ex. P-05 Intégration au référentiel" /></Field>
    </Dialog>
  )
}

export default function Audits() {
  const { plan, ans, setAns, chap, setChap, generateNcs } = useQual()
  const notify = useToast()
  const nav = useNavigate()
  const [dlg, setDlg] = useState(false)

  // Répartition des barres du programme sur 3 lignes maximum, sans chevauchement
  const lanes = useMemo(() => {
    const ends: number[] = []
    return [...plan].sort((a, b) => a.st - b.st).map((p) => {
      let l = ends.findIndex((e) => e <= p.st)
      if (l < 0) l = ends.length
      ends[l] = p.st + p.w
      return { ...p, lane: l }
    })
  }, [plan])

  const chTitle = CH.find((c) => c[0] === chap)?.[1] ?? ''
  const cur = Object.entries(ans).filter(([k]) => k.startsWith(chap + '-')).map(([, v]) => v)
  const count = (v: Answer) => cur.filter((x) => x === v).length

  const gen = () => {
    const n = generateNcs()
    notify(n ? `Rapport généré · ${n} NC créée${n > 1 ? 's' : ''} dans le registre` : 'Rapport généré · aucune nouvelle non-conformité à créer')
    nav('/qual/rapport')
  }

  return (
    <div className="page">
      <PageHeader kicker="ISO 9001 § 9.2 Audit interne" title="Audits & grilles ISO">
        <button className="btn btn-primary" onClick={() => setDlg(true)}>Planifier un audit</button>
      </PageHeader>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h5 style={{ margin: 0 }}>Programme d'audit 2026</h5>
        <div className="q-months">{MONTHS.map((m, i) => <div key={m} style={{ background: i === 9 ? 'var(--color-accent-100)' : 'transparent' }}>{m}</div>)}</div>
        <div style={{ position: 'relative', height: Math.max(96, (Math.max(...lanes.map((l) => l.lane)) + 1) * 34) }}>
          {lanes.map((p) => (
            <div key={p.id} title={p.n} style={{ position: 'absolute', left: (p.st / 12) * 100 + '%', width: (p.w / 12) * 100 + '%', top: p.lane * 34, height: 28, background: p.k === 'p' ? 'var(--color-accent)' : 'var(--color-text)', color: 'var(--color-bg)', border: '1px solid var(--color-text)', fontSize: 11.5, fontWeight: 700, padding: '5px 8px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.n}</div>
          ))}
        </div>
      </div>
      <div className="q-audit">
        <div style={{ borderRight: '2px solid var(--color-divider)', padding: '12px 0' }}>
          <div style={{ padding: '4px 20px 10px', fontSize: 11, letterSpacing: '.08em', textTransform: 'uppercase', fontWeight: 700, color: 'var(--color-neutral-700)' }}>Grille préchargée · ISO 9001:2015</div>
          {CH.map(([n, t]) => {
            const d = Object.keys(ans).filter((k) => k.startsWith(n + '-')).length
            return (
              <button key={n} className={'q-chap' + (chap === n ? ' sel' : '')} onClick={() => setChap(n)}>
                <b style={{ width: 22, fontSize: 15 }}>{n}</b><span style={{ fontSize: 13, fontWeight: 600, flex: 1 }}>{t}</span><span className="q-lbl">{d}/{QS[n].length}</span>
              </button>
            )
          })}
        </div>
        <div style={{ padding: '20px 32px 32px', display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
            <h4 style={{ margin: 0 }}>A-08 Audit de suivi · chapitre {chap} {chTitle}</h4>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 14, fontSize: 12 }}>
              <span>Conformes <b>{count('C')}</b></span><span>NC <b style={{ color: 'var(--color-accent-700)' }}>{count('NC')}</b></span><span>Observations <b>{count('O')}</b></span>
            </div>
          </div>
          {QS[chap].map((q, i) => {
            const k = chap + '-' + i
            return (
              <div className="q-quest" key={k}>
                <b style={{ fontSize: 13, color: 'var(--color-accent-700)' }}>§ {q[0]}</b>
                <span style={{ fontSize: 13.5, lineHeight: 1.4 }}>{q[1]}</span>
                <div className="q-opts" role="group" aria-label={`Réponse § ${q[0]}`}>
                  {OPTS.map(([id, l]) => <button key={id} className={(ans[k] === id ? 'on ' : '') + (id === 'NC' ? 'nc' : '')} onClick={() => setAns(k, id)}>{l}</button>)}
                </div>
              </div>
            )
          })}
          <div><button className="btn btn-primary" style={{ marginTop: 6 }} onClick={gen}>Générer les NC et le rapport</button></div>
        </div>
      </div>
      {dlg && <PlanDialog onClose={() => setDlg(false)} />}
    </div>
  )
}
