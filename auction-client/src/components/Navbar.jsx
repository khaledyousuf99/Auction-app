import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    setOpen(false)
    navigate('/')
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark">◆</span> Klubbslaget
        </Link>

        <button className="burger" onClick={() => setOpen(!open)} aria-label="Meny">
          <span /><span /><span />
        </button>

        <nav className={`nav-links ${open ? 'open' : ''}`}>
          <Link to="/" onClick={() => setOpen(false)}>Sök auktioner</Link>
          {isAuthenticated && (
            <>
              <Link to="/create" onClick={() => setOpen(false)}>Skapa auktion</Link>
              <Link to="/my-auctions" onClick={() => setOpen(false)}>Mina auktioner</Link>
              <Link to="/profile" onClick={() => setOpen(false)}>Mitt konto</Link>
            </>
          )}

          {isAuthenticated ? (
            <div className="nav-user">
              <span className="nav-username">Hej, {user.userName}</span>
              <button className="btn btn-ghost" onClick={handleLogout}>Logga ut</button>
            </div>
          ) : (
            <div className="nav-user">
              <Link to="/login" className="btn btn-ghost" onClick={() => setOpen(false)}>Logga in</Link>
              <Link to="/register" className="btn btn-primary" onClick={() => setOpen(false)}>Skapa konto</Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  )
}
