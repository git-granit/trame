import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

type Notify = (msg: string) => void
const ToastCtx = createContext<Notify>(() => {})
export const useToast = () => useContext(ToastCtx)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState('')
  const t = useRef<number>()
  const notify = useCallback((m: string) => {
    setMsg(m)
    window.clearTimeout(t.current)
    t.current = window.setTimeout(() => setMsg(''), 2800)
  }, [])
  return (
    <ToastCtx.Provider value={notify}>
      {children}
      {msg && (
        <div className="toast" role="status">
          <i />
          {msg}
        </div>
      )}
    </ToastCtx.Provider>
  )
}

export function PageHeader({ kicker, title, children }: { kicker: string; title: string; children?: ReactNode }) {
  return (
    <div className="page-head">
      <div>
        <div className="kicker">{kicker}</div>
        <h2>{title}</h2>
      </div>
      <div className="spacer" />
      <div className="row">{children}</div>
    </div>
  )
}

export function Dialog({ title, onClose, children, actions, width = 520 }: { title: string; onClose: () => void; children: ReactNode; actions: ReactNode; width?: number }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])
  return (
    <div className="dialog-backdrop" onClick={onClose}>
      <div className="dialog" style={{ width, maxWidth: '92vw' }} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="dialog-title">{title}</div>
        <div className="dialog-body fieldrow">{children}</div>
        <div className="dialog-actions">{actions}</div>
      </div>
    </div>
  )
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="field">
      <label>{label}</label>
      {children}
    </div>
  )
}
