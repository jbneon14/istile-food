import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [f, setF] = useState({ login: '', password: '' })
  const [err, setErr] = useState('')

  async function submit(e) {
    e.preventDefault(); setErr('')
    try { await login(f.login.trim().toLowerCase(), f.password); navigate('/menu') }
    catch (e) { setErr(e.message) }
  }

  return (
    <div className="panel narrow">
     <div style={{ textAlign: 'center', marginBottom: 20 }}>
      <img src="/logo-istile.png" alt="ISTILE" 
           style={{ height: 64, objectFit: 'contain', marginBottom: 12 }} />
     </div>  
      <h1>Connexion</h1>
      <p className="muted">Accédez à votre espace étudiant ISTILE Food.</p>
      <form onSubmit={submit}>
        <label>Identifiant</label>
        <input value={f.login} onChange={e => setF({ ...f, login: e.target.value })} />
        <label>Mot de passe</label>
        <input type="password" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} />
        {err && <div className="error">{err}</div>}
        <button className="primary" style={{ width: '100%' }}>Se connecter</button>
      </form>
      <p className="small muted" style={{ marginTop: 15, textAlign: 'center' }}>
        Pas encore de compte ? <Link to="/register">S'inscrire</Link>
      </p>
      <div className="notice" style={{ marginTop: 16 }}>
        <b>Compte démo :</b> <code>etudiant / etudiant123</code>
      </div>
    </div>
  )
}