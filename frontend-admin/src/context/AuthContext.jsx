import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const t = localStorage.getItem('istile_token')
    if (!t) { setLoading(false); return }
    api.me()
      .then(setUser)
      .catch(() => localStorage.removeItem('istile_token'))
      .finally(() => setLoading(false))
  }, [])

  async function login(l, p) {
    const d = await api.login(l, p)
    if (d.user.role !== 'manager') {
      throw new Error('Accès réservé au personnel.')
    }
    localStorage.setItem('istile_token', d.token)
    setUser(d.user)
    return d.user
  }

  function logout() {
    localStorage.removeItem('istile_token')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)