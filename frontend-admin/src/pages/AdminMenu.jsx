import { useEffect, useState } from 'react'
import { api } from '../api'

export default function AdminMenu() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])

  const load = () => {
    Promise.all([api.adminProducts(), api.adminCategories()])
      .then(([p, c]) => { setProducts(p); setCategories(c) })
  }
  useEffect(() => { load() }, [])

  async function toggle(p) {
    await api.updateProduct(p.id, { available: !p.available }); load()
  }
  async function editPrice(p) {
    const v = prompt(`Nouveau prix pour ${p.name} (FCFA) :`, p.price)
    if (v && !isNaN(v)) { await api.updateProduct(p.id, { price: parseInt(v) }); load() }
  }

  return (
    <div className="panel">
      <h1>Gestion du menu</h1>
      {categories.map(cat => {
        const items = products.filter(p => p.categoryId === cat.id)
        if (items.length === 0) return null
        return (
          <div key={cat.id} style={{ marginBottom: 24 }}>
            <h2 style={{ color: '#123BB8', fontSize: 16, marginTop: 24 }}>{cat.name}</h2>
            {items.map(p => (
              <div key={p.id} className="cartline">
                <div>
                  <b>{p.name}</b> — <span className="price">{p.price} FCFA</span>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="secondary" style={{ padding: '6px 12px', fontSize: 13 }} onClick={() => editPrice(p)}>Modifier prix</button>
                  <button
                    className={p.available ? 'secondary' : 'white'}
                    style={{ padding: '6px 12px', fontSize: 13, background: p.available ? '#E6F7F0' : '#FEE7EA', color: p.available ? '#008B55' : '#D61C2E' }}
                    onClick={() => toggle(p)}>
                    {p.available ? '✓ Disponible' : '✗ Indisponible'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      })}
    </div>
  )
}