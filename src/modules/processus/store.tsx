import { createContext, useContext, useState, type ReactNode } from 'react'
import { DIRS, initialProcs, mk, mkEdge, sampleDiagram, type Dir, type Diagram, type Proc } from './data'

type RaciMap = Record<string, string>
type Ctx = {
  procs: Proc[]
  dirs: Dir[]
  diagram: Diagram
  raci: RaciMap
  setDiagram: (f: (d: Diagram) => Diagram) => void
  setRaci: (k: string, v: string) => void
  addProcess: (p: { title: string; dir: string; macro: string; pilote: string }) => Proc
  addDir: (name: string, code: string, ids: string[]) => void
  assign: (dirId: string, ids: string[]) => void
  loadDiagram: (d: Diagram) => void
  newDiagram: (title: string) => void
}
const C = createContext<Ctx>(null as unknown as Ctx)
export const useProc = () => useContext(C)

export function ProcProvider({ children }: { children: ReactNode }) {
  const [procs, setProcs] = useState<Proc[]>(initialProcs)
  const [dirs, setDirs] = useState<Dir[]>(DIRS)
  const [diagram, setD] = useState<Diagram>(sampleDiagram)
  const [raci, setR] = useState<RaciMap>({
    'n2|Entreprise titulaire': 'R', 'n2|Gestionnaire données techniques': 'A',
    'n3|Gestionnaire données techniques': 'R', 'n3|Qualité': 'A', 'n3|Direction technique': 'I',
    'n5|Entreprise titulaire': 'R', 'n5|Gestionnaire données techniques': 'A',
    'n6|Gestionnaire données techniques': 'A', 'n6|Exploitant / Mainteneur': 'C',
  })

  const addProcess: Ctx['addProcess'] = ({ title, dir, macro, pilote }) => {
    const nums = procs.filter((p) => p.level === 1).map((p) => parseInt(p.code.replace('P-', ''), 10))
    const code = 'P-' + String(Math.max(0, ...nums) + 1).padStart(2, '0')
    const np: Proc = { id: 'p' + Date.now(), code, title, level: 1, dir: dir || undefined, pilote: pilote || 'À désigner', version: 'v0.1', statut: 'Brouillon', revue: '—' }
    setProcs((ps) => {
      const mi = ps.findIndex((p) => p.id === macro)
      let end = mi + 1
      while (end < ps.length && ps[end].level !== 0) end++
      return [...ps.slice(0, end), np, ...ps.slice(end)]
    })
    return np
  }
  const assign = (dirId: string, ids: string[]) =>
    setProcs((ps) => ps.map((p) => (p.level === 1 ? (ids.includes(p.id) ? { ...p, dir: dirId } : p.dir === dirId ? { ...p, dir: undefined } : p) : p)))
  const addDir = (name: string, code: string, ids: string[]) => {
    const id = 'd' + Date.now()
    setDirs((d) => [...d, { id, code, name }])
    assign(id, ids)
  }
  const newDiagram = (title: string) => {
    const a = mk('a', 'start', 0, 180, 'Début'), b = mk('b', 'task', 0, 300, 'Première étape'), c = mk('c', 'end', 0, 540, 'Fin')
    setD({ title, lanes: ['Acteur 1', 'Acteur 2'], nodes: [a, b, c], edges: [mkEdge('a', 'b'), mkEdge('b', 'c')] })
  }
  return (
    <C.Provider value={{ procs, dirs, diagram, raci, setDiagram: (f) => setD(f), setRaci: (k, v) => setR((r) => ({ ...r, [k]: v })), addProcess, addDir, assign, loadDiagram: setD, newDiagram }}>
      {children}
    </C.Provider>
  )
}
