import { useEffect, useState } from 'react'
import { api } from '../api'
import StatusBadge from '../components/StatusBadge'

const money = n => n.toLocaleString('fr-FR') + ' FCFA'

export default function StudentOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [convertingId, setConvertingId] = useState(null)

  useEffect(() => {
    api.myOrders()
      .then(setOrders)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="panel">Chargement…</div>

  return (
    <div className="panel">
      <h1>Suivi de mes commandes</h1>
      <p className="muted">Retrouvez ici l'état de préparation et de paiement.</p>

      {orders.length === 0 ? (
        <div className="notice">Vous n'avez pas encore passé de commande.</div>
      ) : orders.map(o => (
        <div key={o.id} className="order">
          <div className="orderhead">
            <div>
              <b>{o.number}</b>{' '}
              <span className="muted small">
                ({new Date(o.createdAt).toLocaleString('fr-FR')})
              </span>
            </div>
            <StatusBadge status={o.status} />
          </div>

          <div style={{ margin: '10px 0' }}>
            {o.items.map((it, i) => (
              <div key={i} className="small">
                {it.quantity} × {it.name}
              </div>
            ))}
          </div>

          <hr />

          <div className="orderhead">
            <b>{money(o.total)}</b>
            <span className={`pill ${o.paymentStatus === 'Payé' ? 'ready' : 'new'}`}>
              Paiement : {o.paymentStatus} ({o.paymentMethod})
            </span>
          </div>

          {o.paymentStatus === 'À payer' && (
            <button
              className="secondary"
              style={{ marginTop: 10 }}
              disabled={convertingId === o.id}
              onClick={async () => {
                const reason = prompt("Motif de l'emprunt (optionnel) :", '')
                if (reason === null) return
                setConvertingId(o.id)
                try {
                  await api.convertToLoan(o.id, reason)
                  const updated = await api.myOrders()
                  setOrders(updated)
                } catch (e) {
                  alert(e.message)
                } finally {
                  setConvertingId(null)
                }
              }}
            >
              {convertingId === o.id ? 'Conversion…' : '📝 Transformer en emprunt'}
            </button>
          )}
        </div>
      ))}
    </div>
  )
}