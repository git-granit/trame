export type Gravite = 'Mineure' | 'Majeure' | 'Critique'
export type NcStatut = 'À analyser' | 'Action en cours' | 'En vérification' | 'Clôturée'
export type Nc = { ref: string; t: string; o: string; p: string; g: Gravite; a: string; s: NcStatut; d: string; constat?: string; curatif?: string; cout?: string }

export type ActType = 'Corrective' | 'Préventive' | 'Amélioration'
export type Phase = 0 | 1 | 2 | 3
export type Action = { id: string; title: string; type: ActType; origin: string; clause: string; owner: string; due: string; ph: Phase; prog: number; late: boolean; whys?: string[] }

export type Risk = { ref: string; t: string; p: string; pr: number; g: number; tr: string; act: string; kind: 'r' | 'o'; hist: { d: string; v: number }[] }
export type Level = 'Élevé' | 'Moyen' | 'Faible'
export type Party = { n: string; short: string; e: string; pr: string; lvl: Level; x: number; y: number; r: string }
export type PlanItem = { id: string; n: string; st: number; w: number; k: 'd' | 'p' }
export type Answer = 'C' | 'NC' | 'O' | 'NA'

export const PH: [string, string, string][] = [['P', 'Planifier', 'Analyse & plan'], ['D', 'Réaliser', 'Mise en œuvre'], ['C', 'Vérifier', 'Efficacité'], ['A', 'Standardiser', 'Capitaliser']]
export const OWNERS = ['G. Martin', 'J. Petit', 'A. Leroy', 'N. Roux']
export const PROCS = ['P-01', 'P-03', 'P-04', 'P-05', 'P-07', 'P-09', 'P-10']
export const MONTHS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc']

export const today = () => {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return { short: `${p(d.getDate())}/${p(d.getMonth() + 1)}`, full: `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`, month: `${p(d.getMonth() + 1)}/${d.getFullYear()}` }
}

export const NCS0: Nc[] = [
  { ref: 'NC-2026-014', t: 'Plans DWG non conformes au gabarit', o: 'Contrôle réception', p: 'P-04', g: 'Majeure', a: 'AC-031', s: 'Action en cours', d: '02/10', constat: "Sur la livraison OP-2026-014 (Lot 03 CVC), 9 plans de récolement sur 24 ne respectent pas le gabarit de calques et de cartouche défini dans CH-DT-002. L'intégration des équipements correspondants en GMAO est bloquée.", curatif: "Plans retournés à l'entreprise le 03/10 avec le gabarit ; intégration GMAO suspendue pour les 9 plans concernés.", cout: '2 400 €' },
  { ref: 'NC-2026-013', t: "Fiches d'autocontrôle non signées", o: 'Audit interne A-07', p: 'P-04', g: 'Mineure', a: 'AC-027', s: 'En vérification', d: '21/09' },
  { ref: 'NC-2026-012', t: 'Équipements créés en double dans la GMAO', o: 'Revue de processus', p: 'P-05', g: 'Majeure', a: 'AC-024', s: 'Action en cours', d: '12/09' },
  { ref: 'NC-2026-011', t: 'Procédure PR-DT-003 obsolète', o: 'Audit interne A-07', p: 'P-04', g: 'Mineure', a: 'AC-021', s: 'En vérification', d: '03/09' },
  { ref: 'NC-2026-009', t: 'Contrat signé après mise en service', o: 'Réclamation client', p: 'P-07', g: 'Majeure', a: 'AC-022', s: 'Action en cours', d: '18/07' },
  { ref: 'NC-2026-006', t: 'Notices manquantes lot électricité', o: 'Contrôle réception', p: 'P-04', g: 'Mineure', a: '—', s: 'Clôturée', d: '02/05' },
]

export const ACTIONS0: Action[] = [
  { id: 'AC-031', title: "Contrôle automatique du format des plans DWG à l'import", type: 'Corrective', origin: 'NC-2026-014', clause: '10.2', owner: 'G. Martin', due: '30/10', ph: 0, prog: 0, late: false },
  { id: 'AC-029', title: 'Former les entreprises au gabarit de nomenclature', type: 'Préventive', origin: 'Risque R-04', clause: '6.1', owner: 'J. Petit', due: '15/11', ph: 0, prog: 0, late: false },
  { id: 'AC-027', title: 'Intégrer la grille de complétude au circuit de réception', type: 'Amélioration', origin: 'Audit A-07', clause: '10.3', owner: 'G. Martin', due: '10/10', ph: 2, prog: 100, late: true },
  { id: 'AC-024', title: "Réduire le délai d'intégration GMAO à 15 jours", type: 'Amélioration', origin: 'KPI P-05', clause: '9.1', owner: 'J. Petit', due: '05/10', ph: 1, prog: 35, late: true },
  { id: 'AC-022', title: "Mettre en place un modèle de contrat d'exploitation", type: 'Amélioration', origin: 'Revue de direction', clause: '9.3', owner: 'A. Leroy', due: '20/12', ph: 1, prog: 60, late: false },
  { id: 'AC-021', title: 'Réviser la procédure PR-DT-003', type: 'Corrective', origin: 'NC-2026-011', clause: '7.5', owner: 'G. Martin', due: '25/10', ph: 2, prog: 100, late: false },
  { id: 'AC-018', title: 'Standardiser la nomenclature des équipements', type: 'Amélioration', origin: 'Partie prenante', clause: '8.5', owner: 'N. Roux', due: '—', ph: 3, prog: 100, late: false },
]

