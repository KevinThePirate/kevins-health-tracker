import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Page, Card, Spinner, ErrorBox, Scale, NumberField, Bar, Countdown, SaveStatus, useAutoSave, useLoad, input, button, ghost } from '../components/ui.jsx'
import { BodyCheck, UlcerCheck } from '../components/CheckIn.jsx'
import WeighIn from '../components/WeighIn.jsx'
import Periodic from '../components/Periodic.jsx'
import Articles from '../components/Articles.jsx'
import { getHabits, getLog, getSettings, getCustomFoods, saveCustomFood, must } from '../utils/db.js'
import { supabase } from '../supabase.js'
import { iso, addDays, niceDate, seasonFor, habitDone, habitTarget, meditationGoal, drinkMl } from '../utils/logic.js'
import { parseFood, totals, flagsFor } from '../utils/foodParser.js'

const MOODS = [[1, '😞', 'Very low'], [2, '😔', 'Low'], [3, '😐', 'OK'], [4, '🙂', 'Good'], [5, '😄', 'Great']]
const TAGS = ['anxious', 'low', 'irritable', 'lonely', 'calm', 'focused', 'motivated', 'connected', 'creative', 'overwhelmed']
const unitFor = { steps: ' steps', water_ml: ' ml', meditation_min: ' min', sleep_hours: ' h', protein: ' g' }

export default function Today() {
  const [params, setParams] = useSearchParams()
  const today = iso()
  const date = params.get('date') || addDays(today, -1)
  return <Day key={date} date={date} today={today} go={d => d <= today && setParams({ date: d })} />
}

function Day({ date, today, go }) {
  const { data, error, reload } = useLoad(async () => {
    const [log, prev, habits, settings, custom, session] = await Promise.all([
      getLog(date), getLog(addDays(date, -1)), getHabits(), getSettings(), getCustomFoods(),
      supabase.from('workout_sessions').select('sets').eq('session_date', date).maybeSingle().then(must),
    ])
    const carried = !log && prev?.ulcer_clear === false
      ? { ulcer_clear: false, ulcer_count: prev.ulcer_count, ulcer_pain: prev.ulcer_pain } : {}
    return { log: log || { log_date: date, ...carried }, habits, settings, custom,
      trained: !!session && Object.values(session.sets).some(a => a.some(n => n > 0)) }
  })
  if (error) return <Page title="Today"><ErrorBox error={error} /><button className={button} onClick={reload}>Retry</button></Page>
  if (!data) return <Spinner />
  return <DayForm date={date} today={today} go={go} data={data} reload={reload} />
}

