import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [f, setF] = useState({ login: '', password: '' })
  const [showPwd, setShowPwd] = useState(false)
  const [err, setErr] = useState('')

  async function submit(e) {
    e.preventDefault(); setErr('')
    try { await login(f.login.trim().toLowerCase(), f.password); navigate('/menu') }
    catch (e) { setErr(e.message) }
  }

  return (
    <div className="login-page">
      <div className="login-watermark">
        <div className="watermark-title">COMPTE DÉMO</div>
        <div className="watermark-line">Identifiant : etudiant</div>
        <div className="watermark-line">Mot de passe : etudiant123</div>
      </div>

      <div className="panel narrow login-card">
        <h1>Connexion</h1>
        <p className="muted">Accédez à votre espace étudiant ISTILE Food.</p>
        <form onSubmit={submit}>
          <label>Identifiant</label>
          <input value={f.login} onChange={e => setF({ ...f, login: e.target.value })} />

          <label>Mot de passe</label>
          <div className="password-field">
            <input
              type={showPwd ? 'text' : 'password'}
              value={f.password}
              onChange={e => setF({ ...f, password: e.target.value })}
            />
            <button
              type="button"
              className="eye-btn"
              onClick={() => setShowPwd(!showPwd)}
              aria-label={showPwd ? 'Masquer' : 'Afficher'}
            >
              {showPwd ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>

          {err && <div className="error">{err}</div>}
          <button className="primary" style={{ width: '100%' }}>Se connecter</button>
        </form>
        <p className="small muted" style={{ marginTop: 15, textAlign: 'center' }}>
          Pas encore de compte ? <Link to="/register">S'inscrire</Link>
        </p>
      </div>
    </div>
  )
}