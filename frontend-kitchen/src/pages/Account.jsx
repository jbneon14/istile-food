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
      setMsg('Mot de passe modifié avec succès.')
      setForm({ oldPassword: '', newPassword: '', confirm: '' })
    } catch (e) { setErr(e.message) }
  }

  return (
    <div className="login-screen">
      <div className="login-card">
        <h1>Mon compte</h1>
        <p className="muted">{user.firstName} {user.lastName} — Cuisinier</p>
        <form onSubmit={submit}>
          <label>Ancien mot de passe</label>
          <input type="password" value={form.oldPassword} onChange={e => setForm({ ...form, oldPassword: e.target.value })} required />
          <label>Nouveau mot de passe (min. 8 caractères)</label>
          <input type="password" value={form.newPassword} onChange={e => setForm({ ...form, newPassword: e.target.value })} required />
          <label>Confirmer le nouveau mot de passe</label>
          <input type="password" value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })} required />
          {err && <div className="error">{err}</div>}
          {msg && <div className="success" style={{ padding: 12, borderRadius: 10, background: 'rgba(16,185,129,.2)', color: '#10B981', marginBottom: 12 }}>{msg}</div>}
          <button className="primary" style={{ width: '100%' }}>Changer le mot de passe</button>
        </form>
      </div>
    </div>
  )
}