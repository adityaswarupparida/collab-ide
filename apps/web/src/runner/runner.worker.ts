/// <reference lib="webworker" />
import { initialize, transform } from 'esbuild-wasm'
import esbuildWasmUrl from 'esbuild-wasm/esbuild.wasm?url'

type RunMessage = { type: 'run'; source: string; language: 'typescript' | 'javascript' }

let initialized: Promise<void> | null = null
function ensureInit() {
  if (!initialized) {
    initialized = initialize({ wasmURL: esbuildWasmUrl, worker: false })
  }
  return initialized
}

function post(kind: 'log' | 'warn' | 'error' | 'info' | 'system', text: string) {
  ;(self as unknown as Worker).postMessage({ type: 'output', kind, text })
}

function stringifyArg(a: unknown): string {
  if (typeof a === 'string') return a
  if (a instanceof Error) return a.stack ?? a.message
  try {
    return JSON.stringify(a, (_k, v) => (typeof v === 'bigint' ? v.toString() : v))
  } catch {
    return String(a)
  }
}

function installConsoleShim() {
  const make = (kind: 'log' | 'warn' | 'error' | 'info') => (...args: unknown[]) => {
    post(kind, args.map(stringifyArg).join(' '))
  }
  ;(self as unknown as { console: unknown }).console = {
    log: make('log'),
    warn: make('warn'),
    error: make('error'),
    info: make('info'),
    debug: make('log'),
    trace: make('log'),
  }
}

installConsoleShim()

self.addEventListener('unhandledrejection', (ev: PromiseRejectionEvent) => {
  const reason = ev.reason
  const msg = reason instanceof Error ? (reason.stack ?? reason.message) : String(reason)
  post('error', `Unhandled rejection: ${msg}`)
})

self.addEventListener('message', async (ev: MessageEvent<RunMessage>) => {
  const msg = ev.data
  if (msg.type !== 'run') return
  try {
    await ensureInit()
    const { code } = await transform(msg.source, {
      loader: msg.language === 'typescript' ? 'ts' : 'js',
      target: 'es2020',
    })
    const wrapped = `(async () => {\n${code}\n})()`
    const result = (0, eval)(wrapped) as Promise<unknown>
    await result
    ;(self as unknown as Worker).postMessage({ type: 'done' })
  } catch (e) {
    const message = e instanceof Error ? (e.stack ?? e.message) : String(e)
    ;(self as unknown as Worker).postMessage({ type: 'error', message })
  }
})
