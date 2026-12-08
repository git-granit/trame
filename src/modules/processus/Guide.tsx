import { useEffect, useState, type ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'
import './Guide.css'

const FMTS: [string, string][] = [['Swimlane', 'Swimlane'], ['SIPOC', 'SIPOC'], ['Turtle', 'Turtle'], ['Bowtie', 'Bowtie']]
const TITLES: Record<string, string> = {
  Swimlane: 'Swimlane — logigramme en couloirs',
  SIPOC: "SIPOC — vue d'ensemble",
  Turtle: 'Turtle — la tortue de processus',
  Bowtie: "Bowtie — analyse d'un risque",
}

const Num = ({ n }: { n: number | string }) => <span className="gd-num">{n}</span>
const Tip = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="gd-tip"><AlertTriangle size={26} /><div><b>{title}</b> {children}</div></div>
)
const Q = ({ n, q, ex }: { n: number | string; q: string; ex: string }) => (
  <div className="gd-q"><Num n={n} /><div><b>{q}</b><span>{ex}</span></div></div>
)

function SwimGuide() {
  const steps: [string, string][] = [
    ['Définir le début et la fin', "L'événement déclencheur et le résultat attendu."],
    ['Un couloir par acteur', 'Un service, une fonction ou un système — jamais une personne nommée.'],
    ['Placer chaque étape chez celui qui la réalise', 'Un verbe à l’infinitif + un objet : « Contrôler la complétude ».'],
    ['Poser les décisions en question fermée', 'Chaque sortie du losange porte « Oui » ou « Non ».'],
    ['Relier dans l’ordre chronologique', 'Les retours en arrière (pointillés) révèlent les boucles.'],
    ['Enrichir chaque étape', 'Durée, documents, indicateur : dans le panneau de propriétés.'],
  ]
  return (
    <>
      <p className="gd-intro">Le Swimlane (logigramme en couloirs) montre <b>qui fait quoi, dans quel ordre</b>. Chaque couloir horizontal correspond à un acteur ; le temps s'écoule de gauche à droite.</p>
      <div className="gd-swim">
        {['Entreprise', 'Gestionnaire de données', 'Exploitant'].map((l, i) => (
          <div key={l} className="gd-lane" style={{ top: i * 74 }}><span>{l}</span></div>
        ))}
        <div className="gd-sh gd-start" style={{ left: 150, top: 22 }} />
        <div className="gd-sh gd-box" style={{ left: 210, top: 12 }}>Remettre le DOE</div>
        <div className="gd-sh gd-box" style={{ left: 340, top: 86 }}>Contrôler la complétude</div>
        <div className="gd-sh gd-dec" style={{ left: 500, top: 84 }}><span>Complet ?</span></div>
        <div className="gd-sh gd-end" style={{ left: 640, top: 170 }} />
        <span className="gd-lbl" style={{ left: 556, top: 100 }}>Oui</span>
        <span className="gd-lbl" style={{ left: 520, top: 54 }}>Non</span>
        {[[128, 12], [202, 4], [332, 78], [492, 76], [628, 164]].map(([x, y], i) => <span key={i} className="gd-pin" style={{ left: x, top: y }}>{i + 1}</span>)}
      </div>
      <div className="gd-grid2">
        {steps.map(([t, d], i) => <div key={i} className="gd-step"><Num n={i + 1} /><div><b>{t}</b><span>{d}</span></div></div>)}
      </div>
      <Tip title="Une étape = une action.">Au-delà de 15 étapes, découpez en sous-processus.</Tip>
    </>
  )
}

