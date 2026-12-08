import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { md2html } from './md'

export type Status = 'Publié' | 'En validation' | 'Brouillon' | 'À réviser'
export type Doc = { ref: string; title: string; type: string; proc: string; v: string; status: Status; upd: string; html: string }
export type LogEntry = { when: string; who: string; what: string; ref: string; meta: string }
export type ImpFile = { id: number; name: string; size: string; proc: string; md: boolean; p: number; indexed: boolean }
export type Pub = { ref: string; title: string; v: string; date: string; read: number; total: number }

const MD0 = `# Collecte et contrôle du DOE

> **Processus lié :** [[P-04 Collecte des données techniques]] · **Exigence :** ISO 9001 § 7.5 Informations documentées

## 1. Objet
Définir les modalités de collecte, de contrôle et d'intégration du **Dossier des Ouvrages Exécutés** (DOE) remis par l'entreprise titulaire à la réception des travaux.

## 2. Responsabilités
| Rôle | Responsabilité |
|---|---|
| Entreprise titulaire | Remise du DOE complet sous 30 jours |
| Gestionnaire données techniques | Contrôle de complétude, intégration GMAO |
| Qualité | Validation du dossier technique |

## 3. Contrôles à réaliser
- [x] Plans de récolement aux formats DWG et PDF
- [x] Notices techniques des équipements
- [ ] Fiches d'autocontrôle signées
- [ ] Nomenclature conforme au gabarit \`NOM-EQ-v2\`

## 4. Enregistrements
Le résultat du contrôle est consigné dans le formulaire *FO-DT-011 Grille de complétude*, puis archivé 10 ans.
`

export const tplMd = (d: { title: string; proc: string; v: string }) =>
  `# ${d.title}\n\n> **Processus lié :** [[${d.proc}]] · **Version :** ${d.v}\n\n## 1. Objet\nDécrire l'objet du document.\n\n## 2. Domaine d'application\n- Périmètre\n- Exclusions\n\n## 3. Déroulement\n1. Première étape\n2. Deuxième étape\n`

const seed: [string, string, string, string, string, Status, string, string?][] = [
  ['PR-DT-003', 'Collecte et contrôle du DOE', 'Procédure', 'P-04', 'v3.2', 'En validation', "Aujourd'hui", MD0],
  ['MO-DT-007', 'Intégration des équipements en GMAO', 'Mode opératoire', 'P-05', 'v1.4', 'Publié', '02/10/2026'],
  ['FO-DT-011', 'Grille de complétude DOE', 'Formulaire', 'P-04', 'v2.0', 'Publié', '18/09/2026'],
  ['PR-EX-001', "Élaboration du contrat d'exploitation", 'Procédure', 'P-07', 'v0.3', 'Brouillon', '09/10/2026'],
  ['EN-QU-022', 'Compte-rendu de revue P-04 · T2', 'Enregistrement', 'P-04', 'v1.0', 'Publié', '03/07/2026'],
  ['CH-DT-002', 'Charte de nommage des équipements', 'Référentiel', 'P-05', 'v2.1', 'À réviser', '14/10/2025'],
  ['MO-EX-004', "Transfert du dossier à l'exploitant", 'Mode opératoire', 'P-07', 'v1.1', 'Publié', '21/08/2026'],
  ['PR-QU-001', 'Maîtrise des informations documentées', 'Procédure', 'P-08', 'v4.0', 'Publié', '11/01/2026'],
]
const mkDoc = (r: (typeof seed)[number]): Doc => {
  const [ref, title, type, proc, v, status, upd, md] = r
  return { ref, title, type, proc, v, status, upd, html: md2html(md ?? tplMd({ title, proc, v })) }
}

