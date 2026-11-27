import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Register from './pages/Register'
import StudentMenu from './pages/StudentMenu'
import StudentOrders from './pages/StudentOrders'
import StudentLoans from './pages/StudentLoans'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/menu" element={<ProtectedRoute role="student"><StudentMenu /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute role="student"><StudentOrders /></ProtectedRoute>} />
        <Route path="/loans" element={<ProtectedRoute role="student"><StudentLoans /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/login" replace />} />
        <Route path="/account" element={<ProtectedRoute><Account /></ProtectedRoute>} />
      </Routes>
    </Layout>
  )
}