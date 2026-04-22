import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'

export function RoomJoin() {
  const nav = useNavigate()
  const [joinId, setJoinId] = useState('')
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function createRoom() {
    setCreating(true)
    setError(null)
    try {
      const r = await fetch(`${API}/api/rooms`, { method: 'POST' })
      if (!r.ok) throw new Error(`create failed: ${r.status}`)
      const { id } = await r.json()
      nav(`/r/${id}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      setCreating(false)
    }
  }

  function join(e: React.FormEvent) {
    e.preventDefault()
    const id = joinId.trim()
    if (id) nav(`/r/${id}`)
  }

  return (
    <div className="join">
      <h1>collab-ide</h1>
      <button onClick={createRoom} disabled={creating}>
        {creating ? 'Creating…' : 'Create room'}
      </button>
      <div className="divider">or</div>
      <form onSubmit={join}>
        <input
          placeholder="Enter room ID"
          value={joinId}
          onChange={(e) => setJoinId(e.target.value)}
        />
        <button type="submit" disabled={!joinId.trim()}>Join</button>
      </form>
      {error && <div className="error">{error}</div>}
    </div>
  )
}
