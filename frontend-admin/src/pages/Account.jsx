import { useState } from 'react'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'

export default function Account() {
  const { user } = useAuth()
  const [form, setForm] = useState({ oldPassword: '', newPassword: '', confirm: '' })
  const [msg, setMsg] = useState(null)
  const [err, setErr] = useState('')

  async function submit(e) {
    e.preventDefault()
    setErr(''); setMsg(null)
    if (form.newPassword !== form.confirm) return setErr('Les mots de passe ne correspondent pas.')
    if (form.newPassword.length < 8) return setErr('Minimum 8 caractères.')
    try {
      await api.changePassword(form.oldPassword, form.newPassword)
      setMsg('Mot de passe modifié. Déconnectez-vous pour vous reconnecter.')
      setForm({ oldPassword: '', newPassword: '', confirm: '' })
    } catch (e) { setErr(e.message) }
  }

  return (
    <div className="panel narrow">
      <h1>Mon compte</h1>
      <p className="muted">{user.firstName} {user.lastName} — {user.role === 'manager' ? 'Responsable' : user.role === 'cook' ? 'Cuisinier' : 'Étudiant'}</p>
      <hr />
      <h2>Changer mon mot de passe</h2>
      <form onSubmit={submit}>
        <label>Ancien mot de passe</label>
        <input type="password" value={form.oldPassword} onChange={e => setForm({ ...form, oldPassword: e.target.value })} required />
        <label>Nouveau mot de passe (min. 8 caractères)</label>
        <input type="password" value={form.newPassword} onChange={e => setForm({ ...form, newPassword: e.target.value })} required />
        <label>Confirmer le nouveau mot de passe</label>
        <input type="password" value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })} required />
        {err && <div className="error">{err}</div>}
        {msg && <div className="success">{msg}</div>}
        <button className="primary" style={{ width: '100%' }}>Changer le mot de passe</button>
      </form>
    </div>
  )
}