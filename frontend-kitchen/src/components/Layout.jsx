import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Layout({ children, showHeader = false }) {
  const { user } = useAuth()

  return (
    <>
      {showHeader && user && (
        <header className="kitchen-header">
          <div className="brand-container">
          <img src="/logo-istile.png" alt="ISTILE" className="kitchen-brand-logo" />           <div>
              <div className="kitchen-title">Cuisine ISTILE</div>
              <div className="kitchen-sub">Écran de préparation · {user.firstName}</div>
            </div>
          </div>
          <div className="kitchen-header-actions">
            <div className="clock">
              {new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
            </div>
            <Link to="/account" className="kitchen-account-link">Mon compte</Link>
            <LogoutButton />
          </div>
        </header>
      )}
      <main className={showHeader ? 'kitchen-main' : 'kitchen-main-no-header'}>{children}</main>
      <footer className="kitchen-footer">ISTILE Food · Cuisine · {new Date().getFullYear()}</footer>
    </>
  )
}

function LogoutButton() {
  const { logout } = useAuth()
  return (
    <button className="logout-btn" onClick={() => { logout(); window.location.href = '/login' }}>
      Déconnexion
    </button>
  )
}