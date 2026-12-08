import Fiche from './Fiche'
import Revues from './Revues'
import Carto from './Carto'
import Modeles from './Modeles'
import Editor from './Editor'
import Raci from './Raci'

export default function Processus({ tab }: { tab: string }) {
  if (tab === 'editor') return <Editor />
  return (
    <div className="scroll">
      {tab === 'carto' && <Carto />}
      {tab === 'modeles' && <Modeles />}
      {tab === 'raci' && <Raci />}
      {tab === 'fiche' && <Fiche />}
      {tab === 'revues' && <Revues />}
    </div>
  )
}
