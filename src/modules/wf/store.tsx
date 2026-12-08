import { createContext, useContext, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import { CIRCUITS, FIELDS, INBOX, RULES, type Circuit, type FField, type InboxItem, type Rule } from './data'

type Store = {
  inbox: InboxItem[]; setInbox: Dispatch<SetStateAction<InboxItem[]>>
  circuits: Circuit[]; setCircuits: Dispatch<SetStateAction<Circuit[]>>
  fields: FField[]; setFields: Dispatch<SetStateAction<FField[]>>
  rules: Rule[]; setRules: Dispatch<SetStateAction<Rule[]>>
}
const Ctx = createContext<Store | null>(null)
export const useWf = () => useContext(Ctx)!

export function WfProvider({ children }: { children: ReactNode }) {
  const [inbox, setInbox] = useState(INBOX)
  const [circuits, setCircuits] = useState(CIRCUITS)
  const [fields, setFields] = useState(FIELDS)
  const [rules, setRules] = useState(RULES)
  return <Ctx.Provider value={{ inbox, setInbox, circuits, setCircuits, fields, setFields, rules, setRules }}>{children}</Ctx.Provider>
}
