import './wf.css'
import { WfProvider } from './store'
import Inbox from './Inbox'
import Circuits from './Circuits'
import Forms from './Forms'
import Alerts from './Alerts'

export default function Module({ tab }: { tab: string }) {
  return (
    <WfProvider>
      <div className="scroll">
        {tab === 'circuits' ? <Circuits /> : tab === 'forms' ? <Forms /> : tab === 'alerts' ? <Alerts /> : <Inbox />}
      </div>
    </WfProvider>
  )
}
