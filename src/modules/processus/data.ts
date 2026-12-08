import type { Edge, Node } from '@xyflow/react'

export type Kind = 'task' | 'system' | 'doc' | 'decision' | 'start' | 'end'
export type Comment = { who: string; when: string; txt: string }
export type NData = { kind: Kind; lane: number; label: string; duree: string; kpi: string; docs: string[]; comments: Comment[]; [k: string]: unknown }
export type TNode = Node<NData>
export type Diagram = { title: string; lanes: string[]; nodes: TNode[]; edges: Edge[] }

export const LH = 130
export const LW = 150
export const DIM: Record<Kind, [number, number]> = { task: [168, 60], system: [168, 60], doc: [168, 60], decision: [76, 76], start: [48, 48], end: [48, 48] }
export const KIND: Record<Kind, string> = { task: 'Étape', system: 'Système', doc: 'Document', decision: 'Décision', start: 'Début', end: 'Fin' }
export const DEF: Record<Kind, string> = { task: 'Nouvelle étape', system: 'Système / outil', doc: 'Document produit', decision: 'Condition ?', start: 'Début', end: 'Fin' }
export const LANES = ['Entreprise titulaire', 'Gestionnaire données techniques', 'Qualité', 'Exploitant / Mainteneur']
export const ROLES = [...LANES, 'Direction technique']
export const DOCS = ['PR-DT-003', 'MO-DT-007', 'FO-DT-011', 'PR-EX-001', 'EN-QU-022', 'CH-DT-002', 'DOE (PDF, DWG)', 'PV de réception']

export const yFor = (lane: number, kind: Kind) => lane * LH + LH / 2 - DIM[kind][1] / 2

export const mk = (id: string, kind: Kind, lane: number, x: number, label: string, ex: Partial<NData> = {}): TNode => ({
  id,
  type: 'trame',
  position: { x, y: yFor(lane, kind) },
  data: { kind, lane, label, duree: '', kpi: '', docs: [], comments: [], ...ex },
})

export const mkEdge = (f: string, t: string, l = ''): Edge => ({
  id: `e-${f}-${t}-${Math.random().toString(36).slice(2, 6)}`,
  source: f,
  target: t,
  type: 'trame',
  data: { label: l },
})

export const sampleNodes = (): TNode[] => [
  mk('n1', 'start', 0, 180, 'Réception des travaux'),
  mk('n2', 'task', 0, 260, 'Livraison du DOE', { duree: '30 j', docs: ['DOE (PDF, DWG)', 'PV de réception'] }),
  mk('n3', 'task', 1, 470, 'Contrôle de complétude', { duree: '5 j', docs: ['PR-DT-003', 'FO-DT-011'], kpi: 'Complétude DOE · 92 %', comments: [{ who: 'G. Martin', when: 'il y a 2 h', txt: 'Ajouter le contrôle du gabarit de nomenclature ?' }] }),
  mk('n4', 'decision', 1, 690, 'Complet ?'),
  mk('n5', 'task', 0, 650, 'Compléments demandés', { duree: '10 j', docs: ['FO-DT-011'] }),
  mk('n6', 'system', 1, 840, 'Intégration GMAO', { duree: '15 j', docs: ['MO-DT-007', 'CH-DT-002'], kpi: "Délai d'intégration · 21 j" }),
  mk('n7', 'task', 2, 1060, 'Validation du dossier technique', { duree: '3 j', docs: ['EN-QU-022'], comments: [{ who: 'J. Petit', when: 'hier', txt: 'Prévoir une validation partielle par lot.' }] }),
  mk('n8', 'doc', 3, 1280, "Contrat d'exploitation", { duree: '20 j', docs: ['PR-EX-001'] }),
  mk('n9', 'end', 3, 1500, 'Exploitation lancée'),
]
export const sampleEdges = (): Edge[] =>
  [['n1', 'n2'], ['n2', 'n3'], ['n3', 'n4'], ['n4', 'n6', 'Oui'], ['n4', 'n5', 'Non'], ['n5', 'n2'], ['n6', 'n7'], ['n7', 'n8'], ['n8', 'n9']].map(([f, t, l]) => mkEdge(f, t, l))
