import { NavLink, Outlet, Link } from 'react-router-dom'
import { BarChart3, CalendarCheck, LayoutDashboard, LogOut, Medal, Monitor, Moon, PenLine, Sun, Trophy, Users } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { Logo } from './Logo'

const links = [
  { to: '/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { to: '/teams', label: 'Équipes', icon: Users },
  { to: '/events', label: 'Épreuves', icon: CalendarCheck },
  { to: '/scores', label: 'Saisie des scores', icon: PenLine },
  { to: '/ranking', label: 'Classement', icon: Trophy },
  { to: '/statistics', label: 'Statistiques', icon: BarChart3 }
]

export default function AdminLayout() {
  const { signOut } = useAuth()
  const [dark, setDark] = useState(document.documentElement.classList.contains('dark'))
  const toggle = () => {
    const next = !dark
    document.documentElement.classList.toggle('dark', next)
    localStorage.setItem('theme', next ? 'dark' : 'light')
    setDark(next)
  }
  return (
    <div className="min-h-screen md:flex">
      <aside className="border-b border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-slate-900/60 md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:border-b-0 md:border-r">
        <div className="mb-4 flex items-center justify-between"><Logo />
          <button onClick={toggle} aria-label="Changer de thème" className="btn-ghost !px-2">{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button></div>
        <nav aria-label="Navigation principale" className="flex gap-1 overflow-x-auto md:flex-col">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium ${isActive ? 'bg-electric text-white' : 'hover:bg-slate-100 dark:hover:bg-white/10'}`}>
              <Icon className="h-4 w-4" />{label}</NavLink>
          ))}
          <Link to="/live" target="_blank" className="flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-semibold text-gold hover:bg-slate-100 dark:hover:bg-white/10"><Monitor className="h-4 w-4" />Affichage public</Link>
        </nav>
        <button onClick={signOut} className="btn-ghost mt-4 w-full md:absolute md:bottom-4 md:left-4 md:w-[calc(100%-2rem)]"><LogOut className="h-4 w-4" />Déconnexion</button>
      </aside>
      <main className="min-w-0 flex-1 p-4 md:p-8"><Outlet /></main>
    </div>
  )
}
export { Medal }
