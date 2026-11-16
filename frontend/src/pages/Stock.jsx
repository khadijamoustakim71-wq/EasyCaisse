import { useEffect, useState } from 'react'
import api, { errMsg } from '../api/axios'

export default function Stock() {
  const [liste, setListe] = useState([])
  const [qte, setQte] = useState({}) // quantité à ajouter par produit
  const [msg, setMsg] = useState(null)

  const charger = () =>
    api.get('/produits').then((r) => setListe(r.data)).catch((e) => setMsg({ type: 'err', text: errMsg(e) }))
  useEffect(() => { charger() }, [])

  const ajouter = async (p) => {
    const quantite = parseInt(qte[p.id], 10)
    if (!quantite || quantite < 1) return
    setMsg(null)
    try {
      await api.post(`/produits/${p.id}/stock`, { quantite })
      setQte({ ...qte, [p.id]: '' })
      setMsg({ type: 'ok', text: `Stock de « ${p.nom} » mis à jour.` })
      charger()
    } catch (err) { setMsg({ type: 'err', text: errMsg(err) }) }
  }

  return (
    <>
      <h1>Gestion du stock</h1>
      {msg && <div className={`alert ${msg.type}`}>{msg.text}</div>}
      <div className="card">
        <table>
          <thead><tr><th>Produit</th><th>Stock actuel</th><th>Ajouter</th></tr></thead>
          <tbody>
            {liste.map((p) => (
              <tr key={p.id}>
                <td>{p.nom}</td>
                <td className={p.quantite_stock < 10 ? 'low' : ''}>
                  {p.quantite_stock}{p.quantite_stock < 10 && ' (stock faible)'}
                </td>
                <td>
                  <div className="row" style={{ gap: 8, maxWidth: 240 }}>
                    <input className="input" type="number" min="1" aria-label={`Quantité à ajouter pour ${p.nom}`} value={qte[p.id] || ''} onChange={(e) => setQte({ ...qte, [p.id]: e.target.value })} />
                    <button className="btn btn-sm" onClick={() => ajouter(p)}>Ajouter</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
