import { PageHeader, useToast } from '../../ui'
import { useWf } from './store'
import Toggle from './Toggle'

export default function Alerts() {
  const { rules, setRules } = useWf()
  const notify = useToast()
  return (
    <div className="wf-page">
      <div className="wf-head">
        <PageHeader kicker="Workflows" title="Définition d'alertes">
          <button className="btn btn-primary" onClick={() => { setRules((r) => [{ on: true, when: 'une non-conformité majeure est déclarée', who: 'la direction qualité', how: 'e-mail', fired: 'Nouvelle règle' }, ...r]); notify('Nouvelle règle ajoutée') }}>Nouvelle règle</button>
        </PageHeader>
      </div>
      <div style={{ padding: '8px 32px 48px', display: 'flex', flexDirection: 'column', borderTop: '2px solid var(--color-divider)' }}>
        {rules.map((r, i) => (
          <div key={i} className="wf-rule" style={{ opacity: r.on ? 1 : 0.5 }}>
            <Toggle on={r.on} label="Activer la règle" onClick={() => setRules((rs) => rs.map((x, j) => (j === i ? { ...x, on: !x.on } : x)))} />
            <div className="row" style={{ flexWrap: 'wrap', gap: 6, fontSize: 14 }}>
              <span className="wf-muted">Quand</span><span className="wf-chip">{r.when}</span>
              <span className="wf-muted">alors notifier</span><span className="wf-chip dark">{r.who}</span>
              <span className="wf-muted">par</span><span className="wf-chip">{r.how}</span>
            </div>
            <span className="wf-muted" style={{ fontSize: 12 }}>{r.fired}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
