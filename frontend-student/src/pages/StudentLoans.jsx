import { useEffect, useState } from 'react'
import { api } from '../api'

const money = n => n.toLocaleString('fr-FR') + ' FCFA'

export default function StudentLoans() {
  const [data, setData] = useState({ loans: [], totalDue: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.myLoans().then(setData).catch(console.error).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="panel">Chargement…</div>

  return (
    <div className="panel">
      <h1>Mes emprunts</h1>
      <p className="muted">Montant total dû : <b style={{ color: 'var(--istile-red)' }}>{money(data.totalDue)}</b></p>

      {data.loans.length === 0 ? (
        <div className="notice">Aucun emprunt en cours.</div>
      ) : data.loans.map(l => (
        <div key={l.id} className="order">
          <div className="orderhead">
            <div>
              <b>Emprunt #{l.id}</b>
              {l.orderId && <span className="muted small"> — Commande #{l.orderId}</span>}
            </div>
            <span className={`pill ${l.status === 'Soldé' ? 'ready' : l.status === 'En cours' ? 'new' : 'cancelled'}`}>
              {l.status}
            </span>
          </div>
          <div className="small muted">Créé le {new Date(l.createdAt).toLocaleString('fr-FR')}</div>
          <hr />
          <div className="orderhead">
            <div>
              <div className="small">Montant emprunté : <b>{money(l.amount)}</b></div>
              <div className="small">Déjà payé : <b>{money(l.amountPaid)}</b></div>
              <div className="small" style={{ color: 'var(--istile-red)' }}>Restant dû : <b>{money(l.remaining)}</b></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}