import { PageHeader } from '../../ui'
import { ROLES } from './data'
import { useProc } from './store'

const CYCLE = ['R', 'A', 'C', 'I', '']

export default function Raci() {
  const { diagram, raci, setRaci } = useProc()
  const steps = diagram.nodes.filter((n) => !['start', 'end', 'decision'].includes(n.data.kind))
  const roles = Array.from(new Set([...diagram.lanes, ...ROLES.filter((r) => !diagram.lanes.includes(r) && diagram.lanes.length >= 4)]))
  return (
    <div className="page">
      <PageHeader kicker="Processus" title="Matrice RACI">
        <span className="text-muted">{diagram.title}</span>
      </PageHeader>
      <p className="text-muted" style={{ marginTop: 0 }}>Cliquez sur une cellule pour parcourir R → A → C → I → vide. Chaque étape doit avoir un seul « A » et au moins un « R ».</p>
      <table className="table raci">
        <thead>
          <tr><th>Étape</th>{roles.map((r) => <th key={r}>{r}</th>)}<th>Contrôle</th></tr>
        </thead>
        <tbody>
          {steps.map((n) => {
            const vals = roles.map((r) => raci[`${n.id}|${r}`] ?? '')
            const ok = vals.filter((v) => v === 'A').length === 1 && vals.includes('R')
            return (
              <tr key={n.id}>
                <td>{n.data.label}</td>
                {roles.map((r, i) => (
                  <td key={r} className={'cell ' + vals[i]} onClick={() => setRaci(`${n.id}|${r}`, CYCLE[(CYCLE.indexOf(vals[i]) + 1) % CYCLE.length])}>{vals[i] || '·'}</td>
                ))}
                <td>{ok ? <span className="tag tag-neutral">✓ conforme</span> : <span className="tag tag-accent">1 A et ≥ 1 R requis</span>}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
