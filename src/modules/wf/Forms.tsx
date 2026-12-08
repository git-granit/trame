import { useState } from 'react'
import { PageHeader, Field, useToast } from '../../ui'
import { FT, type FField } from './data'
import { useWf } from './store'

export default function Forms() {
  const { fields, setFields } = useWf()
  const notify = useToast()
  const [mode, setMode] = useState<'edit' | 'prev'>('edit')
  const [sel, setSel] = useState<number | null>(null)
  const fs = sel !== null ? fields[sel] : null
  const typeLabel = (t: string) => FT.find((x) => x[0] === t)![1]
  const patch = (p: Partial<FField>) => setFields((f) => f.map((x, i) => (i === sel ? { ...x, ...p } : x)))
  const move = (d: number) => {
    if (sel === null) return
    const j = sel + d
    if (j < 0 || j >= fields.length) return
    const f = [...fields];[f[sel], f[j]] = [f[j], f[sel]]
    setFields(f); setSel(j)
  }
  const add = (t: FField['type'], l: string) => {
    setFields((f) => [...f, { type: t, label: l, req: false, ph: t === 'text' || t === 'area' ? 'Saisir…' : '', choices: t === 'check' ? ['Option 1', 'Option 2'] : undefined }])
    setSel(fields.length)
    if (mode !== 'edit') setMode('edit')
  }
  const box = { width: 28, height: 28, border: '1px solid var(--color-text)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 } as const

  return (
    <div className="wf-page">
      <div className="wf-head">
        <PageHeader kicker="Construction de formulaires · FO-RX-02" title="Fiche de réception de livraison">
          <div className="wf-seg">
            {([['edit', 'Construire'], ['prev', 'Aperçu']] as const).map(([id, l]) => <button key={id} className={mode === id ? 'on' : ''} onClick={() => { setMode(id); setSel(null) }}>{l}</button>)}
          </div>
          <button className="btn btn-primary" onClick={() => notify('Formulaire soumis au circuit documentaire standard')}>Publier</button>
        </PageHeader>
      </div>
      <div className="wf-split" style={{ gridTemplateColumns: '210px minmax(0,1fr) 290px', borderTop: '2px solid var(--color-divider)' }}>
        <div style={{ borderRight: '2px solid var(--color-divider)', overflow: 'auto' }}>
          <div style={{ padding: '12px 14px 6px', fontSize: 11, letterSpacing: '.08em', textTransform: 'uppercase', fontWeight: 700 }} className="wf-muted">Champs</div>
          {FT.map(([t, l, g]) => (
            <button key={t} className="wf-ftype" onClick={() => add(t, l)}><b>{g}</b><span style={{ fontSize: 13, fontWeight: 600 }}>{l}</span></button>
          ))}
        </div>
        <div style={{ overflow: 'auto', padding: '24px 32px', background: 'var(--color-surface)' }}>
          <div style={{ maxWidth: 620, background: 'var(--color-bg)', border: '2px solid var(--color-text)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '16px 20px', borderBottom: '2px solid var(--color-divider)' }}>
              <div style={{ fontSize: 18, fontWeight: 800 }}>Fiche de réception de livraison</div>
              <div className="wf-muted" style={{ fontSize: 12 }}>Déclenche le processus P-03 · alimente l'indicateur de complétude</div>
            </div>
            {fields.map((f, i) => (
              <div key={i} className={'wf-field' + (mode === 'edit' ? ' edit' : '') + (sel === i ? ' sel' : '')} onClick={() => mode === 'edit' && setSel(i)}>
                <div className="row" style={{ alignItems: 'baseline' }}>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>{f.label}</span>
                  {f.req && <span style={{ color: 'var(--color-accent)', fontWeight: 800 }}>*</span>}
                  <span className="wf-muted" style={{ marginLeft: 'auto', fontSize: 10, letterSpacing: '.08em', textTransform: 'uppercase' }}>{typeLabel(f.type)}</span>
                </div>
                {['text', 'area', 'select', 'date', 'sign'].includes(f.type) && (
                  <div className="input" style={{ minHeight: f.type === 'area' ? 60 : 34, color: 'var(--color-neutral-600)' }}>{f.ph || (f.type === 'select' ? 'Sélectionner…' : f.type === 'sign' ? 'Signer' : '')}</div>
                )}
                {f.type === 'check' && (
                  <div className="row" style={{ gap: 16, flexWrap: 'wrap' }}>
                    {(f.choices ?? []).map((c) => <span key={c} className="row" style={{ gap: 6, fontSize: 13 }}><span style={{ width: 14, height: 14, border: '2px solid var(--color-text)' }} />{c}</span>)}
                  </div>
                )}
                {f.type === 'file' && <div style={{ border: '2px dashed var(--color-divider)', padding: 12, fontSize: 12 }} className="wf-muted">Déposer un fichier</div>}
                {f.type === 'rate' && <div className="row" style={{ gap: 4 }}>{[1, 2, 3, 4, 5].map((n) => <span key={n} style={box}>{n}</span>)}</div>}
              </div>
            ))}
          </div>
        </div>
        <div style={{ borderLeft: '2px solid var(--color-divider)', overflow: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {fs ? (
            <>
              <span style={{ fontSize: 11, letterSpacing: '.08em', textTransform: 'uppercase', fontWeight: 700, color: 'var(--color-accent-700)' }}>Champ · {typeLabel(fs.type)}</span>
              <Field label="Libellé"><input className="input" value={fs.label} onChange={(e) => patch({ label: e.target.value })} /></Field>
              {fs.type === 'check' && (
                <Field label="Options (une par ligne)"><textarea className="input" value={(fs.choices ?? []).join('\n')} onChange={(e) => patch({ choices: e.target.value.split('\n') })} /></Field>
              )}
              <label style={{ display: 'flex', gap: 10, fontSize: 13, alignItems: 'center' }}>
                <input type="checkbox" checked={fs.req} onChange={(e) => patch({ req: e.target.checked })} style={{ accentColor: 'var(--color-accent)', width: 16, height: 16 }} />Obligatoire
              </label>
              <Field label="Mapper vers"><select className="input"><option>Indicateur · Complétude DOE</option><option>Fiche équipement GMAO</option><option>Aucun</option></select></Field>
              <div className="row">
                <button className="btn btn-secondary" aria-label="Monter" onClick={() => move(-1)}>↑</button>
                <button className="btn btn-secondary" aria-label="Descendre" onClick={() => move(1)}>↓</button>
                <button className="btn btn-ghost" style={{ marginLeft: 'auto' }} onClick={() => { setFields(fields.filter((_, j) => j !== sel)); setSel(null) }}>Supprimer</button>
              </div>
            </>
          ) : (
            <div className="wf-muted" style={{ fontSize: 13 }}>{mode === 'edit' ? 'Cliquez un type de champ pour l\'ajouter, puis sélectionnez-le pour le paramétrer.' : 'Mode aperçu : le formulaire tel que le verra le saisissant.'}</div>
          )}
        </div>
      </div>
    </div>
  )
}
