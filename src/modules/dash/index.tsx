import { useNavigate } from 'react-router-dom'
import './dash.css'

type Row = { go: string }
const A = 'var(--color-accent)'
const T = 'var(--color-text)'

const KPIS: (Row & { label: string; value: string; sub: string; color: string })[] = [
  { label: 'Validations à traiter', value: '4', sub: 'dont 1 en retard', color: A, go: '/wf/inbox' },
  { label: 'Non-conformités ouvertes', value: '5', sub: '2 majeures', color: T, go: '/qual/nc' },
  { label: 'Actions en cours', value: '12', sub: '2 échéances dépassées', color: T, go: '/qual/actions' },
  { label: 'Complétude des DOE', value: '92 %', sub: 'cible 95 %', color: T, go: '/proc/fiche' },
]
const CHAIN: [string, string, string][] = [
  ['P-03', 'Réception des livraisons', '/pat/livraisons'],
  ['P-04', 'Collecte des données techniques', '/proc/editor'],
  ['P-05', 'Intégration au référentiel', '/pat/equipements'],
  ['P-06', 'Mise en service', '/proc/carto'],
  ['P-07', "Contrat d'exploitation", '/pat/contrats'],
]
const TASKS: (Row & { kind: string; title: string; meta: string; due: string; late?: boolean })[] = [
  { kind: 'Valider', title: 'PR-DT-003 Collecte et contrôle du DOE', meta: 'Vérification · soumis par G. Martin', due: '14/10', go: '/wf/inbox' },
  { kind: 'Valider', title: 'Clôture AC-027 · grille de complétude', meta: "Vérification de l'efficacité", due: 'Hier', late: true, go: '/wf/inbox' },
  { kind: 'Approuver', title: 'P-04 Collecte des données techniques v2.0', meta: 'Validation de processus', due: '16/10', go: '/wf/inbox' },
  { kind: 'Audit', title: "Préparer l'audit de suivi A-08", meta: 'Grille ISO 9001 · chapitres 7 à 10', due: '18/11', go: '/qual/audits' },
  { kind: 'Revue', title: 'Revue trimestrielle du processus P-05', meta: 'Pilote : J. Petit', due: '24/10', go: '/proc/revues' },
]
const ALERTS: (Row & { title: string; meta: string; hot: boolean })[] = [
  { title: '2 actions ont dépassé leur échéance', meta: 'AC-024 · AC-019 — relance envoyée aux pilotes', hot: true, go: '/qual/actions' },
  { title: 'Risque R-06 passé en criticité élevée', meta: 'Perte de données lors de la migration GMAO · score 16', hot: true, go: '/qual/risques' },
  { title: "CH-DT-002 arrive à échéance de révision", meta: 'Charte de nommage des équipements · revue annuelle', hot: false, go: '/ged/lib' },
  { title: "7 destinataires n'ont pas accusé lecture", meta: 'MO-DT-007 v1.4 publiée le 02/10', hot: false, go: '/ged/publi' },
]
const BARS: [string, number, number][] = [['Mai', 30, 18], ['Juin', 42, 14], ['Juil.', 36, 20], ['Août', 22, 12], ['Sept.', 48, 22], ['Oct.', 26, 30]]
const IND: { name: string; proc: string; target: string; real: string; pct: number; bad?: boolean }[] = [
  { name: 'Complétude des DOE à J+30', proc: 'P-04', target: '95 %', real: '92 %', pct: 92 },
  { name: "Délai d'intégration GMAO", proc: 'P-05', target: '15 j', real: '21 j', pct: 60, bad: true },
  { name: 'Contrats signés avant mise en service', proc: 'P-07', target: '100 %', real: '88 %', pct: 88 },
  { name: 'Actions clôturées dans les délais', proc: 'P-02', target: '85 %', real: '79 %', pct: 79 },
]

