import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import * as Y from 'yjs'
import { WebsocketProvider } from 'y-websocket'
import { Editor } from './Editor'
import { OutputPanel } from './OutputPanel'
import { useRunner } from './runner/useRunner'

const WS = import.meta.env.VITE_WS_URL ?? 'ws://localhost:8080/ws'

function randomName() {
  const adj = ['Swift', 'Calm', 'Bright', 'Bold', 'Witty', 'Lucky', 'Nimble', 'Quiet']
  const animal = ['Otter', 'Fox', 'Panda', 'Crane', 'Moose', 'Lynx', 'Heron', 'Badger']
  return `${adj[Math.floor(Math.random() * adj.length)]} ${animal[Math.floor(Math.random() * animal.length)]}`
}

function randomColor() {
  const h = Math.floor(Math.random() * 360)
  return `hsl(${h} 70% 55%)`
}

export function EditorPage() {
  const { roomId } = useParams<{ roomId: string }>()
  const [language, setLanguage] = useState<'typescript' | 'javascript'>('typescript')
  const [displayName] = useState(randomName)
  const userColor = useMemo(randomColor, [])

  const { ydoc, provider, ytext } = useMemo(() => {
    const doc = new Y.Doc()
    const text = doc.getText('content')
    const prov = new WebsocketProvider(WS, roomId!, doc)
    prov.awareness.setLocalStateField('user', {
      name: displayName,
      color: userColor,
    })
    return { ydoc: doc, provider: prov, ytext: text }
  }, [roomId, displayName, userColor])

  useEffect(() => {
    return () => {
      provider.destroy()
      ydoc.destroy()
    }
  }, [provider, ydoc])

  const { lines, running, run, clear } = useRunner()

  function handleRun() {
    const source = ytext.toString()
    run(source, language)
  }

  return (
    <div className="page">
      <header className="toolbar">
        <div className="room">
          room: <code>{roomId}</code>
        </div>
        <div className="controls">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as 'typescript' | 'javascript')}
          >
            <option value="typescript">TypeScript</option>
            <option value="javascript">JavaScript</option>
          </select>
          <button onClick={handleRun} disabled={running}>
            {running ? 'Running…' : 'Run'}
          </button>
          <button onClick={clear} disabled={running}>Clear</button>
        </div>
        <div className="user">
          <span className="user-dot" style={{ background: userColor }} />
          {displayName}
        </div>
      </header>
      <main className="split">
        <div className="editor-pane">
          <Editor ytext={ytext} awareness={provider.awareness} language={language} />
        </div>
        <div className="output-pane">
          <OutputPanel lines={lines} />
        </div>
      </main>
    </div>
  )
}
