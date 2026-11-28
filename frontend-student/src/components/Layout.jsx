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
              <div className="brand">ISTILE <span>Food</span></div>
              <div className="tag">Commandez avant la pause. Récupérez au comptoir.</div>
            </div>
          </div>
          {user && (
            <div className="top-actions">
              <Link to="/menu" className={`tab ${pathname === '/menu' ? 'active' : ''}`}>Menu</Link>
              <Link to="/orders" className={`tab ${pathname === '/orders' ? 'active' : ''}`}>Mes commandes</Link>
              <Link to="/loans" className={`tab ${pathname === '/loans' ? 'active' : ''}`}>Mes emprunts</Link>
              <span className="user-tag">{user.firstName}</span>
              <button className="white" onClick={() => { logout(); navigate('/login') }}>Déconnexion</button>
            </div>
          )}
        </div>
      </header>
      <main>{children}</main>
      <footer>ISTILE Food · Étudiant · {new Date().getFullYear()}</footer>
    </>
  )
}