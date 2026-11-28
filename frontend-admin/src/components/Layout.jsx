import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Layout({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  return (
    <>
      <header>
        <div className="top">
          <div className="brand-container">
          <img src="/logo-istile.png" alt="ISTILE" className="brand-logo" />
            <div>
              <div className="brand">ISTILE <span>Admin</span></div>
              <div className="tag">Espace Responsable · Cafétéria</div>
            </div>
          </div>
          {user && (
            <div className="top-actions">
              <Link to="/admin" className={`tab ${pathname === '/admin' ? 'active' : ''}`}>Commandes</Link>
              <Link to="/admin/menu" className={`tab ${pathname === '/admin/menu' ? 'active' : ''}`}>Menu</Link>
              <Link to="/admin/users" className={`tab ${pathname === '/admin/users' ? 'active' : ''}`}>Utilisateurs</Link>
              <span className="user-tag">{user.firstName}</span>
              <button className="white" onClick={() => { logout(); navigate('/login') }}>Déconnexion</button>
            </div>
          )}
        </div>
      </header>
      <main>{children}</main>
      <footer>
  <img src="/logo-istile.png" alt="ISTILE"
       style={{ height: 24, objectFit: 'contain', opacity: .6, marginBottom: 8, display: 'block', margin: '0 auto 8px' }} />
  ISTILE Food · {new Date().getFullYear()}
      </footer>
    </>
  )
}