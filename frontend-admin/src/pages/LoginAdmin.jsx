import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginAdmin() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [f, setF] = useState({ login: '', password: '' })
  const [err, setErr] = useState('')

  async function submit(e) {
    e.preventDefault(); setErr('')
    try { await login(f.login.trim().toLowerCase(), f.password); navigate('/admin') }
    catch (e) { setErr(e.message) }
  }

  return (
    <div className="panel narrow" style={{ marginTop: '10vh' }}>
      <div style={{ textAlign: 'center', marginBottom: 20 }}>
      <img src="/logo-istile.png" alt="ISTILE" className="logo-mark"
     style={{ margin: '0 auto 12px', display: 'block' }} />
        <h1>Espace Responsable</h1>
        <p className="muted">Accès réservé au personnel ISTILE.</p>
      </div>
      <form onSubmit={submit}>
        <label>Identifiant</label>
        <input value={f.login} onChange={e => setF({ ...f, login: e.target.value })} />
        <label>Mot de passe</label>
        <input type="password" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} />
        {err && <div className="error">{err}</div>}
        <button className="primary" style={{ width: '100%' }}>Connexion</button>
      </form>
      <div className="notice" style={{ marginTop: 16 }}>
        <b>Démo :</b> <code>responsable / responsable123</code>
      </div>
    </div>
  )
}