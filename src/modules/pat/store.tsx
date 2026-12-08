import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { BASE_COMP, OPS, PIECE_INIT, STG, type Op, type PieceState } from './data'

type Detail = { liv: boolean; eq: boolean; ct: boolean }
const NONE: Detail = { liv: false, eq: false, ct: false }

type Ctx = {
  ops: Op[]; stF: number | null; setStF: (v: number | null) => void
  opSel: string; pc: PieceState[]; setPiece: (i: number, v: PieceState) => void; comp: number
  compOf: (o: Op) => number
  advance: (id: string) => string | null
  eqQ: string; setEqQ: (v: string) => void; fam: string; setFam: (v: string) => void; eqSel: string
  ctSel: string; presta: Record<string, boolean>; togglePresta: (k: string) => void
  detail: Detail; close: (t: keyof Detail) => void
  openOp: (id: string) => void; openEq: (code: string) => void; openCt: (id: string) => void
  /** navigue vers un autre onglet en conservant (ou non) une fiche ouverte */
  jump: (path: string, open?: { op?: string; eq?: string; ct?: string }) => void
  consumeKeep: () => boolean
  clearDetail: () => void
}
const PatCtx = createContext<Ctx>(null as never)
export const usePat = () => useContext(PatCtx)

export function PatProvider({ children }: { children: ReactNode }) {
  const nav = useNavigate()
  const [ops, setOps] = useState<Op[]>(OPS)
  const [stF, setStF] = useState<number | null>(null)
  const [opSel, setOpSel] = useState('OP-2026-014')
  const [pc, setPc] = useState<PieceState[]>(PIECE_INIT)
  const [eqQ, setEqQ] = useState('')
  const [fam, setFam] = useState('Toutes')
  const [eqSel, setEqSel] = useState('JM-B2-CVC-CTA-01')
  const [ctSel, setCtSel] = useState('CT-2026-007')
  const [presta, setPresta] = useState<Record<string, boolean>>({ P1: false, P2: true, P3: true })
  const [detail, setDetail] = useState<Detail>(NONE)
  const keep = useRef(false)

  const comp = Math.round((pc.filter((v) => v === 'ok').length / pc.length) * 100)
  const compOf = useCallback((o: Op) => (o.id === 'OP-2026-014' ? comp : BASE_COMP[OPS.findIndex((x) => x.id === o.id)] ?? 0), [comp])

  const advance = (id: string) => {
    const o = ops.find((x) => x.id === id)
    if (!o || o.st >= 4) return null
    setOps((l) => l.map((x) => (x.id === id ? { ...x, st: x.st + 1, eq: x.st + 1 === 3 && !x.eq ? 40 : x.eq } : x)))
    return `${id} : étape « ${STG[o.st]} » validée`
  }

  const v = useMemo<Ctx>(() => ({
    ops, stF, setStF, opSel, pc, comp, compOf, advance,
    setPiece: (i, val) => setPc((p) => p.map((x, j) => (j === i ? val : x))),
    eqQ, setEqQ, fam, setFam, eqSel, ctSel, presta,
    togglePresta: (k) => setPresta((p) => ({ ...p, [k]: !p[k] })),
    detail, close: (t) => setDetail((d) => ({ ...d, [t]: false })),
    openOp: (id) => { setOpSel(id); setDetail((d) => ({ ...d, liv: true })) },
    openEq: (code) => { setEqSel(code); setDetail((d) => ({ ...d, eq: true })) },
    openCt: (id) => { setCtSel(id); setDetail((d) => ({ ...d, ct: true })) },
    jump: (path, open) => {
      if (open) {
        keep.current = true
        if (open.op) { setOpSel(open.op); setDetail((d) => ({ ...d, liv: true })) }
        if (open.eq) { setEqSel(open.eq); setDetail((d) => ({ ...d, eq: true })) }
        if (open.ct) { setCtSel(open.ct); setDetail((d) => ({ ...d, ct: true })) }
      }
      nav(path)
    },
    consumeKeep: () => { const k = keep.current; keep.current = false; return k },
    clearDetail: () => setDetail(NONE),
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [ops, stF, opSel, pc, comp, compOf, eqQ, fam, eqSel, ctSel, presta, detail, nav]) // advance dépend de ops
  return <PatCtx.Provider value={v}>{children}</PatCtx.Provider>
}
