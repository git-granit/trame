import { useState } from 'react'
import { Dialog, Field, PageHeader, useToast } from '../../ui'
import { useQual } from './store'
import { defaultWhys, OWNERS, PH, TASKS, type Action, type ActType } from './data'

const ini = (o: string) => o.split(' ').map((w) => w[0]).join('').replace('.', '')
const tagCls = (t: ActType) => (t === 'Corrective' ? 'tag-accent' : t === 'Préventive' ? 'tag-outline' : 'tag-neutral')
const dueC = (a: Action) => (a.late && a.ph < 3 ? 'var(--color-accent-700)' : 'var(--color-neutral-700)')

function ActionDialog({ onClose }: { onClose: () => void }) {
  const { addAction } = useQual()
  const notify = useToast()
  const [title, setTitle] = useState('')
  const [type, setType] = useState<ActType>('Amélioration')
  const [origin, setOrigin] = useState('')
  const [clause, setClause] = useState('10.3')
  const [owner, setOwner] = useState(OWNERS[0])
  const [due, setDue] = useState('')
  const save = () => {
    if (!title.trim()) { notify("Renseignez l'intitulé de l'action"); return }
    const d = due ? `${due.slice(8, 10)}/${due.slice(5, 7)}` : '—'
    const id = addAction({ title: title.trim(), type, origin: origin.trim() || 'Direct', clause, owner, due: d })
    onClose()
    notify(`${id} créée dans « Planifier » et assignée à ${owner}`)
  }
  return (
    <Dialog title="Nouvelle action" onClose={onClose}
      actions={<><button className="btn btn-secondary" onClick={onClose}>Annuler</button><button className="btn btn-primary" onClick={save}>Créer l'action</button></>}>
      <Field label="Intitulé"><input className="input" autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="ex. Former les entreprises au gabarit" /></Field>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <Field label="Type"><select className="input" value={type} onChange={(e) => setType(e.target.value as ActType)}>{['Corrective', 'Préventive', 'Amélioration'].map((x) => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Origine"><input className="input" value={origin} onChange={(e) => setOrigin(e.target.value)} placeholder="ex. NC-2026-014, Audit A-07" /></Field>
        <Field label="Exigence ISO"><select className="input" value={clause} onChange={(e) => setClause(e.target.value)}>{['6.1', '7.5', '8.5', '9.1', '9.3', '10.2', '10.3'].map((x) => <option key={x} value={x}>§ {x}</option>)}</select></Field>
        <Field label="Responsable"><select className="input" value={owner} onChange={(e) => setOwner(e.target.value)}>{OWNERS.map((x) => <option key={x}>{x}</option>)}</select></Field>
      </div>
      <Field label="Échéance"><input className="input" type="date" value={due} onChange={(e) => setDue(e.target.value)} /></Field>
    </Dialog>
  )
}

export default function Actions() {
  const { actions, aSel, setASel, advance, setWhy, tasks, toggleTask } = useQual()
  const notify = useToast()
  const [dlg, setDlg] = useState(false)
  const a = actions.find((x) => x.id === aSel)
  const whys = a ? a.whys ?? defaultWhys(a) : []

  return (
    <div className="page fill">
      <PageHeader kicker="Amélioration continue · PDCA · § 10.3" title="Plan d'actions">
        <button className="btn btn-secondary" onClick={() => notify("Plan d'actions exporté (XLSX)")}>Exporter</button>
        <button className="btn btn-primary" onClick={() => setDlg(true)}>Nouvelle action</button>
      </PageHeader>
      <div className="q-boardwrap" style={{ flex: 1, marginBottom: 24 }}>
        <div className="q-board">
          {PH.map(([letter, name, desc], i) => {
            const items = actions.filter((x) => x.ph === i)
            return (
              <div className="q-col" key={letter}>
                <div className="q-col-head">
                  <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 28, lineHeight: 1, color: i === 0 ? 'var(--color-accent)' : 'var(--color-text)' }}>{letter}</span>
                  <div style={{ display: 'flex', flexDirection: 'column' }}><span style={{ fontSize: 14, fontWeight: 800 }}>{name}</span><span className="q-lbl">{desc}</span></div>
                  <span style={{ marginLeft: 'auto', fontSize: 13, fontWeight: 700, color: 'var(--color-neutral-700)' }}>{items.length}</span>
                </div>
                <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {items.map((x) => (
                    <button key={x.id} className={'q-card' + (x.type === 'Corrective' ? ' corr' : '') + (x.id === aSel ? ' sel' : '')} onClick={() => setASel(x.id)}>
                      <div style={{ display: 'flex', gap: 8, fontSize: 11, color: 'var(--color-neutral-700)', width: '100%' }}>
                        <b style={{ color: 'var(--color-text)' }}>{x.id}</b><span>§ {x.clause}</span>
                        <span style={{ marginLeft: 'auto', fontWeight: 700, color: dueC(x) }}>{x.due}</span>
                      </div>
                      <div style={{ fontSize: 13.5, fontWeight: 700, lineHeight: 1.3 }}>{x.title}</div>
                      {x.ph === 1 && <div style={{ height: 5, background: 'var(--color-neutral-300)', width: '100%' }}><div style={{ height: 5, width: x.prog + '%', background: 'var(--color-text)' }} /></div>}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%' }}>
                        <span className={'tag ' + tagCls(x.type)}>{x.type}</span>
                        <span style={{ fontSize: 11, color: 'var(--color-neutral-700)' }}>{x.origin}</span>
                        <div className="q-ini">{ini(x.owner)}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
        {a && (
          <div className="q-side">
            <div className="row"><span className="kicker" style={{ letterSpacing: '.08em' }}>{a.id} · {a.type}</span><button className="btn btn-ghost" style={{ marginLeft: 'auto' }} onClick={() => setASel(null)}>Fermer</button></div>
            <div style={{ fontSize: 19, fontWeight: 800, lineHeight: 1.25 }}>{a.title}</div>
            <div className="q-facts">
              <div><div className="q-lbl">Origine</div><div className="q-val">{a.origin}</div></div>
              <div><div className="q-lbl">Exigence ISO</div><div className="q-val">§ {a.clause}</div></div>
              <div><div className="q-lbl">Responsable</div><div className="q-val">{a.owner}</div></div>
              <div><div className="q-lbl">Échéance</div><div className="q-val" style={{ color: dueC(a) }}>{a.due}{a.late && a.ph < 3 ? ' · en retard' : ''}</div></div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span className="q-h5">Analyse des causes · 5 pourquoi</span>
              {whys.map((w, i) => (
                <div className="q-why" key={a.id + i}>
                  <b style={{ color: 'var(--color-accent-700)' }}>{i + 1}</b>
                  <input value={w} placeholder="Pourquoi ?" onChange={(e) => setWhy(a.id, i, e.target.value)} aria-label={`Pourquoi ${i + 1}`} />
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span className="q-h5">Tâches</span>
              {TASKS.map((t, i) => {
                const k = a.id + i
                const done = tasks[k] ?? i < a.ph + (a.ph > 0 ? 1 : 0)
                return (
                  <label key={k} style={{ display: 'flex', gap: 10, fontSize: 13, cursor: 'pointer', alignItems: 'flex-start' }}>
                    <input type="checkbox" checked={done} onChange={() => toggleTask(k, done)} style={{ accentColor: 'var(--color-accent)', width: 16, height: 16, marginTop: 2 }} />{t}
                  </label>
                )
              })}
            </div>
            <div style={{ background: 'var(--color-surface)', padding: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span className="q-h5">Vérification de l'efficacité</span>
              <span style={{ fontSize: 13 }}>{a.ph >= 2 ? 'Critère : 0 plan refusé sur 3 livraisons consécutives. Mesure prévue le 30/11.' : "À définir à l'étape « Vérifier »."}</span>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="btn btn-primary" onClick={() => notify(advance(a.id))}>{a.ph < 3 ? `Passer à « ${PH[a.ph + 1][1]} »` : "Clôturer l'action"}</button>
              <button className="btn btn-secondary" onClick={() => notify(`${a.id} soumise au circuit « Clôture d'action »`)}>Soumettre à validation</button>
            </div>
          </div>
        )}
      </div>
      {dlg && <ActionDialog onClose={() => setDlg(false)} />}
    </div>
  )
}
