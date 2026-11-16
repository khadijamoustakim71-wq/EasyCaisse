import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import Navbar from './components/Navbar'
import Login from './pages/Login'
import POS from './pages/POS'
import Session from './pages/Session'
import Produits from './pages/Produits'
import Stock from './pages/Stock'
import Cloture from './pages/Cloture'
import Utilisateur from './pages/Utilisateur'
import './App.css'

const getUser = () => {
  try { return JSON.parse(localStorage.getItem('user')) } catch { return null }
}

// Accès réservé aux utilisateurs authentifiés
function Layout() {
  if (!localStorage.getItem('token')) return <Navigate to="/login" replace />
  return (
    <div className="app">
      <Navbar />
      <main className="main"><Outlet /></main>
    </div>
  )
}

// Pages réservées au Gérant
function GerantOnly({ children }) {
  return getUser()?.role === 'gerant' ? children : <Navigate to="/" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Layout />}>
        <Route path="/" element={<POS />} />
        <Route path="/session" element={<Session />} />
        <Route path="/produits" element={<Produits />} />
        <Route path="/stock" element={<GerantOnly><Stock /></GerantOnly>} />
        <Route path="/cloture" element={<GerantOnly><Cloture /></GerantOnly>} />
        <Route path="/utilisateurs" element={<GerantOnly><Utilisateur /></GerantOnly>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
