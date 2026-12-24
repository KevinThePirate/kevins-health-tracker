import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Card, NumberField, input, button, ghost } from './ui.jsx'
import { saveSettings, must, deleteRow } from '../utils/db.js'
import { supabase } from '../supabase.js'
import { SUPP_FIELDS } from '../data/plan.js'

const CATEGORIES = ['Recovery', 'Mind', 'Body', 'Food', 'Life', 'Care']

export function Habits({ habits, reload }) {
  const [name, setName] = useState('')
  const [category, setCategory] = useState('Life')
  const [every, setEvery] = useState(0)
  const [error, setError] = useState('')
  const run = async fn => { try { await fn(); setError(''); reload() } catch (e) { setError(e.message) } }
  const update = (id, patch) => run(async () => must(await supabase.from('habits').update(patch).eq('id', id)))
  const move = (i, d) => run(async () => {
    const next = [...habits]
    ;[next[i], next[i + d]] = [next[i + d], next[i]]
    for (const [n, h] of next.entries()) must(await supabase.from('habits').update({ sort_order: n }).eq('id', h.id))
  })
  const add = () => name.trim() && run(async () => {
    must(await supabase.from('habits').insert({ name: name.trim(), category, sort_order: habits.length, every_weeks: every || null }))
    setName('')
  })
  return (
    <Card title="Habits">
      <p className="text-xs text-gray-400 mb-2">Edit a name and tap away to save. Season targets show where a habit is measured.</p>
      <AnimatePresence>
        {habits.map((h, i) => (
          <motion.div key={h.id} layout exit={{ opacity: 0 }} className="py-1.5 border-b border-gray-50">
            <div className="flex gap-1 items-center">
              <input className={`${input} flex-1 min-w-0`} defaultValue={h.name}
                onBlur={e => e.target.value.trim() && e.target.value !== h.name && update(h.id, { name: e.target.value.trim() })} />
              <button className={ghost} disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
              <button className={ghost} disabled={i === habits.length - 1} onClick={() => move(i, 1)}>↓</button>
              <button className={ghost} onClick={() => update(h.id, { is_deleted: true })}>✕</button>
            </div>
            {h.metric && Object.keys(h.targets || {}).length > 0 && (
              <div className="grid grid-cols-4 gap-1 mt-1">
                {[1, 2, 3, 4].map(n => (
                  <label key={n} className="text-[10px] text-gray-400">S{n}
                    <input type="number" className={`${input} w-full`} defaultValue={h.targets[n]}
                      onBlur={e => Number(e.target.value) !== h.targets[n] && update(h.id, { targets: { ...h.targets, [n]: Number(e.target.value) } })} />
                  </label>
                ))}
              </div>
            )}
            {h.start_season > 1 && <p className="text-[10px] text-gray-400">Starts in season {h.start_season}</p>}
          </motion.div>
        ))}
      </AnimatePresence>
      <div className="flex gap-2 mt-3">
        <input className={`${input} flex-1 min-w-0`} placeholder="New habit…" value={name} onChange={e => setName(e.target.value)} onKeyDown={e => e.key === 'Enter' && add()} />
        <select className={input} value={category} onChange={e => setCategory(e.target.value)}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select>
        <select className={input} value={every} onChange={e => setEvery(Number(e.target.value))}>
          <option value={0}>Daily</option><option value={1}>Weekly</option><option value={2}>2 weeks</option><option value={3}>3 weeks</option><option value={4}>4 weeks</option><option value={6}>6 weeks</option>
        </select>
        <button className={button} onClick={add}>Add</button>
      </div>
      {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
    </Card>
  )
}

export function Targets({ initial }) {
  const [s, setS] = useState(initial)
  const [msg, setMsg] = useState('')
  const change = next => { setS(next); setMsg('') }
  const save = async () => { try { await saveSettings(s); setMsg('Saved') } catch (e) { setMsg(e.message) } }
  const supp = (i, patch) => change({ ...s, supplements: s.supplements.map((x, n) => n === i ? { ...x, ...patch } : x) })
  // Mifflin-St Jeor (male) x 1.45 for a lightly active week
  const maintenance = Math.round((10 * s.weight_kg + 6.25 * s.height_cm - 5 * s.age + 5) * 1.45 / 50) * 50
  return (
    <>
      <Card title="Body and daily targets">
        <div className="grid grid-cols-3 gap-2">
          <NumberField label="Age" value={s.age} onChange={v => change({ ...s, age: v })} />
          <NumberField label="Height cm" value={s.height_cm} onChange={v => change({ ...s, height_cm: v })} />
          <NumberField label="Weight kg" value={s.weight_kg} step={0.1} onChange={v => change({ ...s, weight_kg: v })} />
          {Object.entries(s.targets).map(([k, v]) => (
            <NumberField key={k} label={k} value={v} step={0.1} onChange={x => change({ ...s, targets: { ...s.targets, [k]: x } })} />
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-2">Estimated maintenance: about {maintenance} kcal. For recomposition, eat close to it. If your waist grows over 4 weeks, take off 150; if your weight drops and you feel flat, add 150.</p>
      </Card>
      <Card title="Reading list">
        <label className="block text-xs font-medium text-gray-500">Author page link (opens from the Today tab)
          <input className={`${input} w-full mt-1`} value={s.authorUrl || ''} onChange={e => change({ ...s, authorUrl: e.target.value.trim() })} />
        </label>
      </Card>
      <Card title="Supplements (copy the amounts from each pack)">
        {s.supplements.map((x, i) => (
          <div key={x.id} className="py-2 border-b border-gray-50">
            <div className="flex gap-2">
              <input className={`${input} flex-1`} value={x.name} onChange={e => supp(i, { name: e.target.value })} />
              <button className={ghost} onClick={() => change({ ...s, supplements: s.supplements.filter((_, n) => n !== i) })}>✕</button>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-1">
              {Object.entries(SUPP_FIELDS).map(([k, label]) => (
                <NumberField key={k} label={label} step={0.1} value={x[k]} onChange={v => supp(i, { [k]: v ?? 0 })} />
              ))}
            </div>
          </div>
        ))}
        <button className={`${ghost} mt-2`} onClick={() => change({ ...s, supplements: [...s.supplements, { id: `s${Date.now()}`, name: 'New supplement' }] })}>+ Add</button>
      </Card>
      <div className="flex items-center gap-3"><button className={button} onClick={save}>Save targets and supplements</button><span className="text-sm text-teal-600">{msg}</span></div>
    </>
  )
}

export function CustomFoods({ foods, reload }) {
  if (!foods.length) return null
  return (
    <Card title="My foods">
      {foods.map(f => (
        <div key={f.id} className="flex justify-between items-center py-1 text-sm">
          <span>{f.name} · {f.kcal} kcal</span>
          <button className={ghost} onClick={async () => { await deleteRow('custom_foods', f.id); reload() }}>✕</button>
        </div>
      ))}
    </Card>
  )
}
