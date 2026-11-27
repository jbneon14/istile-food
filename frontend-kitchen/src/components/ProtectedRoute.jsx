// frontend-kitchen/src/components/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Chargement…</p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  // Seuls le cuisinier et le responsable peuvent accéder à cet écran
  if (!['cook', 'manager'].includes(user.role)) {
    return <Navigate to="/login" replace />
  }

  return children
}