export const defaultWhys = (a: Action): string[] =>
  a.type === 'Corrective'
    ? ['Les plans sont refusés à l\'intégration', 'Le gabarit n\'est pas respecté', 'Les entreprises ne le connaissent pas', 'Il n\'est pas joint au marché', 'Aucune exigence contractuelle définie']
    : ['Constat issu de ' + a.origin, 'Opportunité d\'amélioration identifiée', '', '', '']

export const TASKS = ["Analyser les causes avec l'équipe", 'Définir la solution', 'Déployer sur un lot pilote', "Mesurer l'indicateur à J+30"]

export const QS: Record<number, [string, string][]> = {
  4: [['4.1', 'Les enjeux internes et externes pertinents sont-ils identifiés et revus ?'], ['4.2', 'Les exigences des parties intéressées pertinentes sont-elles suivies ?'], ['4.4', 'Les processus, leurs interactions, entrées et sorties sont-ils déterminés ?']],
  5: [['5.1', 'La direction démontre-t-elle son engagement envers le SMQ ?'], ['5.3', 'Les rôles et responsabilités sont-ils attribués et communiqués (RACI) ?']],
  6: [['6.1', 'Les risques et opportunités sont-ils déterminés et traités ?'], ['6.2', 'Les objectifs qualité sont-ils mesurables et suivis ?']],
  7: [['7.1.5', 'Les ressources de surveillance et de mesure sont-elles maîtrisées ?'], ['7.2', 'Les compétences des gestionnaires de données sont-elles démontrées ?'], ['7.5.2', 'Les documents sont-ils identifiés, revus et approuvés ?'], ['7.5.3', "La diffusion, l'accès et la conservation des informations sont-ils maîtrisés ?"]],
  8: [['8.4', 'Les prestataires externes (entreprises titulaires) sont-ils évalués ?'], ['8.5.1', 'La production des données techniques est-elle réalisée dans des conditions maîtrisées ?'], ['8.5.2', "L'identification et la traçabilité des équipements sont-elles assurées ?"], ['8.7', 'Les éléments de sortie non conformes sont-ils identifiés et maîtrisés ?']],
  9: [['9.1', 'Les indicateurs des processus sont-ils analysés et évalués ?'], ['9.2', "Le programme d'audit interne est-il établi et mis en œuvre ?"], ['9.3', 'La revue de direction couvre-t-elle tous les éléments d\'entrée requis ?']],
  10: [['10.2', 'Les causes des non-conformités sont-elles analysées ?'], ['10.2', "L'efficacité des actions correctives est-elle vérifiée ?"], ['10.3', "L'amélioration continue est-elle démontrée ?"]],
}
export const CH: [number, string][] = [[4, 'Contexte'], [5, 'Leadership'], [6, 'Planification'], [7, 'Support'], [8, 'Réalisation'], [9, 'Évaluation'], [10, 'Amélioration']]
export const ANS0: Record<string, Answer> = { '7-0': 'C', '7-1': 'C', '7-2': 'NC', '8-0': 'O' }