export const sampleDiagram = (): Diagram => ({ title: 'P-04 Collecte des données techniques', lanes: [...LANES], nodes: sampleNodes(), edges: sampleEdges() })

export type Step = [Kind, number, string, string?]
export type Tpl = { id: string; cat: string; fmt: string; name: string; desc: string; inc: string; sample?: boolean; steps: Step[] }
export const TPLS: Tpl[] = [
  { id: 't1', cat: 'Réception', fmt: 'Swimlane', name: 'Réception de livraison (DOE)', desc: "De la réception des travaux à l'intégration du dossier technique, avec boucle de demande de compléments.", inc: '4 couloirs · 7 documents liés · 2 indicateurs · RACI pré-rempli', sample: true, steps: [] },
  { id: 't2', cat: 'Réception', fmt: 'Swimlane', name: "Mise en service d'équipement", desc: "Essais, levée des réserves, PV de mise en service et transfert à l'exploitant.", inc: "3 couloirs · PV type · checklist d'essais", steps: [['start', 0, 'Fin des travaux'], ['task', 0, 'Essais à vide', '2 j'], ['task', 2, 'Contrôle des essais', '1 j'], ['decision', 2, 'Réserves ?'], ['task', 1, 'Création fiche équipement', '1 j'], ['task', 3, 'PV de mise en service', '1 j'], ['end', 3, 'Équipement exploité']] },
  { id: 't3', cat: 'Exploitation', fmt: 'Swimlane', name: "Transfert à l'exploitant", desc: "Remise du dossier, formation de l'exploitant et démarrage du contrat.", inc: '3 couloirs · modèle de contrat P2/P3', steps: [['start', 1, 'Dossier validé'], ['task', 1, 'Préparation du dossier exploitant', '5 j'], ['task', 3, "Formation de l'exploitant", '2 j'], ['doc', 3, "Contrat d'exploitation", '20 j'], ['task', 2, 'Revue de démarrage', '1 j'], ['end', 3, 'Contrat actif']] },
  { id: 't4', cat: 'Qualité', fmt: 'Swimlane', name: "Traitement d'une non-conformité", desc: "Détection, traitement immédiat, analyse des causes, action corrective, vérification de l'efficacité.", inc: 'ISO 9001 § 10.2 · 5 pourquoi · Ishikawa', steps: [['start', 1, 'NC détectée'], ['task', 1, 'Déclaration et curatif', '1 j'], ['task', 2, 'Analyse des causes', '5 j'], ['task', 1, 'Action corrective', '30 j'], ['task', 2, 'Vérification efficacité', '30 j'], ['decision', 2, 'Efficace ?'], ['end', 2, 'NC clôturée']] },
  { id: 't5', cat: 'Qualité', fmt: 'SIPOC', name: 'Audit interne', desc: 'Programme, préparation, réalisation, rapport et suivi des écarts.', inc: 'ISO 9001 § 9.2 · grilles préchargées', steps: [['start', 2, 'Programme annuel'], ['task', 2, 'Préparation de la grille', '3 j'], ['task', 2, "Réalisation de l'audit", '1 j'], ['doc', 2, "Rapport d'audit", '5 j'], ['task', 1, 'Traitement des écarts', '30 j'], ['end', 2, 'Audit clôturé']] },
  { id: 't6', cat: 'ISO', fmt: 'Turtle', name: 'Maîtrise des informations documentées', desc: 'Création, revue, approbation, diffusion et archivage des documents.', inc: 'ISO 9001 § 7.5 · circuit documentaire', steps: [['start', 1, 'Besoin de document'], ['task', 1, 'Rédaction', '5 j'], ['task', 2, 'Vérification', '5 j'], ['task', 2, 'Approbation', '5 j'], ['task', 1, 'Diffusion et accusés', '2 j'], ['end', 1, 'Document en vigueur']] },
  { id: 't7', cat: 'Exploitation', fmt: 'Bowtie', name: 'Migration de données GMAO', desc: 'Analyse des risques de migration avec barrières préventives et de protection.', inc: 'Registre des risques lié · plan de reprise', steps: [['start', 1, 'Décision de migration'], ['task', 1, 'Extraction', '3 j'], ['system', 1, 'Contrôles automatiques', '1 j'], ['task', 2, 'Recette', '5 j'], ['system', 1, 'Bascule GMAO', '1 j'], ['end', 3, 'Exploitation sur la nouvelle base']] },
]

