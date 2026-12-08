import './qual.css'
import { QualProvider } from './store'
import Nc from './Nc'
import Actions from './Actions'
import Audits from './Audits'
import Rapport from './Rapport'
import Risques from './Risques'
import Parties from './Parties'

const PAGES: Record<string, () => JSX.Element> = { nc: Nc, actions: Actions, audits: Audits, rapport: Rapport, risques: Risques, parties: Parties }

export default function Module({ tab }: { tab: string }) {
  const Page = PAGES[tab] ?? Nc
  return (
    <QualProvider tab={tab}>
      <div className="scroll"><Page /></div>
    </QualProvider>
  )
}
