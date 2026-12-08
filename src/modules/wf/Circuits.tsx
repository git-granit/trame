import { useState } from 'react'
import { PageHeader, Field, useToast } from '../../ui'
import { ROLES, type CStep, type Circuit } from './data'
import { useWf } from './store'
import Toggle from './Toggle'

const OPTS: [string, string, string][] = [
  ['relance', 'Relance automatique', 'Rappel à J-2 puis à échéance'],
  ['escalade', 'Escalade', 'Au manager après dépassement du délai'],
  ['signature', 'Signature électronique', 'Horodatée, opposable en audit'],
  ['parallele', 'Validation en parallèle', "Toutes les étapes d'un même niveau en simultané"],
]

export default function Circuits() {
  const { circuits, setCircuits } = useWf()
  const notify = useToast()
  const [sel, setSel] = useState(0)
  const [copts, setCopts] = useState<Record<string, boolean>>({ relance: true, escalade: true, signature: true, parallele: false })
  const c = circuits[sel]
  const setCirc = (p: Partial<Circuit>) => setCircuits((cs) => cs.map((x, i) => (i === sel ? { ...x, ...p } : x)))
  const setStep = (i: number, p: Partial<CStep>) => setCirc({ steps: c.steps.map((x, j) => (j === i ? { ...x, ...p } : x)) })

  return (
    <div className="wf-page">
      <div className="wf-head">
        <PageHeader kicker="Modélisation de flux" title="Circuits de validation">
          <button className="btn btn-secondary" onClick={() => notify(`Simulation : ${c.steps.length} étapes · délai total estimé ${c.steps.reduce((a, x) => a + (parseInt(x.delay) || 0), 0)} j`)}>Simuler</button>
          <button className="btn btn-primary" onClick={() => notify('Circuit enregistré — version 4 active')}>Enregistrer le circuit</button>
        </PageHeader>
      </div>
      <div className="wf-split" style={{ gridTemplateColumns: '300px minmax(0,1fr)', borderTop: '2px solid var(--color-divider)' }}>
        <div className="wf-list">
          {circuits.map((x, i) => (
            <button key={i} className={'wf-item' + (i === sel ? ' sel' : '')} onClick={() => setSel(i)}>
              <span style={{ fontSize: 14, fontWeight: 700 }}>{x.name}</span>
              <span className="wf-muted" style={{ fontSize: 12 }}>{x.applies} · {x.steps.length} étapes</span>
            </button>
          ))}
        </div>
        <div className="wf-pane">
          <div className="row" style={{ gap: 16, flexWrap: 'wrap', alignItems: 'stretch' }}>
            <div style={{ flex: 1, minWidth: 240 }}><Field label="Nom du circuit"><input className="input" value={c.name} onChange={(e) => setCirc({ name: e.target.value })} /></Field></div>
            <div style={{ flex: 1, minWidth: 240 }}><Field label="S'applique à"><input className="input" value={c.applies} onChange={(e) => setCirc({ applies: e.target.value })} /></Field></div>
          </div>
          <div style={{ display: 'flex', alignItems: 'stretch', flexWrap: 'wrap', rowGap: 16 }}>
            <div style={{ width: 110, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 6, paddingRight: 8 }}>
              <div style={{ width: 40, height: 40, border: '2px solid var(--color-text)', borderRadius: '50%' }} />
              <span style={{ fontSize: 12, fontWeight: 700 }}>Soumission</span>
            </div>
            {c.steps.map((s, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'stretch' }}>
                <div style={{ width: 36, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="28" height="12" viewBox="0 0 28 12"><path d="M0 6h22" style={{ stroke: 'var(--color-text)' }} strokeWidth="2" /><path d="M20 1l7 5-7 5z" style={{ fill: 'var(--color-text)' }} /></svg>
                </div>
                <div className={'wf-cstep' + (s.role === 'Automatique' ? ' auto' : '')}>
                  <div className="row">
                    <span style={{ width: 22, height: 22, flex: 'none', background: 'var(--color-accent)', color: 'var(--color-bg)', fontSize: 11, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>
                    <input className="input" aria-label="Nom de l'étape" value={s.name} onChange={(e) => setStep(i, { name: e.target.value })} style={{ minHeight: 30, fontWeight: 700 }} />
                    <button className="btn btn-icon" title="Supprimer" onClick={() => setCirc({ steps: c.steps.filter((_, j) => j !== i) })} style={{ width: 28, height: 28, flex: 'none' }}>×</button>
                  </div>
                  <Field label="Rôle"><select className="input" value={s.role} onChange={(e) => setStep(i, { role: e.target.value })}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select></Field>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <Field label="Délai"><input className="input" value={s.delay} onChange={(e) => setStep(i, { delay: e.target.value })} /></Field>
                    <Field label="Règle"><select className="input" value={s.rule} onChange={(e) => setStep(i, { rule: e.target.value })}>{['1 parmi N', 'Tous', 'Majorité', 'Automatique'].map((r) => <option key={r}>{r}</option>)}</select></Field>
                  </div>
                  {s.cond && <div style={{ fontSize: 11.5, background: 'var(--color-accent-100)', color: 'var(--color-accent-800)', padding: '6px 8px', fontWeight: 600 }}>Si {s.cond}</div>}
                </div>
              </div>
            ))}
            <div style={{ display: 'flex', alignItems: 'stretch' }}>
              <div style={{ width: 36 }} />
              <button className="wf-add" onClick={() => setCirc({ steps: [...c.steps, { name: 'Nouvelle étape', role: 'Pilote de processus', delay: '5 j', rule: '1 parmi N', cond: '' }] })}>+ Ajouter une étape</button>
            </div>
          </div>
          <div className="wf-opts">
            {OPTS.map(([k, l, d]) => (
              <div key={k} className="wf-opt" onClick={() => setCopts((o) => ({ ...o, [k]: !o[k] }))}>
                <div style={{ marginTop: 2 }}><Toggle on={copts[k]} label={l} onClick={() => setCopts((o) => ({ ...o, [k]: !o[k] }))} /></div>
                <div style={{ display: 'flex', flexDirection: 'column' }}><span style={{ fontSize: 13.5, fontWeight: 700 }}>{l}</span><span className="wf-muted" style={{ fontSize: 12 }}>{d}</span></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
