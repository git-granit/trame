import { Building2, CircleCheck, FileText, LayoutDashboard, RefreshCw, Settings, Workflow, type LucideIcon } from 'lucide-react'

export type Mod = { id: string; label: string; icon: LucideIcon; subs: [string, string][] }

export const MODS: Mod[] = [
  { id: 'dash', label: 'Tableau de bord', icon: LayoutDashboard, subs: [] },
  { id: 'pat', label: 'Patrimoine', icon: Building2, subs: [['livraisons', 'Livraisons & DOE'], ['equipements', 'Référentiel équipements'], ['contrats', "Contrats d'exploitation"]] },
  { id: 'proc', label: 'Processus', icon: Workflow, subs: [['carto', 'Cartographie'], ['modeles', 'Modèles de processus'], ['editor', 'Éditeur de processus'], ['fiche', 'Fiche identité'], ['raci', 'Matrice RACI'], ['revues', 'Revues de processus']] },
  { id: 'ged', label: 'Documents', icon: FileText, subs: [['lib', 'Bibliothèque'], ['editor', 'Éditeur Markdown'], ['import', 'Import de documents'], ['publi', 'Publications & traçabilité']] },
  { id: 'qual', label: 'Qualité', icon: RefreshCw, subs: [['nc', 'Non-conformités'], ['actions', "Plan d'actions"], ['audits', 'Audits & grilles ISO'], ['rapport', "Rapports d'audit"], ['risques', 'Risques & opportunités'], ['parties', 'Parties prenantes']] },
  { id: 'wf', label: 'Workflows', icon: CircleCheck, subs: [['inbox', 'À valider'], ['circuits', 'Circuits de validation'], ['forms', 'Formulaires de saisie'], ['alerts', 'Alertes']] },
  { id: 'admin', label: 'Administration', icon: Settings, subs: [['users', 'Utilisateurs & droits'], ['params', 'Paramètres'], ['profil', 'Mon profil'], ['notifs', 'Notifications']] },
]

// [type, libellé, module, onglet]
export const INDEX: [string, string, string, string][] = [
  ['Processus', 'P-04 Collecte des données techniques', 'proc', 'editor'],
  ['Processus', 'P-05 Intégration au référentiel patrimonial', 'proc', 'carto'],
  ['Processus', "P-07 Contractualisation de l'exploitation", 'proc', 'carto'],
  ['Document', 'PR-DT-003 Collecte et contrôle du DOE', 'ged', 'editor'],
  ['Document', 'MO-DT-007 Intégration des équipements en GMAO', 'ged', 'lib'],
  ['Document', 'FO-DT-011 Grille de complétude DOE', 'ged', 'lib'],
  ['Document', "PR-EX-001 Élaboration du contrat d'exploitation", 'ged', 'lib'],
  ['Action', 'AC-031 Contrôle automatique du format DWG', 'qual', 'actions'],
  ['Action', 'AC-027 Grille de complétude dans le circuit de réception', 'qual', 'actions'],
  ['NC', 'NC-2026-014 Plans DWG non conformes au gabarit', 'qual', 'nc'],
  ['Audit', 'A-08 Audit de suivi de certification', 'qual', 'audits'],
  ['Risque', 'R-06 Perte de données lors de la migration GMAO', 'qual', 'risques'],
  ['Formulaire', 'FO-RX-02 Fiche de réception de livraison', 'wf', 'forms'],
  ['Livraison', 'OP-2026-014 Groupe scolaire Jean-Moulin · Lot 03 CVC', 'pat', 'livraisons'],
  ['Équipement', "JM-B2-CVC-CTA-01 Centrale de traitement d'air", 'pat', 'equipements'],
  ['Contrat', 'CT-2026-007 Contrat P2 maintenance Jean-Moulin', 'pat', 'contrats'],
  ['Modèle', 'Modèle · Réception de livraison (DOE)', 'proc', 'modeles'],
  ['Utilisateur', 'G. Martin · Gestionnaire données techniques', 'admin', 'users'],
]

// Numéro de la capture de référence par écran (dossier design_handoff_trame/screenshots)
export const SHOTS: Record<string, string> = {
  dash: '01-tableau-de-bord', 'pat/livraisons': '02-patrimoine-livraisons-doe', 'pat/equipements': '03-patrimoine-equipements', 'pat/contrats': '04-patrimoine-contrats',
  'proc/fiche': '08-processus-fiche-identite', 'proc/revues': '10-processus-revues',
  'ged/lib': '11-documents-bibliotheque', 'ged/editor': '12-documents-editeur', 'ged/import': '13-documents-import', 'ged/publi': '14-documents-publications',
  'qual/nc': '15-qualite-non-conformites', 'qual/actions': '16-qualite-plan-actions', 'qual/audits': '17-qualite-audits-iso', 'qual/rapport': '18-qualite-rapports-audit', 'qual/risques': '19-qualite-risques', 'qual/parties': '20-qualite-parties-prenantes',
  'wf/inbox': '21-workflows-a-valider', 'wf/circuits': '22-workflows-circuits', 'wf/forms': '23-workflows-formulaires', 'wf/alerts': '24-workflows-alertes',
  'admin/users': '25-admin-utilisateurs', 'admin/params': '26-admin-parametres', 'admin/profil': '27-admin-profil', 'admin/notifs': '28-admin-notifications',
}
