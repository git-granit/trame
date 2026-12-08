import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ACTIONS0, ANS0, defaultWhys, NCS0, PARTIES0, PLAN0, PH, QS, RISKS0, today,
  type Action, type ActType, type Answer, type Gravite, type Nc, type NcStatut, type Party, type PlanItem, type Risk,
} from './data'

type NewNc = { t: string; o: string; p: string; g: Gravite; auto: boolean }
type NewAction = { title: string; type: ActType; origin: string; clause: string; owner: string; due: string }
type Detail = null | 'nc' | 'r'

type Ctx = {
  ncs: Nc[]; actions: Action[]; risks: Risk[]; parties: Party[]; plan: PlanItem[]
  ans: Record<string, Answer>; chap: number; tasks: Record<string, boolean>; signed: Record<string, string>
  aSel: string | null; ncSel: string; rSel: string; detail: Detail; rep: string; rf: string | null
  setASel: (id: string | null) => void
  setChap: (n: number) => void
  setRep: (id: string) => void
  setRf: (k: string | null) => void
  setAns: (k: string, v: Answer) => void
  setWhy: (id: string, i: number, t: string) => void
  toggleTask: (key: string, current: boolean) => void
  addNc: (n: NewNc) => { ref: string; aid: string }
  addAction: (a: NewAction) => string
  advance: (id: string) => string
  addRisk: (r: { kind: 'r' | 'o'; t: string; p: string; pr: number; g: number; tr: string }) => string
  reassess: (ref: string, pr: number, g: number) => void
  addParty: (p: Omit<Party, 'short' | 'r'>) => void
  addAudit: (a: { n: string; st: number; w: number }) => string
  generateNcs: () => number
  sign: (id: string) => void
  openNc: (ref: string) => void
  openAction: (id: string) => void
  openRisk: (ref: string) => void
  back: () => void
  goExt: (path: string) => void
}
const C = createContext<Ctx>(null as unknown as Ctx)
export const useQual = () => useContext(C)

const numOf = (s: string) => parseInt(s.replace(/\D+/g, '').replace(/^2026/, ''), 10) || 0

