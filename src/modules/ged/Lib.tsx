import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { useGed, type Status } from './store'

const FOLDERS = ['Tous', 'Procédure', 'Mode opératoire', 'Formulaire', 'Enregistrement', 'Référentiel']
const STATUSES: ('Tous' | Status)[] = ['Tous', 'Publié', 'En validation', 'Brouillon', 'À réviser']
const DOT: Record<Status, [string, string]> = {
  'Publié': ['var(--color-text)', 'var(--color-text)'],
  'En validation': ['var(--color-accent)', 'var(--color-accent)'],
  'Brouillon': ['transparent', 'var(--color-neutral-500)'],
  'À réviser': ['transparent', 'var(--color-accent)'],
}
const plain = (html: string) => html.replace(/<[^>]+>/g, ' ')

export default function Lib() {
  const { docs, select, newDoc } = useGed()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [folder, setFolder] = useState('Tous')
  const [status, setStatus] = useState<'Tous' | Status>('Tous')
  const ql = q.trim().toLowerCase()
  const list = useMemo(
    () => docs.filter((d) => (folder === 'Tous' || d.type === folder) && (status === 'Tous' || d.status === status) &&
      (!ql || (d.ref + ' ' + d.title + ' ' + d.proc + ' ' + plain(d.html)).toLowerCase().includes(ql))),
    [docs, folder, status, ql],
  )
  const open = (ref: string) => { select(ref); nav('/ged/editor') }

  return (
    <div className="ged-fill">
      <div className="ged-head">
        <PageHeaderInline />
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary" onClick={() => nav('/ged/import')}>Importer</button>
          <button className="btn btn-primary" onClick={() => { newDoc(); nav('/ged/editor') }}>Nouveau document Markdown</button>
        </div>
      </div>
      <div className="ged-lib">
        <div className="ged-folders">
          {FOLDERS.map((f) => (
            <button key={f} className={'ged-folder' + (folder === f ? ' on' : '')} onClick={() => setFolder(f)}>
              <span>{f === 'Tous' ? 'Tous les documents' : f + 's'}</span>
              <span>{f === 'Tous' ? docs.length : docs.filter((d) => d.type === f).length}</span>
            </button>
          ))}
        </div>
        <div className="ged-main">
          <div className="ged-filters">
            <input className="input" style={{ maxWidth: 480, flex: 1 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Recherche plein texte : titre, référence, contenu, processus…" />
            <div className="ged-seg">
              {STATUSES.map((s) => <button key={s} className={status === s ? 'on' : ''} onClick={() => setStatus(s)}>{s}</button>)}
            </div>
          </div>
          <table className="table">
            <thead><tr><th>Référence</th><th>Titre</th><th>Type</th><th>Processus</th><th>Version</th><th>Statut</th><th>Mise à jour</th></tr></thead>
            <tbody>
              {list.map((d) => (
                <tr key={d.ref} className="ged-row" onClick={() => open(d.ref)}>
                  <td style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{d.ref}</td>
                  <td style={{ fontWeight: 600 }}>{d.title}</td>
                  <td>{d.type}</td><td>{d.proc}</td><td>{d.v}</td>
                  <td><span className="ged-status"><i style={{ background: DOT[d.status][0], borderColor: DOT[d.status][1] }} />{d.status}</span></td>
                  <td className="ged-muted" style={{ whiteSpace: 'nowrap' }}>{d.upd}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && <div className="ged-muted" style={{ padding: '24px 0', fontSize: 14 }}>Aucun document ne correspond à « {q} ».</div>}
        </div>
      </div>
    </div>
  )
}

function PageHeaderInline() {
  return (
    <div>
      <div className="kicker">GED · ISO 9001 § 7.5</div>
      <h2 style={{ margin: '2px 0 0', fontSize: 28, letterSpacing: '-0.02em' }}>Bibliothèque documentaire</h2>
    </div>
  )
}
