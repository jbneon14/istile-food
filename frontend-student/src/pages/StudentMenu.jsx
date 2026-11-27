import { useEffect, useMemo, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../context/AuthContext'

const money = n => n.toLocaleString('fr-FR') + ' FCFA'

export default function StudentMenu() {
  const { user } = useAuth()
  const [menu, setMenu] = useState([])
  const [activeCat, setActiveCat] = useState(null)
  const [cart, setCart] = useState({})
  const [form, setForm] = useState({
    customerLastName: user.lastName, customerFirstName: user.firstName,
    customerPhone: user.phone, paymentMethod: 'Cash',
  })
  const [message, setMessage] = useState(null)
  const [lastOrder, setLastOrder] = useState(null) // ← pour le bouton emprunt
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [converting, setConverting] = useState(false) // ← état du bouton

  useEffect(() => {
    api.menu().then(data => {
      setMenu(data)
      if (data.length) setActiveCat(data[0].id)
    }).catch(e => setError(e.message))
  }, [])

  const activeProducts = useMemo(
    () => menu.find(m => m.id === activeCat)?.products || [],
    [menu, activeCat]
  )
  const total = Object.values(cart).reduce((s, { product, qty }) => s + product.price * qty, 0)
  const cartCount = Object.values(cart).reduce((s, { qty }) => s + qty, 0)

  function add(p) {
    setCart(c => {
      const prev = c[p.id]?.qty || 0
      return { ...c, [p.id]: { product: p, qty: prev + 1 } }
    })
  }
  function changeQty(id, d) {
    setCart(c => {
      const n = { ...c }
      const q = (n[id]?.qty || 0) + d
      if (q <= 0) delete n[id]
      else n[id] = { ...n[id], qty: q }
      return n
    })
  }

  async function submitOrder() {
    if (cartCount === 0) return setError('Votre panier est vide.')
    if (!form.customerLastName || !form.customerFirstName || !form.customerPhone)
      return setError('Veuillez renseigner toutes vos informations.')
    setBusy(true); setError(''); setMessage(null); setLastOrder(null)
    try {
      const order = await api.createOrder({
        ...form,
        items: Object.values(cart).map(({ product, qty }) => ({ productId: product.id, quantity: qty })),
      })
      setCart({})
      setLastOrder(order)
      setMessage(`Commande ${order.number} enregistrée ! Total : ${money(order.total)}. Paiement : ${order.paymentMethod}.`)
    } catch (e) { setError(e.message) }
    finally { setBusy(false) }
  }

  async function convertToLoan() {
    if (!lastOrder) return
    const reason = prompt(
      "Souhaitez-vous transformer cette commande en emprunt ?\n\nMotif (optionnel) :",
      ""
    )
    if (reason === null) return // L'utilisateur a annulé

    setConverting(true); setError('')
    try {
      const updated = await api.convertToLoan(lastOrder.id, reason)
      setLastOrder(updated)
      setMessage(
        `Commande ${updated.number} transformée en emprunt de ${money(updated.total)}. ` +
        `À régler plus tard au comptoir.`
      )
    } catch (e) {
      setError(e.message)
    } finally {
      setConverting(false)
    }
  }

  // Peut-on proposer l'emprunt ?
  const canConvertToLoan = lastOrder &&
    !['Payé', 'Remboursé', 'Emprunt en cours'].includes(lastOrder.paymentStatus)

  return (
    <div className="layout">
      <div className="panel">
        <h1>Bonjour {user.firstName} 👋</h1>
        <div className="muted">Choisissez votre repas et passez commande avant la pause.</div>
        <div className="notice">
          📍 Retrait au comptoir · Paiement : OM, MTN, espèces ou emprunt.
        </div>
        <div className="categories">
          {menu.map(m => (
            <button key={m.id} className={`category ${activeCat === m.id ? 'active' : ''}`}
              onClick={() => setActiveCat(m.id)}>{m.name}</button>
          ))}
        </div>
        <div className="products">
          {activeProducts.map(p => (
            <div key={p.id} className="product">
              <div>
                <h3>{p.name}</h3>
                <div className="price">{money(p.price)}</div>
              </div>
              <button className="secondary add" onClick={() => add(p)}>＋ Ajouter</button>
            </div>
          ))}
        </div>
      </div>

      <aside className="panel">
        <h2>Panier <span className="muted small">{cartCount ? `(${cartCount})` : ''}</span></h2>
        {Object.values(cart).map(({ product, qty }) => (
          <div key={product.id} className="cartline">
            <div>
              <b>{product.name}</b>
              <div className="small muted">{money(product.price)} × {qty}</div>
            </div>
            <div className="qty">
              <button onClick={() => changeQty(product.id, -1)}>−</button>
              <span>{qty}</span>
              <button onClick={() => changeQty(product.id, 1)}>+</button>
            </div>
          </div>
        ))}
        {cartCount === 0 && <div className="muted">Votre panier est vide.</div>}
        <div className="total"><span>Total</span><span>{money(total)}</span></div>

        {message && (
          <div className="success">
            {message}
            {/* Bouton pour basculer en emprunt */}
            {canConvertToLoan && (
              <button
                className="secondary"
                style={{ marginTop: 12, width: '100%' }}
                onClick={convertToLoan}
                disabled={converting}
              >
                {converting ? 'Conversion en emprunt…' : '📝 Demander un emprunt pour cette commande'}
              </button>
            )}
            {lastOrder && lastOrder.paymentStatus === 'Emprunt en cours' && (
              <div className="notice" style={{ marginTop: 12, background: 'var(--istile-gold-light)', color: '#8A6300', borderLeftColor: 'var(--istile-gold)' }}>
                ⚠️ Cette commande est un emprunt. Vous devrez régler <b>{money(lastOrder.total)}</b> au comptoir.
              </div>
            )}
          </div>
        )}
        {error && <div className="error">{error}</div>}

        <hr />
        <h3>Informations de commande</h3>
        <label>Nom</label>
        <input value={form.customerLastName} onChange={e => setForm({ ...form, customerLastName: e.target.value })} />
        <label>Prénom</label>
        <input value={form.customerFirstName} onChange={e => setForm({ ...form, customerFirstName: e.target.value })} />
        <label>Téléphone</label>
        <input type="tel" value={form.customerPhone} onChange={e => setForm({ ...form, customerPhone: e.target.value })} />
        <label>Moyen de paiement</label>
        <select value={form.paymentMethod} onChange={e => setForm({ ...form, paymentMethod: e.target.value })}>
          <option value="Cash">Espèces (au comptoir)</option>
          <option value="OM">Orange Money</option>
          <option value="MTN">MTN Mobile Money</option>
          {/* On retire Loan du select, c'est désormais un bouton post-validation */}
        </select>
        <button className="primary" style={{ width: '100%', marginTop: 15 }} onClick={submitOrder} disabled={busy}>
          {busy ? 'Enregistrement…' : 'Valider ma commande'}
        </button>
      </aside>
    </div>
  )
}