function SipocGuide() {
  const cols: [string, string, ReactNode][] = [
    ['S', 'Fournisseurs', <Q key="a" n={6} q="Qui fournit chaque entrée ?" ex="Ex. entreprise titulaire, maîtrise d'œuvre" />],
    ['I', 'Entrées', <><Q key="a" n={5} q="Quelles entrées sont nécessaires pour démarrer ?" ex="Ex. DOE, PV de réception" /><Q key="b" n={7} q="Qu'attend le processus de chaque entrée ?" ex="Ex. DOE complet, plans au format DWG" /></>],
    ['P', 'Processus', <><Q key="a" n={1} q="Quand démarre le processus ?" ex="Ex. réception du DOE" /><div className="gd-q"><div><b>Liste des étapes du processus</b><span>4 à 7 étapes, un verbe chacune</span></div></div><Q key="c" n="1" q="Quand se termine le processus ?" ex="Ex. données intégrées au référentiel" /></>],
    ['O', 'Sorties', <><Q key="a" n={2} q="Quelles sont les sorties du processus ?" ex="Ex. fiches équipements, GMAO à jour" /><Q key="b" n={4} q="Qu'attend le client pour chaque sortie ?" ex="Ex. données fiables sous 30 jours" /></>],
    ['C', 'Clients', <Q key="a" n={3} q="Qui sont les clients de chaque sortie ?" ex="Ex. exploitant, gestionnaire de patrimoine" />],
  ]
  return (
    <>
      <p className="gd-intro">Le SIPOC décrit un processus d'un seul coup d'œil, de ses fournisseurs à ses clients. On le remplit <b>en partant du centre</b>, puis vers la droite (ce que le processus produit et pour qui), et enfin vers la gauche (ce dont il a besoin et auprès de qui).</p>
      <div className="gd-sipoc">
        {cols.map(([l, n, body], i) => (
          <div key={l} className={i === 2 ? 'gd-sipoc-col accent' : 'gd-sipoc-col'}>
            <div className="gd-sipoc-head"><span>{l}</span>{n}</div>
            <div className="gd-sipoc-body">{body}</div>
          </div>
        ))}
      </div>
      <div className="gd-order"><b>Ordre de remplissage</b>{['1 Début et fin', '2 Sorties', '3 Clients', '4 Attentes clients', '5 Entrées', '6 Fournisseurs', '7 Exigences sur les entrées'].map((t, i, a) => <span key={t}>{t}{i < a.length - 1 && <em>→</em>}</span>)}</div>
      <Tip title="Restez simple et global.">Le SIPOC est une vue d'ensemble : le détail des étapes se fait ensuite dans le Swimlane.</Tip>
    </>
  )
}

function TurtleGuide() {
  const cells: [number, string, string, string][] = [
    [5, 'Avec quoi ?', 'Moyens matériels et outils', 'Ex. GMAO, visionneuse DWG'],
    [4, 'Avec qui ?', 'Acteurs et compétences', 'Ex. gestionnaire de données formé BIM'],
    [6, 'Comment ?', 'Méthodes et procédures', 'Ex. PR-DT-003, charte de codification'],
    [2, 'Quoi en entrée ?', "Données d'entrée", 'Ex. DOE, PV de réception'],
    [1, 'Le processus', 'Finalité et pilote', 'Pourquoi existe-t-il ? Qui en répond ?'],
    [3, 'Quoi en sortie ?', 'Données de sortie', 'Ex. référentiel patrimonial à jour'],
    [7, 'Combien ?', 'Indicateurs et objectifs', "Ex. délai d'intégration ≤ 15 j"],
    [8, 'Quels risques ?', 'Risques et opportunités', 'Ex. DOE incomplet à la livraison'],
    [9, 'Quelles preuves ?', 'Informations documentées', 'Ex. grille de complétude signée'],
  ]
  return (
    <>
      <p className="gd-intro">La Tortue (Turtle) fait l'inventaire de <b>tout ce dont le processus a besoin pour fonctionner</b>. Le processus est au centre ; les six questions autour sont celles que pose un auditeur ISO 9001.</p>
      <div className="gd-turtle">
        {cells.map(([n, q, t, ex]) => (
          <div key={n} className={n === 1 ? 'gd-tcell center' : 'gd-tcell'}>
            <Num n={n} /><div><small>{q}</small><b>{t}</b><span>{ex}</span></div>
          </div>
        ))}
      </div>
      <div className="gd-order"><b>Ordre de remplissage</b>{['1 Processus', '2–3 Entrées / sorties', '4–6 Ressources et méthodes', '7–9 Pilotage et preuves'].map((t, i, a) => <span key={t}>{t}{i < a.length - 1 && <em>→</em>}</span>)}</div>
      <Tip title="Chaque case doit se vérifier en audit.">Reliez-la à un document de la GED ou à un indicateur.</Tip>
    </>
  )
}

