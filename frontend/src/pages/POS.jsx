import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errMsg, dh } from '../api/axios'

export default function POS() {
  const [produits, setProduits] = useState([])
  const [session, setSession] = useState(undefined) // undefined = chargement
  const [q, setQ] = useState('')
  const [panier, setPanier] = useState([])
  const [mode, setMode] = useState('especes')
  const [vente, setVente] = useState(null) // dernière vente (ticket)
  const [msg, setMsg] = useState(null)

  const charger = async () => {
    try {
      const [p, s] = await Promise.all([api.get('/produits'), api.get('/sessions/courante')])
      setProduits(p.data)
      setSession(s.data || null)
    } catch (e) { setMsg({ type: 'err', text: errMsg(e) }) }
  }
  useEffect(() => { charger() }, [])

  const filtres = useMemo(
    () => produits.filter((p) => p.nom.toLowerCase().includes(q.toLowerCase())),
    [produits, q]
  )
  const total = panier.reduce((s, l) => s + l.prix * l.quantite, 0)

  const ajouter = (p) => {
    setPanier((prev) => {
      const l = prev.find((x) => x.id === p.id)
      if (l) {
        if (l.quantite >= p.quantite_stock) return prev
        return prev.map((x) => (x.id === p.id ? { ...x, quantite: x.quantite + 1 } : x))
      }
      return [...prev, { id: p.id, nom: p.nom, prix: Number(p.prix), stock: p.quantite_stock, quantite: 1 }]
    })
  }
  const changer = (id, delta) =>
    setPanier((prev) =>
      prev
        .map((l) => (l.id === id ? { ...l, quantite: Math.min(l.stock, l.quantite + delta) } : l))
        .filter((l) => l.quantite > 0)
    )

  const valider = async () => {
    setMsg(null)
    try {
      const { data } = await api.post('/ventes', {
        mode_paiement: mode,
        lignes: panier.map((l) => ({ produit_id: l.id, quantite: l.quantite })),
      })
      setVente(data)
      setPanier([])
      charger()
    } catch (e) { setMsg({ type: 'err', text: errMsg(e) }) }
  }

  const annulerVente = async () => {
    if (!window.confirm('Annuler cette vente ?')) return
    try {
      const { data } = await api.post(`/ventes/${vente.id}/annuler`)
      setVente(data)
      charger()
    } catch (e) { setMsg({ type: 'err', text: errMsg(e) }) }
  }

  if (session === undefined) return <p>Chargement...</p>

  return (
    <>
      <div className="between">
        <h1>Vente</h1>
        {session
          ? <span className="muted">Session ouverte · fond de caisse {dh(session.fond_caisse)}</span>
          : <span className="alert err">Aucune session ouverte. <Link to="/session">Ouvrir une session</Link></span>}
      </div>
      {msg && <div className={`alert ${msg.type}`}>{msg.text}</div>}

      <div className="row" style={{ alignItems: 'flex-start' }}>
        <div className="col" style={{ flex: 1 }}>
          <input className="input" type="search" aria-label="Rechercher un produit" placeholder="Rechercher un produit" value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="grid">
            {filtres.map((p) => (
              <button key={p.id} className="prod" disabled={!session || p.quantite_stock <= 0} onClick={() => ajouter(p)}>
                <span>{p.nom}</span>
                <b>{dh(p.prix)}</b>
                <small className="muted">Stock : {p.quantite_stock}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="card col" style={{ width: 320 }}>
          {vente ? (
            <>
              <h2>Ticket {vente.ticket?.numero}</h2>
              {vente.statut === 'annulee' && <div className="alert err">Vente annulée</div>}
              {vente.lignes.map((l) => (
                <div className="line" key={l.id}>
                  <span>{l.produit.nom} × {l.quantite}</span>
                  <span>{dh(l.prix_unitaire * l.quantite)}</span>
                </div>
              ))}
              <div className="between" style={{ fontSize: 20, fontWeight: 700 }}><span>Total</span><span>{dh(vente.total)}</span></div>
              <button className="btn noprint" onClick={() => window.print()}>Imprimer le ticket</button>
              {vente.statut !== 'annulee' && <button className="btn btn-danger noprint" onClick={annulerVente}>Annuler cette vente</button>}
              <button className="btn btn-light noprint" onClick={() => setVente(null)}>Nouvelle vente</button>
            </>
          ) : (
            <>
              <h2>Ticket en cours</h2>
              {panier.length === 0 && <p className="muted">Cliquez sur un produit pour l'ajouter.</p>}
              {panier.map((l) => (
                <div className="line" key={l.id}>
                  <span>{l.nom}</span>
                  <span className="row" style={{ gap: 6, alignItems: 'center' }}>
                    <button className="btn btn-light btn-sm" aria-label="Moins" onClick={() => changer(l.id, -1)}>−</button>
                    {l.quantite}
                    <button className="btn btn-light btn-sm" aria-label="Plus" onClick={() => changer(l.id, 1)}>+</button>
                  </span>
                  <span>{dh(l.prix * l.quantite)}</span>
                </div>
              ))}
              <div className="between" style={{ fontSize: 20, fontWeight: 700 }}><span>Total</span><span>{dh(total)}</span></div>
              <div className="row">
                <button className={`btn ${mode === 'especes' ? '' : 'btn-light'}`} style={{ flex: 1 }} onClick={() => setMode('especes')}>Espèces</button>
                <button className={`btn ${mode === 'carte' ? '' : 'btn-light'}`} style={{ flex: 1 }} onClick={() => setMode('carte')}>Carte</button>
              </div>
              <button className="btn" disabled={!session || panier.length === 0} onClick={valider}>Valider la vente</button>
              <button className="btn btn-danger" disabled={panier.length === 0} onClick={() => setPanier([])}>Vider le panier</button>
            </>
          )}
        </div>
      </div>
    </>
  )
}
