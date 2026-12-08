export const STG = ['Livraison', 'Contrôle', 'Compléments', 'Intégration GMAO', 'Contrat'] as const

export type Op = { id: string; name: string; lot: string; ent: string; recep: string; due: string; st: number; eq: number; late: boolean }
export const OPS: Op[] = [
  { id: 'OP-2026-014', name: 'Groupe scolaire Jean-Moulin — réhabilitation', lot: 'Lot 03 CVC', ent: 'Thermiq SAS', recep: '12/09/2026', due: '12/10/2026', st: 1, eq: 46, late: true },
  { id: 'OP-2026-011', name: 'Médiathèque Saint-Roch — extension', lot: 'Lot 05 Électricité', ent: 'Elec Ouest', recep: '28/08/2026', due: '28/09/2026', st: 2, eq: 112, late: true },
  { id: 'OP-2026-009', name: 'Gymnase des Tilleuls', lot: 'Lot 04 Plomberie', ent: 'Hydra Réseaux', recep: '15/07/2026', due: '15/08/2026', st: 3, eq: 38, late: false },
  { id: 'OP-2026-006', name: 'Hôtel de ville — façades', lot: 'Lot 02 Menuiseries', ent: 'Atelier Verrier', recep: '02/06/2026', due: '02/07/2026', st: 4, eq: 21, late: false },
  { id: 'OP-2026-015', name: 'Crèche Les Lilas — construction', lot: 'Lot 03 CVC', ent: 'Thermiq SAS', recep: '06/10/2026', due: '05/11/2026', st: 0, eq: 0, late: false },
  { id: 'OP-2026-012', name: 'Piscine Aquazur — rénovation énergétique', lot: "Lot 06 Traitement d'eau", ent: 'Aquatec', recep: '20/09/2026', due: '20/10/2026', st: 1, eq: 64, late: false },
]
export const BASE_COMP = [100, 62, 100, 100, 12, 71]

export type PieceState = 'ok' | 'nc' | 'miss'
export const PIECES: [string, string][] = [
  ['Plans de récolement', 'DWG + PDF · 24 fichiers'], ['Notices techniques', 'PDF · 46 équipements'], ['Nomenclature des équipements', 'XLSX · gabarit NOM-EQ-v2'],
  ["Fiches d'autocontrôle", 'PDF signés'], ["PV d'essais et de mise en service", 'PDF'], ['Garanties et certificats', 'PDF'], ['DIUO', 'PDF'], ['Schémas de principe', 'DWG'],
]
export const PIECE_INIT: PieceState[] = ['ok', 'ok', 'nc', 'miss', 'ok', 'ok', 'miss', 'ok']
export const OP_LOG: [string, string][] = [
  ['11/10', 'Contrôle de complétude en cours · G. Martin'], ['08/10', 'Relance automatique : DOE attendu sous 4 j'], ['02/10', 'NC-2026-014 ouverte : plans hors gabarit'],
  ['18/09', 'Nomenclature importée · 46 équipements'], ['12/09', 'Réception prononcée · PV signé'],
]

