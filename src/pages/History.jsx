import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Page, Card, Spinner, ErrorBox, useLoad, ghost } from '../components/ui.jsx'
import { getLogs, getSessions, getHabits } from '../utils/db.js'
import { iso, addDays, seasonFor, habitDone } from '../utils/logic.js'

export default function History() {
  const navigate = useNavigate()
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const { data, error } = useLoad(async () => {
    const [logs, sessions, habits] = await Promise.all([getLogs(iso(addMonths(month, 0))), getSessions(iso(month)), getHabits()])
    return { logs, sessions, habits, key: iso(month) }
  }, [month])
  if (error) return <Page title="History"><ErrorBox error={error} /></Page>
  if (!data) return <Spinner />

  const byDate = Object.fromEntries(data.logs.map(l => [l.log_date, l]))
  const trained = new Set(data.sessions.filter(s => Object.keys(s.sets || {}).length).map(s => s.session_date))
  const first = iso(month)
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const blanks = (month.getDay() + 6) % 7
  const today = iso()
  const score = d => {
    const n = seasonFor(d).n, active = data.habits.filter(h => h.start_season <= n && !h.every_weeks)
    return active.filter(h => habitDone(h, byDate[d], n, trained.has(d))).length / (active.length || 1)
  }

  return (
    <Page title="History" sub="Tap any day to view or edit it">
      <Card title={month.toLocaleDateString('en-IE', { month: 'long', year: 'numeric' })}
        right={<div className="flex gap-1">
          <button className={ghost} onClick={() => setMonth(addMonths(month, -1))}>‹</button>
          <button className={ghost} onClick={() => setMonth(addMonths(month, 1))}>›</button>
        </div>}>
        <div className="grid grid-cols-7 gap-1 text-center">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <div key={i} className="text-xs text-gray-400">{d}</div>)}
          {Array.from({ length: blanks }, (_, i) => <div key={`b${i}`} />)}
          {Array.from({ length: count }, (_, i) => {
            const d = addDays(first, i), l = byDate[d]
            const color = !l ? 'bg-gray-50 text-gray-500' : score(d) >= 0.7 ? 'bg-teal-500 text-white' : 'bg-amber-200 text-amber-900'
            return (
              <motion.button key={d} whileTap={{ scale: 0.9 }} disabled={d > today} onClick={() => navigate(`/today?date=${d}`)}
                className={`aspect-square rounded-xl text-sm font-medium flex flex-col items-center justify-center disabled:opacity-30 ${color}`}>
                {i + 1}
                <span className="text-[9px] leading-none h-2">{l?.ulcer_clear === false ? '🔴' : ''}{trained.has(d) ? '💪' : ''}</span>
              </motion.button>
            )
          })}
        </div>
        <p className="text-xs text-gray-400 mt-3">Green: 70%+ habits · Amber: logged · 🔴 ulcer · 💪 trained</p>
      </Card>
    </Page>
  )
}

const addMonths = (d, n) => new Date(d.getFullYear(), d.getMonth() + n, 1)
