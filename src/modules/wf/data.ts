export const ME = 'N. Roux (vous)'

export type InboxItem = {
  id: string; kind: string; ref: string; title: string; from: string; due: string; late: boolean; circuit: string
  go: [string, string]
  steps: [string, string, string][]
  cur: number
  changesTitle: string
  changes: [string, string][]
  thread: [string, string, string][]
}

export const INBOX: InboxItem[] = [
  { id: 'v1', kind: 'Document', ref: 'PR-DT-003 v3.2', title: 'Collecte et contrôle du DOE', from: 'G. Martin', due: '14/10', late: false, circuit: 'Circuit documentaire standard', go: ['ged', 'editor'],
    steps: [['Rédaction', 'G. Martin', '11/10 08:15'], ['Vérification', ME, ''], ['Approbation', 'D. Morel · Direction technique', ''], ['Diffusion', 'Automatique', '']], cur: 1,
    changesTitle: 'Modifications depuis v3.1',
    changes: [['+', 'Ajout du contrôle du gabarit NOM-EQ-v2'], ['+', 'Tableau des responsabilités aligné sur la matrice RACI'], ['−', 'Suppression du contrôle papier des notices'], ['~', 'Délai de remise du DOE porté à 30 jours']],
    thread: [['G. Martin', '11/10 08:15', 'Mise à jour suite à NC-2026-011 et AC-021.']] },
  { id: 'v2', kind: 'Action', ref: 'AC-027', title: 'Intégrer la grille de complétude au circuit de réception', from: 'G. Martin', due: 'Hier', late: true, circuit: "Clôture d'action", go: ['qual', 'actions'],
    steps: [['Réalisation', 'G. Martin', '08/10'], ['Vérification efficacité', ME, ''], ['Clôture', 'J. Petit · Pilote P-04', '']], cur: 1,
    changesTitle: "Preuves d'efficacité",
    changes: [['✓', '3 livraisons consécutives contrôlées avec la grille FO-DT-011'], ['✓', 'Taux de complétude passé de 84 % à 92 %'], ['!', 'Cible 95 % non encore atteinte']],
    thread: [['G. Martin', '08/10', "Je propose de clôturer et d'ouvrir une action dédiée sur l'écart restant."]] },
  { id: 'v3', kind: 'Processus', ref: 'P-04 v2.0', title: 'Collecte des données techniques', from: 'G. Martin', due: '16/10', late: false, circuit: 'Validation de processus', go: ['proc', 'editor'],
    steps: [['Modélisation', 'G. Martin', '09/10'], ['Revue pilote', 'J. Petit', '10/10'], ['Approbation qualité', ME, ''], ['Publication', 'Automatique', '']], cur: 2,
    changesTitle: 'Modifications depuis v1.3',
    changes: [['+', 'Nouvelle décision « Complet ? » avec boucle de compléments'], ['+', 'Couloir Exploitant / Mainteneur'], ['~', 'Intégration GMAO passée en étape système']],
    thread: [['J. Petit', '10/10', 'OK pour moi, à valider par la qualité.']] },
  { id: 'v4', kind: 'Formulaire', ref: 'FO-RX-02 v1.0', title: 'Fiche de réception de livraison', from: 'A. Leroy', due: '22/10', late: false, circuit: 'Circuit documentaire standard', go: ['wf', 'forms'],
    steps: [['Rédaction', 'A. Leroy', '07/10'], ['Vérification', ME, ''], ['Approbation', 'D. Morel', ''], ['Diffusion', 'Automatique', '']], cur: 1,
    changesTitle: 'Contenu',
    changes: [['+', '9 champs dont 6 obligatoires'], ['+', "Mappage vers l'indicateur de complétude"]],
    thread: [] },
]

export const ROLES = ['Rédacteur', 'Responsable qualité', 'Pilote de processus', 'Direction technique', 'Gestionnaire données techniques', 'Auditeur', 'Automatique']