function DayForm({ date, today, go, data, reload }) {
  const { habits, settings, custom, trained } = data
  const [log, setLog] = useState(data.log)
  const [save, status] = useAutoSave(date)
  const set = patch => { setLog(l => ({ ...l, ...patch })); save(patch) }

  const parsed = parseFood(log.food_raw || '', custom)
  const food = totals(parsed)
  const view = { ...log, nutrients: food, food_parsed: parsed }
  const fromDrinks = drinkMl(parsed)
  const season = seasonFor(date)
  const n = season.n
  const active = habits.filter(h => h.start_season <= n && !h.every_weeks)
  const done = active.filter(h => habitDone(h, view, n, trained))
  const pct = active.length ? Math.round((done.length / active.length) * 100) : 0
  const t = settings.targets
  const toggle = (list, v) => list.includes(v) ? list.filter(x => x !== v) : [...list, v]
  const setFood = raw => { const p = parseFood(raw, custom); set({ food_raw: raw, food_parsed: p, nutrients: totals(p) }) }

  return (
    <Page title={date === today ? 'Today' : date === addDays(today, -1) ? 'Yesterday' : 'Log entry'}
      sub={season.label} right={<SaveStatus status={status} />}>
      <div className="flex items-center gap-2">
        <button className={ghost} onClick={() => go(addDays(date, -1))}>‹</button>
        <div className="flex-1 text-center bg-white rounded-xl shadow-sm py-2 text-sm font-semibold text-gray-700">{niceDate(date)}</div>
        <button className={ghost} disabled={date >= today} onClick={() => go(addDays(date, 1))}>›</button>
      </div>

      <Card title="Mood">
        <div className="flex justify-between mb-3">
          {MOODS.map(([v, e, label]) => (
            <motion.button key={v} animate={{ scale: log.mood === v ? 1.2 : 1 }} whileTap={{ scale: 1.1 }}
              onClick={() => set({ mood: v })} className="flex flex-col items-center min-touch">
              <span className="text-3xl">{e}</span>
              <span className={`text-xs ${log.mood === v ? 'text-teal-600 font-semibold' : 'text-gray-400'}`}>{label}</span>
            </motion.button>
          ))}
        </div>
        <Scale label="Energy" low="flat" high="buzzing" value={log.energy} onChange={v => set({ energy: v })} />
        <div className="flex flex-wrap gap-1.5 mt-2">
          {TAGS.map(tag => (
            <button key={tag} onClick={() => set({ tags: toggle(log.tags || [], tag) })}
              className={`px-3 py-1.5 rounded-full text-xs font-medium ${(log.tags || []).includes(tag) ? 'bg-teal-500 text-white' : 'bg-gray-100 text-gray-500'}`}>{tag}</button>
          ))}
        </div>
      </Card>

      {log.mood != null && log.mood <= 2 && (
        <Card title="For a low day">
          <ul className="list-disc pl-5 text-sm text-gray-600">
            <li>Breathe in for 4, out for 6, ten times</li>
            <li>Ten minutes outside</li>
            <li>Message one person you trust</li>
            <li>Pick the smallest useful task and do only that</li>
          </ul>
          <p className="text-xs text-gray-400 mt-2">If it lasts two weeks or more, see your GP. Samaritans: 116 123, any time.</p>
        </Card>
      )}

      <BodyCheck log={log} set={set} />
      <UlcerCheck log={log} set={set} />

      <Card title="Movement, water, meditation">
        <div className="grid grid-cols-3 gap-2">
          <NumberField label="Steps" value={log.steps} onChange={v => set({ steps: v == null ? null : Math.round(v) })} />
          <NumberField label="Plain water (ml)" value={log.water_ml} step={250} onChange={v => set({ water_ml: v == null ? null : Math.round(v) })} />
          <NumberField label="Meditated (min)" value={log.meditation_min} max={600} onChange={v => set({ meditation_min: v == null ? null : Math.round(v) })} />
        </div>
        <p className="text-xs text-teal-700 mt-2">Water today: {(log.water_ml || 0) + fromDrinks} ml{fromDrinks > 0 && ` (${fromDrinks} ml from tea and other drinks)`}</p>
        <div className="flex flex-wrap gap-2 mt-3">
          <button className={ghost} onClick={() => set({ water_ml: (log.water_ml || 0) + 250 })}>+ glass 💧</button>
          <button className={ghost} onClick={() => set({ water_ml: (log.water_ml || 0) + 500 })}>+ bottle</button>
          {(() => { const m = meditationGoal(date); return (
            <Countdown key={m} seconds={m * 60} label="Meditate" onDone={() => set({ meditation_min: (log.meditation_min || 0) + m })} />
          ) })()}
        </div>
        <p className="text-xs text-gray-400 mt-2">Sit comfortably, breathe out slowly, and when your mind wanders, come back to the breath. That's the whole exercise.</p>
      </Card>

      <Card title="Habits" right={<span className="text-sm font-semibold text-teal-600">{done.length}/{active.length} · {pct}%</span>}>
        <div className="h-3 bg-gray-100 rounded-full overflow-hidden mb-2">
          <motion.div className={`h-full ${pct >= 70 ? 'bg-teal-500' : 'bg-amber-400'}`} animate={{ width: `${pct}%` }} />
        </div>
        <p className="text-xs text-gray-400 mb-2">70% is a good day. AUTO habits tick themselves from what you log.</p>
        {[...new Set(active.map(h => h.category))].map(cat => (
          <div key={cat}>
            <h3 className="text-xs font-bold uppercase text-gray-400 mt-3">{cat}</h3>
            {active.filter(h => h.category === cat).map(h => {
              const on = done.includes(h), manual = (log.habit_ids || []).includes(h.id)
              const goal = h.metric === 'meditation_min' ? meditationGoal(date) : habitTarget(h, n)
              return (
                <motion.button key={h.id} whileTap={{ scale: 0.98 }} onClick={() => set({ habit_ids: toggle(log.habit_ids || [], h.id) })}
                  className="w-full flex items-center gap-3 py-2 text-left border-b border-gray-50">
                  <motion.span animate={{ scale: on ? [1, 1.25, 1] : 1 }}
                    className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center text-white text-xs ${on ? 'bg-teal-500 border-teal-500' : 'border-gray-300'}`}>{on ? '✓' : ''}</motion.span>
                  <span className={`text-sm font-medium flex-1 ${on ? 'text-teal-700' : 'text-gray-700'}`}>{h.name}</span>
                  <span className="text-[10px] text-gray-400">{goal ? `${goal}${unitFor[h.metric] || ''}` : ''}{on && !manual ? ' AUTO' : ''}</span>
                </motion.button>
              )
            })}
          </div>
        ))}
      </Card>

      <WeighIn today={today} settings={settings} />
      <Periodic habits={habits} date={date} today={today} log={log} set={set} />

      <Card title="Food and drink" right={<span className="text-sm font-bold text-teal-600">{food.kcal} kcal</span>}>
        <textarea rows={4} value={log.food_raw || ''} onChange={e => setFood(e.target.value)} className={`${input} w-full`}
          placeholder="Porridge, 2 boiled eggs, meal prep, half mug of tea, 200g chicken breast…" />
        {parsed.map((item, i) => (
          <div key={i} className="flex justify-between text-sm py-1 border-b border-gray-50">
            <span className="text-gray-700">{item.ulcer_risk && <span title={item.flags.join(', ')}>⚠️ </span>}{item.name}
              {item.matched_name && item.matched_name !== item.name && <span className="text-xs text-gray-400"> → {item.matched_name}</span>}</span>
            <span className="text-gray-500 whitespace-nowrap">{item.matched_name ? `${item.calories} kcal${item.kcalOnly ? '*' : ` · ${Math.round(item.protein)}g P`}` : '(unrecognised)'}</span>
          </div>
        ))}
        {parsed.some(i => i.kcalOnly || !i.matched_name) && (
          <p className="text-[11px] text-gray-400 mt-1">* calories only. These and unrecognised items make the totals below read low.</p>
        )}
        {parsed.some(i => i.ulcer_risk) && log.ulcer_clear === false && (
          <p className="text-xs text-red-600 bg-red-50 rounded-xl px-3 py-2 mt-2">You have an ulcer: go easy on ⚠️ foods (acidic, spicy, salty, rough).</p>
        )}
        <div className="grid grid-cols-2 gap-3 mt-4">
          <Bar label="Calories" value={food.kcal} goal={t.kcal} />
          <Bar label="Protein" value={food.protein} goal={t.protein} unit="g" />
          <Bar label="Fibre" value={food.fibre} goal={t.fibre} unit="g" />
          <Bar label="Sugar (total)" value={food.sugar} goal={t.sugar} unit="g" limit />
          <Bar label="Saturated fat" value={food.satfat} goal={t.satfat} unit="g" limit />
          <Bar label="Salt" value={food.salt} goal={t.salt} unit="g" limit />
        </div>
        <details className="mt-3">
          <summary className="text-sm font-semibold text-gray-600 cursor-pointer">Vitamins and minerals (food only)</summary>
          <div className="grid grid-cols-2 gap-3 mt-3">
            {[['Iron', 'iron', 'mg'], ['Folate', 'folate', 'µg'], ['B12', 'b12', 'µg'], ['Zinc', 'zinc', 'mg'],
              ['Calcium', 'calcium', 'mg'], ['Potassium', 'potassium', 'mg'], ['Magnesium', 'magnesium', 'mg']].map(([l, k, u]) => (
              <Bar key={k} label={l} value={food[k]} goal={t[k]} unit={u} />
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-2">Carbs {food.carbs} g · Fat {food.fat} g. All values are estimates.</p>
        </details>
        <AddFood onSaved={reload} />
      </Card>

      <Card title="Reflect">
        <textarea rows={2} className={`${input} w-full mb-2`} placeholder="One good thing from the day…" value={log.gratitude || ''} onChange={e => set({ gratitude: e.target.value })} />
        <textarea rows={3} className={`${input} w-full`} placeholder="Anything on your mind, triggers, notes…" value={log.notes || ''} onChange={e => set({ notes: e.target.value })} />
      </Card>

      <Articles today={today} authorUrl={settings.authorUrl} />
    </Page>
  )
}

function AddFood({ onSaved }) {
  const [f, setF] = useState({})
  const [msg, setMsg] = useState('')
  const submit = async () => {
    const name = f.name?.trim().toLowerCase()
    if (!name || f.kcal == null) return setMsg('Name and calories are needed.')
    const { name: _, ...values } = f
    try { await saveCustomFood(name, { ...values, flags: flagsFor(name) }); setMsg(`Saved "${name}"`); setF({}); onSaved() }
    catch (e) { setMsg(e.message) }
  }
  return (
    <details className="mt-3">
      <summary className="text-sm font-semibold text-gray-600 cursor-pointer">Add my own food (from the label)</summary>
      <input className={`${input} w-full mt-2`} placeholder="Name, as you'll type it" value={f.name || ''} onChange={e => setF({ ...f, name: e.target.value })} />
      <div className="grid grid-cols-3 gap-2 mt-2">
        {[['grams', 'Portion g'], ['kcal', 'kcal'], ['protein', 'Protein g'], ['fibre', 'Fibre g'], ['sugar', 'Sugar g'], ['satfat', 'Sat fat g'], ['salt', 'Salt g'], ['carbs', 'Carbs g'], ['fat', 'Fat g']].map(([k, l]) => (
          <NumberField key={k} label={l} step={0.1} value={f[k]} onChange={v => setF({ ...f, [k]: v })} />
        ))}
      </div>
      <button className={`${button} mt-2`} onClick={submit}>Save food</button>
      <span className="text-xs text-gray-500 ml-2">{msg}</span>
    </details>
  )
}
