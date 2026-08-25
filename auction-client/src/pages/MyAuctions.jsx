import { useEffect, useState } from 'react'
import { api } from '../api/api'
import { useAuth } from '../context/AuthContext'
import AuctionCard from '../components/AuctionCard'

export default function MyAuctions() {
  const { token } = useAuth()
  const [auctions, setAuctions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const data = await api.myAuctions(token)
        setAuctions(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [token])

  return (
    <div className="page">
      <h1>Mina auktioner</h1>

      {loading && <p>Laddar...</p>}
      {error && <p className="error-text">{error}</p>}
      {!loading && auctions.length === 0 && (
        <p className="empty-state">Du har inte skapat några auktioner än.</p>
      )}

      <div className="auction-grid">
        {auctions.map((a) => (
          <AuctionCard key={a.id} auction={a} />
        ))}
      </div>
    </div>
  )
}
