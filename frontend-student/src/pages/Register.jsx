import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [f, setF] = useState({ lastName: '', firstName: '', phone: '', login: '', password: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault(); setErr(''); setBusy(true)
    try { await register(f); navigate('/menu') }
    catch (e) { setErr(e.message) }
    finally { setBusy(false) }
  }

  return (
    <div className="panel narrow">
      <h1>Créer un compte</h1>
      <p className="muted">Inscrivez-vous pour commander à la cafétéria.</p>
      <form onSubmit={submit}>
        <label>Nom</label>
        <input value={f.lastName} onChange={e => setF({ ...f, lastName: e.target.value })} required />
        <label>Prénom</label>
        <input value={f.firstName} onChange={e => setF({ ...f, firstName: e.target.value })} required />
        <label>Téléphone</label>
        <input type="tel" value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} required />
        <label>Identifiant de connexion</label>
        <input value={f.login} onChange={e => setF({ ...f, login: e.target.value })} required />
        <label>Mot de passe</label>
        <input type="password" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} required minLength={6} />
        {err && <div className="error">{err}</div>}
        <button className="primary" style={{ width: '100%' }} disabled={busy}>
          {busy ? 'Inscription…' : "S'inscrire"}
        </button>
      </form>
      <p className="small muted" style={{ marginTop: 15, textAlign: 'center' }}>
        Déjà un compte ? <Link to="/login">Connectez-vous</Link>
      </p>
    </div>
  )
}