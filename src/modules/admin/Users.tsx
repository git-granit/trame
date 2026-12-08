import { useState } from 'react'
import { Dialog, Field, PageHeader, useToast } from '../../ui'
import { LV, MODS, ROLES, useAdmin } from './store'

const initials = (n: string) => n.split(' ').map((w) => w[0]).join('').slice(0, 2)

function Switch({ on, size }: { on: boolean; size: 'sm' | 'lg' }) {
  const k = size === 'sm' ? (on ? 14 : 1) : on ? 18 : 2
  return <span className={'adm-sw ' + size} style={{ background: on ? 'var(--color-text)' : 'transparent' }}><i style={{ left: k, background: on ? 'var(--color-bg)' : 'var(--color-text)' }} /></span>
}
export { Switch }

export default function Users() {
  const { users, setUsers, perms, setPerms } = useAdmin()
  const notify = useToast()
  const [inv, setInv] = useState(false)
  const [invN, setInvN] = useState('')
  const [invE, setInvE] = useState('')
  const [invR, setInvR] = useState('Pilote de processus')
  const close = () => setInv(false)
  const invite = () => {
    const n = invN.trim() || 'Nouvel utilisateur'
    setUsers((u) => [...u, { n, m: invE.trim() || 'invitation envoyée', r: invR, p: 'À définir', l: 'FR', last: '—', on: true }])
    setInv(false); setInvN(''); setInvE('')
    notify(`Invitation envoyée à ${n}`)
  }
  return (
    <div className="page">
      <PageHeader kicker={`Administration · ${users.length} utilisateurs`} title="Utilisateurs & droits">
        <button className="btn btn-secondary" onClick={() => notify('Synchronisation annuaire (SAML / Azure AD) configurée')}>Annuaire / SSO</button>
        <button className="btn btn-primary" onClick={() => setInv(true)}>Inviter un utilisateur</button>
      </PageHeader>
      <div style={{ overflow: 'auto' }}>
        <table className="table" style={{ minWidth: 900 }}>
          <thead><tr><th>Utilisateur</th><th>Rôle</th><th>Périmètre</th><th>Dernière connexion</th><th>Statut</th></tr></thead>
          <tbody>
            {users.map((u, i) => (
              <tr key={u.n + i}>
                <td><div className="row" style={{ gap: 10 }}><div className="adm-av">{initials(u.n)}</div><div style={{ display: 'flex', flexDirection: 'column' }}><b style={{ fontSize: 13.5 }}>{u.n}</b><span className="text-muted" style={{ fontSize: 12 }}>{u.m}</span></div></div></td>
                <td><select className="input" value={u.r} onChange={(e) => setUsers((l) => l.map((x, j) => (j === i ? { ...x, r: e.target.value } : x)))} style={{ minHeight: 30, padding: '3px 6px', minWidth: 210 }}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select></td>
                <td>{u.p}</td>
                <td className="text-muted">{u.last}</td>
                <td><button className="row" style={{ gap: 8, cursor: 'pointer', fontSize: 12.5, background: 'none', border: 0, font: 'inherit', color: 'inherit', padding: 0 }} onClick={() => setUsers((l) => l.map((x, j) => (j === i ? { ...x, on: !x.on } : x)))} role="switch" aria-checked={u.on}><Switch on={u.on} size="sm" />{u.on ? 'Actif' : 'Suspendu'}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ borderTop: '2px solid var(--color-divider)', marginTop: 28, paddingTop: 16, overflow: 'auto' }}>
        <div className="row" style={{ alignItems: 'baseline', gap: 12, flexWrap: 'wrap', marginBottom: 10 }}>
          <h4 style={{ margin: 0 }}>Matrice des droits par rôle</h4>
          <span className="text-muted" style={{ fontSize: 12 }}>Cliquez une case : — → Lecture → Contribution → Validation → Admin</span>
        </div>
        <table className="table" style={{ minWidth: 860 }}>
          <thead><tr><th>Rôle</th>{MODS.map((m) => <th key={m}>{m}</th>)}</tr></thead>
          <tbody>
            {ROLES.map((r) => (
              <tr key={r}>
                <td style={{ fontWeight: 700 }}>{r}</td>
                {MODS.map((m, i) => {
                  const v = perms[r][i]
                  return (
                    <td key={m}>
                      <button className="adm-cell" onClick={() => setPerms((p) => ({ ...p, [r]: p[r].map((x, j) => (j === i ? (x + 1) % 5 : x)) }))}
                        style={{ background: v >= 3 ? (v === 4 ? 'var(--color-accent)' : 'var(--color-text)') : v === 2 ? 'var(--color-neutral-300)' : 'transparent', color: v >= 3 ? 'var(--color-bg)' : 'var(--color-text)', borderColor: v === 0 ? 'var(--color-divider)' : 'var(--color-text)' }}>{LV[v]}</button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {inv && (
        <Dialog title="Inviter un utilisateur" onClose={close} actions={<><button className="btn btn-secondary" onClick={close}>Annuler</button><button className="btn btn-primary" onClick={invite}>Envoyer l'invitation</button></>}>
          <Field label="Nom"><input className="input" value={invN} onChange={(e) => setInvN(e.target.value)} placeholder="Prénom Nom" autoFocus /></Field>
          <Field label="E-mail"><input className="input" value={invE} onChange={(e) => setInvE(e.target.value)} placeholder="nom@collectivite.fr" /></Field>
          <Field label="Rôle"><select className="input" value={invR} onChange={(e) => setInvR(e.target.value)}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select></Field>
        </Dialog>
      )}
    </div>
  )
}
