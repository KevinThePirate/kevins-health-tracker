import { AnimatePresence, motion } from 'framer-motion'
import { Card, NumberField, Scale } from './ui.jsx'
import { FLARE_CARE } from '../data/plan.js'

export function BodyCheck({ log, set }) {
  return (
    <Card title="Recovery check-in">
      <div className="grid grid-cols-2 gap-3 mb-2">
        <NumberField label="Sleep last night (hours)" value={log.sleep_hours} step={0.25} max={24} onChange={v => set({ sleep_hours: v })} />
        <label className="flex items-end gap-2 text-sm font-medium text-gray-700 pb-2">
          <input type="checkbox" className="w-5 h-5 accent-teal-500" checked={!!log.illness} onChange={e => set({ illness: e.target.checked })} />
          I'm ill
        </label>
      </div>
      <Scale label="Sleep quality" low="awful" high="great" value={log.sleep_quality} onChange={v => set({ sleep_quality: v })} />
      <Scale label="Fatigue" low="fresh" high="wrecked" value={log.fatigue} onChange={v => set({ fatigue: v })} />
      <Scale label="Muscle soreness" low="none" high="very" value={log.soreness} onChange={v => set({ soreness: v })} />
      <Scale label="Stress" low="calm" high="maxed" value={log.stress} onChange={v => set({ stress: v })} />
      <Scale label="Anxiety" low="none" high="severe" value={log.anxiety} onChange={v => set({ anxiety: v })} />
    </Card>
  )
}

export function UlcerCheck({ log, set }) {
  return (
    <Card title="Mouth ulcers">
      <div className="flex gap-2">
        <button onClick={() => set({ ulcer_clear: true, ulcer_count: null, ulcer_pain: null })}
          className={`flex-1 py-2.5 rounded-xl text-sm font-semibold ${log.ulcer_clear === true ? 'bg-teal-500 text-white' : 'bg-gray-100 text-gray-500'}`}>✅ All clear</button>
        <button onClick={() => set({ ulcer_clear: false, ulcer_count: log.ulcer_count || 1 })}
          className={`flex-1 py-2.5 rounded-xl text-sm font-semibold ${log.ulcer_clear === false ? 'bg-coral-500 text-white' : 'bg-gray-100 text-gray-500'}`}>😣 Ulcers present</button>
      </div>
      <AnimatePresence>
        {log.ulcer_clear === false && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="pt-3 space-y-2">
              <NumberField label="How many" value={log.ulcer_count} max={20} onChange={v => set({ ulcer_count: v })} />
              <Scale label="Pain" low="mild" high="severe" value={log.ulcer_pain} onChange={v => set({ ulcer_pain: v })} />
              <ul className="list-disc pl-5 text-xs text-gray-600">{FLARE_CARE.map(x => <li key={x}>{x}</li>)}</ul>
              <p className="text-xs text-gray-400">See a dentist or GP if one lasts over 3 weeks, or they're unusually large, frequent or come with feeling unwell.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  )
}

export const LIGHT = {
  green: ['bg-teal-50 text-teal-800 border-teal-200', '🟢 Green: do the planned session'],
  amber: ['bg-amber-50 text-amber-800 border-amber-200', '🟠 Amber: one easy set each, no negatives or max work'],
  red: ['bg-red-50 text-red-700 border-red-200', '🔴 Red: rest. A gentle walk only if you feel like it'],
  unknown: ['bg-gray-100 text-gray-600 border-gray-200', '⚪ Not checked in yet'],
}
export const Readiness = ({ value }) => (
  <motion.div key={value.level} initial={{ scale: 0.97, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
    className={`rounded-2xl border px-4 py-3 ${LIGHT[value.level][0]}`}>
    <div className="font-bold text-sm">{LIGHT[value.level][1]}</div>
    <div className="text-xs mt-1">{value.reasons.join(' · ')}</div>
  </motion.div>
)
