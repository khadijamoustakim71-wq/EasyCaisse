import { useEffect, useState } from 'react'
import api, { errMsg } from '../api/axios'

const vide = { nom: '', prenom: '', login: '', password: '', role: 'caissier' }

export default function Utilisateur() {
  const me = JSON.parse(localStorage.getItem('user') || 'null')
  const [liste, setListe] = useState([])
  const [form, setForm] = useState(null)
  const [msg, setMsg] = useState(null)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const charger = () =>
    api.get('/utilisateurs').then((r) => setListe(r.data)).catch((e) => setMsg({ type: 'err', text: errMsg(e) }))
  useEffect(() => { charger() }, [])

  const enregistrer = async (e) => {
    e.preventDefault(); setMsg(null)
    try {
      if (form.id) await api.put(`/utilisateurs/${form.id}`, form)
      else await api.post('/utilisateurs', form)
      setForm(null); charger()
    } catch (err) { setMsg({ type: 'err', text: errMsg(err) }) }
  }

  const supprimer = async (u) => {
    if (!confirm(`Supprimer ${u.prenom} ${u.nom} ?`)) return
    try { await api.delete(`/utilisateurs/${u.id}`); charger() }
    catch (err) { setMsg({ type: 'err', text: errMsg(err) }) }
  }

  return (
    <>
      <div className="between">
        <h1>Utilisateurs</h1>
        <button className="btn" onClick={() => setForm(vide)}>Ajouter un utilisateur</button>
      </div>
      {msg && <div className={`alert ${msg.type}`}>{msg.text}</div>}

      {form && (
        <form className="card col" onSubmit={enregistrer}>
          <h2>{form.id ? "Modifier l'utilisateur" : 'Nouvel utilisateur'}</h2>
          <div className="row">
            <div style={{ flex: 1 }}><label htmlFor="un">Nom</label><input id="un" className="input" value={form.nom} onChange={set('nom')} required /></div>
            <div style={{ flex: 1 }}><label htmlFor="up">Prénom</label><input id="up" className="input" value={form.prenom} onChange={set('prenom')} required /></div>
            <div style={{ flex: 1 }}><label htmlFor="ul">Login</label><input id="ul" className="input" value={form.login} onChange={set('login')} required /></div>
          </div>
          <div className="row">
            <div style={{ flex: 1 }}>
              <label htmlFor="upw">Mot de passe {form.id && '(laisser vide pour ne pas changer)'}</label>
              <input id="upw" type="password" className="input" value={form.password || ''} onChange={set('password')} required={!form.id} />
            </div>
            <div style={{ flex: 1 }}>
              <label htmlFor="ur">Rôle</label>
              <select id="ur" value={form.role} onChange={set('role')}>
                <option value="caissier">Caissier</option>
                <option value="gerant">Gérant</option>
              </select>
            </div>
          </div>
          <div className="row">
            <button className="btn">Enregistrer</button>
            <button type="button" className="btn btn-light" onClick={() => setForm(null)}>Annuler</button>
          </div>
        </form>
      )}

      <div className="card">
        <table>
          <thead><tr><th>Nom</th><th>Login</th><th>Rôle</th><th>Actions</th></tr></thead>
          <tbody>
            {liste.map((u) => (
              <tr key={u.id}>
                <td>{u.prenom} {u.nom}</td>
                <td>{u.login}</td>
                <td>{u.role === 'gerant' ? 'Gérant' : 'Caissier'}</td>
                <td className="row" style={{ gap: 8 }}>
                  <button className="btn btn-light btn-sm" onClick={() => setForm({ ...u, password: '' })}>Modifier</button>
                  {u.id !== me?.id && <button className="btn btn-danger btn-sm" onClick={() => supprimer(u)}>Supprimer</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
