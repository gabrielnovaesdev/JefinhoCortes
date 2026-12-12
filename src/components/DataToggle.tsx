/** DEV ONLY (break-ui): flips the page between demo content and the stress-test fixtures in content.worst.ts. */
const modes = [
  ['', 'Demo'],
  ['worst', 'Pior caso'],
  ['min', 'Mínimo'],
] as const

export function DataToggle() {
  const cur = new URLSearchParams(location.search).get('data') ?? ''
  const go = (m: string) => {
    const u = new URL(location.href)
    if (m) u.searchParams.set('data', m)
    else u.searchParams.delete('data')
    u.hash = ''
    location.href = u.toString()
  }
  return (
    <div
      role="radiogroup"
      aria-label="Dados de teste"
      style={{
        position: 'fixed',
        left: '50%',
        bottom: 92,
        translate: '-50% 0',
        zIndex: 400,
        display: 'flex',
        gap: 2,
        padding: 3,
        borderRadius: 999,
        background: '#d4d4d4',
        font: '500 12px/1 system-ui, sans-serif',
        boxShadow: '0 4px 14px rgb(0 0 0 / 0.25)',
      }}
    >
      {modes.map(([m, label]) => (
        <button
          key={m}
          type="button"
          role="radio"
          aria-checked={cur === m}
          onClick={() => go(m)}
          style={{ border: 0, borderRadius: 999, padding: '7px 12px', whiteSpace: 'nowrap', cursor: 'pointer', color: '#111', background: cur === m ? '#fff' : 'transparent' }}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
