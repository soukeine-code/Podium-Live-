import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { supabase, isConfigured } from '../services/supabase'
import { useAuth } from '../context/AuthContext'
import { Logo } from '../components/layout/Logo'

export default function Login() {
  const { session } = useAuth()
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (session) return <Navigate to="/dashboard" replace />
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (error) return setError('Identifiants incorrects ou connexion impossible.')
    toast.success('Connexion réussie.'); nav('/dashboard')
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-navy via-slate-900 to-viol/40 p-4 text-white">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur">
        <Logo className="justify-center" />
        <p className="text-center text-sm text-slate-300">Espace réservé aux organisateurs</p>
        {!isConfigured && <p role="alert" className="rounded-lg bg-amber-500/20 p-3 text-sm text-amber-200">Supabase n'est pas configuré : renseignez le fichier .env.</p>}
        <div><label htmlFor="email" className="label">Adresse e-mail</label><input id="email" type="email" required autoComplete="email" className="input text-white" value={email} onChange={e => setEmail(e.target.value)} /></div>
        <div><label htmlFor="pw" className="label">Mot de passe</label><input id="pw" type="password" required autoComplete="current-password" className="input text-white" value={password} onChange={e => setPassword(e.target.value)} /></div>
        {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Connexion…' : 'Se connecter'}</button>
        <a href="/ranking" className="block text-center text-sm text-slate-300 hover:underline">Voir le classement public</a>
      </form>
    </div>
  )
}
