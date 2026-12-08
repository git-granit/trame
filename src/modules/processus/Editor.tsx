import { createContext, useCallback, useContext, useMemo, useRef, useState, type DragEvent } from 'react'
import {
  Background, BaseEdge, ConnectionMode, Controls, EdgeLabelRenderer, Handle, MarkerType, Position, ReactFlow, ReactFlowProvider,
  applyEdgeChanges, applyNodeChanges, reconnectEdge, getBezierPath, getSmoothStepPath, useReactFlow,
  type Connection, type Edge, type EdgeChange, type EdgeProps, type Node, type NodeChange, type NodeProps,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import '../../styles/lane.css'
import { ChevronDown, ChevronUp, HelpCircle, Maximize2, Plus, Trash2, X } from 'lucide-react'
import { useToast } from '../../ui'
import type { Diagram } from './data'
import { DEF, DIM, DOCS, KIND, LH, LW, mk, mkEdge, yFor, type Kind, type NData, type TNode } from './data'
import { useProc } from './store'
import Boards from './Boards'
import Guide from './Guide'

const LANE_W = 2000

// ───────── contexte d'édition partagé avec les nœuds / arêtes personnalisés
type EdCtx = {
  connector: 'step' | 'curve'
  hoverEdge: string | null
  lanes: string[]
  insert: (edgeId: string) => void
  renameLane: (i: number, name: string) => void
  moveLane: (i: number, dir: -1 | 1) => void
  deleteLane: (i: number) => void
  laneEmpty: (i: number) => boolean
}
const Ed = createContext<EdCtx>(null as unknown as EdCtx)

function LaneNode({ data }: NodeProps) {
  const ed = useContext(Ed)
  const i = (data as { index: number }).index
  return (
    <div className="lane">
      <div className="lane-label nodrag nopan">
        <textarea rows={3} value={ed.lanes[i] ?? ''} onChange={(e) => ed.renameLane(i, e.target.value)} aria-label={`Couloir ${i + 1}`} />
        <div className="lane-tools">
          <button title="Monter" disabled={i === 0} onClick={() => ed.moveLane(i, -1)}><ChevronUp size={12} /></button>
          <button title="Descendre" disabled={i === ed.lanes.length - 1} onClick={() => ed.moveLane(i, 1)}><ChevronDown size={12} /></button>
          <button title="Supprimer le couloir" disabled={ed.lanes.length <= 1} onClick={() => ed.deleteLane(i)}><X size={12} /></button>
        </div>
      </div>
    </div>
  )
}

function TrameNode({ data, selected }: NodeProps) {
  const d = data as NData
  const [w, h] = DIM[d.kind]
  const common = { width: w, height: h }
  const hs = (
    <>
      <Handle id="l" type="source" position={Position.Left} />
      <Handle id="r" type="source" position={Position.Right} />
      <Handle id="t" type="source" position={Position.Top} />
      <Handle id="b" type="source" position={Position.Bottom} />
    </>
  )
  if (d.kind === 'decision')
    return (
      <div style={{ ...common, position: 'relative' }}>
        <svg width={w} height={h} style={{ position: 'absolute', inset: 0 }}>
          <polygon points={`${w / 2},2 ${w - 2},${h / 2} ${w / 2},${h - 2} 2,${h / 2}`} fill="var(--color-bg)" stroke={selected ? 'var(--color-accent)' : 'var(--color-text)'} strokeWidth={2} />
        </svg>
        <div className="tnode" style={{ ...common, position: 'relative', background: 'transparent', fontSize: 11 }}>{d.label}</div>
        {hs}
      </div>
    )
  if (d.kind === 'start' || d.kind === 'end')
    return (
      <div style={{ ...common, position: 'relative' }}>
        <div className={'tnode' + (selected ? ' sel' : '')} style={{ ...common, background: 'var(--color-accent)', border: '2px solid var(--color-accent)', color: '#fff' }}>{d.kind === 'start' ? '▶' : '■'}</div>
        <div style={{ position: 'absolute', top: h + 4, left: -46, width: w + 92, textAlign: 'center', fontSize: 12, fontWeight: 600 }}>{d.label}</div>
        {hs}
      </div>
    )
  const border = d.kind === 'doc' ? '2px dashed var(--color-text)' : d.kind === 'system' ? '4px double var(--color-text)' : '2px solid var(--color-text)'
  return (
    <div className={'tnode' + (selected ? ' sel' : '')} style={{ ...common, border }}>
      <div>{d.label}{d.duree && <small>{d.duree}</small>}</div>
      {hs}
    </div>
  )
}

function TrameEdge(p: EdgeProps) {
  const ed = useContext(Ed)
  const args = { sourceX: p.sourceX, sourceY: p.sourceY, targetX: p.targetX, targetY: p.targetY, sourcePosition: p.sourcePosition, targetPosition: p.targetPosition }
  const [path, lx, ly] = ed.connector === 'curve' ? getBezierPath(args) : getSmoothStepPath({ ...args, borderRadius: 0 })
  const label = (p.data as { label?: string } | undefined)?.label
  return (
    <>
      <BaseEdge path={path} markerEnd={p.markerEnd} style={{ stroke: p.selected || ed.hoverEdge === p.id ? 'var(--color-accent)' : 'var(--color-text)', strokeWidth: ed.hoverEdge === p.id ? 3 : 2 }} />
      <EdgeLabelRenderer>
        <div className="nodrag nopan edge-wrap" style={{ position: 'absolute', transform: `translate(-50%,-50%) translate(${lx}px,${ly}px)`, pointerEvents: 'all', display: 'flex', gap: 4 }}>
          {label && <span className="edge-label">{label}</span>}
          <button className="edge-plus" title="Insérer une étape" onClick={() => ed.insert(p.id)}>+</button>
        </div>
      </EdgeLabelRenderer>
    </>
  )
}

const nodeTypes = { trame: TrameNode, lane: LaneNode }
const edgeTypes = { trame: TrameEdge }

// choix des poignées selon la position relative
function handles(a: TNode, b: TNode) {
  const [aw] = DIM[a.data.kind]
  if (b.position.x >= a.position.x + aw) return { sourceHandle: 'r', targetHandle: 'l' }
  if (b.position.y < a.position.y) return { sourceHandle: 't', targetHandle: 'b' }
  return { sourceHandle: 'b', targetHandle: 't' }
}

// insère un nœud (nouveau ou existant) au milieu d'une flèche : la flèche se scinde en deux
function spliceInto(d: Diagram, edgeId: string, n: TNode, existing: boolean): Diagram {
  const e = d.edges.find((x) => x.id === edgeId)
  const a = d.nodes.find((x) => x.id === e?.source), b = d.nodes.find((x) => x.id === e?.target)
  if (!e || !a || !b || n.id === a.id || n.id === b.id) return d
  const nodes = existing ? d.nodes.map((x) => (x.id === n.id ? n : x)) : [...d.nodes, n]
  const label = (e.data as { label?: string } | undefined)?.label ?? ''
  const e1 = { ...mkEdge(a.id, n.id), ...handles(a, n) }
  const e2 = { ...mkEdge(n.id, b.id, label), ...handles(n, b) }
  return { ...d, nodes, edges: [...d.edges.filter((x) => x.id !== edgeId), e1, e2] }
}
// identifiant de la flèche située sous un point de l'écran (null si aucune)
function edgeAt(x: number, y: number): string | null {
  for (const el of document.elementsFromPoint(x, y)) {
    const g = el.closest('.react-flow__edge')
    if (g) return g.getAttribute('data-id')
  }
  return null
}

// ───────── éditeur
function Canvas() {
  const { diagram, setDiagram } = useProc()
  const notify = useToast()
  const rf = useReactFlow()
  const [sel, setSel] = useState<string | null>(null)
  const [selEdge, setSelEdge] = useState<string | null>(null)
  const [hoverEdge, setHoverEdge] = useState<string | null>(null)
  const [linking, setLinking] = useState(false)
  const [guide, setGuide] = useState(false)
  const [fmt, setFmt] = useState('Swimlane')
  const [grid, setGrid] = useState(true)
  const [connector, setConnector] = useState<'step' | 'curve'>('step')
  const wrap = useRef<HTMLDivElement>(null)
  const idc = useRef(100)
  const { nodes, edges, lanes } = diagram

  const laneNodes: Node[] = useMemo(
    () => lanes.map((_, i) => ({ id: `lane-${i}`, type: 'lane', position: { x: 0, y: i * LH }, data: { index: i }, draggable: false, selectable: false, connectable: false, focusable: false, zIndex: -1, style: { width: LANE_W, height: LH } })),
    [lanes.length], // eslint-disable-line react-hooks/exhaustive-deps
  )
  const allNodes = useMemo(() => [...laneNodes, ...nodes], [laneNodes, nodes])
  const styledEdges = useMemo(
    () =>
      edges.map((e) => {
        const a = nodes.find((n) => n.id === e.source), b = nodes.find((n) => n.id === e.target)
        const h = !e.sourceHandle && a && b ? handles(a, b) : {}
        return { ...e, ...h, markerEnd: { type: MarkerType.ArrowClosed, color: '#201e1d' } }
      }),
    [edges, nodes],
  )

  const onNodesChange = useCallback((ch: NodeChange[]) => {
    const real = ch.filter((c) => !('id' in c && c.id.startsWith('lane-')))
    if (!real.length) return
    setDiagram((d) => ({ ...d, nodes: applyNodeChanges(real, d.nodes as Node[]) as TNode[] }))
  }, [setDiagram])
  const onEdgesChange = useCallback((ch: EdgeChange[]) => setDiagram((d) => ({ ...d, edges: applyEdgeChanges(ch, d.edges) })), [setDiagram])
  const onReconnect = useCallback((old: Edge, c: Connection) => {
    setDiagram((d) => ({ ...d, edges: reconnectEdge(old, c, d.edges, { shouldReplaceId: false }) }))
  }, [setDiagram])
  const onConnect = useCallback((c: Connection) => {
    if (!c.source || !c.target || c.source === c.target) return
    setDiagram((d) => ({ ...d, edges: [...d.edges, { ...mkEdge(c.source!, c.target!), sourceHandle: c.sourceHandle, targetHandle: c.targetHandle }] }))
  }, [setDiagram])

  const snap = (n: TNode): TNode => {
    const h = DIM[n.data.kind][1]
    const lane = Math.max(0, Math.min(lanes.length - 1, Math.floor((n.position.y + h / 2) / LH)))
    return { ...n, position: { x: Math.max(LW + 10, n.position.x), y: yFor(lane, n.data.kind) }, data: { ...n.data, lane } }
  }
  const unlinked = (id: string) => !edges.some((e) => e.source === id || e.target === id)
  const pt = (ev: MouseEvent | TouchEvent) => ('changedTouches' in ev ? ev.changedTouches[0] : ev)
  const onNodeDrag = (ev: MouseEvent | TouchEvent, node: Node) => setHoverEdge(unlinked(node.id) ? edgeAt(pt(ev).clientX, pt(ev).clientY) : null)
  const onNodeDragStop = (ev: MouseEvent | TouchEvent, node: Node) => {
    const hit = unlinked(node.id) ? edgeAt(pt(ev).clientX, pt(ev).clientY) : null
    setHoverEdge(null)
    setDiagram((d) => {
      const cur = d.nodes.find((n) => n.id === node.id)
      if (!cur) return d
      const moved = snap({ ...cur, position: node.position })
      return hit ? spliceInto(d, hit, moved, true) : { ...d, nodes: d.nodes.map((n) => (n.id === node.id ? moved : n)) }
    })
    if (hit) setSelEdge(null)
  }

  const addNode = (kind: Kind, at?: { x: number; y: number }, edgeId?: string | null) => {
    const id = 'x' + idc.current++
    const target = edgeId ?? (at ? null : selEdge)
    const edge = target ? edges.find((e) => e.id === target) : undefined
    const a = edge && nodes.find((n) => n.id === edge.source), b = edge && nodes.find((n) => n.id === edge.target)
    let lane: number, x: number
    if (at) {
      lane = Math.max(0, Math.min(lanes.length - 1, Math.floor(at.y / LH)))
      x = Math.max(LW + 10, at.x - DIM[kind][0] / 2)
    } else if (a && b) {
      lane = a.data.lane
      x = Math.max(LW + 10, (a.position.x + DIM[a.data.kind][0] / 2 + b.position.x + DIM[b.data.kind][0] / 2) / 2 - DIM[kind][0] / 2)
    } else {
      lane = nodes.find((n) => n.id === sel)?.data.lane ?? 0
      x = Math.max(LW + 30, ...nodes.map((n) => n.position.x + DIM[n.data.kind][0] + 56))
    }
    const n = mk(id, kind, lane, x, DEF[kind])
    if (edge) setDiagram((d) => spliceInto(d, edge.id, n, false))
    else setDiagram((d) => ({ ...d, nodes: [...d.nodes, n] }))
    setSelEdge(null)
    setSel(id)
  }
  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    const kind = e.dataTransfer.getData('application/trame-kind') as Kind
    setHoverEdge(null)
    if (kind) addNode(kind, rf.screenToFlowPosition({ x: e.clientX, y: e.clientY }), edgeAt(e.clientX, e.clientY))
  }

  const update = (id: string, patch: Partial<NData>) =>
    setDiagram((d) => ({
      ...d,
      nodes: d.nodes.map((n) => {
        if (n.id !== id) return n
        const data = { ...n.data, ...patch }
        return { ...n, data, position: { ...n.position, y: yFor(data.lane, data.kind) } }
      }),
    }))
  const del = (id: string) => { setDiagram((d) => ({ ...d, nodes: d.nodes.filter((n) => n.id !== id), edges: d.edges.filter((e) => e.source !== id && e.target !== id) })); setSel(null) }

  const ctx: EdCtx = {
    connector, lanes,
    hoverEdge,
    insert: (edgeId) => addNode('task', undefined, edgeId),
    renameLane: (i, name) => setDiagram((d) => ({ ...d, lanes: d.lanes.map((l, k) => (k === i ? name : l)) })),
    moveLane: (i, dir) => setDiagram((d) => {
      const j = i + dir
      const ls = [...d.lanes];[ls[i], ls[j]] = [ls[j], ls[i]]
      const nodes = d.nodes.map((n) => { const l = n.data.lane === i ? j : n.data.lane === j ? i : n.data.lane; return { ...n, position: { ...n.position, y: yFor(l, n.data.kind) }, data: { ...n.data, lane: l } } })
      return { ...d, lanes: ls, nodes }
    }),
    deleteLane: (i) => {
      const count = nodes.filter((n) => n.data.lane === i).length
      if (count && !window.confirm(`Supprimer ce couloir et les ${count} forme(s) qu'il contient ?`)) return
      setDiagram((d) => {
        const gone = new Set(d.nodes.filter((n) => n.data.lane === i).map((n) => n.id))
        return {
          ...d,
          lanes: d.lanes.filter((_, k) => k !== i),
          nodes: d.nodes.filter((n) => !gone.has(n.id)).map((n) => { const l = n.data.lane > i ? n.data.lane - 1 : n.data.lane; return { ...n, position: { ...n.position, y: yFor(l, n.data.kind) }, data: { ...n.data, lane: l } } }),
          edges: d.edges.filter((e) => !gone.has(e.source) && !gone.has(e.target)),
        }
      })
      setSel(null)
    },
    laneEmpty: (i) => !nodes.some((n) => n.data.lane === i),
  }
  const addLane = () => setDiagram((d) => ({ ...d, lanes: [...d.lanes, `Acteur ${d.lanes.length + 1}`] }))
  const fullscreen = () => { if (document.fullscreenElement) document.exitFullscreen(); else wrap.current?.requestFullscreen() }

  const node = nodes.find((n) => n.id === sel)
  const edgeSel = selEdge ? edges.find((e) => e.id === selEdge) : undefined

  return (
    <Ed.Provider value={ctx}>
      <div ref={wrap} style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--color-bg)', padding: fullscreenPad() }}>
        <div className="ed-bar">
          <input className="input" style={{ flex: '1 1 420px', minWidth: 300, maxWidth: 640, fontWeight: 700, textOverflow: 'ellipsis' }} title={diagram.title} value={diagram.title} onChange={(e) => setDiagram((d) => ({ ...d, title: e.target.value }))} aria-label="Titre du processus" />
          <div className="seg">
            {['Swimlane', 'SIPOC', 'Turtle', 'Bowtie'].map((f) => <label key={f} className="seg-opt"><input type="radio" name="fmt" checked={fmt === f} onChange={() => setFmt(f)} />{f}</label>)}
          </div>
          {fmt === 'Swimlane' && (
            <>
              <label className="row" style={{ fontSize: 13 }}><input type="checkbox" checked={grid} onChange={(e) => setGrid(e.target.checked)} /> Grille</label>
              <select className="select" value={connector} onChange={(e) => setConnector(e.target.value as 'step' | 'curve')} aria-label="Connecteurs">
                <option value="step">Connecteurs droits</option>
                <option value="curve">Connecteurs courbes</option>
              </select>
              <button className="btn btn-secondary" onClick={addLane}><Plus size={16} /> Couloir</button>
            </>
          )}
          <div style={{ flex: 1 }} />
          <button className="btn btn-ghost" onClick={() => setGuide(true)}><HelpCircle size={16} /> Mode d'emploi</button>
          <button className="btn btn-secondary btn-icon" onClick={fullscreen} aria-label="Plein écran" title="Plein écran (Échap pour quitter)"><Maximize2 size={16} /></button>
          <button className="btn btn-secondary" onClick={() => notify('Processus enregistré (en mémoire)')}>Enregistrer</button>
          <button className="btn btn-primary" onClick={() => notify('Soumis au circuit de validation (simulé)')}>Soumettre</button>
        </div>

        {fmt !== 'Swimlane' ? (
          <div className="ed-body" style={{ gridTemplateColumns: '1fr' }}><Boards fmt={fmt} steps={nodes.filter((n) => n.data.kind !== 'start' && n.data.kind !== 'end').map((n) => n.data.label)} /></div>
        ) : (
          <div className="ed-body">
            <div className="palette">
              <div className="kicker">Palette</div>
              {(Object.keys(KIND) as Kind[]).map((k) => (
                <button key={k} draggable onDragStart={(e) => e.dataTransfer.setData('application/trame-kind', k)} onClick={() => addNode(k)}>
                  <span style={{ width: 14, height: 14, flex: 'none', border: k === 'doc' ? '2px dashed' : k === 'system' ? '4px double' : '2px solid', background: k === 'start' || k === 'end' ? 'var(--color-accent)' : 'transparent', transform: k === 'decision' ? 'rotate(45deg) scale(.8)' : undefined }} />
                  {KIND[k]}
                </button>
              ))}
              <div className="text-muted" style={{ fontSize: 11 }}>Glisser-déposer sur un couloir, ou cliquer pour ajouter.</div>
            </div>
            <div className={'canvas' + (linking ? ' linking' : '')} onDragOver={(e) => { e.preventDefault(); setHoverEdge(edgeAt(e.clientX, e.clientY)) }} onDragLeave={() => setHoverEdge(null)} onDrop={onDrop}>
              <ReactFlow
                nodes={allNodes} edges={styledEdges} nodeTypes={nodeTypes} edgeTypes={edgeTypes}
                onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnect} onReconnect={onReconnect} edgesReconnectable reconnectRadius={8}
                onConnectStart={() => setLinking(true)} onConnectEnd={() => setLinking(false)} onReconnectStart={() => setLinking(true)} onReconnectEnd={() => setLinking(false)} onNodeDragStop={onNodeDragStop}
                onNodeClick={(_, n) => { setSelEdge(null); setSel(n.id.startsWith('lane-') ? null : n.id) }} onEdgeClick={(_, e) => { setSel(null); setSelEdge(e.id) }} onPaneClick={() => { setSel(null); setSelEdge(null) }} onNodeDrag={onNodeDrag}
                connectionMode={ConnectionMode.Loose} deleteKeyCode={['Backspace', 'Delete']}
                defaultViewport={{ x: 10, y: 10, zoom: 0.75 }} minZoom={0.3} maxZoom={2} proOptions={{ hideAttribution: true }}
                onInit={(inst) => { void inst }}
              >
                {grid && <Background gap={20} color="var(--color-neutral-300)" />}
                <Controls showInteractive={false} />
              </ReactFlow>
            </div>
            <div className="props">
              {!node && edgeSel ? (
                <>
                  <div><label>Type</label><span className="tag tag-accent">Flèche</span></div>
                  <div className="text-muted" style={{ fontSize: 12 }}>
                    {nodes.find((n) => n.id === edgeSel.source)?.data.label} → {nodes.find((n) => n.id === edgeSel.target)?.data.label}
                  </div>
                  <div><label>Étiquette</label>
                    <input className="input" value={(edgeSel.data as { label?: string } | undefined)?.label ?? ''} placeholder="ex. Oui / Non"
                      onChange={(e) => setDiagram((d) => ({ ...d, edges: d.edges.map((x) => (x.id === edgeSel.id ? { ...x, data: { ...x.data, label: e.target.value } } : x)) }))} />
                  </div>
                  <button className="btn btn-secondary" onClick={() => { setDiagram((d) => ({ ...d, edges: d.edges.filter((x) => x.id !== edgeSel.id) })); setSelEdge(null) }}><Trash2 size={16} /> Supprimer la flèche</button>
                </>
              ) : !node ? (
                <div className="text-muted">Sélectionnez une forme ou une flèche pour modifier ses propriétés.</div>
              ) : (
                <>
                  <div><label>Type</label><span className="tag tag-accent">{KIND[node.data.kind]}</span></div>
                  <div><label>Libellé</label><input className="input" value={node.data.label} onChange={(e) => update(node.id, { label: e.target.value })} /></div>
                  <div><label>Couloir / acteur</label>
                    <select className="select" value={node.data.lane} onChange={(e) => update(node.id, { lane: Number(e.target.value) })}>
                      {lanes.map((l, i) => <option key={i} value={i}>{l}</option>)}
                    </select>
                  </div>
                  <div><label>Durée</label><input className="input" value={node.data.duree} onChange={(e) => update(node.id, { duree: e.target.value })} placeholder="ex. 5 j" /></div>
                  <div><label>Indicateur</label><input className="input" value={node.data.kpi} onChange={(e) => update(node.id, { kpi: e.target.value })} /></div>
                  <div><label>Documents liés</label>
                    {node.data.docs.map((d) => (
                      <div key={d} className="board-item" style={{ marginBottom: 4 }}>{d}<button onClick={() => update(node.id, { docs: node.data.docs.filter((x) => x !== d) })} aria-label="Retirer"><X size={12} /></button></div>
                    ))}
                    <select className="select" value="" onChange={(e) => e.target.value && update(node.id, { docs: [...node.data.docs, e.target.value] })}>
                      <option value="">+ Ajouter depuis la GED…</option>
                      {DOCS.filter((d) => !node.data.docs.includes(d)).map((d) => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                  <div><label>Commentaires</label>
                    {node.data.comments.length === 0 && <div className="text-muted" style={{ fontSize: 12 }}>Aucun commentaire.</div>}
                    {node.data.comments.map((c, i) => <div key={i} style={{ fontSize: 12, borderLeft: '3px solid var(--color-accent)', paddingLeft: 8, marginBottom: 6 }}><b>{c.who}</b> · {c.when}<br />{c.txt}</div>)}
                  </div>
                  <button className="btn btn-secondary" onClick={() => del(node.id)}><Trash2 size={16} /> Supprimer la forme</button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
      {guide && <Guide fmt={fmt} onClose={() => setGuide(false)} onApply={setFmt} />}
    </Ed.Provider>
  )
}
const fullscreenPad = () => (document.fullscreenElement ? 16 : 0)

export default function Editor() {
  return (
    <div className="page fill" style={{ paddingBottom: 16 }}>
      <div className="page-head" style={{ marginBottom: 12 }}>
        <div><div className="kicker">Processus</div><h2>Éditeur de processus</h2></div>
      </div>
      <div style={{ flex: 1, minHeight: 0 }}>
        <ReactFlowProvider><Canvas /></ReactFlowProvider>
      </div>
    </div>
  )
}
