export default function Toggle({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <div className="wf-toggle" role="switch" aria-checked={on} aria-label={label} tabIndex={0} onClick={(e) => { e.stopPropagation(); onClick() }}
      onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); onClick() } }}
      style={{ background: on ? 'var(--color-text)' : 'transparent' }}>
      <i style={{ left: on ? 18 : 2, background: on ? 'var(--color-bg)' : 'var(--color-text)' }} />
    </div>
  )
}
