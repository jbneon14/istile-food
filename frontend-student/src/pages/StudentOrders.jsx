// ... ajouter l'import
import { useState } from 'react'
import { api } from '../api'

// ... dans le composant, ajouter un state
const [convertingId, setConvertingId] = useState(null)

// ... dans le map des orders, ajouter ce bloc après le <div className="orderhead"> :
{o.paymentStatus === 'À payer' && (
  <button
    className="secondary"
    style={{ marginTop: 10 }}
    disabled={convertingId === o.id}
    onClick={async () => {
      const reason = prompt('Motif de l\'emprunt (optionnel) :', '')
      if (reason === null) return
      setConvertingId(o.id)
      try {
        await api.convertToLoan(o.id, reason)
        // Recharge la liste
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