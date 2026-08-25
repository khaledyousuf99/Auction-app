import { useEffect, useState } from 'react'
import { api } from '../api/api'
import AuctionCard from '../components/AuctionCard'

export default function Home() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('open')
  const [auctions, setAuctions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadAuctions() {
    setLoading(true)
    setError('')
    try {
      const data = await api.searchAuctions(search, status)
      setAuctions(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAuctions()
    
  }, [status])

  function handleSubmit(e) {
    e.preventDefault()
    loadAuctions()
  }

  return (
    <div className="page">
      <section className="hero">
        <h1>Hitta din nästa vinnande auktion</h1>
        <p>Sök bland pågående och avslutade auktioner.</p>
      </section>

      <form className="search-bar" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Sök på titel..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="open">Pågående</option>
          <option value="closed">Avslutade</option>
        </select>
        <button type="submit" className="btn btn-primary">Sök</button>
      </form>

      {loading && <p>Laddar auktioner...</p>}
      {error && <p className="error-text">{error}</p>}

      {!loading && auctions.length === 0 && (
        <p className="empty-state">Inga auktioner hittades. Prova ett annat sökord.</p>
      )}

      <div className="auction-grid">
        {auctions.map((a) => (
          <AuctionCard key={a.id} auction={a} />
        ))}
      </div>
    </div>
  )
}
