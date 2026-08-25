import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api/api'
import { useAuth } from '../context/AuthContext'

function formatDate(d) {
  return new Date(d).toLocaleString('sv-SE', { dateStyle: 'medium', timeStyle: 'short' })
}

export default function AuctionDetail() {
  const { id } = useParams()
  const { token, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [auction, setAuction] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [bidAmount, setBidAmount] = useState('')
  const [bidError, setBidError] = useState('')
  const [placingBid, setPlacingBid] = useState(false)

  async function load() {
    setLoading(true)
    setError('')
    try {
      const data = await api.getAuction(id, token)
      setAuction(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    
  }, [id])

  async function handleBid(e) {
    e.preventDefault()
    setBidError('')
    setPlacingBid(true)
    try {
      await api.placeBid(id, { amount: parseFloat(bidAmount) }, token)
      setBidAmount('')
      await load()
    } catch (err) {
      setBidError(err.message)
    } finally {
      setPlacingBid(false)
    }
  }

  async function handleRemoveBid(bidId) {
    try {
      await api.removeBid(bidId, token)
      await load()
    } catch (err) {
      setBidError(err.message)
    }
  }

  if (loading) return <div className="page"><p>Laddar auktion...</p></div>
  if (error) return <div className="page"><p className="error-text">{error}</p></div>
  if (!auction) return null

  return (
    <div className="page narrow">
      <div className="detail-card">
        <div className="detail-header">
          <h1>{auction.title}</h1>
          <span className={`status-pill ${auction.isOpen ? 'open' : 'closed'}`}>
            {auction.isOpen ? 'Öppen' : 'Avslutad'}
          </span>
        </div>

        <p className="detail-owner">Säljare: {auction.ownerName}</p>
        <p className="detail-description">{auction.description}</p>

        <div className="detail-meta">
          <div>
            <span className="label">Utropspris</span>
            <span className="value">{auction.price.toLocaleString('sv-SE')} kr</span>
          </div>
          <div>
            <span className="label">Slutar</span>
            <span className="value">{formatDate(auction.endDate)}</span>
          </div>
        </div>

        {auction.canEdit && (
          <Link to={`/auctions/${auction.id}/edit`} className="btn btn-ghost">
            Redigera auktion
          </Link>
        )}

        {!auction.isOpen && (
          <div className="winning-bid">
            <h3>Vinnande bud</h3>
            <p>{auction.winningBid ? `${auction.winningBid.toLocaleString('sv-SE')} kr` : 'Inga bud lades.'}</p>
          </div>
        )}

        {auction.isOpen && (
          <div className="bid-section">
            <h3>Budhistorik</h3>
            {auction.bids.length === 0 && <p className="empty-state">Inga bud ännu. Bli den första!</p>}
            <ul className="bid-list">
              {auction.bids.map((b, i) => (
                <li key={b.id}>
                  <span>{b.userName}</span>
                  <span>{b.amount.toLocaleString('sv-SE')} kr</span>
                  <span className="bid-date">{formatDate(b.date)}</span>
                  {i === 0 &&
                    isAuthenticated &&
                    b.userName === JSON.parse(localStorage.getItem('auctionUser'))?.userName && (
                      <button className="btn btn-ghost btn-small" onClick={() => handleRemoveBid(b.id)}>
                        Ångra
                      </button>
                    )}
                </li>
              ))}
            </ul>

            {auction.canBid && (
              <form className="bid-form" onSubmit={handleBid}>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="Ditt bud i kr"
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                  required
                />
                <button type="submit" className="btn btn-primary" disabled={placingBid}>
                  {placingBid ? 'Lägger bud...' : 'Lägg bud'}
                </button>
              </form>
            )}

            {!isAuthenticated && (
              <p className="hint-text">
                <Link to="/login">Logga in</Link> för att kunna lägga bud.
              </p>
            )}

            {isAuthenticated && auction.isOwner && (
              <p className="hint-text">Du kan inte lägga bud på din egen auktion.</p>
            )}

            {bidError && <p className="error-text">{bidError}</p>}
          </div>
        )}
      </div>
    </div>
  )
}