function BowtieGuide() {
  return (
    <>
      <p className="gd-intro">Le nœud papillon (Bowtie) analyse <b>un risque précis</b>. À gauche, ce qui peut le provoquer et comment l'éviter ; à droite, ce qu'il entraîne et comment en limiter les effets.</p>
      <div className="gd-bow">
        <div className="gd-bcol">
          <Q n={2} q="Quelles causes peuvent le provoquer ?" ex="Ex. DOE remis hors délai" />
          <div className="gd-chip">Cause 2 · formats non conformes</div>
          <div className="gd-chip">Cause 3 · absence de contrôle</div>
        </div>
        <div className="gd-bcol dark">
          <Q n={4} q="Barrières préventives" ex="Comment l'empêcher d'arriver ? Ex. clause DOE au marché" />
          <em>↓ Réduit la probabilité</em>
        </div>
        <div className="gd-bcol event">
          <Q n={1} q="Quel événement redouté ?" ex="Ex. référentiel patrimonial erroné" />
        </div>
        <div className="gd-bcol dark">
          <Q n={5} q="Barrières de protection" ex="Comment limiter les effets ? Ex. relevé terrain de contrôle" />
          <em>↓ Réduit la gravité</em>
        </div>
        <div className="gd-bcol">
          <Q n={3} q="Quelles conséquences ?" ex="Ex. maintenance mal planifiée" />
          <div className="gd-chip">Conséquence 2 · surcoût d'exploitation</div>
          <div className="gd-chip">Conséquence 3 · non-conformité réglementaire</div>
        </div>
      </div>
      <p className="gd-intro"><b>Gauche — prévenir.</b> On agit avant l'événement, sur ses causes. <b>Droite — protéger.</b> On agit après, pour contenir les conséquences.</p>
      <Tip title="Un Bowtie = un seul risque.">Chaque barrière a un responsable et un moyen de vérification.</Tip>
    </>
  )
}

export default function Guide({ fmt, onClose, onApply }: { fmt: string; onClose: () => void; onApply: (f: string) => void }) {
  const [g, setG] = useState(fmt)
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])
  return (
    <div className="dialog-backdrop" onClick={onClose}>
      <div className="dialog gd-dialog" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="gd-head">
          <div><div className="kicker">Mode d'emploi</div><div className="dialog-title" style={{ margin: 0 }}>{TITLES[g]}</div></div>
          <div className="seg">
            {FMTS.map(([id, l]) => <label key={id} className="seg-opt"><input type="radio" name="guide" checked={g === id} onChange={() => setG(id)} />{l}</label>)}
          </div>
        </div>
        <div className="gd-body">
          {g === 'Swimlane' && <SwimGuide />}
          {g === 'SIPOC' && <SipocGuide />}
          {g === 'Turtle' && <TurtleGuide />}
          {g === 'Bowtie' && <BowtieGuide />}
        </div>
        <div className="dialog-actions">
          <button className="btn btn-secondary" onClick={onClose}>Fermer</button>
          <button className="btn btn-primary" onClick={() => { onApply(g); onClose() }}>{g === fmt ? 'Compléter mon processus →' : `Passer en vue ${g} →`}</button>
        </div>
      </div>
    </div>
  )
}
