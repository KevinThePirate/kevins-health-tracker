import { useEffect, useState } from 'react'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { supabase } from './supabase.js'
import Layout from './components/Layout'
import Login from './pages/Login'
import Today from './pages/Today'
import Train from './pages/Train'
import Goals from './pages/Goals'
import Insights from './pages/Insights'
import History from './pages/History'
import Settings from './pages/Settings'
import { Spinner } from './components/ui.jsx'

export default function App() {
  const [session, setSession] = useState(undefined) // undefined = loading
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => subscription.unsubscribe()
  }, [])

  if (session === undefined) return <Spinner />
  if (!session) return <Login />
  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/today" element={<Today />} />
          <Route path="/train" element={<Train />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="/history" element={<History />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/today" replace />} />
        </Routes>
      </Layout>
    </HashRouter>
  )
}
