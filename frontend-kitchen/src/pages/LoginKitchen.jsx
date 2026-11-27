import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginKitchen() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [f, setF] = useState({ login: '', password: '' })
  const [err, setErr] = useState('')

  async function submit(e) {
    e.preventDefault(); setErr('')
    try { await login(f.login.trim().toLowerCase(), f.password); navigate('/kitchen') }
    catch (e) { setErr(e.message) }
  }

  return (
    <div className="login-screen">
      <div className="login-card">
      <img src="/logo-istile.png" alt="ISTILE"
     style={{ width: 80, height: 80, margin: '0 auto 12px', display: 'block',
              filter: 'brightness(0) invert(1)' }} />
        <h1>Cuisine ISTILE</h1>
        <p className="muted">Écran dédié au chef cuisinier.</p>
        <form onSubmit={submit}>
          <label>Identifiant</label>
          <input value={f.login} onChange={e => setF({ ...f, login: e.target.value })} />
          <label>Mot de passe</label>
          <input type="password" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} />
          {err && <div className="error">{err}</div>}
          <button className="primary" style={{ width: '100%' }}>Se connecter</button>
        </form>
        <div className="notice" style={{ marginTop: 16 }}>
          <b>Démo :</b> <code>cuisinier / cuisinier123</code>
        </div>
      </div>
    </div>
  )
}