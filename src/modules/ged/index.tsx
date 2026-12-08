import './ged.css'
import { GedProvider } from './store'
import Lib from './Lib'
import Editor from './Editor'
import Import from './Import'
import Publi from './Publi'

export default function Module({ tab }: { tab: string }) {
  return (
    <GedProvider>
      <div className="scroll">
        {tab === 'editor' ? <Editor /> : tab === 'import' ? <Import /> : tab === 'publi' ? <Publi /> : <Lib />}
      </div>
    </GedProvider>
  )
}
