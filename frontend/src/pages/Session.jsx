import { useEffect, useState } from 'react'
import api, { errMsg, dh } from '../api/axios'

export default function Session() {
  const [session, setSession] = useState(undefined)
  const [fond, setFond] = useState('500')
  const [resume, setResume] = useState(null)
  const [msg, setMsg] = useState(null)

  const charger = () =>
    api.get('/sessions/courante').then((r) => setSession(r.data || null)).catch((e) => setMsg({ type: 'err', text: errMsg(e) }))
  useEffect(() => { charger() }, [])

  const ouvrir = async (e) => {
    e.preventDefault(); setMsg(null); setResume(null)
    try { await api.post('/sessions', { fond_caisse: fond }); charger() }
    catch (err) { setMsg({ type: 'err', text: errMsg(err) }) }
  }

  const fermer = async () => {
    if (!window.confirm('Fermer la session de caisse ?')) return
    try {
      const { data } = await api.post(`/sessions/${session.id}/cloturer`)
      setResume(data)
      setSession(null)
    } catch (err) { setMsg({ type: 'err', text: errMsg(err) }) }
  }

  if (session === undefined) return <p>Chargement...</p>

  return (
    <>
      <h1>Session de caisse</h1>
      {msg && <div className={`alert ${msg.type}`}>{msg.text}</div>}

      {resume && (
        <div className="card col">
          <h2>Session fermée</h2>
          <div className="line"><span className="muted">Total des ventes</span><b>{dh(resume.total_ventes)}</b></div>
          <div className="line"><span className="muted">Ventes en espèces</span><b>{dh(resume.total_especes)}</b></div>
          <div className="line"><span className="muted">Montant attendu en caisse</span><b>{dh(resume.montant_attendu)}</b></div>
        </div>
      )}

      {session ? (
        <div className="card col" style={{ maxWidth: 460 }}>
          <h2>Session en cours</h2>
          <div className="line"><span className="muted">Ouverte le</span><span>{new Date(session.date_ouverture).toLocaleString('fr-FR')}</span></div>
          <div className="line"><span className="muted">Fond de caisse</span><span>{dh(session.fond_caisse)}</span></div>
          <button className="btn btn-danger" onClick={fermer}>Fermer la session</button>
        </div>
      ) : (
        <form className="card col" style={{ maxWidth: 460 }} onSubmit={ouvrir}>
          <h2>Ouvrir une session</h2>
          <div>
            <label htmlFor="fond">Fond de caisse (DH)</label>
            <input id="fond" className="input" type="number" min="0" step="0.01" value={fond} onChange={(e) => setFond(e.target.value)} required />
          </div>
          <button className="btn">Ouvrir la session</button>
        </form>
      )}
    </>
  )
}
