import { MODS, SHOTS } from '../nav'
import { PageHeader } from '../ui'

export default function Placeholder({ mod, tab }: { mod: string; tab: string }) {
  const m = MODS.find((x) => x.id === mod)!
  const sub = m.subs.find((s) => s[0] === tab)
  const key = tab ? `${mod}/${tab}` : mod
  return (
    <div className="page">
      <PageHeader kicker={m.label} title={sub ? sub[1] : m.label} />
      <div className="placeholder">
        <div className="kicker">À implémenter</div>
        <p style={{ fontSize: 16, fontWeight: 600, margin: '8px 0' }}>Cet écran sera développé dans une prochaine étape.</p>
        <p className="text-muted" style={{ margin: 0 }}>
          Référence : <code>design_handoff_trame/screenshots/{SHOTS[key] ?? ''}.png</code>
        </p>
      </div>
    </div>
  )
}