const LOG0: LogEntry[] = [
  { when: '11/10 · 09:42', who: 'N. Roux', what: 'a ouvert pour vérification', ref: 'PR-DT-003 v3.2', meta: 'Circuit documentaire standard · étape 2/4' },
  { when: '11/10 · 08:15', who: 'G. Martin', what: 'a soumis à validation', ref: 'PR-DT-003 v3.2', meta: 'Commentaire : ajout du gabarit NOM-EQ-v2' },
  { when: '10/10 · 17:03', who: 'G. Martin', what: 'a modifié', ref: 'PR-DT-003', meta: '12 lignes ajoutées, 3 supprimées' },
  { when: '09/10 · 11:20', who: 'A. Leroy', what: 'a créé', ref: 'PR-EX-001 v0.3', meta: 'Depuis le modèle « Procédure »' },
  { when: '08/10 · 14:51', who: 'Système', what: 'a archivé', ref: 'MO-DT-007 v1.3', meta: 'Remplacée par v1.4' },
  { when: '02/10 · 10:00', who: 'D. Morel', what: 'a approuvé et publié', ref: 'MO-DT-007 v1.4', meta: 'Signature électronique · diffusion à 48 personnes' },
  { when: '30/09 · 16:22', who: 'J. Petit', what: 'a commenté', ref: 'MO-DT-007 v1.4', meta: 'Relecture avant publication' },
]
const PUBS0: Pub[] = [
  { ref: 'MO-DT-007', title: 'Intégration des équipements en GMAO', v: 'v1.4', date: '02/10/2026', read: 41, total: 48 },
  { ref: 'FO-DT-011', title: 'Grille de complétude DOE', v: 'v2.0', date: '18/09/2026', read: 16, total: 16 },
  { ref: 'MO-EX-004', title: "Transfert du dossier à l'exploitant", v: 'v1.1', date: '21/08/2026', read: 29, total: 32 },
  { ref: 'PR-QU-001', title: 'Maîtrise des informations documentées', v: 'v4.0', date: '11/01/2026', read: 58, total: 58 },
]
const FILES0: ImpFile[] = [
  { id: 1, name: 'DOE_Lot03_CVC.pdf', size: '48,2 Mo', proc: 'P-04', md: false, p: 100, indexed: false },
  { id: 2, name: 'Nomenclature_equipements_B2.xlsx', size: '612 Ko', proc: 'P-05', md: false, p: 100, indexed: false },
  { id: 3, name: 'Procedure_mise_en_service.docx', size: '1,1 Mo', proc: 'P-06', md: true, p: 64, indexed: false },
]

export const typeOf = (n: string): [string, string] => {
  const e = (n.split('.').pop() || '').toLowerCase()
  const m: Record<string, [string, string]> = {
    pdf: ['PDF', 'Enregistrement · DOE'], doc: ['Word', 'Procédure'], docx: ['Word', 'Procédure'],
    xls: ['Excel', 'Données · nomenclature'], xlsx: ['Excel', 'Données · nomenclature'], dwg: ['Plan DWG', 'Plans de récolement'],
    png: ['Image', 'Photo de réception'], jpg: ['Image', 'Photo de réception'], jpeg: ['Image', 'Photo de réception'], md: ['Markdown', 'Mode opératoire'],
  }
  return m[e] ?? ['Fichier', 'À classer']
}
const typeToDocType = (cls: string) => (/Procédure/.test(cls) ? 'Procédure' : /Mode op/.test(cls) ? 'Mode opératoire' : 'Enregistrement')

