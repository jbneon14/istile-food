import { useEffect, useState } from 'react'
import { api } from '../api'
import StatusBadge from '../components/StatusBadge'

const money = n => n.toLocaleString('fr-FR') + ' FCFA'

export default function AdminDashboard() {
  const [orders, setOrders] = useState([])
  const [stats, setStats] = useState(null)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')

  const load = () => {
    api.adminOrders().then(setOrders).catch(console.error)
    api.dashboardStats().then(setStats).catch(console.error)
  }
  useEffect(() => { load() }, [])

  async function handleStatus(id, status) {
    await api.updateStatus(id, status); load()
  }
  async function handlePayment(o) {
    if (o.paymentMethod === 'Cash') {
      if (!confirm('Confirmer l\'encaissement en espèces ?')) return
      await api.updatePayment(o.id, { paymentStatus: 'Payé', amount: o.total })
    } else {
      const ref = prompt('Référence Mobile Money :')
      if (!ref) return
      await api.updatePayment(o.id, { paymentStatus: 'Payé', reference: ref })
    }
    load()
  }
  async function handleCancel(id) {
    const r = prompt('Motif d\'annulation de la commande :')
    if (r) { await api.cancelOrder(id, r); load() }
  }
  async function handleRefund(o) {
    const r = prompt(
      `Motif de l'annulation du paiement (${o.paymentStatus === 'Payé' ? 'remboursement' : 'rejet'}) :`
    )
    if (r) { await api.refundPayment(o.id, r); load() }
  }
  async function handleSettleLoan(o) {
    if (!o.loan) return
    if (!confirm(`Solder l'emprunt de ${o.customer.firstName} (${o.loan.remaining} FCFA) ?`)) return
    await api.adminSettleLoan(o.loan.id)
    load()
  }

  const filtered = orders.filter(o => {
    const ms = filter === 'all' || o.status === filter
    const q = search.toLowerCase()
    const mq = o.number.toLowerCase().includes(q) ||
               `${o.customer.firstName} ${o.customer.lastName}`.toLowerCase().includes(q) ||
               o.customer.phone.includes(q)
    return ms && mq
  })

  return (
    <>
      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">📋 Commandes (aujourd'hui)</div>
            <div className="stat-value">{stats.today.orders}</div>
            <div className="stat-sub">Total : {stats.all.orders}</div>
          </div>
          <div className="stat-card stat-money">
            <div className="stat-label">💰 Chiffre d'affaires (aujourd'hui)</div>
            <div className="stat-value">{money(stats.today.revenue)}</div>
            <div className="stat-sub">Total : {money(stats.all.revenue)}</div>
          </div>
          <div className="stat-card stat-plats">
            <div className="stat-label">🍽️ Plats servis (aujourd'hui)</div>
            <div className="stat-value">{stats.today.plats}</div>
            <div className="stat-sub">Total : {stats.all.plats}</div>
          </div>
          <div className="stat-card stat-warning">
            <div className="stat-label">⏳ Paiements en attente</div>
            <div className="stat-value">{stats.pendingPayments}</div>
            <div className="stat-sub">À confirmer</div>
          </div>
          <div className="stat-card stat-loans">
            <div className="stat-label">📝 Emprunts en cours</div>
            <div className="stat-value">{stats.loans.active}</div>
            <div className="stat-sub">Dû : {money(stats.loans.totalDue)}</div>
          </div>
        </div>
      )}

      <div className="panel">
        <div className="toolbar">
          <input
            placeholder="Rechercher (n°, nom, tél)"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ flex: 1 }}
          />
          <select value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="all">Toutes</option>
            <option value="Nouvelle">Nouvelles</option>
            <option value="En préparation">En préparation</option>
            <option value="Prête">Prêtes</option>
            <option value="Terminée">Terminées</option>
            <option value="Annulée">Annulées</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="notice">Aucune commande correspondante.</div>
        ) : filtered.map(o => (
          <div key={o.id} className="order">
            <div className="orderhead">
              <div>
                <b>{o.number}</b> — {o.customer.firstName} {o.customer.lastName} ({o.customer.phone})
                <div className="small muted">
                  Reçue à {new Date(o.createdAt).toLocaleTimeString('fr-FR')}
                </div>
              </div>
              <StatusBadge status={o.status} />
            </div>

            <div style={{ margin: '10px 0' }}>
              {o.items.map((it, i) => (
                <div key={i} className="small">{it.quantity} × {it.name}</div>
              ))}
            </div>

            <hr />

            <div className="orderhead">
              <b>{money(o.total)}</b>
              <span className={`pill ${
                ['Payé'].includes(o.paymentStatus) ? 'ready'
                : o.paymentStatus === 'Emprunt en cours' ? 'new'
                : ['Remboursé', 'Échec / rejeté'].includes(o.paymentStatus) ? 'cancelled'
                : 'new'
              }`}>
                {o.paymentMethod} : {o.paymentStatus}
              </span>
            </div>

            {o.loan && (
              <div className="notice" style={{ marginTop: 8 }}>
                📝 Emprunt : {money(o.loan.remaining)} restant sur {money(o.loan.amount)}
                {o.loan.amountPaid > 0 && ` (déjà payé : ${money(o.loan.amountPaid)})`}
              </div>
            )}

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              {o.status === 'Nouvelle' && (
                <button className="secondary" onClick={() => handleStatus(o.id, 'En préparation')}>
                  Démarrer
                </button>
              )}
              {o.status === 'En préparation' && (
                <button className="secondary" onClick={() => handleStatus(o.id, 'Prête')}>
                  Marquer Prête
                </button>
              )}
              {o.status === 'Prête' && ['Payé', 'Remboursé'].includes(o.paymentStatus) && (
                <button className="primary" onClick={() => handleStatus(o.id, 'Terminée')}>
                  Clôturer
                </button>
              )}
              {['À payer', 'En attente de vérification'].includes(o.paymentStatus) && (
                <button className="primary" onClick={() => handlePayment(o)}>
                  Confirmer Paiement
                </button>
              )}
              {o.paymentStatus === 'Emprunt en cours' && o.loan && (
                <button className="secondary" onClick={() => handleSettleLoan(o)}>
                  Solder l'emprunt
                </button>
              )}
              {['Payé', 'En attente de vérification'].includes(o.paymentStatus) && (
                <button className="warning-btn" onClick={() => handleRefund(o)}>
                  ↺ Annuler le paiement
                </button>
              )}
              {!['Terminée', 'Annulée'].includes(o.status) && (
                <button className="danger-btn" onClick={() => handleCancel(o.id)}>
                  Annuler la commande
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}