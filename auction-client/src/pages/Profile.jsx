import { useState } from 'react'
import { api } from '../api/api'
import { useAuth } from '../context/AuthContext'

export default function Profile() {
  const { user, token } = useAuth()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)
    try {
      await api.updatePassword({ currentPassword, newPassword }, token)
      setMessage('Lösenordet är uppdaterat.')
      setCurrentPassword('')
      setNewPassword('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page narrow">
      <div className="form-card">
        <h1>Mitt konto</h1>
        <p className="hint-text">
          Användarnamn: <strong>{user.userName}</strong> (kan inte ändras)
          <br />
          E-post: <strong>{user.email}</strong>
        </p>

        <h2 className="section-title">Byt lösenord</h2>
        <form onSubmit={handleSubmit}>
          <label>
            Nuvarande lösenord
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </label>
          <label>
            Nytt lösenord
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </label>

          {message && <p className="success-text">{message}</p>}
          {error && <p className="error-text">{error}</p>}

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Sparar...' : 'Byt lösenord'}
          </button>
        </form>
      </div>
    </div>
  )
}