export type CStep = { name: string; role: string; delay: string; rule: string; cond: string }
export type Circuit = { name: string; applies: string; steps: CStep[] }
export const CIRCUITS: Circuit[] = [
  { name: 'Circuit documentaire standard', applies: 'Procédures, modes opératoires, formulaires', steps: [
    { name: 'Vérification', role: 'Responsable qualité', delay: '5 j', rule: '1 parmi N', cond: '' },
    { name: 'Approbation', role: 'Direction technique', delay: '5 j', rule: 'Tous', cond: 'le document est une procédure' },
    { name: 'Diffusion', role: 'Automatique', delay: '—', rule: 'Automatique', cond: '' }] },
  { name: "Clôture d'action", applies: 'Actions correctives et préventives', steps: [
    { name: 'Vérification efficacité', role: 'Responsable qualité', delay: '10 j', rule: '1 parmi N', cond: '' },
    { name: 'Clôture', role: 'Pilote de processus', delay: '5 j', rule: '1 parmi N', cond: '' }] },
  { name: 'Validation de processus', applies: 'Logigrammes et fiches identité', steps: [
    { name: 'Revue pilote', role: 'Pilote de processus', delay: '5 j', rule: '1 parmi N', cond: '' },
    { name: 'Approbation qualité', role: 'Responsable qualité', delay: '5 j', rule: '1 parmi N', cond: '' },
    { name: 'Publication', role: 'Automatique', delay: '—', rule: 'Automatique', cond: '' }] },
]

export type FType = 'text' | 'area' | 'select' | 'date' | 'check' | 'rate' | 'file' | 'sign'
export const FT: [FType, string, string][] = [['text', 'Texte court', 'Aa'], ['area', 'Texte long', '¶'], ['select', 'Liste', '▾'], ['date', 'Date', '31'], ['check', 'Cases à cocher', '☐'], ['rate', 'Note 1–5', '★'], ['file', 'Pièce jointe', '⇪'], ['sign', 'Signature', '✎']]
export type FField = { type: FType; label: string; req: boolean; ph: string; choices?: string[] }
export const FIELDS: FField[] = [
  { type: 'text', label: 'N° de marché / lot', req: true, ph: 'ex. 2026-014 · Lot 03 CVC' },
  { type: 'date', label: 'Date de livraison', req: true, ph: 'jj/mm/aaaa' },
  { type: 'select', label: 'Entreprise titulaire', req: true, ph: 'Sélectionner…' },
  { type: 'check', label: 'Pièces remises', req: true, ph: '', choices: ['Plans DWG', 'Plans PDF', 'Notices', 'Nomenclature', 'PV'] },
  { type: 'rate', label: 'Qualité perçue du dossier', req: false, ph: '' },
  { type: 'area', label: 'Réserves', req: false, ph: 'Décrire les réserves…' },
  { type: 'file', label: 'DOE (archive)', req: true, ph: '' },
  { type: 'sign', label: 'Signature du réceptionnaire', req: true, ph: 'Signer' },
]

export type Rule = { on: boolean; when: string; who: string; how: string; fired: string }
export const RULES: Rule[] = [
  { on: true, when: 'une action dépasse son échéance', who: 'le responsable puis son manager après 3 j', how: 'e-mail + notification', fired: 'Déclenchée 2 fois cette semaine' },
  { on: true, when: 'un document atteint sa date de révision', who: 'le propriétaire du document', how: 'notification', fired: 'Prochaine : CH-DT-002' },
  { on: true, when: 'un risque dépasse une criticité de 15', who: 'le pilote du processus et la qualité', how: 'e-mail', fired: 'Déclenchée le 09/10' },
  { on: true, when: 'une validation attend depuis plus de 5 j', who: 'le valideur et le demandeur', how: 'notification', fired: '—' },
  { on: false, when: 'un DOE est livré incomplet', who: 'le gestionnaire de données', how: 'e-mail + SMS', fired: 'Désactivée' },
  { on: true, when: 'un indicateur passe sous sa cible', who: 'le pilote du processus', how: 'tableau de bord', fired: 'Délai GMAO · 21 j' },
]
