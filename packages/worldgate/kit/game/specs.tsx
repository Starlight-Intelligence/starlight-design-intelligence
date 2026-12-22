export type Spec = { part: string; minimum: string; recommended: string }

export function SystemRequirements({ specs, targets }: { specs: Spec[]; targets: { minimum: string; recommended: string } }) {
  return (
    <div className="wg-specs">
      <table>
        <caption>System requirements</caption>
        <thead><tr><td /><th scope="col">Minimum<small>{targets.minimum}</small></th><th scope="col">Recommended<small>{targets.recommended}</small></th></tr></thead>
        <tbody>{specs.map((s) => <tr key={s.part}><th scope="row">{s.part}</th><td data-label="Minimum">{s.minimum}</td><td data-label="Recommended">{s.recommended}</td></tr>)}</tbody>
      </table>
    </div>
  )
}