export default function Module({ tab: _tab }: { tab: string }) {
  const nav = useNavigate()
  const go = (p: string) => () => nav(p)
  return (
    <div className="scroll">
      <div className="page" style={{ display: 'flex', flexDirection: 'column', gap: 28, maxWidth: 1400 }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div className="kicker">Dimanche 11 octobre 2026</div>
            <h1 style={{ margin: 0, fontSize: 40 }}>Bonjour Nadia.</h1>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary" onClick={go('/wf/forms')}>Personnaliser le tableau</button>
            <button className="btn btn-primary" onClick={go('/proc/editor')}>Nouveau processus</button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', borderTop: '2px solid var(--color-divider)', borderBottom: '2px solid var(--color-divider)' }}>
          {KPIS.map((k) => (
            <button key={k.label} className="dash-kpi" onClick={go(k.go)}>
              <div style={{ fontSize: 12, color: 'var(--color-neutral-700)' }}>{k.label}</div>
              <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 44, lineHeight: 1.05, color: k.color }}>{k.value}</div>
              <div style={{ fontSize: 12, color: 'var(--color-neutral-700)' }}>{k.sub}</div>
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
            <h4 style={{ margin: 0 }}>Cartographie des processus</h4>
            <span style={{ fontSize: 12, color: 'var(--color-neutral-700)' }}>Cliquez un processus pour ouvrir le logigramme</span>
            <button className="dash-link" onClick={go('/proc/carto')}>Arborescence complète →</button>
          </div>
          <div style={{ border: '2px solid var(--color-text)', display: 'flex', flexDirection: 'column' }}>
            <div className="dash-lane">
              <div className="dash-lane-l">Pilotage</div>
              <div style={{ display: 'flex', gap: 10, padding: 12, flexWrap: 'wrap' }}>
                <button className="dash-chip" onClick={go('/proc/carto')}>P-01 Revue de direction</button>
                <button className="dash-chip" onClick={go('/proc/carto')}>P-02 Amélioration continue</button>
              </div>
            </div>
            <div className="dash-lane">
              <div className="dash-lane-l">Réalisation</div>
              <div style={{ display: 'flex', padding: '14px 12px', overflowX: 'auto' }}>
                {CHAIN.map(([code, name, to], i) => (
                  <button key={code} className="dash-chev" onClick={go(to)} style={{
                    padding: `10px 26px 10px ${i === 0 ? 14 : 30}px`, background: i === 1 ? A : T, color: 'var(--color-bg)',
                    clipPath: `polygon(0 0,calc(100% - 18px) 0,100% 50%,calc(100% - 18px) 100%,0 100%,${i === 0 ? 0 : 18}px 50%)`,
                  }}>
                    <div style={{ fontSize: 11, fontWeight: 700, opacity: .8 }}>{code}</div>
                    <div style={{ fontSize: 13, fontWeight: 700, lineHeight: 1.2 }}>{name}</div>
                  </button>
                ))}
              </div>
            </div>
            <div className="dash-lane">
              <div className="dash-lane-l">Support</div>
              <div style={{ display: 'flex', gap: 10, padding: 12, flexWrap: 'wrap' }}>
                <button className="dash-chip" onClick={go('/ged/lib')}>P-08 Gestion documentaire</button>
                <button className="dash-chip" onClick={go('/proc/carto')}>P-09 Systèmes d'information</button>
                <button className="dash-chip" onClick={go('/proc/carto')}>P-10 Compétences et habilitations</button>
              </div>
            </div>
          </div>
        </div>

        <div className="dash-two">
          <div style={{ padding: '18px 24px 0 0', display: 'flex', flexDirection: 'column', gap: 4, borderRight: '1px solid var(--color-divider)' }}>
            <div style={{ display: 'flex', alignItems: 'baseline' }}>
              <h4 style={{ margin: '0 0 8px' }}>Mes tâches</h4>
              <button className="dash-link" onClick={go('/wf/inbox')}>Tout voir →</button>
            </div>
            {TASKS.map((t) => (
              <button key={t.title} className="dash-row" onClick={go(t.go)} style={{ display: 'grid', gridTemplateColumns: '90px 1fr auto', gap: 12, alignItems: 'center', padding: '10px 0' }}>
                <span style={{ fontSize: 10, letterSpacing: '.08em', textTransform: 'uppercase', fontWeight: 700, color: 'var(--color-accent-700)' }}>{t.kind}</span>
                <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                  <span style={{ fontSize: 13.5, fontWeight: 600 }}>{t.title}</span>
                  <span style={{ fontSize: 12, color: 'var(--color-neutral-700)' }}>{t.meta}</span>
                </div>
                <span style={{ fontSize: 12, fontWeight: 700, color: t.late ? 'var(--color-accent-700)' : T }}>{t.due}</span>
              </button>
            ))}
          </div>
          <div style={{ padding: '18px 0 0 24px', display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ display: 'flex', alignItems: 'baseline' }}>
              <h4 style={{ margin: '0 0 8px' }}>Alertes</h4>
              <button className="dash-link" onClick={go('/wf/alerts')}>Règles d'alerte →</button>
            </div>
            {ALERTS.map((a) => (
              <button key={a.title} className="dash-row" onClick={go(a.go)} style={{ display: 'flex', gap: 12, padding: '10px 0' }}>
                <span style={{ width: 10, height: 10, flex: 'none', marginTop: 5, background: a.hot ? A : 'transparent', border: `2px solid ${a.hot ? A : T}` }} />
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: 13.5, fontWeight: 600 }}>{a.title}</span>
                  <span style={{ fontSize: 12, color: 'var(--color-neutral-700)' }}>{a.meta}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="dash-two">
          <div style={{ padding: '18px 24px 0 0', borderRight: '1px solid var(--color-divider)', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
              <h4 style={{ margin: 0 }}>Actions d'amélioration</h4>
              <span style={{ fontSize: 12, color: 'var(--color-neutral-700)' }}>6 derniers mois</span>
              <div style={{ marginLeft: 'auto', display: 'flex', gap: 12, fontSize: 12 }}>
                <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}><span style={{ width: 10, height: 10, background: T }} />Clôturées</span>
                <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}><span style={{ width: 10, height: 10, background: A }} />Ouvertes</span>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, height: 170, borderBottom: '2px solid var(--color-text)', padding: '0 4px' }}>
              {BARS.map(([m, closed, open]) => (
                <div key={m} title={`${m} : ${closed} clôturées, ${open} ouvertes`} style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100%', gap: 2 }}>
                  <div style={{ height: `${open}%`, background: A }} />
                  <div style={{ height: `${closed}%`, background: T }} />
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 14, padding: '0 4px', marginTop: -6 }}>
              {BARS.map(([m]) => <div key={m} style={{ flex: 1, fontSize: 11, color: 'var(--color-neutral-700)' }}>{m}</div>)}
            </div>
          </div>
          <div style={{ padding: '18px 0 0 24px', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h4 style={{ margin: 0 }}>Indicateurs de processus</h4>
            <table className="table" style={{ fontSize: 13 }}>
              <thead><tr><th>Indicateur</th><th>Processus</th><th>Cible</th><th>Réel</th><th /></tr></thead>
              <tbody>
                {IND.map((r) => (
                  <tr key={r.name}>
                    <td style={{ fontWeight: 600 }}>{r.name}</td><td>{r.proc}</td><td>{r.target}</td>
                    <td style={{ fontWeight: 700, color: r.bad ? A : T }}>{r.real}</td>
                    <td style={{ width: 90 }}><div style={{ height: 6, background: 'var(--color-neutral-300)' }}><div style={{ height: 6, width: `${r.pct}%`, background: r.bad ? A : T }} /></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
