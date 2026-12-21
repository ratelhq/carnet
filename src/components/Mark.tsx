import { markAll } from '../lib/text'

/** The letters a query matches, in the accent. Accents and case are folded, so "cafe" marks "café". */
export function Mark({ text, q }: { text: string; q: string }) {
  const segs = markAll(text, q)
  if (!segs) return <>{text}</>
  return (
    <>
      {segs.map((s, i) =>
        s.hit ? (
          <span key={i} className="hl">
            {s.t}
          </span>
        ) : (
          <span key={i}>{s.t}</span>
        ),
      )}
    </>
  )
}
