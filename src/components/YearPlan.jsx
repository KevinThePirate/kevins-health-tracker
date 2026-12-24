import { useState } from 'react'
import { Card, ghost } from './ui.jsx'
import { SEASONS, SCHEDULE, EXERCISES, FORMATS } from '../data/plan.js'
import { niceDate, minutesFor } from '../utils/logic.js'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
const parse = list => list.split(' ').map(t => t.split(':'))

export default function YearPlan({ step }) {
  const [i, setI] = useState(Math.min(3, Math.floor(step / 3)))
  const s = SEASONS[i]
  const ids = [...new Set(SCHEDULE[i].flatMap(d => d.blocks.flatMap(([, l]) => parse(l).map(([id]) => id))))]
  return (
    <>
      <div className="flex gap-1">
        {SEASONS.map((x, n) => (
          <button key={x.n} onClick={() => setI(n)} className={`${ghost} flex-1 ${i === n ? '!bg-teal-500 !text-white' : ''}`}>S{x.n}</button>
        ))}
      </div>
      <Card title={`Season ${s.n}: ${s.name}`}>
        <p className="text-xs text-gray-500 mb-2">{niceDate(s.start)} to {niceDate(s.end)}. {FORMATS[i]}.</p>
        {SCHEDULE[i].map((day, d) => (
          <div key={d} className="py-2 border-t border-gray-100">
            <div className="text-sm font-semibold text-gray-800">{DAYS[d]} · {day.name}</div>
            {day.blocks.map(([slot, list]) => (
              <div key={slot} className="text-xs text-gray-600">
                <b>{slot}</b> (~{minutesFor(parse(list).reduce((n, [, x]) => n + Number(x), 0))} min): {parse(list).map(([id, n]) => `${EXERCISES[id].name} ×${n} (${EXERCISES[id].muscles.toLowerCase()})`).join(', ')}
              </div>
            ))}
          </div>
        ))}
        <p className="text-xs text-gray-400 mt-2">Full volume shown. Easy weeks (4, 8, 12) and amber days are one set each with no strict or negative work.</p>
      </Card>
      <Card title="Reps per set this season">
        <table className="w-full text-xs">
          <thead><tr className="text-gray-400 text-left"><th>Exercise</th>{['Wk 1-4', 'Wk 5-8', 'Wk 9-12'].map(h => <th key={h} className="text-center">{h}</th>)}</tr></thead>
          <tbody>
            {ids.map(id => (
              <tr key={id} className="border-t border-gray-50">
                <td className="py-1">{EXERCISES[id].name}</td>
                {[0, 1, 2].map(b => <td key={b} className={`text-center ${i * 3 + b === step ? 'bg-teal-50 font-bold text-teal-700' : ''}`}>{EXERCISES[id].reps[i * 3 + b]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  )
}
