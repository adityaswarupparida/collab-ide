import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { RoomJoin } from './RoomJoin'
import { EditorPage } from './EditorPage'
import './monaco-setup'
import './styles.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RoomJoin />} />
        <Route path="/r/:roomId" element={<EditorPage />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
)
