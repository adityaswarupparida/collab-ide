import { useEffect, useRef } from 'react'
import * as monaco from 'monaco-editor'
import type * as Y from 'yjs'
import { MonacoBinding } from 'y-monaco'
import type { Awareness } from 'y-protocols/awareness'

type Props = {
  ytext: Y.Text
  awareness: Awareness
  language: 'typescript' | 'javascript'
}

export function Editor({ ytext, awareness, language }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null)

  useEffect(() => {
    if (!containerRef.current) return
    const uri = monaco.Uri.parse(
      `inmemory://collab/${Math.random().toString(36).slice(2)}.ts`,
    )
    const model = monaco.editor.createModel('', 'typescript', uri)
    const editor = monaco.editor.create(containerRef.current, {
      model,
      theme: 'vs-dark',
      automaticLayout: true,
      fontSize: 14,
      minimap: { enabled: false },
      tabSize: 2,
      scrollBeyondLastLine: false,
    })
    editorRef.current = editor

    const binding = new MonacoBinding(ytext, model, new Set([editor]), awareness)

    return () => {
      binding.destroy()
      editor.dispose()
      model.dispose()
      editorRef.current = null
    }
  }, [ytext, awareness])

  useEffect(() => {
    const editor = editorRef.current
    if (!editor) return
    const model = editor.getModel()
    if (model) monaco.editor.setModelLanguage(model, language)
  }, [language])

  return <div ref={containerRef} className="editor" />
}
