import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, useToast, Dialog } from '../../ui'
import { useWf } from './store'

const FILTERS = ['Tous', 'Document', 'Action', 'Processus', 'Formulaire']

export default function Inbox() {
  const { inbox, setInbox } = useWf()
  const notify = useToast()
  const nav = useNavigate()
  const [filter, setFilter] = useState('Tous')
  const [curId, setCurId] = useState<string | null>(inbox[0]?.id ?? null)
  const [cmt, setCmt] = useState('')
  const [sign, setSign] = useState(true)
  const [signing, setSigning] = useState(false)

  const list = inbox.filter((i) => filter === 'Tous' || i.kind === filter)
  const cur = inbox.find((i) => i.id === curId) ?? null

  const finish = (msg: string) => {
    if (!cur) return
    const rest = inbox.filter((i) => i.id !== cur.id)
    setInbox(rest)
    setCurId(rest.find((i) => filter === 'Tous' || i.kind === filter)?.id ?? rest[0]?.id ?? null)
    setCmt('')
    notify(msg)
  }
  const doApprove = () => {
    if (!cur) return
    const nx = cur.steps[cur.cur + 1]
    finish(`${cur.ref} approuvé${sign ? ' et signé' : ''} — transmis à ${nx ? nx[1] : 'publication'}`)
  }
  const approve = () => (sign ? setSigning(true) : doApprove())
  const changes = () => {
    if (!cur) return
    if (!cmt.trim()) return notify('Ajoutez un commentaire pour demander des modifications')
    finish(`${cur.ref} renvoyé à ${cur.from} pour modifications`)
  }
  const reject = () => {
    if (!cur) return
    if (!cmt.trim()) return notify('Le motif de refus est obligatoire')
    finish(`${cur.ref} refusé — motif tracé dans le journal`)
  }

  return (
    <div className="wf-page">
      <div className="wf-head">
        <PageHeader kicker="Workflows" title="À valider">
          <div className="wf-seg">
            {FILTERS.map((f) => <button key={f} className={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>{f}</button>)}
          </div>
        </PageHeader>
      </div>
      <div className="wf-split" style={{ gridTemplateColumns: '380px minmax(0,1fr)', borderTop: '2px solid var(--color-divider)' }}>
        <div className="wf-list">
          {list.map((i) => (
            <button key={i.id} className={'wf-item' + (i.id === curId ? ' sel' : '')} onClick={() => setCurId(i.id)}>
              <div className="row" style={{ fontSize: 11 }}>
                <span style={{ letterSpacing: '.08em', textTransform: 'uppercase', fontWeight: 800, color: 'var(--color-accent-700)' }}>{i.kind}</span>
                <span className="wf-muted">{i.ref}</span>
                <span style={{ marginLeft: 'auto', fontWeight: 700, color: i.late ? 'var(--color-accent-700)' : 'var(--color-neutral-700)' }}>{i.due}</span>
              </div>
              <span style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.3 }}>{i.title}</span>
              <span className="wf-muted" style={{ fontSize: 12 }}>{i.steps[i.cur][0]} · de {i.from}</span>
            </button>
          ))}
          {list.length === 0 && (
            <div style={{ padding: '32px 20px', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 18, fontWeight: 800 }}>Tout est traité.</span>
              <span className="wf-muted" style={{ fontSize: 13 }}>Aucune validation en attente.</span>
            </div>
          )}
        </div>
        {cur && (
          <div className="wf-pane" key={cur.id}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span className="wf-muted" style={{ fontSize: 12 }}>{cur.kind} · {cur.ref} · {cur.circuit}</span>
              <h3 style={{ margin: 0 }}>{cur.title}</h3>
            </div>
            <div className="wf-steps">
              {cur.steps.map(([name, who, when], i) => {
                const done = i < cur.cur, now = i === cur.cur
                return (
                  <div key={i} className={'wf-step' + (now ? ' now' : '')}>
                    <div className="row" style={{ minWidth: 0 }}>
                      <span className="wf-mk" style={{ borderColor: now ? 'var(--color-bg)' : 'var(--color-text)', background: done ? 'var(--color-text)' : 'transparent', color: now ? 'var(--color-bg)' : 'var(--color-bg)' }}>{done ? '✓' : now ? '' : i + 1}</span>
                      <span style={{ fontSize: 13, fontWeight: 800, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</span>
                    </div>
                    <span style={{ fontSize: 11.5, opacity: .85 }}>{who}</span>
                    <span style={{ fontSize: 11, opacity: .7 }}>{done ? 'Validé · ' + when : now ? 'En attente · vous' : 'À venir'}</span>
                  </div>
                )
              })}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <h5 style={{ margin: 0 }}>{cur.changesTitle}</h5>
              <div>
                {cur.changes.map(([s, t], i) => (
                  <div key={i} className="wf-change"><b style={{ color: s === '−' || s === '!' ? 'var(--color-accent-700)' : 'var(--color-text)' }}>{s}</b><span>{t}</span></div>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <h5 style={{ margin: 0 }}>Échanges</h5>
              {cur.thread.length === 0 && <div className="wf-muted" style={{ fontSize: 13 }}>Aucun échange pour le moment.</div>}
              {cur.thread.map(([who, when, txt], i) => (
                <div key={i} style={{ fontSize: 13, padding: '8px 0', borderBottom: '1px solid var(--color-divider)' }}>
                  <span className="wf-muted" style={{ fontSize: 11 }}><b style={{ color: 'var(--color-text)' }}>{who}</b> · {when}</span>
                  <div>{txt}</div>
                </div>
              ))}
            </div>
            <div className="field"><label>Commentaire de validation</label><textarea className="input" value={cmt} onChange={(e) => setCmt(e.target.value)} placeholder="Obligatoire en cas de refus" /></div>
            <label style={{ display: 'flex', gap: 10, fontSize: 13, alignItems: 'center' }}>
              <input type="checkbox" checked={sign} onChange={(e) => setSign(e.target.checked)} style={{ accentColor: 'var(--color-accent)', width: 16, height: 16 }} />
              Signer électroniquement (horodatage + traçabilité ISO § 7.5.3)
            </label>
            <div className="row" style={{ flexWrap: 'wrap' }}>
              <button className="btn btn-primary" onClick={approve}>Approuver et transmettre</button>
              <button className="btn btn-secondary" onClick={changes}>Demander des modifications</button>
              <button className="btn btn-ghost" onClick={reject}>Refuser</button>
              <button className="btn btn-ghost" style={{ marginLeft: 'auto' }} onClick={() => nav(`/${cur.go[0]}/${cur.go[1]}`)}>Ouvrir l'objet →</button>
            </div>
          </div>
        )}
      </div>
      {signing && cur && (
        <Dialog title="Signature électronique" onClose={() => setSigning(false)} width={460}
          actions={<>
            <button className="btn btn-ghost" onClick={() => setSigning(false)}>Annuler</button>
            <button className="btn btn-primary" onClick={() => { setSigning(false); doApprove() }}>Signer et approuver</button>
          </>}>
          <div style={{ fontSize: 13 }}>Vous signez <b>{cur.ref}</b> — {cur.title}.</div>
          <div className="wf-muted" style={{ fontSize: 12 }}>Signataire : N. Roux · Responsable qualité<br />Horodatage : {new Date().toLocaleString('fr-FR')}<br />Empreinte : {cur.id.toUpperCase()}-{(cur.ref.length * 7919).toString(16)}-SHA256 (simulée)</div>
        </Dialog>
      )}
    </div>
  )
}
