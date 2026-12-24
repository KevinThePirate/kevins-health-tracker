import { motion } from 'framer-motion'
import { Card, useLoad, input } from './ui.jsx'
import { getLogs, getLog, saveLog } from '../utils/db.js'
import { addDays, niceDate, periodicStatus } from '../utils/logic.js'

// Weekly and every-few-weeks habits: tick them on whichever day you do them.
export default function Periodic({ habits, date, today, log, set }) {
  const list = habits.filter(h => h.every_weeks)
  const { data, reload } = useLoad(() => getLogs(addDays(today, -120)), [today])
  if (!list.length || !data) return null

  const ticked = log.habit_ids || []
  const datesFor = id => [
    ...data.filter(l => l.log_date !== date && l.habit_ids?.includes(id)).map(l => l.log_date),
    ...(ticked.includes(id) ? [date] : []),
  ]
  const toggle = id => set({ habit_ids: ticked.includes(id) ? ticked.filter(x => x !== id) : [...ticked, id] })
  // record an earlier date, e.g. your last haircut
  const backdate = async (id, day) => {
    if (!day || day > date) return
    if (day === date) return toggle(id)
    const old = await getLog(day)
    await saveLog(day, { habit_ids: [...new Set([...(old?.habit_ids || []), id])] })
    reload()
  }

  return (
    <Card title="This week and beyond">
      {list.map(h => {
        const s = periodicStatus(h, datesFor(h.id), today)
        const note = h.every_weeks === 1 ? (s.state === 'done' ? 'Done this week' : 'Any day this week')
          : !s.last ? 'No date yet: tick it, or enter when you last did it'
          : s.state === 'due' ? `Due now (last ${niceDate(s.last)})`
          : s.state === 'soon' ? `Due ${niceDate(s.due)}: ${h.name === 'Haircut' ? 'time to book it' : 'coming up'}`
          : `Next ${niceDate(s.due)}`
        const warn = s.state === 'soon' || s.state === 'due'
        return (
          <div key={h.id} className={`flex items-center gap-3 py-2 px-2 rounded-xl ${warn ? 'bg-amber-50' : ''}`}>
            <motion.button whileTap={{ scale: 0.9 }} onClick={() => toggle(h.id)} aria-label={`Tick ${h.name}`}
              className={`w-6 h-6 shrink-0 rounded-lg border-2 text-xs text-white ${ticked.includes(h.id) ? 'bg-teal-500 border-teal-500' : 'border-gray-300'}`}>
              {ticked.includes(h.id) ? '✓' : ''}
            </motion.button>
            <div className="flex-1">
              <div className="text-sm font-medium text-gray-700">{h.name}</div>
              <div className={`text-xs ${warn ? 'text-amber-700 font-semibold' : 'text-gray-400'}`}>{note}</div>
            </div>
            {h.every_weeks > 1 && !s.last && (
              <input type="date" max={date} className={`${input} w-36`} onChange={e => backdate(h.id, e.target.value)} />
            )}
          </div>
        )
      })}
    </Card>
  )
}
