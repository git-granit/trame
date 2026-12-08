import { PageHeader, useToast } from '../../ui'
import { usePat } from './store'
import { OP_LOG, PIECES, STG, type PieceState } from './data'

export default function Livraisons() {
  const p = usePat()
  return p.detail.liv ? <OpDetail /> : <OpList />
}

function OpList() {
  const p = usePat()
  const notify = useToast()
  const list = p.ops.filter((o) => p.stF === null || o.st === p.stF)
  return (
    <div className="page">
      <PageHeader kicker="Patrimoine · P-03 → P-07" title="Livraisons & DOE">
        <button className="btn btn-secondary" onClick={() => p.jump('/wf/forms')}>Fiche de réception</button>
        <button className="btn btn-primary" onClick={() => notify('Nouvelle livraison créée depuis la fiche FO-RX-02')}>Nouvelle livraison</button>
      </PageHeader>
      <div className="pat-stages">
        {STG.map((l, i) => (
          <button key={l} className={'pat-stage' + (p.stF === i ? ' on' : '')} onClick={() => p.setStF(p.stF === i ? null : i)} aria-pressed={p.stF === i}>
            <div className="n">{i + 1}. {l}</div>
            <div className="c">{p.ops.filter((o) => o.st === i).length}</div>
          </button>
        ))}
      </div>
      <table className="table">
        <thead><tr><th>Opération</th><th>Lot · entreprise</th><th>Réception</th><th>Échéance DOE</th><th style={{ width: 160 }}>Complétude</th><th style={{ width: 170 }}>Avancement</th></tr></thead>
        <tbody>
          {list.map((o) => {
            const c = p.compOf(o)
            return (
              <tr key={o.id} className="pat-tr" onClick={() => p.openOp(o.id)}>
                <td><b>{o.id}</b><div style={{ fontSize: 12.5 }}>{o.name}</div></td>
                <td>{o.lot}<div style={{ fontSize: 12, color: 'var(--color-neutral-700)' }}>{o.ent}</div></td>
                <td style={{ whiteSpace: 'nowrap' }}>{o.recep}</td>
                <td style={{ whiteSpace: 'nowrap', fontWeight: 700, color: o.late && o.st < 2 ? 'var(--color-accent-700)' : 'var(--color-text)' }}>{o.due}</td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div className="pat-bar" style={{ flex: 1 }}><div style={{ height: 6, width: `${c}%`, background: c < 80 ? 'var(--color-accent)' : 'var(--color-text)' }} /></div>
                    <b style={{ fontSize: 12, width: 34 }}>{c}%</b>
                  </div>
                </td>
                <td>
                  <div className="pat-pips">
                    {STG.map((l, i) => <div key={l} title={l} style={{ background: i < o.st ? 'var(--color-text)' : i === o.st ? 'var(--color-accent)' : 'transparent' }} />)}
                  </div>
                  <div style={{ fontSize: 11.5, marginTop: 4, fontWeight: 700 }}>{STG[o.st]}</div>
                </td>
              </tr>
            )
          })}
          {list.length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', padding: 24 }} className="text-muted">Aucune opération à cette étape.</td></tr>}
        </tbody>
      </table>
    </div>
  )
}

function OpDetail() {
  const p = usePat()
  const notify = useToast()
  const op = p.ops.find((o) => o.id === p.opSel)!
  const c = p.compOf(op)
  const missing = p.pc.filter((v) => v !== 'ok').length
  const opts: [PieceState, string][] = [['ok', 'Reçu'], ['nc', 'Non conforme'], ['miss', 'Manquant']]
  const advance = () => { const m = p.advance(op.id); if (m) notify(m) }
  return (
    <div className="page">
      <div className="page-head">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <button className="pat-back" onClick={() => p.close('liv')}>← Livraisons</button>
          <div className="kicker">{op.id} · {op.lot} · {op.ent}</div>
          <h2>{op.name}</h2>
        </div>
        <div className="spacer" />
        <div className="row">
          <button className="btn btn-secondary" onClick={() => notify(`Demande de compléments envoyée à ${op.ent} (${missing} pièces)`)}>Demander des compléments</button>
          <button className="btn btn-primary" disabled={op.st >= 4} onClick={advance}>{op.st < 4 ? `Valider « ${STG[op.st]} » →` : 'Opération clôturée'}</button>
        </div>
      </div>
      <div className="pat-steps">
        {STG.map((l, i) => {
          const done = i < op.st, now = i === op.st
          return (
            <div key={l} className="pat-step" style={{ background: now ? 'var(--color-accent)' : 'transparent', color: now ? 'var(--color-bg)' : 'var(--color-text)' }}>
              <span className="pat-mark" style={{ borderColor: now ? 'var(--color-bg)' : 'var(--color-text)', background: done ? 'var(--color-text)' : 'transparent' }}>{done ? '✓' : now ? '' : i + 1}</span>{l}
            </div>
          )
        })}
      </div>
      <div className="pat-split">
        <div className="pat-col" style={{ gap: 0 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 6 }}>
            <h4 style={{ margin: 0 }}>Contrôle de complétude</h4>
            <span style={{ fontSize: 12, color: 'var(--color-neutral-700)' }}>Grille FO-DT-011 · cliquez un statut pour le changer</span>
            <b style={{ marginLeft: 'auto', fontSize: 20 }}>{c} %</b>
          </div>
          {PIECES.map(([l, f], i) => (
            <div key={l} className="pat-piece">
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: 13.5, fontWeight: 700 }}>{l}</span>
                <span style={{ fontSize: 12, color: 'var(--color-neutral-700)' }}>{f}</span>
              </div>
              <div className="pat-opts">
                {opts.map(([k, lab]) => {
                  const on = p.pc[i] === k
                  return <button key={k} aria-pressed={on} onClick={() => p.setPiece(i, k)} style={{ background: on ? (k === 'ok' ? 'var(--color-text)' : 'var(--color-accent)') : 'transparent', color: on ? 'var(--color-bg)' : 'var(--color-text)' }}>{lab}</button>
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="pat-col" style={{ gap: 18 }}>
          <div className="pat-facts">
            <div><div className="pat-lbl">Réception</div><div className="pat-val">{op.recep}</div></div>
            <div><div className="pat-lbl">Échéance DOE</div><div className="pat-val">{op.due}</div></div>
            <div><div className="pat-lbl">Équipements extraits</div><div className="pat-val">{op.eq}</div></div>
            <div><div className="pat-lbl">Gestionnaire</div><div className="pat-val">G. Martin</div></div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <h5 style={{ margin: 0 }}>Liens</h5>
            <button className="pat-link" onClick={() => p.jump('/proc/editor')}>→ Processus P-04 Collecte des données techniques</button>
            <button className="pat-link" onClick={() => p.jump('/pat/equipements')}>→ {op.eq} équipements dans le référentiel</button>
            <button className="pat-link" onClick={() => p.jump('/qual/nc')}>→ NC-2026-014 Plans DWG non conformes</button>
            <button className="pat-link" onClick={() => p.jump('/pat/contrats', { ct: 'CT-2026-007' })}>→ Contrat d'exploitation CT-2026-007</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <h5 style={{ margin: 0 }}>Historique</h5>
            {OP_LOG.map(([d, t]) => <div key={d + t} className="pat-hist"><span style={{ color: 'var(--color-neutral-700)' }}>{d}</span><span>{t}</span></div>)}
          </div>
        </div>
      </div>
    </div>
  )
}
