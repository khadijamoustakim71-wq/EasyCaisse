import { useEffect, useState } from 'react'
import api, { errMsg, dh } from '../api/axios'

const aujourdhui = (d) => new Date(d).toDateString() === new Date().toDateString()

export default function Cloture() {
  const [ventes, setVentes] = useState([])
  const [sessions, setSessions] = useState([])
  const [resume, setResume] = useState(null)
  const [msg, setMsg] = useState(null)

  const charger = async () => {
    try {
      const [v, s] = await Promise.all([api.get('/ventes'), api.get('/sessions')])
      setVentes(v.data)
      setSessions(s.data)
    } catch (e) { setMsg({ type: 'err', text: errMsg(e) }) }
  }
  useEffect(() => { charger() }, [])

  // Chiffres du jour (ventes validées uniquement)
  const jour = ventes.filter((v) => v.statut === 'validee' && aujourdhui(v.created_at))
  const somme = (liste) => liste.reduce((s, v) => s + Number(v.total), 0)
  const totalJour = somme(jour)
  const especes = somme(jour.filter((v) => v.mode_paiement === 'especes'))
  const carte = somme(jour.filter((v) => v.mode_paiement === 'carte'))
  const sessionsJour = sessions.filter((s) => aujourdhui(s.date_ouverture))
  const ouvertes = sessionsJour.filter((s) => !s.date_cloture)

  const cloturer = async (s) => {
    if (!confirm(`Clôturer la session de ${s.user?.prenom} ?`)) return
    try {
      const { data } = await api.post(`/sessions/${s.id}/cloturer`)
      setResume(data)
      charger()
    } catch (e) { setMsg({ type: 'err', text: errMsg(e) }) }
  }

  const cloturerJournee = async () => {
    if (ouvertes.length === 0) return setMsg({ type: 'ok', text: 'Toutes les sessions du jour sont déjà clôturées.' })
    if (!confirm(`Clôturer ${ouvertes.length} session(s) ouverte(s) ?`)) return
    try {
      for (const s of ouvertes) await api.post(`/sessions/${s.id}/cloturer`)
      setMsg({ type: 'ok', text: 'Journée clôturée.' })
      charger()
    } catch (e) { setMsg({ type: 'err', text: errMsg(e) }) }
  }

  return (
    <>
      <div className="between">
        <h1>Clôture journalière</h1>
        <button className="btn" onClick={cloturerJournee}>Clôturer la journée</button>
      </div>
      {msg && <div className={`alert ${msg.type}`}>{msg.text}</div>}
      {resume && (
        <div className="alert ok">
          Session clôturée · ventes {dh(resume.total_ventes)} · attendu en caisse {dh(resume.montant_attendu)}
        </div>
      )}

      <div className="row">
        <div className="kpi"><span className="muted">Total des ventes</span><b>{dh(totalJour)}</b></div>
        <div className="kpi"><span className="muted">Espèces</span><b>{dh(especes)}</b></div>
        <div className="kpi"><span className="muted">Carte</span><b>{dh(carte)}</b></div>
        <div className="kpi"><span className="muted">Sessions ouvertes</span><b>{ouvertes.length}</b></div>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: 8 }}>Sessions du jour</h2>
        <table>
          <thead><tr><th>Caissier</th><th>Ouverture</th><th>Fermeture</th><th>Fond de caisse</th><th></th></tr></thead>
          <tbody>
            {sessionsJour.map((s) => (
              <tr key={s.id}>
                <td>{s.user?.prenom} {s.user?.nom}</td>
                <td>{new Date(s.date_ouverture).toLocaleTimeString('fr-FR')}</td>
                <td>{s.date_cloture ? new Date(s.date_cloture).toLocaleTimeString('fr-FR') : 'En cours'}</td>
                <td>{dh(s.fond_caisse)}</td>
                <td>{!s.date_cloture && <button className="btn btn-light btn-sm" onClick={() => cloturer(s)}>Clôturer</button>}</td>
              </tr>
            ))}
            {sessionsJour.length === 0 && <tr><td colSpan="5" className="muted">Aucune session aujourd'hui.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  )
}
