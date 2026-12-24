import { useState } from 'react'
import { LineChart, Line, BarChart, Bar as RBar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { Page, Card, Spinner, ErrorBox, useLoad, ghost } from '../components/ui.jsx'
import { getLogs, getSessions, getHabits, getSettings } from '../utils/db.js'
import { iso, addDays, seasonFor, habitDone, insights, avg } from '../utils/logic.js'

const CHARTS = [['mood', 'Mood', '#14b8a6'], ['anxiety', 'Anxiety', '#f59e0b'], ['sleep_hours', 'Sleep (hours)', '#6366f1'],
  ['ulcers', 'Ulcer count', '#f83f35'], ['steps', 'Steps', '#0d9488']]

export default function Insights() {
  const [days, setDays] = useState(30)
  const today = iso()
  const { data, error } = useLoad(async () => {
    const [logs, sessions, habits, settings] = await Promise.all([getLogs(addDays(today, -365)), getSessions(addDays(today, -365)), getHabits(), getSettings()])
    return { logs, sessions, habits, settings }
  })
  if (error) return <Page title="Insights"><ErrorBox error={error} /></Page>
  if (!data) return <Spinner />
  const { logs, sessions, habits, settings } = data
  const byDate = Object.fromEntries(logs.map(l => [l.log_date, l]))
  const range = Array.from({ length: days }, (_, i) => addDays(today, i - days + 1))
  const series = range.map(d => {
    const l = byDate[d]
    return { ...l, date: d.slice(5), ulcers: l?.ulcer_clear == null ? null : l.ulcer_clear ? 0 : l.ulcer_count || 1 }
  })
  const inRange = logs.filter(l => l.log_date >= range[0])
  const fed = inRange.filter(l => l.nutrients?.kcal > 0)
  const found = insights(logs, sessions, habits)
  const trained = new Set(sessions.filter(s => Object.keys(s.sets || {}).length).map(s => s.session_date))
  const habitRates = habits.filter(h => !h.every_weeks).map(h => {
    const eligible = inRange.filter(l => h.start_season <= seasonFor(l.log_date).n)
    const hits = eligible.filter(l => habitDone(h, l, seasonFor(l.log_date).n, trained.has(l.log_date))).length
    return { name: h.name, rate: eligible.length ? Math.round((hits / eligible.length) * 100) : null }
  }).filter(h => h.rate != null).sort((a, b) => b.rate - a.rate)

  return (
    <Page title="Insights" right={<div className="flex gap-1">{[30, 90, 365].map(n => (
      <button key={n} className={`${ghost} ${days === n ? '!bg-teal-500 !text-white' : ''}`} onClick={() => setDays(n)}>{n}d</button>))}</div>}>

      <Card title="What tends to come before a new ulcer">
        <p className="text-xs text-gray-400 mb-2">Chance a new ulcer started in the 3 days after. Needs 5+ days with and without each factor. These are patterns, not proof.</p>
        {found.ulcer.length === 0 && <p className="text-sm text-gray-500">Not enough data yet. Log mouth status daily; expect first results after a few weeks.</p>}
        {found.ulcer.map(f => (
          <div key={f.name} className="flex justify-between text-sm py-1.5 border-b border-gray-50">
            <span>{f.name}<span className="text-xs text-gray-400"> ({f.n[0]} vs {f.n[1]} days)</span></span>
            <span className={f.diff > 10 ? 'text-coral-600 font-semibold' : f.diff < -10 ? 'text-teal-600 font-semibold' : 'text-gray-500'}>
              {Math.round(f.with)}% vs {Math.round(f.without)}%</span>
          </div>
        ))}
      </Card>

      <Card title="What goes with your mood">
        {found.mood.length === 0 && <p className="text-sm text-gray-500">Not enough data yet.</p>}
        {found.mood.map(f => (
          <div key={f.name} className="flex justify-between text-sm py-1.5 border-b border-gray-50">
            <span>{f.name}<span className="text-xs text-gray-400"> ({f.n[0]} vs {f.n[1]})</span></span>
            <span className={f.diff > 0.3 ? 'text-teal-600 font-semibold' : f.diff < -0.3 ? 'text-coral-600 font-semibold' : 'text-gray-500'}>
              {f.with.toFixed(1)} vs {f.without.toFixed(1)}</span>
          </div>
        ))}
      </Card>

      {CHARTS.map(([key, label, color]) => (
        <Card key={key} title={label}>
          <div className="h-36">
            <ResponsiveContainer>
              <LineChart data={series}><XAxis dataKey="date" fontSize={10} /><YAxis width={36} fontSize={10} allowDecimals={false} /><Tooltip />
                <Line dataKey={key} name={label} stroke={color} strokeWidth={2} dot={days < 90} connectNulls /></LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      ))}

      <Card title="Average day of food">
        {fed.length === 0 ? <p className="text-sm text-gray-500">No food logged in this period.</p> : (
          <div className="grid grid-cols-3 gap-3 text-center">
            {[['kcal', 'kcal'], ['protein', 'protein g'], ['fibre', 'fibre g'], ['sugar', 'sugar g'], ['iron', 'iron mg'], ['folate', 'folate µg']].map(([k, l]) => (
              <div key={k}><div className="text-lg font-bold text-teal-600">{Math.round(avg(fed.map(x => x.nutrients[k] || 0)))}</div>
                <div className="text-xs text-gray-500">{l} (aim {settings.targets[k]})</div></div>
            ))}
          </div>
        )}
      </Card>

      <Card title="Habit consistency">
        <div style={{ height: Math.max(120, habitRates.length * 22) }}>
          <ResponsiveContainer>
            <BarChart data={habitRates} layout="vertical"><XAxis type="number" domain={[0, 100]} fontSize={10} />
              <YAxis type="category" dataKey="name" width={140} fontSize={10} interval={0} /><Tooltip />
              <RBar dataKey="rate" name="% of logged days" fill="#14b8a6" radius={[0, 4, 4, 0]} /></BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </Page>
  )
}
