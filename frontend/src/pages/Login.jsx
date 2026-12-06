import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api, { errMsg } from '../api/axios'
import { Logo } from '../components/Navbar'

export default function Login() {
  const nav = useNavigate()
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [form, setForm] = useState({ nom: '', prenom: '', login: '', password: '', role: 'caissier' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const url = mode === 'login' ? '/login' : '/register'
      const body = mode === 'login' ? { login: form.login, password: form.password } : form
      const { data } = await api.post(url, body)
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      nav('/')
    } catch (err) {
      setError(errMsg(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login">
      <div className="login-side">
        <Logo size={72} />
        <div style={{ fontSize: 44, fontWeight: 700 }}>EasyCaisse</div>
        <div style={{ color: '#cfe5e1', fontSize: 18 }}>
          Un système de caisse simple et rapide pour votre point de vente.
        </div>
      </div>
      <div className="login-form">
        <form className="card" onSubmit={submit}>
          <h2>{mode === 'login' ? 'Connexion' : 'Créer un compte'}</h2>
          {error && <div className="alert err">{error}</div>}
          {mode === 'register' && (
            <>
              <div><label htmlFor="nom">Nom</label><input id="nom" className="input" value={form.nom} onChange={set('nom')} required /></div>
              <div><label htmlFor="prenom">Prénom</label><input id="prenom" className="input" value={form.prenom} onChange={set('prenom')} required /></div>
            </>
          )}
          {mode === 'register' && (
            <div>
              <label htmlFor="role">Rôle</label>
              <select id="role" className="input" value={form.role} onChange={set('role')}>
                <option value="caissier">Caissier</option>
                <option value="gerant">Gérant</option>
              </select>
            </div>
          )}
          <div><label htmlFor="login">Login</label><input id="login" className="input" value={form.login} onChange={set('login')} required /></div>
          <div><label htmlFor="pw">Mot de passe</label><input id="pw" type="password" className="input" value={form.password} onChange={set('password')} required /></div>
          <button className="btn" disabled={loading}>
            {loading ? '...' : mode === 'login' ? 'Se connecter' : "S'inscrire"}
          </button>
          <div className="muted" style={{ textAlign: 'center' }}>
            {mode === 'login' ? 'Pas de compte ? ' : 'Déjà un compte ? '}
            <a href="#" onClick={(e) => { e.preventDefault(); setError(''); setMode(mode === 'login' ? 'register' : 'login') }}>
              {mode === 'login' ? "S'inscrire" : 'Se connecter'}
            </a>
          </div>
        </form>
      </div>
    </div>
  )
}
