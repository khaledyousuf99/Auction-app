import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api/api'
import { useAuth } from '../context/AuthContext'

function toLocalDateTimeInput(date) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export default function CreateAuction() {
  const { token } = useAuth()
  const navigate = useNavigate()

  const now = new Date()
  const inAWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [startDate, setStartDate] = useState(toLocalDateTimeInput(now))
  const [endDate, setEndDate] = useState(toLocalDateTimeInput(inAWeek))
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const id = await api.createAuction(
        {
          title,
          description,
          price: parseFloat(price),
          startDate,
          endDate,
        },
        token
      )
      navigate(`/auctions/${id}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page narrow">
      <div className="form-card">
        <h1>Skapa auktion</h1>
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
            Utropspris (kr)
            <input type="number" step="0.01" min="1" required value={price} onChange={(e) => setPrice(e.target.value)} />
          </label>
          <label>
            Startdatum
            <input type="datetime-local" required value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </label>
          <label>
            Slutdatum
            <input type="datetime-local" required value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </label>

          {error && <p className="error-text">{error}</p>}

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Skapar...' : 'Skapa auktion'}
          </button>
        </form>
      </div>
    </div>
  )
}
