import { useEffect, useState } from 'react'
import api, { errMsg, dh } from '../api/axios'

const vide = { nom: '', categorie: '', prix: '', quantite_stock: 0 }

export default function Produits() {
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const gerant = user?.role === 'gerant'
  const [liste, setListe] = useState([])
  const [q, setQ] = useState('')
  const [form, setForm] = useState(null) // null = formulaire fermé
  const [msg, setMsg] = useState(null)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const charger = () =>
    api.get('/produits').then((r) => setListe(r.data)).catch((e) => setMsg({ type: 'err', text: errMsg(e) }))
  useEffect(() => { charger() }, [])

  const enregistrer = async (e) => {
    e.preventDefault(); setMsg(null)
    const body = { nom: form.nom, categorie: form.categorie, prix: form.prix, quantite_stock: form.quantite_stock }
    try {
      if (form.id) await api.put(`/produits/${form.id}`, body)
      else await api.post('/produits', body)
      setForm(null); charger()
    } catch (err) { setMsg({ type: 'err', text: errMsg(err) }) }
  }

  const supprimer = async (p) => {
    if (!confirm(`Supprimer « ${p.nom} » ?`)) return
    try { await api.delete(`/produits/${p.id}`); charger() }
    catch (err) { setMsg({ type: 'err', text: errMsg(err) }) }
  }

  const filtres = liste.filter((p) => p.nom.toLowerCase().includes(q.toLowerCase()))

  return (
    <>
      <div className="between">
        <h1>Produits</h1>
        {gerant && <button className="btn" onClick={() => setForm(vide)}>Ajouter un produit</button>}
      </div>
      {msg && <div className={`alert ${msg.type}`}>{msg.text}</div>}

      {form && (
        <form className="card col" onSubmit={enregistrer}>
          <h2>{form.id ? 'Modifier le produit' : 'Nouveau produit'}</h2>
          <div className="row">
            <div style={{ flex: 2 }}><label htmlFor="n">Nom</label><input id="n" className="input" value={form.nom} onChange={set('nom')} required /></div>
            <div style={{ flex: 2 }}><label htmlFor="c">Catégorie</label><input id="c" className="input" value={form.categorie || ''} onChange={set('categorie')} /></div>
            <div style={{ flex: 1 }}><label htmlFor="p">Prix (DH)</label><input id="p" className="input" type="number" min="0" step="0.01" value={form.prix} onChange={set('prix')} required /></div>
            <div style={{ flex: 1 }}><label htmlFor="s">Stock</label><input id="s" className="input" type="number" min="0" value={form.quantite_stock} onChange={set('quantite_stock')} /></div>
          </div>
          <div className="row">
            <button className="btn">Enregistrer</button>
            <button type="button" className="btn btn-light" onClick={() => setForm(null)}>Annuler</button>
          </div>
        </form>
      )}

      <div className="card col">
        <input className="input" style={{ maxWidth: 320 }} type="search" aria-label="Rechercher un produit" placeholder="Rechercher un produit" value={q} onChange={(e) => setQ(e.target.value)} />
        <table>
          <thead>
            <tr><th>Nom</th><th>Catégorie</th><th>Prix</th><th>Stock</th>{gerant && <th>Actions</th>}</tr>
          </thead>
          <tbody>
            {filtres.map((p) => (
              <tr key={p.id}>
                <td>{p.nom}</td>
                <td>{p.categorie}</td>
                <td>{dh(p.prix)}</td>
                <td className={p.quantite_stock < 10 ? 'low' : ''}>{p.quantite_stock}</td>
                {gerant && (
                  <td className="row" style={{ gap: 8 }}>
                    <button className="btn btn-light btn-sm" onClick={() => setForm(p)}>Modifier</button>
                    <button className="btn btn-danger btn-sm" onClick={() => supprimer(p)}>Supprimer</button>
                  </td>
                )}
              </tr>
            ))}
            {filtres.length === 0 && <tr><td colSpan="5" className="muted">Aucun produit.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  )
}
