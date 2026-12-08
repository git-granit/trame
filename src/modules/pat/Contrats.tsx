import { PageHeader, useToast } from '../../ui'
import { usePat } from './store'
import { CTS, DOT, PRESTA, SLA } from './data'

export default function Contrats() {
  const p = usePat()
  return p.detail.ct ? <CtDetail /> : <CtList />
}

function CtList() {
  const p = usePat()
  const notify = useToast()
  return (
    <div className="page">
      <PageHeader kicker="Patrimoine · P-07" title="Contrats d'exploitation">
        <button className="btn btn-primary" onClick={() => notify('Contrat créé depuis le modèle « Maintenance P2/P3 »')}>Nouveau contrat</button>
      </PageHeader>
      <table className="table">
        <thead><tr><th>Contrat</th><th>Opération</th><th>Exploitant</th><th>Prestations</th><th>Période</th><th>Équipements</th><th>Montant annuel</th><th>Statut</th></tr></thead>
        <tbody>
          {CTS.map((c) => (
            <tr key={c.id} className="pat-tr" onClick={() => p.openCt(c.id)}>
              <td style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{c.id}</td><td>{c.op}</td><td>{c.ex}</td>
              <td><div style={{ display: 'flex', gap: 4 }}>{c.ps.map((x) => <span key={x} className="tag tag-neutral">{x}</span>)}</div></td>
              <td style={{ whiteSpace: 'nowrap' }}>{c.per}</td><td>{c.eq}</td><td style={{ whiteSpace: 'nowrap' }}>{c.amt}</td>
              <td><span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, whiteSpace: 'nowrap' }}><span className="pat-dot" style={{ background: DOT[c.st][0], borderColor: DOT[c.st][1] }} />{c.st}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function CtDetail() {
  const p = usePat()
  const notify = useToast()
  const ct = CTS.find((c) => c.id === p.ctSel)!
  const pre: [boolean, string, string, () => void][] = [
    [true, 'Dossier technique validé par la qualité', 'EN-QU-022', () => p.jump('/ged/lib')],
    [true, 'Équipements intégrés en GMAO (46/46)', 'Référentiel', () => p.jump('/pat/equipements')],
    [p.comp === 100, `DOE complet (${p.comp} %)`, 'OP-2026-014', () => p.jump('/pat/livraisons', { op: 'OP-2026-014' })],
    [false, "Formation de l'exploitant réalisée", 'Planifier', () => notify('Session de formation planifiée le 28/10')],
    [true, 'Plan de maintenance préventive défini', 'Voir les gammes', () => p.jump('/pat/equipements', { eq: p.eqSel })],
  ]
  const ready = pre.filter((x) => x[0]).length
  return (
    <div className="page">
      <div className="page-head">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <button className="pat-back" onClick={() => p.close('ct')}>← Contrats</button>
          <div className="kicker">{ct.id} · {ct.st}</div>
          <h2>{ct.title}</h2>
        </div>
        <div className="spacer" />
        <div className="row">
          <button className="btn btn-secondary" onClick={() => notify(`Contrat généré dans la GED : PR-EX-001 → ${ct.id}.md`)}>Générer le contrat (Markdown)</button>
          <button className="btn btn-primary" onClick={() => notify(ready === pre.length ? 'Envoyé en signature électronique' : 'Prérequis incomplets — envoi bloqué')}>Soumettre à signature</button>
        </div>
      </div>
      <div className="pat-split even">
        <div className="pat-col" style={{ gap: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderTop: '2px solid var(--color-divider)' }}>
            {([['Exploitant', ct.ex], ['Période', ct.per], ['Équipements couverts', String(ct.eq)], ['Montant annuel', ct.amt]] as const).map(([k, v], i) => (
              <div key={k} style={{ padding: i % 2 ? '10px 0 10px 14px' : '10px 14px 10px 0', borderBottom: '1px solid var(--color-divider)', borderRight: i % 2 ? 0 : '1px solid var(--color-divider)' }}>
                <div className="pat-lbl">{k}</div><div className="pat-val">{v}</div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h5 style={{ margin: 0 }}>Prestations</h5>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 12 }}>
              {PRESTA.map(([k, t, d]) => {
                const on = p.presta[k]
                return (
                  <button key={k} className="pat-presta" aria-pressed={on} onClick={() => p.togglePresta(k)} style={{ borderColor: on ? 'var(--color-text)' : 'var(--color-divider)', background: on ? 'var(--color-bg)' : 'transparent' }}>
                    <b style={{ fontFamily: 'var(--font-heading)', fontSize: 24, lineHeight: 1 }}>{k}</b>
                    <span className="pat-kick" style={{ letterSpacing: '.06em' }}>{on ? 'Inclus' : 'Non inclus'}</span>
                    <span style={{ fontSize: 13, fontWeight: 700 }}>{t}</span>
                    <span style={{ fontSize: 12, color: 'var(--color-neutral-700)' }}>{d}</span>
                  </button>
                )
              })}
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h5 style={{ margin: 0 }}>Engagements de service</h5>
            <table className="table" style={{ fontSize: 13 }}>
              <thead><tr><th>Indicateur</th><th>Engagement</th><th>Pénalité</th></tr></thead>
              <tbody>{SLA.map(([k, v, pe]) => <tr key={k}><td style={{ fontWeight: 600 }}>{k}</td><td>{v}</td><td>{pe}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
        <div className="pat-col">
          <span className="pat-kick">Prérequis à la signature</span>
          {pre.map(([ok, t, l, on]) => (
            <div key={t} className="pat-pre">
              <span className="box" style={{ borderColor: ok ? 'var(--color-text)' : 'var(--color-accent)', background: ok ? 'var(--color-text)' : 'transparent' }}>{ok ? '✓' : ''}</span>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: 13, fontWeight: 700 }}>{t}</span>
                <button className="pat-link" style={{ fontSize: 12 }} onClick={on}>{l}</button>
              </div>
            </div>
          ))}
          <div style={{ background: 'var(--color-surface)', padding: 12, fontSize: 12.5, lineHeight: 1.5 }}>
            {ready === pre.length ? 'Tous les prérequis sont remplis : le contrat peut être signé.' : `${ready}/${pre.length} prérequis remplis. La signature sera possible quand le DOE sera complet et l'exploitant formé.`}
          </div>
        </div>
      </div>
    </div>
  )
}
