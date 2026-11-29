import { Link, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Logo } from './Logo'

export default function PublicLayout() {
  const { session } = useAuth()
  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b border-white/10 bg-navy px-4 py-3 text-white md:px-8">
        <Link to="/ranking"><Logo /></Link>
        <nav className="flex items-center gap-4 text-sm font-medium">
          <Link to="/live" className="text-gold hover:underline">Affichage public</Link>
          <Link to={session ? '/dashboard' : '/login'} className="hover:underline">{session ? 'Administration' : 'Organisateurs'}</Link>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl p-4 md:p-8"><Outlet /></main>
    </div>
  )
}
