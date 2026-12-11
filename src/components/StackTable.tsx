/** 표. 폰(600px 이하)에서는 행마다 '머리글: 값'으로 세로로 쌓인다(.stack). */
export default function StackTable({ head, rows, diff }: { head: string[]; rows: string[][]; diff?: (row: number, col: number) => boolean }) {
  return (
    <div className="tw">
      <table className="stack">
        <thead>
          <tr>{head.map((h) => <th key={h}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr className="row" key={r[0] + i}>
              {r.map((c, j) => (
                <td key={j} data-l={head[j]} className={diff?.(i, j) ? 'diff' : undefined}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
