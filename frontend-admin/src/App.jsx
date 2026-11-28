import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import LoginAdmin from './pages/LoginAdmin'
import AdminDashboard from './pages/AdminDashboard'
import AdminMenu from './pages/AdminMenu'
import AdminUsers from './pages/AdminUsers'
import Account from './pages/Account'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/login" element={<LoginAdmin />} />
        <Route path="/admin" element={<ProtectedRoute role="manager"><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/menu" element={<ProtectedRoute role="manager"><AdminMenu /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute role="manager"><AdminUsers /></ProtectedRoute>} />
        <Route path="/account" element={<ProtectedRoute role="manager"><Account /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Layout>
  )
}