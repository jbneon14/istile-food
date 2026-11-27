// frontend-kitchen/src/App.jsx
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import LoginKitchen from './pages/LoginKitchen'
import KitchenDashboard from './pages/KitchenDashboard'

export default function App() {
  const location = useLocation()
  const isLoginPage = location.pathname === '/login'

  return (
    <Layout showHeader={!isLoginPage}>
      <Routes>
        <Route path="/login" element={<LoginKitchen />} />
        <Route
          path="/kitchen"
          element={
            <ProtectedRoute>
              <KitchenDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
        <Route path="/account" element={<ProtectedRoute><Account /></ProtectedRoute>} />
      </Routes>
    </Layout>
  )
}