export type Eq = { code: string; name: string; fam: string; loc: string; brand: string; ms: string; q: number; op: string }
export const EQ: Eq[] = [
  { code: 'JM-B2-CVC-CTA-01', name: "Centrale de traitement d'air", fam: 'CVC', loc: 'Bât. B · R+2 · local technique', brand: 'France Air · Optima 4000', ms: '09/2026', q: 82, op: 'OP-2026-014' },
  { code: 'JM-B2-CVC-PAC-01', name: 'Pompe à chaleur air/eau', fam: 'CVC', loc: 'Bât. B · toiture', brand: 'Daikin · EWYT-B', ms: '09/2026', q: 100, op: 'OP-2026-014' },
  { code: 'JM-B1-CVC-VMC-02', name: 'Caisson VMC double flux', fam: 'CVC', loc: 'Bât. A · combles', brand: 'Aldes · Dee Fly', ms: '09/2026', q: 64, op: 'OP-2026-014' },
  { code: 'SR-RDC-ELE-TGBT-01', name: 'Tableau général basse tension', fam: 'Électricité', loc: 'RDC · local TGBT', brand: 'Schneider · Prisma P', ms: '08/2026', q: 91, op: 'OP-2026-011' },
  { code: 'SR-R1-ELE-ECL-14', name: 'Éclairage de sécurité · BAES', fam: 'Électricité', loc: 'R+1 · circulation', brand: 'Legrand · URA', ms: '08/2026', q: 100, op: 'OP-2026-011' },
  { code: 'TI-SS-PLB-ECS-01', name: 'Production eau chaude sanitaire', fam: 'Plomberie', loc: 'Sous-sol · chaufferie', brand: 'Atlantic · Corhydro', ms: '07/2026', q: 100, op: 'OP-2026-009' },
  { code: 'AQ-SS-TEA-FIL-02', name: 'Filtre à sable bassin sportif', fam: "Traitement d'eau", loc: 'Sous-sol · local filtration', brand: 'Hayward · HCFH', ms: '09/2026', q: 55, op: 'OP-2026-012' },
]
export const FAMS = ['Toutes', 'CVC', 'Électricité', 'Plomberie', "Traitement d'eau"]

export type CtStatus = 'Signé' | 'En négociation' | 'En préparation' | 'À renouveler'
export type Ct = { id: string; op: string; title: string; ex: string; ps: string[]; per: string; eq: number; amt: string; st: CtStatus }
export const CTS: Ct[] = [
  { id: 'CT-2026-007', op: 'Jean-Moulin', title: 'Contrat de maintenance CVC — Groupe scolaire Jean-Moulin', ex: 'Dalkia Services', ps: ['P2', 'P3'], per: '01/11/2026 → 31/10/2031', eq: 46, amt: '38 400 € HT', st: 'En préparation' },
  { id: 'CT-2026-006', op: 'Saint-Roch', title: 'Contrat électricité — Médiathèque Saint-Roch', ex: 'Elec Ouest Maintenance', ps: ['P2'], per: '01/12/2026 → 30/11/2029', eq: 112, amt: '12 900 € HT', st: 'En négociation' },
  { id: 'CT-2026-004', op: 'Tilleuls', title: 'Contrat multitechnique — Gymnase des Tilleuls', ex: 'Engie Solutions', ps: ['P1', 'P2', 'P3'], per: '01/10/2026 → 30/09/2034', eq: 38, amt: '54 200 € HT', st: 'Signé' },
  { id: 'CT-2026-002', op: 'Hôtel de ville', title: 'Contrat menuiseries — Hôtel de ville', ex: 'Atelier Verrier', ps: ['P2'], per: '01/08/2026 → 31/07/2028', eq: 21, amt: '4 800 € HT', st: 'Signé' },
  { id: 'CT-2025-019', op: 'Aquazur', title: "Contrat traitement d'eau — Piscine Aquazur", ex: 'Aquatec', ps: ['P1', 'P2'], per: '01/01/2026 → 31/12/2026', eq: 64, amt: '27 600 € HT', st: 'À renouveler' },
]
export const DOT: Record<CtStatus, [string, string]> = {
  'Signé': ['var(--color-text)', 'var(--color-text)'], 'En négociation': ['var(--color-accent)', 'var(--color-accent)'],
  'En préparation': ['transparent', 'var(--color-neutral-500)'], 'À renouveler': ['transparent', 'var(--color-accent)'],
}
export const PRESTA: [string, string, string][] = [['P1', "Fourniture d'énergie", 'Combustible, électricité'], ['P2', 'Maintenance préventive', 'Conduite, entretien courant'], ['P3', 'Gros entretien', 'Renouvellement, garantie totale']]
export const SLA: [string, string, string][] = [
  ["Délai d'intervention urgence", '4 h, 24/7', '150 € / h de retard'], ['Disponibilité CTA', '≥ 98 %', '2 % de la redevance'],
  ['Réalisation du préventif', '100 % des gammes', 'Retenue de 5 %'], ['Mise à jour des données GMAO', 'Sous 5 jours', '—'],
]
