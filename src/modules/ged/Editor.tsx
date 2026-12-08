import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Dialog, useToast } from '../../ui'
import { countWords, html2md } from './md'
import { useGed } from './store'

const VERSIONS: [string, string, string][] = [
  ['v3.2', 'En validation', 'G. Martin · 11/10/2026'], ['v3.1', 'Publiée', 'D. Morel · 14/02/2026'],
  ['v3.0', 'Archivée', 'G. Martin · 03/09/2025'], ['v2.4', 'Archivée', 'J. Petit · 12/01/2025'],
]
const TYPES = ['Procédure', 'Mode opératoire', 'Formulaire', 'Enregistrement', 'Référentiel']

export default function Editor() {
  const { docs, sel, newDoc, saveDoc, submit } = useGed()
  const notify = useToast()
  const nav = useNavigate()
  const doc = docs.find((d) => d.ref === sel) ?? docs[0]
  const ref = doc?.ref
  const paper = useRef<HTMLDivElement>(null)
  const imgIn = useRef<HTMLInputElement>(null)
  const range = useRef<Range | null>(null)
  const [words, setWords] = useState(0)
  const [link, setLink] = useState<string | null>(null)

  const count = useCallback(() => setWords(countWords(paper.current?.innerText ?? '')), [])
  const persist = useCallback(() => {
    if (ref && paper.current) saveDoc(ref, { html: paper.current.innerHTML })
  }, [ref, saveDoc])

  // Chargement du contenu à l'ouverture / au changement de document
  useLayoutEffect(() => {
    if (!paper.current || !doc) return
    paper.current.innerHTML = doc.html
    count()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref])
  if (!doc) return null

  const focusPaper = () => {
    const p = paper.current!
    if (!p.contains(document.activeElement)) {
      p.focus()
      const s = window.getSelection()
      if (range.current && p.contains(range.current.commonAncestorContainer)) { s?.removeAllRanges(); s?.addRange(range.current) }
      else { const r = document.createRange(); r.selectNodeContents(p); r.collapse(false); s?.removeAllRanges(); s?.addRange(r) }
    }
  }
  const exec = (c: string, v?: string) => { focusPaper(); document.execCommand(c, false, v); count(); persist() }
  const html = (h: string) => exec('insertHTML', h)
  const tool = (label: string, title: string, on: () => void, st?: React.CSSProperties) => (
    <button key={label} className="btn" title={title} style={st} onMouseDown={(e) => { e.preventDefault(); on() }}>{label}</button>
  )
  const openLink = () => {
    const s = window.getSelection()
    range.current = s && s.rangeCount && paper.current?.contains(s.anchorNode) ? s.getRangeAt(0).cloneRange() : null
    setLink('https://')
  }
  const applyLink = () => {
    const u = (link ?? '').trim()
    setLink(null)
    if (!u) return
    window.setTimeout(() => {
      focusPaper()
      const s = window.getSelection()
      if (s && s.isCollapsed) document.execCommand('insertHTML', false, `<a href="${u}">${u}</a>`)
      else document.execCommand('createLink', false, u)
      persist()
    })
  }
  const onImage = (f?: File) => {
    if (!f) return
    const rd = new FileReader()
    rd.onload = () => html(`<img src="${String(rd.result)}" alt="${f.name}"><p><br></p>`)
    rd.readAsDataURL(f)
  }
  const exportMd = () => {
    if (!paper.current) return
    const url = URL.createObjectURL(new Blob([html2md(paper.current)], { type: 'text/markdown;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url; a.download = `${doc.ref}.md`; a.click()
    URL.revokeObjectURL(url)
    notify(`${doc.ref}.md exporté`)
  }
  const chip = (t: string) => `<span class="ged-chip" contenteditable="false">→ ${t}</span>&nbsp;`
  const submitted = doc.status === 'En validation'

  return (
    <div className="ged-fill">
      <div className="ged-ed-top">
        <div className="ged-ed-title">
          <small>{doc.ref} · {doc.v} · {doc.status}</small>
          <input value={doc.title} aria-label="Titre du document" onChange={(e) => saveDoc(doc.ref, { title: e.target.value })} />
        </div>
        <button className="btn btn-secondary" style={{ marginLeft: 'auto' }} onClick={() => { newDoc() }}>Nouveau</button>
        <button className="btn btn-secondary" onClick={exportMd}>Exporter .md</button>
        <button className="btn btn-primary" style={{ whiteSpace: 'nowrap' }} disabled={submitted} onClick={() => {
          persist(); submit(doc.ref)
          notify('Soumis au « Circuit documentaire standard » — N. Roux, vérificatrice')
        }}>{submitted ? 'En validation' : 'Soumettre à validation'}</button>
      </div>
      <div className="ged-ed-body">
        <div className="ged-ed-col">
          <div className="ged-tools">
            {tool('B', 'Gras', () => exec('bold'), { fontWeight: 800 })}
            {tool('I', 'Italique', () => exec('italic'), { fontStyle: 'italic', fontWeight: 600 })}
            {tool('H1', 'Titre', () => exec('formatBlock', 'h1'), { fontWeight: 700 })}
            {tool('H2', 'Sous-titre', () => exec('formatBlock', 'h2'), { fontWeight: 700 })}
            {tool('¶', 'Paragraphe', () => exec('formatBlock', 'p'))}
            {tool('• Liste', 'Liste', () => exec('insertUnorderedList'))}
            {tool('1. Liste', 'Liste numérotée', () => exec('insertOrderedList'))}
            {tool('☐ Tâche', 'Case à cocher', () => html('<ul class="ged-tasks"><li><span class="ged-chk" data-chk="1" contenteditable="false"></span><span>Nouvelle tâche</span></li></ul>'))}
            {tool('Tableau', 'Tableau', () => html('<table class="table"><thead><tr><th>Colonne</th><th>Colonne</th></tr></thead><tbody><tr><td>Valeur</td><td>Valeur</td></tr></tbody></table><p><br></p>'))}
            {tool('Lien', 'Lien', openLink)}
            {tool('→ Processus', 'Lier un processus', () => html(chip('P-05 Intégration au référentiel')), { fontWeight: 700 })}
            {tool('Image', 'Insérer une image', () => imgIn.current?.click())}
            {tool('↺', 'Annuler', () => exec('undo'))}
          </div>
          <input ref={imgIn} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => { onImage(e.target.files?.[0]); e.target.value = '' }} />
          <div className="ged-paper-wrap">
            <div
              ref={paper}
              className="ged-paper ged-doc"
              contentEditable
              suppressContentEditableWarning
              spellCheck
              onInput={() => { count(); persist() }}
              onKeyUp={() => { const s = window.getSelection(); if (s?.rangeCount) range.current = s.getRangeAt(0).cloneRange() }}
              onBlur={() => { const s = window.getSelection(); if (s?.rangeCount && paper.current?.contains(s.anchorNode)) range.current = s.getRangeAt(0).cloneRange() }}
              onClick={(e) => {
                const t = e.target as HTMLElement
                if (t.dataset.chk) { t.classList.toggle('on'); persist() }
              }}
            />
          </div>
          <div className="ged-foot">
            <span>{words} mots</span>
            <span>Enregistré en Markdown · export .md, .docx, .pdf</span>
            <span style={{ marginLeft: 'auto' }}>J. Petit consulte ce document</span>
          </div>
        </div>
        <div className="ged-side">
          <span className="kick">Propriétés</span>
          <div className="ged-props">
            <div><small>Type</small>
              <select className="select" style={{ padding: '2px 4px', fontWeight: 700, fontSize: 13, border: 0, background: 'transparent', maxWidth: '100%' }} value={doc.type} onChange={(e) => saveDoc(doc.ref, { type: e.target.value })}>
                {TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div><small>Processus</small>
              <select className="select" style={{ padding: '2px 4px', fontWeight: 700, fontSize: 13, border: 0, background: 'transparent' }} value={doc.proc} onChange={(e) => saveDoc(doc.ref, { proc: e.target.value })}>
                {['P-03', 'P-04', 'P-05', 'P-06', 'P-07', 'P-08'].map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div><small>Rédacteur</small><b>G. Martin</b></div>
            <div><small>Prochaine revue</small><b>10/2027</b></div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 13, fontWeight: 800 }}>Versions</span>
            {VERSIONS.map(([v, t, m], i) => (
              <div key={v} className="ged-ver"><b>{i === 0 ? doc.v : v}</b><div><span style={{ fontWeight: 600 }}>{i === 0 ? doc.status : t}</span><small>{m}</small></div></div>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 13, fontWeight: 800 }}>Diffusion à la publication</span>
            <span style={{ fontSize: 12.5 }}>Gestionnaires données (12), Qualité (4), Exploitants (32) · accusé de lecture requis</span>
          </div>
          <button className="btn btn-secondary" onClick={() => nav('/ged/lib')}>Retour à la bibliothèque</button>
        </div>
      </div>
      {link !== null && (
        <Dialog title="Insérer un lien" onClose={() => setLink(null)} width={440}
          actions={<><button className="btn btn-secondary" onClick={() => setLink(null)}>Annuler</button><button className="btn btn-primary" onClick={applyLink}>Insérer</button></>}>
          <div className="field"><label>Adresse du lien</label>
            <input className="input" autoFocus value={link} onChange={(e) => setLink(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && applyLink()} />
          </div>
        </Dialog>
      )}
    </div>
  )
}
