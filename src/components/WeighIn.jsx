import { useState } from 'react'
import { Card, NumberField, ErrorBox, useLoad, button } from './ui.jsx'
import { getMeasurements, saveMeasurement } from '../utils/db.js'
import { monday, niceDate, activeDays } from '../utils/logic.js'

const round = n => Math.round(n * 10) / 10

// One weigh-in a week. Aim: down 0.5 kg a week from your first weigh-in until the goal, then hold.
export default function WeighIn({ today, settings }) {
  const [value, setValue] = useState(null)
  const [problem, setProblem] = useState('')
  const { data, error, reload } = useLoad(async () => (await getMeasurements()).filter(m => m.metric === 'weight'), [])
  if (!data) return error ? <ErrorBox error={error} /> : null

  const start = Number(data.find(m => m.measured_on >= '2026-12-20')?.value ?? settings.weight_kg)
  const goal = settings.goal_weight_kg
  const last = data[data.length - 1]
  const target = round(Math.max(goal, start - 0.5 * Math.floor(activeDays(today, settings.pauses) / 7)))
  const due = !last || last.measured_on < monday(today)
  const save = async () => {
    if (!value) return
    try { await saveMeasurement(today, 'weight', value); setValue(null); setProblem(''); reload() } catch (e) { setProblem(e.message) }
  }

  return (
    <Card title="Weekly weigh-in">
      <ErrorBox error={problem} />
      <p className={`text-sm mb-2 ${due ? 'text-amber-700 font-semibold' : 'text-gray-500'}`}>
        {due ? 'Due this week: same day, before breakfast.' : `Last: ${last.value} kg on ${niceDate(last.measured_on)}.`} This week's mark: {target} kg. Goal: {goal} kg.
      </p>
      <div className="flex gap-2 items-end">
        <div className="flex-1"><NumberField label="Weight (kg)" step={0.1} value={value} onChange={setValue} /></div>
        <button className={button} onClick={save}>Save</button>
      </div>
      <p className="text-xs text-gray-400 mt-2">Weight jumps about day to day. Judge the trend over 3 to 4 weeks, not one reading.</p>
    </Card>
  )
}