const now = () => {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(d.getDate())}/${p(d.getMonth() + 1)} · ${p(d.getHours())}:${p(d.getMinutes())}`
}

type Ctx = {
  docs: Doc[]; sel: string | null; log: LogEntry[]; pubs: Pub[]; files: ImpFile[]
  select: (ref: string) => void
  newDoc: () => void
  saveDoc: (ref: string, patch: Partial<Doc>) => void
  submit: (ref: string) => void
  remind: (ref: string) => string
  addFiles: (list: File[]) => void
  setFile: (id: number, patch: Partial<ImpFile>) => void
  classify: () => number
}
const C = createContext<Ctx>(null as unknown as Ctx)
export const useGed = () => useContext(C)

export function GedProvider({ children }: { children: ReactNode }) {
  const [docs, setDocs] = useState<Doc[]>(() => seed.map(mkDoc))
  const [sel, setSel] = useState<string | null>('PR-DT-003')
  const [log, setLog] = useState<LogEntry[]>(LOG0)
  const [pubs, setPubs] = useState<Pub[]>(PUBS0)
  const [files, setFiles] = useState<ImpFile[]>(FILES0)
  const nid = useRef(10)
  const ncount = useRef(1)

  const addLog = (e: Omit<LogEntry, 'when'>) => setLog((l) => [{ when: now(), ...e }, ...l])

  // Progression simulée des imports
  const busy = files.some((f) => f.p < 100)
  useEffect(() => {
    if (!busy) return
    const iv = window.setInterval(() => {
      setFiles((fs) => fs.map((x) => (x.p >= 100 ? x : { ...x, p: Math.min(100, x.p + 8 + Math.round(Math.random() * 12)) })))
    }, 180)
    return () => window.clearInterval(iv)
  }, [busy])

  const saveDoc = useCallback((ref: string, patch: Partial<Doc>) => setDocs((ds) => ds.map((d) => (d.ref === ref ? { ...d, ...patch } : d))), [])

  const value = useMemo<Ctx>(() => ({
    docs, sel, log, pubs, files,
    select: setSel,
    newDoc: () => {
      const ref = `NOUV-${String(ncount.current++).padStart(3, '0')}`
      const d: Doc = { ref, title: 'Document sans titre', type: 'Procédure', proc: 'P-04', v: 'v0.1', status: 'Brouillon', upd: "Aujourd'hui", html: md2html('# Document sans titre\n\nCommencez à écrire…\n') }
      setDocs((ds) => [d, ...ds])
      setSel(ref)
      addLog({ who: 'G. Martin', what: 'a créé', ref: `${ref} v0.1`, meta: 'Document Markdown vierge' })
    },
    saveDoc,
    submit: (ref) => {
      const d = docs.find((x) => x.ref === ref)
      saveDoc(ref, { status: 'En validation' })
      addLog({ who: 'G. Martin', what: 'a soumis à validation', ref: `${ref} ${d?.v ?? ''}`, meta: 'Circuit documentaire standard · étape 1/4' })
    },
    remind: (ref) => {
      const p = pubs.find((x) => x.ref === ref)
      if (!p) return ''
      if (p.read >= p.total) return 'Tous les destinataires ont accusé lecture'
      addLog({ who: 'Système', what: 'a relancé', ref: `${p.ref} ${p.v}`, meta: `${p.total - p.read} accusés de lecture manquants` })
      return `Relance envoyée à ${p.total - p.read} destinataires`
    },
    addFiles: (list) => {
      const nf: ImpFile[] = list.map((f) => ({
        id: nid.current++, name: f.name,
        size: f.size > 1e6 ? (f.size / 1e6).toFixed(1).replace('.', ',') + ' Mo' : Math.max(1, Math.round(f.size / 1e3)) + ' Ko',
        proc: 'P-04', md: /docx?$/i.test(f.name), p: 0, indexed: false,
      }))
      if (nf.length) setFiles((fs) => [...nf, ...fs])
    },
    setFile: (id, patch) => setFiles((fs) => fs.map((f) => (f.id === id ? { ...f, ...patch } : f))),
    classify: () => {
      const todo = files.filter((f) => !f.indexed && f.p >= 100)
      const nd: Doc[] = todo.map((f, i) => {
        const [, cls] = typeOf(f.name)
        const title = f.name.replace(/\.[^.]+$/, '').replace(/_/g, ' ')
        const ref = `IMP-${String(docs.length + i + 1).padStart(3, '0')}`
        return { ref, title, type: typeToDocType(cls), proc: f.proc, v: 'v0.1', status: 'Brouillon', upd: "Aujourd'hui", html: md2html(tplMd({ title, proc: f.proc, v: 'v0.1' })) }
      })
      setDocs((ds) => [...nd, ...ds])
      setFiles((fs) => fs.map((f) => (todo.includes(f) ? { ...f, indexed: true } : f)))
      nd.forEach((d) => addLog({ who: 'G. Martin', what: 'a importé', ref: `${d.ref} v0.1`, meta: 'Indexation plein texte et classement automatique' }))
      return todo.length
    },
  }), [docs, sel, log, pubs, files, saveDoc])
  return <C.Provider value={value}>{children}</C.Provider>
}