export function QualProvider({ tab, children }: { tab: string; children: ReactNode }) {
  const nav = useNavigate()
  const [ncs, setNcs] = useState<Nc[]>(NCS0)
  const [actions, setActions] = useState<Action[]>(ACTIONS0)
  const [risks, setRisks] = useState<Risk[]>(RISKS0)
  const [parties, setParties] = useState<Party[]>(PARTIES0)
  const [plan, setPlan] = useState<PlanItem[]>(PLAN0)
  const [ans, setAnsS] = useState<Record<string, Answer>>(ANS0)
  const [genKeys, setGenKeys] = useState<string[]>([])
  const [chap, setChap] = useState(7)
  const [tasks, setTasks] = useState<Record<string, boolean>>({})
  const [signed, setSigned] = useState<Record<string, string>>({})
  const [aSel, setASel] = useState<string | null>('AC-027')
  const [ncSel, setNcSel] = useState('NC-2026-014')
  const [rSel, setRSel] = useState('R-06')
  const [detail, setDetail] = useState<Detail>(null)
  const [rep, setRep] = useState('A-07')
  const [rf, setRf] = useState<string | null>(null)

  // La fiche détail se referme quand on change d'onglet, sauf navigation interne volontaire
  const keep = useRef(false)
  const curTab = useRef(tab)
  useEffect(() => {
    curTab.current = tab
    if (keep.current) keep.current = false
    else setDetail(null)
  }, [tab])
  const goTab = (t: string) => {
    if (t !== curTab.current) { keep.current = true; nav('/qual/' + t) }
  }

  const nextAction = (list: Action[]) => 'AC-0' + (Math.max(...list.map((a) => numOf(a.id))) + 1)
  const nextNc = (list: Nc[]) => 'NC-2026-0' + String(Math.max(...list.map((n) => parseInt(n.ref.slice(8), 10))) + 1).padStart(2, '0')
  const dueIn = (days: number) => {
    const d = new Date(); d.setDate(d.getDate() + days)
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`
  }

  const buildNc = (cur: { ncs: Nc[]; actions: Action[] }, n: NewNc, clause = '10.2') => {
    const ref = nextNc(cur.ncs)
    const aid = n.auto ? nextAction(cur.actions) : '—'
    const nc: Nc = { ref, t: n.t || 'Non-conformité sans titre', o: n.o, p: n.p, g: n.g, a: aid, s: n.auto ? 'Action en cours' : 'À analyser', d: today().short }
    const act: Action | null = n.auto ? { id: aid, title: `Traiter ${ref} : ${nc.t}`, type: 'Corrective', origin: ref, clause, owner: 'N. Roux', due: dueIn(30), ph: 0, prog: 0, late: false } : null
    return { nc, act }
  }

  const addNc: Ctx['addNc'] = (n) => {
    const { nc, act } = buildNc({ ncs, actions }, n)
    setNcs([nc, ...ncs])
    if (act) setActions([act, ...actions])
    return { ref: nc.ref, aid: nc.a }
  }

  const addAction: Ctx['addAction'] = (a) => {
    const id = nextAction(actions)
    setActions([{ id, ...a, ph: 0, prog: 0, late: false }, ...actions])
    setASel(id)
    return id
  }

  const advance: Ctx['advance'] = (id) => {
    const a = actions.find((x) => x.id === id)
    if (!a) return ''
    const setNcOf = (s: NcStatut) => setNcs((l) => l.map((n) => (n.ref === a.origin ? { ...n, s } : n)))
    if (a.ph < 3) {
      const ph = (a.ph + 1) as 1 | 2 | 3
      setActions((l) => l.map((x) => (x.id === id ? { ...x, ph, prog: ph === 1 ? 10 : 100, late: ph === 3 ? false : x.late } : x)))
      if (ph === 2) setNcOf('En vérification')
      return `${id} → ${PH[ph][1]}`
    }
    setActions((l) => l.filter((x) => x.id !== id))
    setASel(null)
    setNcOf('Clôturée')
    return `${id} clôturée et archivée`
  }

  const addRisk: Ctx['addRisk'] = (r) => {
    const pre = r.kind === 'o' ? 'O-' : 'R-'
    const n = Math.max(0, ...risks.filter((x) => x.kind === r.kind).map((x) => parseInt(x.ref.slice(2), 10))) + 1
    const ref = pre + String(n).padStart(2, '0')
    setRisks([...risks, { ref, ...r, act: '—', hist: [{ d: today().month, v: r.pr * r.g }] }])
    return ref
  }
  const reassess: Ctx['reassess'] = (ref, pr, g) =>
    setRisks((l) => l.map((r) => {
      if (r.ref !== ref) return r
      const d = today().month
      const last = r.hist[r.hist.length - 1]
      const hist = last && last.d === d ? [...r.hist.slice(0, -1), { d, v: pr * g }] : [...r.hist, { d, v: pr * g }]
      return { ...r, pr, g, hist }
    }))

  const addParty: Ctx['addParty'] = (p) => {
    const short = p.n.split(/\s+/).filter((w) => w.length > 2)[0]?.slice(0, 5) ?? p.n.slice(0, 4)
    setParties([...parties, { ...p, short, r: today().short }])
  }

  const addAudit: Ctx['addAudit'] = ({ n, st, w }) => {
    const num = Math.max(...plan.filter((p) => /^A-\d+$/.test(p.id)).map((p) => parseInt(p.id.slice(2), 10))) + 1
    const id = 'A-' + String(num).padStart(2, '0')
    setPlan([...plan, { id, n: `${id} ${n}`, st, w, k: 'p' }])
    return id
  }

  const generateNcs: Ctx['generateNcs'] = () => {
    const fresh = Object.entries(ans).filter(([k, v]) => v === 'NC' && !genKeys.includes(k))
    let cur = { ncs, actions }
    for (const [k] of fresh) {
      const [ch, idx] = k.split('-').map(Number)
      const q = QS[ch][idx]
      const { nc, act } = buildNc(cur, { t: `§ ${q[0]} — ${q[1].replace(/ \?$/, '').replace(/^Les? /, '').replace(/^La /, '')} : écart constaté`, o: 'Audit interne A-08', p: 'P-04', g: 'Mineure', auto: true }, q[0])
      cur = { ncs: [nc, ...cur.ncs], actions: act ? [act, ...cur.actions] : cur.actions }
    }
    if (fresh.length) {
      setNcs(cur.ncs); setActions(cur.actions); setGenKeys([...genKeys, ...fresh.map(([k]) => k)])
    }
    return fresh.length
  }

  const value: Ctx = {
    ncs, actions, risks, parties, plan, ans, chap, tasks, signed, aSel, ncSel, rSel, detail, rep, rf,
    setASel, setChap, setRep, setRf,
    setAns: (k, v) => setAnsS((a) => ({ ...a, [k]: v })),
    setWhy: (id, i, t) => setActions((l) => l.map((a) => {
      if (a.id !== id) return a
      const w = [...(a.whys ?? defaultWhys(a))]
      w[i] = t
      return { ...a, whys: w }
    })),
    toggleTask: (key, current) => setTasks((t) => ({ ...t, [key]: !current })),
    addNc, addAction, advance, addRisk, reassess, addParty, addAudit, generateNcs,
    sign: (id) => setSigned((s) => ({ ...s, [id]: today().full })),
    openNc: (ref) => { setNcSel(ref); setDetail('nc'); goTab('nc') },
    openAction: (id) => { setASel(id); setDetail(null); goTab('actions') },
    openRisk: (ref) => { setRSel(ref); setDetail('r'); goTab('risques') },
    back: () => setDetail(null),
    goExt: useCallback((p: string) => nav(p), [nav]),
  }
  return <C.Provider value={value}>{children}</C.Provider>
}
