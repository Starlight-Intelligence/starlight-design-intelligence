export type Edition = { name: string; price: string; when: string; href: string; action: string; has: Record<string, string | boolean> }

/** What you get in each edition, side by side. Turns into cards on a phone. */
export function EditionTable({ editions, rows, caption }: { editions: Edition[]; rows: string[]; caption: string }) {
  return (
    <div className="wg-editions">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr><td />{editions.map((e) => <th key={e.name} scope="col"><strong>{e.name}</strong><span>{e.price}</span><small>{e.when}</small></th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r}>
              <th scope="row">{r}</th>
              {editions.map((e) => {
                const v = e.has[r]
                return <td key={e.name} data-label={e.name} data-no={v ? undefined : ''}>{v === true ? 'Yes' : v || 'No'}</td>
              })}
            </tr>
          ))}
        </tbody>
        <tfoot><tr><td />{editions.map((e) => <td key={e.name}><a className="wg-button" data-kind="quiet" href={e.href}>{e.action}</a></td>)}</tr></tfoot>
      </table>
    </div>
  )
}
