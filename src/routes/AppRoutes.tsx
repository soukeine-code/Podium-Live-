import { lazy, Suspense } from 'react'
import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AdminLayout from '../components/layout/AdminLayout'
import PublicLayout from '../components/layout/PublicLayout'
import { Spinner } from '../components/ui/States'

const Dashboard = lazy(() => import('../pages/Dashboard'))
const Login = lazy(() => import('../pages/Login'))
const Teams = lazy(() => import('../pages/Teams'))
const Events = lazy(() => import('../pages/Events'))
const Scores = lazy(() => import('../pages/Scores'))
const Ranking = lazy(() => import('../pages/Ranking'))
const Live = lazy(() => import('../pages/Live'))
const Statistics = lazy(() => import('../pages/Statistics'))

/** Routes d'administration : réservées aux organisateurs connectés */
function Protected() {
  const { session, loading } = useAuth()
  if (loading) return <Spinner />
  return session ? <AdminLayout /> : <Navigate to="/login" replace />
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/live" element={<Live />} />
        <Route element={<PublicLayout />}><Route path="/ranking" element={<Ranking />} /></Route>
        <Route element={<Protected />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/teams" element={<Teams />} />
          <Route path="/events" element={<Events />} />
          <Route path="/scores" element={<Scores />} />
          <Route path="/statistics" element={<Statistics />} />
        </Route>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/ranking" replace />} />
      </Routes>
    </Suspense>
  )
}
export { Outlet }
