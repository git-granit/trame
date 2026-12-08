import './admin.css'
import { AdminProvider } from './store'
import Users from './Users'
import Params from './Params'
import Profil from './Profil'
import Notifs from './Notifs'

export default function Module({ tab }: { tab: string }) {
  return (
    <AdminProvider>
      <div className="scroll">
        {tab === 'params' ? <Params /> : tab === 'profil' ? <Profil /> : tab === 'notifs' ? <Notifs /> : <Users />}
      </div>
    </AdminProvider>
  )
}
