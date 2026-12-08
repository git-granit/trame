import { useState } from 'react'
import { X } from 'lucide-react'

const ink = 'var(--color-text)'
const bg = 'var(--color-bg)'

// ───────── petit composant de liste éditable (ajout en ligne, suppression)
function useLists(init: Record<string, string[]>) {
  const [lists, setLists] = useState(init)
  return {
    lists,
    add: (k: string, v: string) => setLists((l) => ({ ...l, [k]: [...(l[k] ?? []), v] })),
    del: (k: string, i: number) => setLists((l) => ({ ...l, [k]: l[k].filter((_, j) => j !== i) })),
  }
}

function AddItem({ onAdd, label = '+ Ajouter', light }: { onAdd: (v: string) => void; label?: string; light?: boolean }) {
  const [open, setOpen] = useState(false)
  const [v, setV] = useState('')
  const done = () => { if (v.trim()) onAdd(v.trim()); setV(''); setOpen(false) }
  if (!open)
    return (
      <button onClick={() => setOpen(true)} style={{ padding: 8, border: `1px dashed ${light ? 'currentColor' : 'var(--color-divider)'}`, background: 'transparent', color: light ? 'inherit' : 'var(--color-neutral-700)', fontSize: 12, fontWeight: 700, cursor: 'pointer', textAlign: 'left' }}>
        {label}
      </button>
    )
  return (
    <input autoFocus className="input" style={{ fontSize: 13 }} value={v} placeholder="Nouvel élément — Entrée pour valider" onChange={(e) => setV(e.target.value)} onBlur={done}
      onKeyDown={(e) => { if (e.key === 'Enter') done(); if (e.key === 'Escape') { setV(''); setOpen(false) } }} />
  )
}

function Item({ text, onDel, style }: { text: string; onDel?: () => void; style?: React.CSSProperties }) {
  return (
    <div style={{ display: 'flex', gap: 6, justifyContent: 'space-between', alignItems: 'flex-start', ...style }}>
      <span>{text}</span>
      {onDel && <button onClick={onDel} aria-label="Retirer" style={{ border: 0, background: 'transparent', color: 'inherit', opacity: 0.6, cursor: 'pointer', padding: 0 }}><X size={12} /></button>}
    </div>
  )
}

// ───────── SIPOC
function Sipoc({ steps }: { steps: string[] }) {
  const { lists, add, del } = useLists({
    s: ["Entreprise titulaire", "Maîtrise d'œuvre", 'Bureau de contrôle'],
    i: ['DOE (plans, notices)', 'PV de réception', 'Nomenclature équipements'],
    p: [],
    o: ['Référentiel GMAO à jour', 'Dossier technique validé', "Contrat d'exploitation"],
    c: ['Exploitant / mainteneur', 'Direction du patrimoine', 'Propriétaire'],
  })
  const cols: [string, string, string, boolean?][] = [['s', 'S', 'Fournisseurs'], ['i', 'I', 'Entrées'], ['p', 'P', 'Processus', true], ['o', 'O', 'Sorties'], ['c', 'C', 'Clients']]
  return (
    <div style={{ padding: '28px 32px', overflow: 'auto', height: '100%' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,minmax(0,1fr))', border: `2px solid ${ink}`, minWidth: 900 }}>
        {cols.map(([k, letter, name, accent]) => {
          const items = accent ? [...steps, ...lists.p] : lists[k]
          return (
            <div key={k} style={{ display: 'flex', flexDirection: 'column', borderRight: '1px solid var(--color-divider)', background: accent ? 'var(--color-accent-100)' : 'transparent' }}>
              <div style={{ padding: 14, borderBottom: `2px solid ${ink}`, display: 'flex', gap: 10, alignItems: 'baseline', background: accent ? 'var(--color-accent)' : 'transparent', color: accent ? bg : ink }}>
                <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 32, lineHeight: 1 }}>{letter}</span>
                <span style={{ fontSize: 13, fontWeight: 700 }}>{name}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 12 }}>
                {items.map((t, i) => (
                  <Item key={i} text={t} style={{ padding: 10, background: bg, border: '1px solid var(--color-divider)', fontSize: 13, fontWeight: 600 }}
                    onDel={accent ? (i >= steps.length ? () => del('p', i - steps.length) : undefined) : () => del(k, i)} />
                ))}
                <AddItem onAdd={(v) => add(k, v)} />
              </div>
            </div>
          )
        })}
      </div>
      <p style={{ margin: '14px 0 0', fontSize: 12, color: 'var(--color-neutral-700)' }}>La colonne Processus est synchronisée avec les étapes du logigramme (vue Swimlane).</p>
    </div>
  )
}

