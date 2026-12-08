import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, useToast } from '../../ui'
import { TPLS, tplDiagram } from './data'
import { useProc } from './store'

const CATS = ['Tous', 'Réception', 'Exploitation', 'Qualité', 'ISO']

export default function Modeles() {
  const [cat, setCat] = useState('Tous')
  const [sel, setSel] = useState(TPLS[0].id)
  const { loadDiagram } = useProc()
  const nav = useNavigate()
  const notify = useToast()
  const list = TPLS.filter((t) => cat === 'Tous' || t.cat === cat)
  const t = TPLS.find((x) => x.id === sel)!
  return (
    <div className="page">
      <PageHeader kicker="Processus" title="Modèles de processus">
        <div className="seg">
          {CATS.map((c) => <label key={c} className="seg-opt"><input type="radio" name="cat" checked={cat === c} onChange={() => setCat(c)} />{c}</label>)}
        </div>
      </PageHeader>
      <div className="tpl-layout">
        <div className="tpl-grid">
          {list.map((x) => (
            <button key={x.id} className={'tpl-card' + (x.id === sel ? ' sel' : '')} onClick={() => setSel(x.id)}>
              <div className="row" style={{ marginBottom: 8 }}><span className="tag tag-accent">{x.cat}</span><span className="tag tag-neutral">{x.fmt}</span></div>
              <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 6 }}>{x.name}</div>
              <div className="text-muted" style={{ fontSize: 12 }}>{x.desc}</div>
            </button>
          ))}
        </div>
        <aside className="tpl-side">
          <div className="kicker">{t.cat} · {t.fmt}</div>
          <h3 style={{ margin: '4px 0 8px', fontSize: 20 }}>{t.name}</h3>
          <p style={{ marginTop: 0 }}>{t.desc}</p>
          <div className="section-title">Étapes</div>
          <ol style={{ paddingLeft: 18, fontSize: 13, margin: 0 }}>
            {(t.sample ? ['Réception des travaux', 'Livraison du DOE', 'Contrôle de complétude', 'Complet ?', 'Intégration GMAO', 'Validation du dossier technique', "Contrat d'exploitation"] : t.steps.map((s) => s[2])).map((s, i) => <li key={i}>{s}</li>)}
          </ol>
          <div className="section-title">Contenu inclus</div>
          <p style={{ fontSize: 13, marginTop: 0 }}>{t.inc}</p>
          <div className="row">
            <button className="btn btn-primary" onClick={() => { loadDiagram(tplDiagram(t)); notify(`Modèle « ${t.name} » chargé`); nav('/proc/editor') }}>Utiliser ce modèle</button>
            <button className="btn btn-secondary" onClick={() => notify('Modèle dupliqué dans votre espace')}>Dupliquer</button>
          </div>
        </aside>
      </div>
    </div>
  )
}
