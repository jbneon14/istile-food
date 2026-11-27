import { useEffect, useState } from 'react'
import { api } from '../api'

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ login: '', password: '', lastName: '', firstName: '', phone: '', role: 'student' })
  const [msg, setMsg] = useState(null)
  const [err, setErr] = useState('')

  const load = () => api.adminUsers().then(setUsers).catch(console.error)
  useEffect(() => { load() }, [])

  async function create(e) {
    e.preventDefault(); setErr(''); setMsg(null)
    try {
      await api.adminCreateUser(form)
      setMsg(`Compte ${form.login} créé.`)
      setForm({ login: '', password: '', lastName: '', firstName: '', phone: '', role: 'student' })
      setShowForm(false)
      load()
    } catch (e) { setErr(e.message) }
  }

  async function toggle(u) {
    if (!confirm(`${u.active ? 'Désactiver' : 'Réactiver'} le compte ${u.login} ?`)) return
    await api.adminToggleUser(u.id); load()
  }

  async function resetPwd(u) {
    const pwd = prompt(`Nouveau mot de passe pour ${u.login} (min. 8 caractères) :`)
    if (!pwd) return
    try {
      await api.adminResetPassword(u.id, pwd)
      alert('Mot de passe réinitialisé.')
    } catch (e) { alert(e.message) }
  }

  return (
    <div className="panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Gestion des utilisateurs</h1>
        <button className="primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Annuler' : '+ Nouveau compte'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={create} style={{ marginTop: 20, padding: 20, background: 'var(--bg)', borderRadius: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div><label>Identifiant</label><input value={form.login} onChange={e => setForm({ ...form, login: e.target.value })} required /></div>
            <div><label>Mot de passe</label><input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required minLength={8} /></div>
            <div><label>Nom</label><input value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} required /></div>
            <div><label>Prénom</label><input value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} required /></div>
            <div><label>Téléphone</label><input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required /></div>
            <div><label>Rôle</label>
              <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                <option value="student">Étudiant</option>
                <option value="cook">Cuisinier</option>
                <option value="manager">Responsable</option>
              </select>
            </div>
          </div>
          {err && <div className="error">{err}</div>}
          {msg && <div className="success">{msg}</div>}
          <button className="primary" style={{ marginTop: 12 }}>Créer le compte</button>
        </form>
      )}

      <table style={{ width: '100%', marginTop: 20, borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '2px solid var(--line)', textAlign: 'left' }}>
            <th style={{ padding: 10 }}>Identifiant</th>
            <th>Nom</th>
            <th>Rôle</th>
            <th>Statut</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id} style={{ borderBottom: '1px solid var(--line)' }}>
              <td style={{ padding: 10 }}><b>{u.login}</b></td>
              <td>{u.firstName} {u.lastName}</td>
              <td>
                <span className={`pill ${u.role === 'manager' ? 'new' : u.role === 'cook' ? 'prep' : 'ready'}`}>
                  {u.role === 'manager' ? 'Responsable' : u.role === 'cook' ? 'Cuisinier' : 'Étudiant'}
                </span>
              </td>
              <td>{u.active ? '✅ Actif' : '❌ Désactivé'}</td>
              <td>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="secondary" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => resetPwd(u)}>Réinit. mot de passe</button>
                  <button className={u.active ? 'danger-btn' : 'secondary'} style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => toggle(u)}>
                    {u.active ? 'Désactiver' : 'Réactiver'}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}