// ───────── Turtle
type Cell = { key: string; q: string; title: string; items: string[]; center?: boolean }
const TURTLE: Cell[] = [
  { key: 'm', q: 'Avec quoi ?', title: 'Moyens matériels', items: ['GMAO', 'GED Trame', 'Visionneuse DWG'] },
  { key: 'c', q: 'Qui ?', title: 'Compétences', items: ['Gestionnaire données habilité', 'Référent qualité', 'Formation gabarit nomenclature'] },
  { key: 'me', q: 'Comment ?', title: 'Méthodes', items: ['PR-DT-003', 'MO-DT-007', 'CH-DT-002 charte de nommage'] },
  { key: 'in', q: 'Entrées', title: "Données d'entrée", items: ['DOE', 'PV de réception', 'Nomenclature'] },
  { key: 'p', q: 'Processus', title: 'P-04 Collecte des données techniques', items: ['Pilote : G. Martin', 'Clauses 8.5 · 7.5'], center: true },
  { key: 'out', q: 'Sorties', title: 'Données de sortie', items: ['Référentiel GMAO', 'Dossier technique validé'] },
  { key: 'r', q: 'Risques', title: 'Risques & opportunités', items: ['R-06 Perte de données (16)', 'O-03 Contrôle automatique'] },
  { key: 'k', q: 'Combien ?', title: 'Indicateurs', items: ['Complétude DOE · 92 % / 95 %', 'Délai intégration · 21 j / 15 j'] },
  { key: 'pp', q: 'Parties prenantes', title: 'Exigences clients', items: ['Exploitants : nomenclature unique', 'Propriétaire : traçabilité'] },
]
function Turtle() {
  const { lists, add, del } = useLists(Object.fromEntries(TURTLE.map((c) => [c.key, c.items])))
  return (
    <div style={{ padding: '28px 32px', overflow: 'auto', height: '100%' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', border: `2px solid ${ink}`, maxWidth: 1100 }}>
        {TURTLE.map((c) => (
          <div key={c.key} style={{ padding: 16, border: '1px solid var(--color-divider)', background: c.center ? 'var(--color-accent)' : bg, color: c.center ? bg : ink, display: 'flex', flexDirection: 'column', gap: 8, minHeight: 150 }}>
            <div style={{ fontSize: 10, letterSpacing: '.1em', textTransform: 'uppercase', fontWeight: 800, opacity: 0.85 }}>{c.q}</div>
            <div style={{ fontSize: 16, fontWeight: 800 }}>{c.title}</div>
            {lists[c.key].map((t, i) => (
              <div key={i} style={{ fontSize: 13, display: 'flex', gap: 8 }}>
                <span style={{ width: 6, height: 6, marginTop: 7, flex: 'none', background: c.center ? bg : 'var(--color-accent)' }} />
                <Item text={t} onDel={() => del(c.key, i)} style={{ flex: 1 }} />
              </div>
            ))}
            <AddItem onAdd={(v) => add(c.key, v)} light={c.center} />
          </div>
        ))}
      </div>
    </div>
  )
}

// ───────── Bowtie
function Bowtie() {
  const { lists, add, del } = useLists({
    causes: ['Nomenclature hors gabarit', 'Import manuel des fichiers', "Doublons d'équipements"],
    prev: ['Contrôle automatique des formats', 'Charte CH-DT-002', 'Double validation qualité'],
    prot: ['Sauvegarde avant import', 'Journal de traçabilité', 'Retour arrière GMAO'],
    cons: ['Plans de maintenance erronés', "Retard du contrat d'exploitation", 'NC client'],
  })
  const col = (k: string, title: string, dark: boolean) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ fontSize: 10, letterSpacing: '.1em', textTransform: 'uppercase', fontWeight: 800, color: 'var(--color-neutral-700)' }}>{title}</div>
      {lists[k].map((t, i) => (
        <Item key={i} text={t} onDel={() => del(k, i)} style={{ padding: 10, fontSize: 12.5, fontWeight: 600, ...(dark ? { background: ink, color: bg } : { border: `2px solid ${ink}`, background: bg }) }} />
      ))}
      <AddItem onAdd={(v) => add(k, v)} />
    </div>
  )
  const link = <div style={{ height: 2, background: ink }} />
  return (
    <div style={{ padding: '28px 32px', overflow: 'auto', height: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'baseline' }}>
        <span style={{ fontSize: 13, fontWeight: 700 }}>Risque analysé :</span>
        <span className="tag tag-accent">R-06 · criticité 16</span>
        <span style={{ fontSize: 12, color: 'var(--color-neutral-700)' }}>Lié au registre Risques &amp; opportunités</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 24px 1fr 24px 1.1fr 24px 1fr 24px 1fr', alignItems: 'center', minWidth: 980 }}>
        {col('causes', 'Causes', false)}{link}{col('prev', 'Barrières préventives', true)}{link}
        <div style={{ background: 'var(--color-accent)', color: bg, padding: '22px 18px', display: 'flex', flexDirection: 'column', gap: 6, minHeight: 220, justifyContent: 'center' }}>
          <span style={{ fontSize: 10, letterSpacing: '.1em', textTransform: 'uppercase', fontWeight: 800 }}>Événement redouté</span>
          <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 20, lineHeight: 1.15 }}>Perte ou corruption des données techniques lors de l'intégration GMAO</span>
        </div>
        {link}{col('prot', 'Barrières de protection', true)}{link}{col('cons', 'Conséquences', false)}
      </div>
    </div>
  )
}

export default function Boards({ fmt, steps }: { fmt: string; steps: string[] }) {
  if (fmt === 'SIPOC') return <Sipoc steps={steps} />
  if (fmt === 'Turtle') return <Turtle />
  return <Bowtie />
}