export const tplDiagram = (t: Tpl): Diagram => {
  if (t.sample) return { ...sampleDiagram(), title: t.name }
  let x = 180
  const nodes = t.steps.map(([kind, lane, label, duree], i) => {
    const n = mk('t' + i, kind, lane, x, label, { duree: duree ?? '' })
    x += DIM[kind][0] + (kind === 'start' || kind === 'end' ? 40 : 56)
    return n
  })
  const edges = nodes.slice(1).map((n, i) => mkEdge(nodes[i].id, n.id, nodes[i].data.kind === 'decision' ? 'Non' : ''))
  return { title: t.name, lanes: [...LANES], nodes, edges }
}

// Cartographie
export type Proc = { id: string; code: string; title: string; level: 0 | 1 | 2 | 3; dir?: string; pilote?: string; version?: string; statut?: string; revue?: string }
export type Dir = { id: string; code: string; name: string }
export const DIRS: Dir[] = [
  { id: 'pat', code: 'DP', name: 'Direction Patrimoine' },
  { id: 'moa', code: 'DMO', name: "Direction Maîtrise d'ouvrage" },
  { id: 'pro', code: 'DPX', name: 'Direction Proximité' },
]
const DIRMAP: Record<string, string> = { p01: 'pat', p02: 'pro', p03: 'moa', p04: 'moa', p05: 'pat', p06: 'moa', p07: 'pat', p08: 'pat', p09: 'pat', p10: 'pro' }
const TREE: [string, string, string, 0 | 1 | 2 | 3][] = [
  ['m1', '', 'Processus de pilotage', 0], ['p01', 'P-01', 'Revue de direction', 1], ['p02', 'P-02', 'Amélioration continue', 1],
  ['m2', '', 'Processus de réalisation', 0], ['p03', 'P-03', 'Réception des livraisons', 1], ['p04', 'P-04', 'Collecte des données techniques', 1], ['p041', 'P-04.1', 'Contrôle de complétude du DOE', 2], ['p0411', 'A-1', 'Vérifier les plans de récolement', 3], ['p0412', 'A-2', 'Vérifier la nomenclature', 3], ['p042', 'P-04.2', 'Contrôle des formats et gabarits', 2], ['p05', 'P-05', 'Intégration au référentiel patrimonial', 1], ['p051', 'P-05.1', 'Création des équipements en GMAO', 2], ['p06', 'P-06', 'Mise en service', 1], ['p07', 'P-07', "Contractualisation de l'exploitation", 1],
  ['m3', '', 'Processus support', 0], ['p08', 'P-08', 'Gestion documentaire', 1], ['p09', 'P-09', "Systèmes d'information", 1], ['p10', 'P-10', 'Compétences et habilitations', 1],
]
export const initialProcs = (): Proc[] =>
  TREE.map(([id, code, title, level]) => ({ id, code, title, level, dir: DIRMAP[id], pilote: level ? 'G. Martin' : undefined, version: level ? 'v2.1' : undefined, statut: level ? 'Validé' : undefined, revue: level ? 'mars 2026' : undefined }))
