import { useEffect, useState } from 'react'
import { api } from '../api'
import OrderCard from '../components/OrderCard'

export default function KitchenDashboard() {
  const [view, setView] = useState('orders') // 'orders' | 'loans'
  const [orders, setOrders] = useState([])
  const [loans, setLoans] = useState([])

  const loadOrders = () => api.kitchenOrders().then(setOrders).catch(console.error)
  const loadLoans = () => api.kitchenLoans().then(setLoans).catch(console.error)

  useEffect(() => {
    loadOrders(); loadLoans()
    const t = setInterval(() => { loadOrders(); loadLoans() }, 10000)
    return () => clearInterval(t)
  }, [])

  async function handleStatus(id, status) {
    await api.updateKitchenStatus(id, status); loadOrders()
  }

  async function handleSettle(loan) {
    if (!confirm(`Solder l'emprunt de ${loan.customer.firstName} ${loan.customer.lastName} (${loan.remaining} FCFA) ?`)) return
    await api.settleLoan(loan.id); loadLoans()
  }

  return (
    <div className="kitchen-grid-container">
      <div className="kitchen-tabs">
        <button className={view === 'orders' ? 'tab active' : 'tab'} onClick={() => setView('orders')}>
          🍽️ Commandes ({orders.length})
        </button>
        <button className={view === 'loans' ? 'tab active' : 'tab'} onClick={() => setView('loans')}>
          📝 Emprunts ({loans.length})
        </button>
      </div>

      {view === 'orders' && (
        <div className="kitchen-grid">
          {orders.length === 0 && (
            <div className="empty-kitchen">
              <div style={{ fontSize: 60 }}>🍽️</div>
              <p>Aucune commande en attente.</p>
              <p className="muted small">Les nouvelles commandes apparaîtront ici automatiquement.</p>
            </div>
          )}
          {orders.map(o => (
            <OrderCard key={o.id} order={o} onStatusChange={handleStatus} />
          ))}
        </div>
      )}

      {view === 'loans' && (
        <div className="kitchen-grid">
          {loans.length === 0 && (
            <div className="empty-kitchen">
              <div style={{ fontSize: 60 }}>💸</div>
              <p>Aucun emprunt en cours.</p>
            </div>
          )}
          {loans.map(l => (
            <div key={l.id} className="kitchen-card prep">
              <div className="kitchen-card-header">
                <span className="kitchen-number">Emprunt #{l.id}</span>
                <span className="kitchen-time">
                  {new Date(l.createdAt).toLocaleDateString('fr-FR')}
                </span>
              </div>
              <div style={{ fontSize: 16, marginBottom: 12 }}>
                <b>{l.customer.firstName} {l.customer.lastName}</b>
                <div className="muted small">{l.customer.phone}</div>
              </div>
              <div className="kitchen-items">
                <div className="kitchen-item">
                  <span>Montant</span>
                  <span style={{ marginLeft: 'auto', fontWeight: 900 }}>{l.amount} F</span>
                </div>
                <div className="kitchen-item">
                  <span>Déjà payé</span>
                  <span style={{ marginLeft: 'auto', fontWeight: 900 }}>{l.amountPaid} F</span>
                </div>
                <div className="kitchen-item">
                  <span>Restant dû</span>
                  <span style={{ marginLeft: 'auto', fontWeight: 900, color: '#FCA5A5' }}>{l.remaining} F</span>
                </div>
              </div>
              <div className="kitchen-actions">
                <button className="btn-ready" onClick={() => handleSettle(l)}>
                  ✓ Solder l'emprunt
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}