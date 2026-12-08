import { PageHeader, useToast } from '../../ui'
import { CHANNELS, EVENTS, useAdmin } from './store'

export default function Profil() {
  const { pname, setPname, prefs, setPrefs } = useAdmin()
  const notify = useToast()
  const ini = pname.split(' ').filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || '?'
  return (
    <div className="page">
      <PageHeader kicker="Administration" title="Mon profil">
        <button className="btn btn-primary" onClick={() => notify('Profil mis à jour')}>Enregistrer</button>
      </PageHeader>
      <div className="row" style={{ gap: 20, marginBottom: 24, flexWrap: 'wrap' }}>
        <div className="adm-av" style={{ width: 64, height: 64, fontSize: 22 }}>{ini}</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><h3 style={{ margin: 0, fontSize: 22 }}>{pname || 'Sans nom'}</h3><span className="text-muted" style={{ fontSize: 13 }}>Responsable qualité · Direction du patrimoine · n.roux@collectivite.fr</span></div>
      </div>
      <div className="adm-prof">
        <div>
          <h4 style={{ margin: 0 }}>Informations</h4>
          <div className="field"><label>Nom affiché</label><input className="input" value={pname} onChange={(e) => setPname(e.target.value)} /></div>
          <div className="field"><label>Fonction</label><input className="input" defaultValue="Responsable qualité" /></div>
          <div className="field"><label>Suppléant pendant les absences</label><select className="input"><option>G. Martin</option><option>J. Petit</option><option>Aucun</option></select></div>
          <h5 style={{ margin: '8px 0 0' }}>Mes responsabilités</h5>
          <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}><span className="tag tag-neutral">Pilote P-02 Amélioration continue</span><span className="tag tag-neutral">Valideur · circuit documentaire</span><span className="tag tag-neutral">Auditrice interne</span></div>
        </div>
        <div>
          <h4 style={{ margin: 0 }}>Préférences de notification</h4>
          <table className="table" style={{ fontSize: 13 }}>
            <thead><tr><th>Événement</th>{CHANNELS.map((c) => <th key={c} style={{ width: 90 }}>{c}</th>)}</tr></thead>
            <tbody>{EVENTS.map((e, i) => (
              <tr key={e}><td style={{ fontWeight: 600 }}>{e}</td>{CHANNELS.map((c, j) => {
                const on = !!prefs[`${i}-${j}`]
                return <td key={c}><button className="adm-chk" role="checkbox" aria-checked={on} aria-label={`${e} · ${c}`} style={{ background: on ? 'var(--color-text)' : 'transparent' }} onClick={() => setPrefs((p) => ({ ...p, [`${i}-${j}`]: !on }))}>{on ? '✓' : ''}</button></td>
              })}</tr>
            ))}</tbody>
          </table>
          <div className="field" style={{ maxWidth: 280 }}><label>Résumé par e-mail</label><select className="input"><option>Quotidien à 8 h</option><option>Hebdomadaire (lundi)</option><option>Désactivé</option></select></div>
        </div>
      </div>
    </div>
  )
}
