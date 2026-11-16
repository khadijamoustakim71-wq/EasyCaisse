import { NavLink, useNavigate } from 'react-router-dom'
import api from '../api/axios'

export function Logo({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Logo EasyCaisse">
      <rect width="64" height="64" rx="16" fill="#0f766e" />
      <polygon points="19,12 45,12 45,52 40.7,48 36.3,52 32,48 27.7,52 23.3,48 19,52" fill="#fff" />
      <polyline points="25,28 30,33 39,23" fill="none" stroke="#0f766e" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function Navbar() {
  const nav = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const gerant = user?.role === 'gerant'

  const liens = [
    ['/', 'Vente', true],
    ['/session', 'Session', true],
    ['/produits', 'Produits', true],
    ['/stock', 'Stock', gerant],
    ['/cloture', 'Clôture', gerant],
    ['/utilisateurs', 'Utilisateurs', gerant],
  ]

  const deconnecter = async () => {
    try { await api.post('/logout') } catch { /* on déconnecte quand même */ }
    localStorage.clear()
    nav('/login')
  }

  return (
    <nav className="sidebar" aria-label="Navigation">
      <div className="brand"><Logo /> EasyCaisse</div>
      {liens.filter((l) => l[2]).map(([to, label]) => (
        <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>
          {label}
        </NavLink>
      ))}
      <div className="me">
        <span>{user?.prenom} {user?.nom} ({gerant ? 'Gérant' : 'Caissier'})</span>
        <button className="btn btn-light btn-sm" onClick={deconnecter}>Se déconnecter</button>
      </div>
    </nav>
  )
}