const h = (v: number[]) => ['01/2026', '04/2026', '07/2026', '10/2026'].map((d, i) => ({ d, v: v[i] }))
export const RISKS0: Risk[] = [
  { ref: 'R-06', t: 'Perte de données lors de la migration GMAO', p: 'P-05', pr: 4, g: 4, tr: 'Réduire', act: 'AC-031', kind: 'r', hist: h([6, 9, 12, 16]) },
  { ref: 'R-04', t: 'DOE incomplets remis par les entreprises', p: 'P-04', pr: 4, g: 3, tr: 'Réduire', act: 'AC-029', kind: 'r', hist: h([8, 9, 12, 12]) },
  { ref: 'R-02', t: 'Dépendance à un seul gestionnaire habilité', p: 'P-10', pr: 3, g: 3, tr: 'Réduire', act: 'AC-025', kind: 'r', hist: h([6, 9, 9, 9]) },
  { ref: 'R-08', t: 'Contrat signé après mise en service', p: 'P-07', pr: 2, g: 4, tr: 'Surveiller', act: '—', kind: 'r', hist: h([8, 8, 8, 8]) },
  { ref: 'R-09', t: 'Obsolescence du format de nomenclature', p: 'P-05', pr: 2, g: 2, tr: 'Accepter', act: '—', kind: 'r', hist: h([4, 4, 4, 4]) },
  { ref: 'O-03', t: "Contrôle automatique des formats à l'import", p: 'P-04', pr: 4, g: 4, tr: 'Saisir', act: 'AC-031', kind: 'o', hist: h([6, 9, 12, 16]) },
  { ref: 'O-05', t: 'Partage du référentiel avec les exploitants', p: 'P-07', pr: 3, g: 3, tr: 'Saisir', act: 'AC-022', kind: 'o', hist: h([4, 6, 9, 9]) },
]

export const PARTIES0: Party[] = [
  { n: 'Entreprises titulaires', short: 'Ent.', e: 'Exigences DOE claires dès le marché', pr: 'P-03 · P-04', lvl: 'Élevé', x: 70, y: 22, r: '15/09' },
  { n: 'Exploitants / mainteneurs', short: 'Expl.', e: 'Nomenclature unique, données fiables à J0', pr: 'P-07', lvl: 'Élevé', x: 85, y: 15, r: '02/10' },
  { n: 'Propriétaire', short: 'Prop.', e: 'Traçabilité, conformité réglementaire', pr: 'P-01', lvl: 'Élevé', x: 60, y: 10, r: '30/06' },
  { n: 'Direction du patrimoine', short: 'Dir.', e: 'Indicateurs de complétude', pr: 'P-01 · P-05', lvl: 'Moyen', x: 78, y: 40, r: '14/05' },
  { n: 'Bureau de contrôle', short: 'BC', e: 'Accès aux rapports et PV', pr: 'P-03', lvl: 'Faible', x: 30, y: 68, r: '11/03' },
  { n: 'Éditeur GMAO', short: 'GMAO', e: "Formats d'import stables", pr: 'P-09', lvl: 'Moyen', x: 35, y: 35, r: '20/08' },
]

export const PLAN0: PlanItem[] = [
  { id: 'A-05', n: 'A-05 Interne · P-03', st: 1, w: 1.2, k: 'd' },
  { id: 'A-06', n: 'A-06 Fournisseur · Lot CVC', st: 3, w: 1, k: 'd' },
  { id: 'A-07', n: 'A-07 Interne · P-04 / P-05', st: 5.5, w: 1.2, k: 'd' },
  { id: 'RD', n: 'Revue de direction', st: 6.5, w: 0.8, k: 'd' },
  { id: 'A-08', n: 'A-08 Suivi certification', st: 10.5, w: 0.8, k: 'p' },
  { id: 'A-09', n: 'A-09 Interne · P-07', st: 11, w: 1, k: 'p' },
]

