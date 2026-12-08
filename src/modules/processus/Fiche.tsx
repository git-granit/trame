import { useNavigate } from 'react-router-dom'
import { PageHeader, useToast } from '../../ui'
import { useProc } from './store'
import { useState } from 'react'
import './Fiche.css'

type Cell = { k: string; v: string[]; span?: number }

export default function Fiche() {
  const { procs, diagram } = useProc()
  const nav = useNavigate()
  const notify = useToast()
  const [submitted, setSubmitted] = useState(false)

  const code = diagram.title.split(' ')[0]
  const proc = procs.find((p) => p.code === code && p.level >= 1) ?? procs.find((p) => p.id === 'p04')!
  const title = proc.code === code ? diagram.title.slice(code.length + 1) || proc.title : proc.title
  const isP4 = proc.code === 'P-04'
  const steps = diagram.nodes.filter((n) => n.data.kind === 'task' || n.data.kind === 'system' || n.data.kind === 'doc')
  const docs = Array.from(new Set(diagram.nodes.flatMap((n) => n.data.docs))).filter((d) => /^[A-Z]{2}-/.test(d))
  const kpis = diagram.nodes.map((n) => n.data.kpi).filter(Boolean)
  const version = (proc.version ?? 'v0.1').replace('v', '')
  const statut = submitted ? 'en validation' : (isP4 || proc.statut !== 'Validé') ? 'brouillon' : 'validé'
  const lead = proc.pilote ?? 'À désigner'

  const cells: Cell[] = isP4
    ? [
        { k: 'Code / version', v: [`P-04 · v2.0 (${statut}) · publiée v1.3`] },
        { k: 'Type', v: ['Processus de réalisation'] },
        { k: 'Pilote', v: [`${lead} — Gestionnaire données techniques`] },
        { k: 'Finalité', v: ["Collecter, contrôler et intégrer l'ensemble des données techniques remises à la livraison d'un ouvrage, afin de disposer d'un référentiel patrimonial fiable pour l'exploitation et la maintenance."], span: 3 },
        { k: 'Déclencheur', v: ['Réception des travaux (PV signé)'] },
        { k: 'Périmètre', v: ['Tous ouvrages neufs et réhabilitations > 50 k€'] },
        { k: 'Exigences ISO 9001', v: ['7.5 Informations documentées', '8.5 Production et prestation de service', '9.1 Surveillance et mesure'] },
        { k: 'Entrées', v: ['DOE, PV de réception, nomenclature'] },
        { k: 'Sorties', v: ["Référentiel GMAO, dossier validé, contrat d'exploitation"] },
        { k: 'Ressources', v: ['GMAO, GED, 2 ETP gestionnaires'] },
        { k: 'Indicateurs', v: ['Complétude DOE à J+30 — cible 95 %', "Délai d'intégration GMAO — cible 15 j"] },
        { k: 'Risques & opportunités', v: ['R-06 Perte de données (16)', 'O-03 Contrôle automatique des formats'] },
        { k: 'Documents', v: [docs.length ? docs.join(' · ') : 'PR-DT-003 · MO-DT-007 · FO-DT-011 · CH-DT-002'] },
        { k: 'Parties prenantes', v: ['Entreprises titulaires, exploitants, propriétaire, direction du patrimoine'], span: 2 },
        { k: 'Revue', v: ['Trimestrielle · prochaine le 24/10/2026'] },
      ]
    : [
        { k: 'Code / version', v: [`${proc.code} · v${version} (${statut})`] },
        { k: 'Type', v: ['Processus ' + (proc.level === 1 ? 'de réalisation' : 'décliné')] },
        { k: 'Pilote', v: [lead] },
        { k: 'Finalité', v: ['À compléter : finalité, périmètre et responsabilités du processus.'], span: 3 },
        { k: 'Entrées', v: ['À renseigner'] },
        { k: 'Sorties', v: ['À renseigner'] },
        { k: 'Indicateurs', v: kpis.length ? kpis : ['À définir'] },
        { k: 'Documents', v: [docs.length ? docs.join(' · ') : 'Aucun document lié'] },
        { k: 'Revue', v: [`Dernière revue : ${proc.revue ?? '—'}`] },
      ]
  cells.push({ k: 'Logigramme', v: [`${steps.length} étapes · ${diagram.lanes.length} couloirs`] })

  return (
    <div className="page">
      <PageHeader kicker={`Fiche identité · ${proc.code} · v${isP4 ? '2.0' : version}`} title={title}>
        <button className="btn btn-secondary" onClick={() => { notify('Fiche identité exportée en PDF'); setTimeout(() => window.print(), 50) }}>Exporter PDF</button>
        <button className="btn btn-secondary" disabled={submitted} onClick={() => { setSubmitted(true); notify('Soumis au circuit « Validation de processus » — D. Morel notifié') }}>{submitted ? 'En validation' : 'Soumettre à validation'}</button>
        <button className="btn btn-primary" onClick={() => nav('/proc/editor')}>Voir le logigramme</button>
      </PageHeader>
      <div className="fiche-grid">
        {cells.map((c) => (
          <div key={c.k} className="fiche-cell" style={{ gridColumn: `span ${c.span ?? 1}` }}>
            <div className="k">{c.k}</div>
            {c.v.map((v) => <div className="v" key={v}>{v}</div>)}
          </div>
        ))}
      </div>
    </div>
  )
}
