import { PageHeader, useToast } from '../../ui'
import { usePat } from './store'
import { EQ, FAMS } from './data'

export default function Equipements() {
  const p = usePat()
  return p.detail.eq ? <EqDetail /> : <EqList />
}

const qBar = (q: number) => (q < 80 ? 'var(--color-accent)' : 'var(--color-text)')

function EqList() {
  const p = usePat()
  const notify = useToast()
  const q = p.eqQ.trim().toLowerCase()
  const list = EQ.filter((e) => (p.fam === 'Toutes' || e.fam === p.fam) && (!q || Object.values(e).join(' ').toLowerCase().includes(q)))
  return (
    <div className="page">
      <PageHeader kicker="Patrimoine · codification CH-DT-002" title="Référentiel des équipements">
        <button className="btn btn-secondary" onClick={() => notify('GMAO synchronisée : 3 équipements mis à jour')}>Synchroniser la GMAO</button>
        <button className="btn btn-primary" onClick={() => p.jump('/ged/import')}>Importer une nomenclature</button>
      </PageHeader>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', paddingBottom: 12 }}>
        <input className="input" value={p.eqQ} onChange={(e) => p.setEqQ(e.target.value)} placeholder="Code, désignation, marque, localisation…" style={{ maxWidth: 380 }} />
        <div className="pat-seg">
          {FAMS.map((f) => <button key={f} className={p.fam === f ? 'on' : ''} aria-pressed={p.fam === f} onClick={() => p.setFam(f)}>{f}</button>)}
        </div>
      </div>
      <table className="table">
        <thead><tr><th>Code</th><th>Désignation</th><th>Famille</th><th>Localisation</th><th>Marque · modèle</th><th>Mise en service</th><th>Données</th></tr></thead>
        <tbody>
          {list.map((e) => (
            <tr key={e.code} className="pat-tr" onClick={() => p.openEq(e.code)}>
              <td className="pat-mono">{e.code}</td><td style={{ fontWeight: 600 }}>{e.name}</td><td>{e.fam}</td><td>{e.loc}</td><td>{e.brand}</td><td>{e.ms}</td>
              <td><div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><div className="pat-bar" style={{ width: 60 }}><div style={{ height: 6, width: `${e.q}%`, background: qBar(e.q) }} /></div><b style={{ fontSize: 12 }}>{e.q}%</b></div></td>
            </tr>
          ))}
          {list.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', padding: 24 }} className="text-muted">Aucun équipement ne correspond.</td></tr>}
        </tbody>
      </table>
    </div>
  )
}

const GAMMES: [string, string, string, string][] = [
  ['Remplacement des filtres', 'Trimestrielle', 'Exploitant', 'CT-2026-007 · P2'],
  ['Contrôle courroies et paliers', 'Semestrielle', 'Exploitant', 'CT-2026-007 · P2'],
  ['Nettoyage batteries chaude / froide', 'Annuelle', 'Exploitant', 'CT-2026-007 · P2'],
  ['Remplacement moto-ventilateur', '15 ans', 'Gros entretien', 'CT-2026-007 · P3'],
]
const DOCS: [string, string][] = [['Notice technique', 'PDF · 4,2 Mo'], ['Plan de localisation', 'DWG'], ['PV de mise en service', 'PDF'], ['Certificat de garantie', 'PDF']]

function EqDetail() {
  const p = usePat()
  const notify = useToast()
  const e = EQ.find((x) => x.code === p.eqSel)!
  const attrs: [string, string][] = [
    ['Famille', e.fam], ['Localisation', e.loc], ['Marque · modèle', e.brand], ['N° de série', e.q < 100 ? '' : 'FA-OPT-2026-0412'],
    ['Puissance', e.q < 70 ? '' : '4 000 m³/h · 5,5 kW'], ['Mise en service', e.ms], ['Fin de garantie', e.q < 90 ? '' : '09/2028'], ["Opération d'origine", e.op], ['Criticité', '2 — importante'],
  ]
  const missing = attrs.filter((a) => !a[1]).length
  return (
    <div className="page">
      <div className="page-head">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <button className="pat-back" onClick={() => p.close('eq')}>← Référentiel</button>
          <div className="pat-mono" style={{ color: 'var(--color-accent-700)' }}>{e.code}</div>
          <h2>{e.name}</h2>
        </div>
        <div className="spacer" />
        <div className="row">
          <button className="btn btn-secondary" onClick={() => notify('Étiquette QR générée (PDF A7)')}>Étiquette QR</button>
          <button className="btn btn-primary" onClick={() => notify(`${e.code} envoyé à la GMAO`)}>Pousser vers la GMAO</button>
        </div>
      </div>
      <div className="pat-split even">
        <div className="pat-col" style={{ gap: 20 }}>
          <div className="pat-attrs">
            {attrs.map(([k, v]) => (
              <div key={k}>
                <div className="pat-lbl" style={{ display: 'flex', flexDirection: 'column' }}>{k}{!v && <b style={{ color: 'var(--color-accent-700)' }}>Manquant</b>}</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: v ? 'var(--color-text)' : 'var(--color-accent-700)' }}>{v || '—'}</div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h5 style={{ margin: 0 }}>Plan de maintenance préventive</h5>
            <table className="table" style={{ fontSize: 13 }}>
              <thead><tr><th>Gamme</th><th>Périodicité</th><th>Intervenant</th><th>Contrat</th></tr></thead>
              <tbody>{GAMMES.map((g) => <tr key={g[0]}>{g.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </div>
        <div className="pat-col" style={{ gap: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span className="pat-kick">Qualité des données</span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <b style={{ fontFamily: 'var(--font-heading)', fontSize: 40, lineHeight: 1 }}>{e.q}%</b>
              <span style={{ fontSize: 12, color: 'var(--color-neutral-700)' }}>{missing} attribut(s) manquant(s)</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <h5 style={{ margin: 0 }}>Documents liés</h5>
            {DOCS.map(([t, f]) => <button key={t} className="pat-doc" onClick={() => p.jump('/ged/lib')}><b>{t}</b><span style={{ marginLeft: 'auto', color: 'var(--color-neutral-700)' }}>{f}</span></button>)}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <h5 style={{ margin: 0 }}>Traçabilité</h5>
            {[`Créé depuis la nomenclature ${e.op} · 18/09`, 'Code validé selon CH-DT-002 v2.1', 'Synchronisé GMAO · 02/10 · ID 48213'].map((t) => (
              <div key={t} style={{ fontSize: 12.5, padding: '6px 0', borderBottom: '1px solid var(--color-divider)' }}>{t}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
