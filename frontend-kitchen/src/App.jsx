import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import LoginKitchen from './pages/LoginKitchen'
import KitchenDashboard from './pages/KitchenDashboard'
import Account from './pages/Account'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginKitchen />} />
      <Route path="/kitchen" element={<ProtectedRoute><Layout showHeader={true}><KitchenDashboard /></Layout></ProtectedRoute>} />
      <Route path="/account" element={<ProtectedRoute><Layout showHeader={true}><Account /></Layout></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}