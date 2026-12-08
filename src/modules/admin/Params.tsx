import { useState } from 'react'
import { PageHeader, useToast } from '../../ui'
import { useAdmin } from './store'
import { Switch } from './Users'

const ISO: Record<string, [string, string]> = {
  '9001': ['ISO 9001:2015 · Management de la qualité', "Grilles d'audit et exigences actives"],
  '14001': ['ISO 14001:2015 · Environnement', 'Grilles préchargées disponibles'],
  '45001': ['ISO 45001:2018 · Santé et sécurité', 'Grilles préchargées disponibles'],
  '55001': ["ISO 55001:2014 · Gestion d'actifs", 'Recommandé pour le patrimoine'],
  '41001': ['ISO 41001:2018 · Facility management', 'Grilles préchargées disponibles'],
}
const SCALES = [
  { t: 'Probabilité', lv: ["Rare · moins d'une fois en 5 ans", 'Peu probable · une fois en 2 à 5 ans', 'Possible · une fois par an', 'Probable · plusieurs fois par an', 'Quasi certain · mensuel'] },
  { t: 'Gravité', lv: ['Négligeable · sans impact client', 'Mineure · retard < 1 semaine', 'Significative · NC client', "Majeure · arrêt d'exploitation", 'Critique · sécurité, réglementaire'] },
]
const SECS: [string, string][] = [['nom', 'Nomenclatures & codification'], ['iso', 'Référentiels ISO'], ['ech', 'Échelles de cotation']]

export default function Params() {
  const { noms, setNoms, pattern, setPattern, isos, setIsos } = useAdmin()
  const notify = useToast()
  const [sec, setSec] = useState('nom')
  const preview = pattern.replace('{SITE}', 'JM').replace('{BAT}', 'B').replace('{NIV}', '2').replace('{LOT}', 'CVC').replace('{FAM}', 'CTA').replace('{NUM}', '01')
  return (
    <div className="page" style={{ paddingBottom: 0 }}>
      <PageHeader kicker="Administration" title="Paramètres">
        <button className="btn btn-primary" onClick={() => notify('Paramètres enregistrés')}>Enregistrer</button>
      </PageHeader>
      <div className="adm-split" style={{ margin: '0 -32px' }}>
        <aside>{SECS.map(([id, l]) => <button key={id} className={'adm-psec' + (sec === id ? ' on' : '')} onClick={() => setSec(id)}>{l}</button>)}</aside>
        <div>
          {sec === 'nom' && (<>
            <h4 style={{ margin: 0 }}>Nomenclatures documentaires</h4>
            <table className="table" style={{ fontSize: 13 }}>
              <thead><tr><th style={{ width: 110 }}>Préfixe</th><th>Type de document</th><th>Circuit</th><th>Revue</th></tr></thead>
              <tbody>{noms.map((n, i) => (
                <tr key={i}><td><input className="input adm-mono" value={n.p} onChange={(e) => setNoms((l) => l.map((x, j) => (j === i ? { ...x, p: e.target.value.toUpperCase() } : x)))} style={{ minHeight: 30, fontWeight: 800 }} /></td><td>{n.t}</td><td>{n.c}</td><td>{n.r}</td></tr>
              ))}</tbody>
            </table>
            <h4 style={{ margin: '12px 0 0' }}>Codification des équipements</h4>
            <div className="field"><label>Modèle de code (CH-DT-002)</label><input className="input adm-mono" value={pattern} onChange={(e) => setPattern(e.target.value)} style={{ fontWeight: 700 }} /></div>
            <div className="row" style={{ alignItems: 'baseline', gap: 10, background: 'var(--color-surface)', padding: 12 }}><span className="text-muted" style={{ fontSize: 12 }}>Exemple</span><b className="adm-mono" style={{ fontSize: 15 }}>{preview}</b></div>
            <span className="text-muted" style={{ fontSize: 12 }}>Jetons : {'{SITE} {BAT} {NIV} {LOT} {FAM} {NUM}'}</span>
          </>)}
          {sec === 'iso' && (<>
            <h4 style={{ margin: 0 }}>Référentiels normatifs</h4>
            <div>{Object.keys(ISO).map((k) => (
              <button key={k} className="adm-iso" role="switch" aria-checked={isos[k]} onClick={() => setIsos((s) => ({ ...s, [k]: !s[k] }))}>
                <Switch on={isos[k]} size="lg" />
                <span style={{ display: 'flex', flexDirection: 'column' }}><b style={{ fontSize: 14 }}>{ISO[k][0]}</b><span className="text-muted" style={{ fontSize: 12 }}>{ISO[k][1]}</span></span>
                <span className="text-muted" style={{ fontSize: 12, fontWeight: 700 }}>{isos[k] ? 'Actif' : 'Disponible'}</span>
              </button>
            ))}</div>
          </>)}
          {sec === 'ech' && (<>
            <h4 style={{ margin: 0 }}>Échelles de cotation</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 24 }}>
              {SCALES.map((s) => (
                <div key={s.t} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <b style={{ fontSize: 14 }}>{s.t}</b>
                  {s.lv.map((t, i) => <div key={i} style={{ display: 'grid', gridTemplateColumns: '28px 1fr', gap: 10, padding: '6px 0', borderBottom: '1px solid var(--color-divider)', fontSize: 13 }}><b>{i + 1}</b><span>{t}</span></div>)}
                </div>
              ))}
            </div>
            <div className="row" style={{ gap: 16, fontSize: 13, flexWrap: 'wrap' }}>
              {([['var(--color-neutral-200)', '1–3 acceptable'], ['var(--color-neutral-300)', '4–7 à surveiller'], ['var(--color-accent-300)', '8–14 à traiter'], ['var(--color-accent)', '≥ 15 critique']] as const).map(([c, l]) => <span key={l} className="row" style={{ gap: 6 }}><span style={{ width: 14, height: 14, background: c }} />{l}</span>)}
            </div>
          </>)}
        </div>
      </div>
    </div>
  )
}
