import { useCallback, useEffect, useRef, useState } from 'react'

export type OutputLine = {
  kind: 'log' | 'warn' | 'error' | 'info' | 'system'
  text: string
}

type WorkerToMain =
  | { type: 'output'; kind: OutputLine['kind']; text: string }
  | { type: 'done' }
  | { type: 'error'; message: string }

const RUN_TIMEOUT_MS = 10_000

export function useRunner() {
  const workerRef = useRef<Worker | null>(null)
  const timeoutRef = useRef<number | null>(null)
  const [lines, setLines] = useState<OutputLine[]>([])
  const [running, setRunning] = useState(false)

  const clearTimer = () => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }

  const createWorker = useCallback(() => {
    const w = new Worker(new URL('./runner.worker.ts', import.meta.url), { type: 'module' })
    w.onmessage = (ev: MessageEvent<WorkerToMain>) => {
      const msg = ev.data
      if (msg.type === 'output') {
        setLines((prev) => [...prev, { kind: msg.kind, text: msg.text }])
      } else if (msg.type === 'done') {
        clearTimer()
        setRunning(false)
      } else if (msg.type === 'error') {
        setLines((prev) => [...prev, { kind: 'error', text: msg.message }])
        clearTimer()
        setRunning(false)
      }
    }
    return w
  }, [])

  const run = useCallback(
    (source: string, language: 'typescript' | 'javascript') => {
      setLines([])
      setRunning(true)
      if (!workerRef.current) workerRef.current = createWorker()
      const w = workerRef.current
      w.postMessage({ type: 'run', source, language })
      clearTimer()
      timeoutRef.current = window.setTimeout(() => {
        setLines((prev) => [
          ...prev,
          { kind: 'error', text: `Execution timed out after ${RUN_TIMEOUT_MS}ms — worker terminated.` },
        ])
        w.terminate()
        workerRef.current = null
        timeoutRef.current = null
        setRunning(false)
      }, RUN_TIMEOUT_MS)
    },
    [createWorker],
  )

  const clear = useCallback(() => setLines([]), [])

  useEffect(() => {
    return () => {
      workerRef.current?.terminate()
      clearTimer()
    }
  }, [])

  return { lines, running, run, clear }
}
