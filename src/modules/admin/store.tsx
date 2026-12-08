import { createContext, useContext, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'

export const ROLES = ['Responsable qualité', 'Gestionnaire données techniques', 'Pilote de processus', 'Valideur / approbateur', 'Exploitant / mainteneur', 'Auditeur', 'Administrateur']
export const MODS = ['Patrimoine', 'Processus', 'Documents', 'Qualité', 'Workflows', 'Administration']
export const LV = ['—', 'Lecture', 'Contribution', 'Validation', 'Admin']
export const EVENTS = ["Validation à traiter", "Échéance d'action", 'Commentaire / mention', "Publication d'un document", 'Risque critique', 'Livraison DOE reçue']
export const CHANNELS = ['Application', 'E-mail', 'Mobile']

export type User = { n: string; m: string; r: string; p: string; l: string; last: string; on: boolean }
export type Notif = { k: string; t: string; m: string; w: string; read: boolean; mod: string; tab: string }
export type Nom = { p: string; t: string; c: string; r: string }

const USERS: User[] = [
  { n: 'Nadia Roux', m: 'n.roux@collectivite.fr', r: 'Responsable qualité', p: 'Tous les sites', l: 'FR', last: 'Maintenant', on: true },
  { n: 'Guillaume Martin', m: 'g.martin@collectivite.fr', r: 'Gestionnaire données techniques', p: 'Réalisation', l: 'FR', last: 'il y a 5 min', on: true },
  { n: 'Julie Petit', m: 'j.petit@collectivite.fr', r: 'Pilote de processus', p: 'P-03 · P-04 · P-05', l: 'FR · EN', last: 'il y a 12 min', on: true },
  { n: 'Damien Morel', m: 'd.morel@collectivite.fr', r: 'Valideur / approbateur', p: 'Direction technique', l: 'FR', last: 'Hier', on: true },
  { n: 'Amel Leroy', m: 'a.leroy@collectivite.fr', r: 'Pilote de processus', p: 'P-07', l: 'FR', last: '08/10', on: true },
  { n: 'Dalkia Services', m: 'exploitation@dalkia.fr', r: 'Exploitant / mainteneur', p: 'Jean-Moulin', l: 'FR', last: '02/10', on: true },
  { n: 'Cabinet Certiqual', m: 'audit@certiqual.fr', r: 'Auditeur', p: 'Lecture seule · A-08', l: 'EN', last: '14/05', on: false },
]
const P0: Record<string, number[]> = {
  'Responsable qualité': [2, 3, 3, 4, 4, 1], 'Gestionnaire données techniques': [3, 2, 2, 1, 1, 0], 'Pilote de processus': [1, 3, 2, 2, 2, 0],
  'Valideur / approbateur': [1, 3, 3, 3, 3, 0], 'Exploitant / mainteneur': [2, 1, 1, 1, 0, 0], Auditeur: [1, 1, 1, 2, 1, 0], Administrateur: [4, 4, 4, 4, 4, 4],
}
const NOMS: Nom[] = [
  { p: 'PR', t: 'Procédure', c: 'Documentaire standard', r: 'Annuelle' }, { p: 'MO', t: 'Mode opératoire', c: 'Documentaire standard', r: '2 ans' },
  { p: 'FO', t: 'Formulaire', c: 'Documentaire standard', r: '2 ans' }, { p: 'EN', t: 'Enregistrement', c: 'Aucun (archivage)', r: '—' },
  { p: 'CH', t: 'Charte / référentiel', c: 'Documentaire + direction', r: 'Annuelle' }, { p: 'CT', t: 'Contrat', c: "Contrat d'exploitation", r: 'À échéance' },
]
const NOTIFS: Notif[] = [
  { k: 'Validation', t: 'PR-DT-003 v3.2 attend votre vérification', m: 'Soumis par G. Martin · échéance 14/10', w: 'il y a 2 h', read: false, mod: 'wf', tab: 'inbox' },
  { k: 'Alerte', t: 'AC-024 a dépassé son échéance', m: "Réduire le délai d'intégration GMAO · J. Petit", w: 'il y a 4 h', read: false, mod: 'qual', tab: 'actions' },
  { k: 'Mention', t: 'G. Martin vous a mentionnée', m: '« Contrôle de complétude » — ajouter le gabarit ?', w: 'il y a 5 h', read: false, mod: 'proc', tab: 'editor' },
  { k: 'Risque', t: 'R-06 passé en criticité 16', m: 'Perte de données lors de la migration GMAO', w: 'Hier', read: false, mod: 'qual', tab: 'risques' },
  { k: 'Livraison', t: 'DOE reçu · OP-2026-015 Crèche Les Lilas', m: 'Thermiq SAS · 128 fichiers', w: 'Hier', read: false, mod: 'pat', tab: 'livraisons' },
  { k: 'Publication', t: 'MO-DT-007 v1.4 publiée', m: '41 / 48 accusés de lecture', w: '02/10', read: true, mod: 'ged', tab: 'publi' },
  { k: 'Audit', t: 'A-08 confirmé au 18/11', m: 'Cabinet Certiqual · 2 jours', w: '30/09', read: true, mod: 'qual', tab: 'audits' },
]

type Ctx = {
  users: User[]; setUsers: Dispatch<SetStateAction<User[]>>
  perms: Record<string, number[]>; setPerms: Dispatch<SetStateAction<Record<string, number[]>>>
  noms: Nom[]; setNoms: Dispatch<SetStateAction<Nom[]>>
  pattern: string; setPattern: (v: string) => void
  isos: Record<string, boolean>; setIsos: Dispatch<SetStateAction<Record<string, boolean>>>
  prefs: Record<string, boolean>; setPrefs: Dispatch<SetStateAction<Record<string, boolean>>>
  pname: string; setPname: (v: string) => void
  notifs: Notif[]; setNotifs: Dispatch<SetStateAction<Notif[]>>
}
const C = createContext<Ctx | null>(null)
export const useAdmin = () => useContext(C)!

export function AdminProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState(USERS)
  const [perms, setPerms] = useState(P0)
  const [noms, setNoms] = useState(NOMS)
  const [pattern, setPattern] = useState('{SITE}-{BAT}{NIV}-{LOT}-{FAM}-{NUM}')
  const [isos, setIsos] = useState<Record<string, boolean>>({ '9001': true, '14001': false, '45001': false, '55001': true, '41001': false })
  const [prefs, setPrefs] = useState<Record<string, boolean>>({ '0-0': true, '0-1': true, '0-2': true, '1-0': true, '1-1': true, '2-0': true, '3-0': true, '4-0': true, '4-1': true, '4-2': true, '5-0': true })
  const [pname, setPname] = useState('Nadia Roux')
  const [notifs, setNotifs] = useState(NOTIFS)
  return <C.Provider value={{ users, setUsers, perms, setPerms, noms, setNoms, pattern, setPattern, isos, setIsos, prefs, setPrefs, pname, setPname, notifs, setNotifs }}>{children}</C.Provider>
}
