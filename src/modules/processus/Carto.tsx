import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, ChevronRight, Plus, Sparkles } from 'lucide-react'
import { Dialog, Field, PageHeader, useToast } from '../../ui'
import { useProc } from './store'
import type { Proc } from './data'

const FINALITE: Record<string, string> = {
  p04: "Collecter, contrôler et centraliser les données techniques livrées à l'issue des travaux (DOE) pour alimenter le référentiel patrimonial.",
  p05: "Intégrer les équipements et leurs données dans le référentiel patrimonial et la GMAO, avec un niveau de qualité maîtrisé.",
  p07: "Contractualiser l'exploitation-maintenance des équipements sur la base d'un dossier technique validé.",
}

const initials = (name: string) =>
  name.split(/\s+/).filter((w) => w.length > 2 && !/^(des?|du|la|le|les|et|aux?)$/i.test(w)).map((w) => w[0].toUpperCase()).join('').slice(0, 5)

export default function Carto() {
  const { procs, dirs, addProcess, addDir, assign } = useProc()
  const nav = useNavigate()
  const notify = useToast()
  const { newDiagram } = useProc()
  const [filter, setFilter] = useState('')
  const [sel, setSel] = useState('p04')
  const [open, setOpen] = useState<Record<string, boolean>>({ p04: true, p041: true, p05: true })
  const [dlg, setDlg] = useState<null | 'proc' | 'dir' | 'assign'>(null)

  // Parents / enfants
  const parentOf = useMemo(() => {
    const m: Record<string, string | undefined> = {}
    const stack: Proc[] = []
    for (const p of procs) {
      while (stack.length && stack[stack.length - 1].level >= p.level) stack.pop()
      m[p.id] = stack[stack.length - 1]?.id
      stack.push(p)
    }
    return m
  }, [procs])
  const children = (id: string) => procs.filter((p) => parentOf[p.id] === id)
  const dirOf = (p: Proc): string | undefined => (p.level === 1 ? p.dir : p.level > 1 ? dirOf(procs.find((x) => x.id === parentOf[p.id])!) : undefined)

  const visible = (p: Proc): boolean => {
    if (p.level === 0) return !filter || children(p.id).some((c) => c.dir === filter)
    if (filter && dirOf(p) !== filter) return false
    let par = parentOf[p.id]
    while (par) {
      const pp = procs.find((x) => x.id === par)!
      if (pp.level >= 1 && !open[pp.id]) return false
      par = parentOf[par]
    }
    return true
  }
  const selected = procs.find((p) => p.id === sel) ?? procs[1]
  const crumbs: Proc[] = []
  for (let id: string | undefined = selected.id; id; id = parentOf[id]) crumbs.unshift(procs.find((p) => p.id === id)!)
  const lvl1 = procs.filter((p) => p.level === 1)
  const idx1 = lvl1.findIndex((p) => p.id === (crumbs.find((c) => c.level === 1)?.id))
  const kids = children(selected.id)
  const dirObj = (id?: string) => dirs.find((d) => d.id === id)

  return (
    <div className="page">
      <PageHeader kicker="Processus" title="Cartographie">
        <select className="select" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Direction / service">
          <option value="">Toutes les directions et services</option>
          {dirs.map((d) => (
            <option key={d.id} value={d.id}>{d.code} — {d.name} ({lvl1.filter((p) => p.dir === d.id).length})</option>
          ))}
        </select>
        <button className="btn btn-secondary" onClick={() => setDlg('dir')}><Plus size={16} /> Nouveau service</button>
        {filter && <button className="btn btn-secondary" onClick={() => setDlg('assign')}>Affecter des processus</button>}
        <button className="btn btn-secondary" onClick={() => notify('Import / génération par IA : simulé dans cette version')}><Sparkles size={16} /> Importer / générer par IA</button>
        <button className="btn btn-primary" onClick={() => setDlg('proc')}><Plus size={16} /> Nouveau processus</button>
      </PageHeader>

      <div className="carto">
        <div className="tree">
          {procs.filter(visible).map((p) => {
            const hasKids = children(p.id).length > 0
            return (
              <button key={p.id} className={'tree-row' + (p.id === sel ? ' sel' : '') + (p.level === 0 ? ' tree-macro' : '')} style={{ paddingLeft: 12 + p.level * 16 }}
                onClick={() => { setSel(p.id); if (hasKids && p.level > 0) setOpen((o) => ({ ...o, [p.id]: !o[p.id] })) }}>
                {p.level > 0 && (hasKids ? (open[p.id] ? <ChevronDown size={14} /> : <ChevronRight size={14} />) : <span style={{ width: 14 }} />)}
                {p.level > 0 && <span className="code">{p.code}</span>}
                <span>{p.title}</span>
                {p.level === 1 && <span className="dir">{dirObj(p.dir)?.code ?? '—'}</span>}
              </button>
            )
          })}
        </div>

        <div className="detail">
          {selected.level === 0 ? (
            <>
              <div className="kicker">Macro-processus</div>
              <h2 style={{ margin: '4px 0 12px' }}>{selected.title}</h2>
              <div className="section-title">Processus</div>
              <div className="cards">
                {kids.filter((k) => !filter || k.dir === filter).map((k) => (
                  <button key={k.id} className="mini-card" onClick={() => { setSel(k.id) }}>
                    <b>{k.code}</b> {k.title}
                    <div className="text-muted" style={{ fontSize: 11, marginTop: 4 }}>{dirObj(k.dir)?.name ?? 'Non affecté'}</div>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="crumbs">{crumbs.map((c) => c.title).join('  ›  ')}</div>
              <div className="row" style={{ alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div className="kicker">{selected.code}</div>
                  <h2 style={{ margin: '4px 0 8px', fontSize: 26 }}>{selected.title}</h2>
                  <p style={{ margin: 0, maxWidth: 640 }}>{FINALITE[selected.id] ?? 'Finalité à renseigner dans la fiche identité.'}</p>
                </div>
                <button className="btn btn-secondary" onClick={() => nav('/proc/fiche')}>Fiche identité</button>
                <button className="btn btn-primary" onClick={() => nav('/proc/editor')}>Ouvrir le logigramme</button>
              </div>

              <div className="band">
                <div><div className="lbl">Direction</div><div className="val">{dirObj(dirOf(selected))?.code ?? 'Non affecté'}</div></div>
                <div><div className="lbl">Pilote</div><div className="val">{selected.pilote ?? '—'}</div></div>
                <div><div className="lbl">Version</div><div className="val">{selected.version ?? '—'}</div></div>
                <div><div className="lbl">Statut</div><div className="val">{selected.statut ?? '—'}</div></div>
                <div><div className="lbl">Dernière revue</div><div className="val">{selected.revue ?? '—'}</div></div>
              </div>

              <div className="section-title">Sous-processus et activités</div>
              <div className="cards">
                {kids.map((k) => (
                  <button key={k.id} className="mini-card" onClick={() => { setSel(k.id); setOpen((o) => ({ ...o, [selected.id]: true })) }}><b>{k.code}</b> {k.title}</button>
                ))}
                <button className="mini-card add" onClick={() => notify('Ajout de sous-processus : à venir')}>+ Ajouter</button>
              </div>

              {selected.level === 1 && (
                <>
                  <div className="section-title">Interactions</div>
                  <div className="cards">
                    <div className="mini-card"><div className="kicker">Amont</div>{lvl1[idx1 - 1] ? `${lvl1[idx1 - 1].code} ${lvl1[idx1 - 1].title}` : '—'}</div>
                    <div className="mini-card"><div className="kicker">Aval</div>{lvl1[idx1 + 1] ? `${lvl1[idx1 + 1].code} ${lvl1[idx1 + 1].title}` : '—'}</div>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {dlg === 'proc' && <NewProcessDialog onClose={() => setDlg(null)} onCreate={(v, model) => {
        const np = addProcess(v)
        setSel(np.id)
        setDlg(null)
        notify(`Processus ${np.code} créé`)
        if (model) { newDiagram(`${np.code} ${np.title}`); nav('/proc/editor') }
      }} />}
      {dlg === 'dir' && <DirDialog title="Nouveau service" onClose={() => setDlg(null)} onSubmit={(name, code, ids) => { addDir(name, code, ids); setDlg(null); notify(`Service ${code} créé`) }} />}
      {dlg === 'assign' && <AssignDialog dirId={filter} onClose={() => setDlg(null)} onSubmit={(ids) => { assign(filter, ids); setDlg(null); notify('Affectation enregistrée') }} />}
    </div>
  )
}

function NewProcessDialog({ onClose, onCreate }: { onClose: () => void; onCreate: (v: { title: string; dir: string; macro: string; pilote: string }, model: boolean) => void }) {
  const { dirs, procs } = useProc()
  const [title, setTitle] = useState('')
  const [dir, setDir] = useState('')
  const [macro, setMacro] = useState(procs.find((p) => p.level === 0 && p.title.includes('réalisation'))!.id)
  const [pilote, setPilote] = useState('')
  const v = { title: title.trim(), dir, macro, pilote }
  return (
    <Dialog title="Nouveau processus" onClose={onClose} actions={<>
      <button className="btn btn-secondary" onClick={onClose}>Annuler</button>
      <button className="btn btn-secondary" disabled={!v.title} onClick={() => onCreate(v, false)}>Créer</button>
      <button className="btn btn-primary" disabled={!v.title} onClick={() => onCreate(v, true)}>Créer et modéliser</button>
    </>}>
      <Field label="Intitulé"><input className="input" autoFocus value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
      <Field label="Direction / service">
        <select className="select" style={{ width: '100%' }} value={dir} onChange={(e) => setDir(e.target.value)}>
          <option value="">Non affecté</option>
          {dirs.map((d) => <option key={d.id} value={d.id}>{d.code} — {d.name}</option>)}
        </select>
      </Field>
      <Field label="Macro-processus">
        <div className="seg">
          {procs.filter((p) => p.level === 0).map((m) => (
            <label key={m.id} className="seg-opt"><input type="radio" name="macro" checked={macro === m.id} onChange={() => setMacro(m.id)} />{m.title.replace('Processus de ', '').replace('Processus ', '')}</label>
          ))}
        </div>
      </Field>
      <Field label="Pilote"><input className="input" value={pilote} onChange={(e) => setPilote(e.target.value)} /></Field>
    </Dialog>
  )
}

function ProcessChecklist({ ids, setIds, dirId }: { ids: string[]; setIds: (v: string[]) => void; dirId?: string }) {
  const { procs, dirs } = useProc()
  return (
    <div className="check-list">
      {procs.filter((p) => p.level === 1).map((p) => {
        const cur = dirs.find((d) => d.id === p.dir)
        return (
          <label key={p.id}>
            <input type="checkbox" checked={ids.includes(p.id)} onChange={(e) => setIds(e.target.checked ? [...ids, p.id] : ids.filter((i) => i !== p.id))} />
            <span><b>{p.code}</b> {p.title}</span>
            {cur && cur.id !== dirId && ids.includes(p.id) && <span className="tag tag-accent" style={{ marginLeft: 'auto' }}>quitte {cur.code}</span>}
          </label>
        )
      })}
    </div>
  )
}

function DirDialog({ title, onClose, onSubmit }: { title: string; onClose: () => void; onSubmit: (name: string, code: string, ids: string[]) => void }) {
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [touched, setTouched] = useState(false)
  const [ids, setIds] = useState<string[]>([])
  const finalCode = touched ? code : initials(name)
  return (
    <Dialog title={title} onClose={onClose} width={560} actions={<>
      <button className="btn btn-secondary" onClick={onClose}>Annuler</button>
      <button className="btn btn-primary" disabled={!name.trim() || !finalCode} onClick={() => onSubmit(name.trim(), finalCode.toUpperCase(), ids)}>Créer</button>
    </>}>
      <Field label="Nom du service"><input className="input" autoFocus value={name} onChange={(e) => setName(e.target.value)} /></Field>
      <Field label="Code"><input className="input" maxLength={5} value={finalCode} onChange={(e) => { setTouched(true); setCode(e.target.value) }} /></Field>
      <Field label="Processus rattachés"><ProcessChecklist ids={ids} setIds={setIds} /></Field>
    </Dialog>
  )
}

function AssignDialog({ dirId, onClose, onSubmit }: { dirId: string; onClose: () => void; onSubmit: (ids: string[]) => void }) {
  const { procs, dirs } = useProc()
  const d = dirs.find((x) => x.id === dirId)!
  const [ids, setIds] = useState<string[]>(procs.filter((p) => p.level === 1 && p.dir === dirId).map((p) => p.id))
  return (
    <Dialog title={`Affecter des processus à ${d.code}`} onClose={onClose} width={560} actions={<>
      <button className="btn btn-secondary" onClick={onClose}>Annuler</button>
      <button className="btn btn-primary" onClick={() => onSubmit(ids)}>Enregistrer</button>
    </>}>
      <p style={{ margin: 0 }}>Un processus appartient à un seul service. Décocher un processus le laisse « Non affecté ».</p>
      <ProcessChecklist ids={ids} setIds={setIds} dirId={dirId} />
    </Dialog>
  )
}
