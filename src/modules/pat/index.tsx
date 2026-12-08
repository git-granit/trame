import { useEffect } from 'react'
import './pat.css'
import { PatProvider, usePat } from './store'
import Livraisons from './Livraisons'
import Equipements from './Equipements'
import Contrats from './Contrats'

function Body({ tab }: { tab: string }) {
  const { consumeKeep, clearDetail } = usePat()
  // Quitter un onglet referme les fiches ouvertes, sauf navigation croisée voulue (jump)
  useEffect(() => { if (!consumeKeep()) clearDetail() }, [tab]) // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="scroll">{tab === 'equipements' ? <Equipements /> : tab === 'contrats' ? <Contrats /> : <Livraisons />}</div>
}

export default function Module({ tab }: { tab: string }) {
  return <PatProvider><Body tab={tab} /></PatProvider>
}
