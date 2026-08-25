import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../api/api'
import { useAuth } from '../context/AuthContext'

function toLocalDateTimeInput(dateString) {
  const date = new Date(dateString)
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export default function EditAuction() {
  const { id } = useParams()
  const { token } = useAuth()
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [endDate, setEndDate] = useState('')
  const [hasBids, setHasBids] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const data = await api.getAuction(id, token)
        if (!data.canEdit) {
          navigate('/')
          return
        }
        setTitle(data.title)
        setDescription(data.description)
        setPrice(data.price)
        setEndDate(toLocalDateTimeInput(data.endDate))
        setHasBids((data.bids && data.bids.length > 0) || false)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
    
  }, [id])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      await api.updateAuction(id, { title, description, price: parseFloat(price), endDate }, token)
      navigate(`/auctions/${id}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="page"><p>Laddar...</p></div>

  return (
    <div className="page narrow">
      <div className="form-card">
        <h1>Redigera auktion</h1>
        <form onSubmit={handleSubmit}>
          <label>
            Titel
            <input required value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <label>
            Beskrivning
            <textarea required rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>
          <label>
            Utropspris (kr) {hasBids && <span className="hint-text">– kan inte ändras, det finns redan bud</span>}
            <input
              type="number"
              step="0.01"
              min="1"
              required
              disabled={hasBids}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </label>
          <label>
            Slutdatum
            <input type="datetime-local" required value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </label>

          {error && <p className="error-text">{error}</p>}

          <button type="submit" className="btn btn-primary btn-block" disabled={saving}>
            {saving ? 'Sparar...' : 'Spara ändringar'}
          </button>
        </form>
      </div>
    </div>
  )
}