export type Finding = { k: string; c: string; t: string; a: string; typ: 'nc' | 'a' | 'r' | ''; ref: string | null }
export type Report = {
  id: string; title: string; kicker: string; stats: [string, string, boolean][]; perimetre: string; equipe: string; referentiel: string
  strengths: string[]; findings: Finding[]; conclusion: string; signs: [string, string, string][]
}
export const REPORTS: Record<string, Report> = {
  'A-07': {
    id: 'A-07', title: 'Processus P-04 et P-05 — données techniques', kicker: "Rapport d'audit · A-07 · audit interne",
    stats: [['Exigences évaluées', '26', false], ['Conformes', '21', false], ['Non-conformités', '2', true], ['Observations', '3', false]],
    perimetre: 'P-04 Collecte des données techniques, P-05 Intégration au référentiel · sites Jean-Moulin et Saint-Roch',
    equipe: "N. Roux (responsable), A. Leroy · audités : G. Martin, J. Petit", referentiel: 'ISO 9001:2015 § 7.5, 8.4, 8.5, 9.1, 10.2 · 26 et 27/06/2026',
    strengths: ['Logigramme P-04 à jour, connu des acteurs et lié aux documents de la GED', 'Indicateur de complétude suivi mensuellement et analysé en revue', 'Traçabilité complète des validations documentaires'],
    findings: [
      { k: 'NC mineure', c: '7.5.2', t: 'PR-DT-003 non révisée après changement du gabarit', a: 'NC-2026-011 → AC-021', typ: 'nc', ref: 'NC-2026-011' },
      { k: 'NC mineure', c: '8.5.1', t: "Fiches d'autocontrôle non signées sur 2 lots", a: 'NC-2026-013 → AC-027', typ: 'nc', ref: 'NC-2026-013' },
      { k: 'Observation', c: '9.1', t: "Délai d'intégration GMAO au-dessus de la cible depuis 2 trimestres", a: 'AC-024', typ: 'a', ref: 'AC-024' },
      { k: 'Observation', c: '7.2', t: "Une seule personne habilitée à l'intégration GMAO", a: 'Risque R-02', typ: 'r', ref: 'R-02' },
      { k: 'Observation', c: '8.4', t: 'Évaluation des entreprises titulaires non formalisée', a: 'À traiter', typ: '', ref: null },
    ],
    conclusion: "Les processus audités sont maîtrisés et conformes. L'efficacité reste perfectible sur la complétude des DOE (92 % pour une cible de 95 %) et le délai d'intégration GMAO. Les 2 non-conformités mineures doivent être traitées avant l'audit de suivi du 18/11.",
    signs: [["Responsable d'audit", 'N. Roux', 'À signer'], ['Pilote P-04', 'G. Martin', 'Lu · 30/06/2026'], ['Direction', 'D. Morel', 'En attente']],
  },
  'A-06': {
    id: 'A-06', title: 'Audit fournisseur — Lot CVC', kicker: "Rapport d'audit · A-06 · audit fournisseur",
    stats: [['Exigences évaluées', '18', false], ['Conformes', '15', false], ['Non-conformités', '1', true], ['Observations', '2', false]],
    perimetre: 'Entreprise titulaire du lot 03 CVC · opération OP-2026-014 Groupe scolaire Jean-Moulin',
    equipe: 'A. Leroy (responsable) · audité : responsable de chantier du titulaire', referentiel: 'ISO 9001:2015 § 8.4, 8.5.1, 8.7 · 14/04/2026',
    strengths: ['Autocontrôles réalisés et archivés pour chaque phase', 'Équipe de chantier sensibilisée aux exigences de livraison du DOE'],
    findings: [
      { k: 'NC mineure', c: '8.5.2', t: 'Étiquetage des équipements incomplet sur 6 références', a: 'NC-2026-006 → clôturée', typ: 'nc', ref: 'NC-2026-006' },
      { k: 'Observation', c: '8.4', t: "Évaluation périodique du sous-traitant frigoriste non tracée", a: 'À traiter', typ: '', ref: null },
      { k: 'Observation', c: '7.5.3', t: 'Plans de récolement transmis hors circuit officiel', a: 'Risque R-04', typ: 'r', ref: 'R-04' },
    ],
    conclusion: "Le titulaire démontre une maîtrise satisfaisante de ses prestations. Les écarts relevés sont mineurs et ont été soldés ; la formalisation de l'évaluation des sous-traitants reste à consolider.",
    signs: [["Responsable d'audit", 'A. Leroy', 'Signé · 22/04/2026'], ['Pilote P-03', 'J. Petit', 'Lu · 25/04/2026'], ['Direction', 'D. Morel', 'Notifié']],
  },
  'A-05': {
    id: 'A-05', title: 'Processus P-03 — réception des livraisons', kicker: "Rapport d'audit · A-05 · audit interne",
    stats: [['Exigences évaluées', '22', false], ['Conformes', '19', false], ['Non-conformités', '0', true], ['Observations', '3', false]],
    perimetre: 'P-03 Réception des livraisons et DOE · site Saint-Roch',
    equipe: 'N. Roux (responsable) · audités : J. Petit', referentiel: 'ISO 9001:2015 § 7.5, 8.5.2, 9.1 · 11/02/2026',
    strengths: ['Fiche de réception FO-RX-02 systématiquement renseignée', 'Délais de réception conformes à la cible sur le semestre'],
    findings: [
      { k: 'Observation', c: '9.1', t: 'Indicateur de rejet de livraison non analysé en revue de processus', a: 'AC-024', typ: 'a', ref: 'AC-024' },
      { k: 'Observation', c: '7.5.2', t: 'Gabarit de contrôle non versionné', a: 'AC-021', typ: 'a', ref: 'AC-021' },
      { k: 'Observation', c: '8.5.2', t: 'Traçabilité des réserves perfectible', a: 'À traiter', typ: '', ref: null },
    ],
    conclusion: "Le processus de réception est conforme. Trois observations d'amélioration sont intégrées au plan d'actions de la revue de direction.",
    signs: [["Responsable d'audit", 'N. Roux', 'Signé · 20/02/2026'], ['Pilote P-03', 'J. Petit', 'Lu · 24/02/2026'], ['Direction', 'D. Morel', 'Notifié']],
  },
}
