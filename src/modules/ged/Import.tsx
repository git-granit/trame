import { useRef, useState } from 'react'
import { Upload } from 'lucide-react'
import { useToast } from '../../ui'
import { typeOf, useGed } from './store'

export default function Import() {
  const { files, addFiles, setFile, classify } = useGed()
  const notify = useToast()
  const inp = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  const pending = files.filter((f) => !f.indexed).length

  return (
    <div className="ged-fill" style={{ overflow: 'auto' }}>
      <div className="ged-head">
        <div>
          <div className="kicker">GED</div>
          <h2>Import de documents</h2>
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <button className="btn btn-primary" onClick={() => {
            const n = classify()
            notify(n ? `${n} fichier${n > 1 ? 's' : ''} indexé${n > 1 ? 's' : ''} et classé${n > 1 ? 's' : ''} dans la GED` : files.some((f) => f.p < 100) ? 'Import en cours : patientez avant d’indexer' : 'Aucun nouveau fichier à indexer')
          }}>Indexer et classer</button>
        </div>
      </div>
      <div className="ged-imp">
        <input ref={inp} type="file" multiple style={{ display: 'none' }} onChange={(e) => { addFiles(Array.from(e.target.files ?? [])); e.target.value = '' }} />
        <div
          className={'ged-drop' + (over ? ' over' : '')}
          onClick={() => inp.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setOver(true) }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); addFiles(Array.from(e.dataTransfer.files)) }}
        >
          <Upload size={40} strokeWidth={1.6} />
          <div>
            <b>Déposez vos fichiers ou cliquez pour parcourir</b>
            <span>PDF, Word, Excel, DWG, images · conversion automatique Word → Markdown · OCR des PDF scannés · extraction des métadonnées</span>
          </div>
        </div>
        <table className="table">
          <thead><tr><th>Fichier</th><th>Taille</th><th>Type détecté</th><th>Classement proposé</th><th>Processus</th><th>Conversion MD</th><th style={{ width: 180 }}>Progression</th></tr></thead>
          <tbody>
            {files.map((f) => {
              const [type, cls] = typeOf(f.name)
              return (
                <tr key={f.id}>
                  <td style={{ fontWeight: 700 }}>{f.name}</td>
                  <td>{f.size}</td>
                  <td>{type + (f.md ? ' → Markdown' : '')}</td>
                  <td>{cls}</td>
                  <td>
                    <select className="input" value={f.proc} disabled={f.indexed} style={{ minHeight: 30, padding: '3px 6px' }} onChange={(e) => setFile(f.id, { proc: e.target.value })}>
                      {['P-03', 'P-04', 'P-05', 'P-06', 'P-07'].map((p) => <option key={p}>{p}</option>)}
                    </select>
                  </td>
                  <td><input type="checkbox" checked={f.md} disabled={f.indexed} onChange={(e) => setFile(f.id, { md: e.target.checked })} style={{ accentColor: 'var(--color-accent)', width: 16, height: 16 }} /></td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="ged-bar"><div style={{ width: f.p + '%', background: f.p >= 100 ? 'var(--color-text)' : 'var(--color-accent)' }} /></div>
                      <span style={{ fontSize: 12, fontWeight: 700, width: 52 }}>{f.indexed ? 'Indexé' : f.p >= 100 ? 'OK' : f.p + ' %'}</span>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {pending === 0 && <div className="ged-muted">Tous les fichiers ont été indexés et classés dans la bibliothèque.</div>}
      </div>
    </div>
  )
}
