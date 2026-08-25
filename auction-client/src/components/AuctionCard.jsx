import { Link } from 'react-router-dom'

function formatDate(d) {
  return new Date(d).toLocaleString('sv-SE', { dateStyle: 'short', timeStyle: 'short' })
}

export default function AuctionCard({ auction }) {
  const currentPrice = auction.highestBid ?? auction.price

  return (
    <Link to={`/auctions/${auction.id}`} className="auction-card">
      <div className="auction-card-top">
        <h3>{auction.title}</h3>
        <span className={`status-pill ${auction.isOpen ? 'open' : 'closed'}`}>
          {auction.isOpen ? 'Öppen' : 'Avslutad'}
        </span>
      </div>
      <p className="auction-card-owner">Säljare: {auction.ownerName}</p>
      <div className="auction-card-bottom">
        <span className="price">{currentPrice.toLocaleString('sv-SE')} kr</span>
        <span className="end-date">
          {auction.isOpen ? `Slutar ${formatDate(auction.endDate)}` : `Slutade ${formatDate(auction.endDate)}`}
        </span>
      </div>
    </Link>
  )
}
