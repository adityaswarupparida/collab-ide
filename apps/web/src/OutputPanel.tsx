import { useEffect, useRef } from 'react'
import type { OutputLine } from './runner/useRunner'

export function OutputPanel({ lines }: { lines: OutputLine[] }) {
  const bodyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = bodyRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines])

  return (
    <div className="output">
      <div className="output-header">Output</div>
      <div className="output-body" ref={bodyRef}>
        {lines.length === 0 ? (
          <div className="output-empty">No output yet. Click Run.</div>
        ) : (
          lines.map((l, i) => (
            <div key={i} className={`out out-${l.kind}`}>{l.text}</div>
          ))
        )}
      </div>
    </div>
  )
}
