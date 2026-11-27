// frontend-kitchen/src/components/OrderCard.jsx
import StatusBadge from './StatusBadge'

export default function OrderCard({ order, onStatusChange }) {
  const isNew = order.status === 'Nouvelle'
  const isPrep = order.status === 'En préparation'

  return (
    <div className={`kitchen-card ${isPrep ? 'prep' : 'new'}`}>
      <div className="kitchen-card-header">
        <span className="kitchen-number">{order.number}</span>
        <span className="kitchen-time">
          {new Date(order.createdAt).toLocaleTimeString('fr-FR', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      </div>

      <div style={{ marginBottom: 14 }}>
        <StatusBadge status={order.status} />
      </div>

      <div className="kitchen-items">
        {order.items.map((it, i) => (
          <div key={i} className="kitchen-item">
            <span className="qty-badge">{it.quantity}</span>
            <span>{it.name}</span>
          </div>
        ))}
      </div>

      <div className="kitchen-actions">
        {isNew && (
          <button
            className="btn-prep"
            onClick={() => onStatusChange(order.id, 'En préparation')}
          >
            ▶ Commencer la préparation
          </button>
        )}
        {isPrep && (
          <button
            className="btn-ready"
            onClick={() => onStatusChange(order.id, 'Prête')}
          >
            ✓ Marquer comme Prête
          </button>
        )}
      </div>
    </div>
  )
}