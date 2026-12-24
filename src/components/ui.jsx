import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { saveLog } from '../utils/db.js'

export const input = 'px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-400'
export const button = 'px-4 py-2.5 bg-teal-500 hover:bg-teal-600 text-white rounded-xl text-sm font-semibold disabled:opacity-50'
export const ghost = 'px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-sm font-semibold disabled:opacity-50'

export const Page = ({ title, sub, right, children }) => (
  <div className="max-w-xl mx-auto px-4 py-6 space-y-5">
    <div className="flex items-start justify-between gap-3">
      <div><h1 className="text-2xl font-bold text-gray-900">{title}</h1>{sub && <p className="text-sm text-gray-500">{sub}</p>}</div>
      {right}
    </div>
    {children}
  </div>
)

export const Card = ({ title, right, children }) => (
  <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
    transition={{ type: 'spring', stiffness: 300, damping: 26 }} className="bg-white rounded-2xl shadow-sm p-5">
    {title && <div className="flex justify-between items-center mb-3 gap-2"><h2 className="font-bold text-gray-800">{title}</h2>{right}</div>}
    {children}
  </motion.section>
)

export const Spinner = () => (
  <div className="flex justify-center items-center h-64">
    <div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
  </div>
)

export const ErrorBox = ({ error }) => error
  ? <p className="text-sm text-red-600 bg-red-50 rounded-xl px-4 py-3">⚠️ {error}</p> : null

export function Scale({ label, value, onChange, low, high }) {
  return (
    <div className="flex items-center justify-between gap-2 py-1">
      <div><div className="text-sm font-medium text-gray-700">{label}</div>
        {low && <div className="text-[10px] text-gray-400">1 {low} · 5 {high}</div>}</div>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(n => (
          <motion.button key={n} whileTap={{ scale: 0.9 }} onClick={() => onChange(value === n ? null : n)}
            className={`w-9 h-9 rounded-xl text-sm font-bold ${value === n ? 'bg-teal-500 text-white' : 'bg-gray-100 text-gray-500'}`}>{n}</motion.button>
        ))}
      </div>
    </div>
  )
}

export function NumberField({ label, value, onChange, step = 1, max = 100000 }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-gray-500">{label}</span>
      <input type="number" inputMode="decimal" min={0} max={max} step={step} value={value ?? ''}
        onChange={e => onChange(e.target.value === '' ? null : Math.min(max, Math.max(0, Number(e.target.value))))}
        className={`${input} w-full mt-1`} />
    </label>
  )
}

export function Bar({ label, value, goal, unit = '', limit = false }) {
  const pct = goal ? Math.min(100, (value / goal) * 100) : 0
  const color = limit ? (value > goal ? 'bg-red-500' : 'bg-teal-500') : (pct >= 90 ? 'bg-teal-500' : 'bg-amber-400')
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="font-medium text-gray-600">{label}</span>
        <span className="text-gray-400">{Math.round(value * 10) / 10} / {goal}{unit}{limit ? ' max' : ''}</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <motion.div className={`h-full rounded-full ${color}`} animate={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export function Countdown({ seconds, label, onDone }) {
  const [end, setEnd] = useState(null)
  const [left, setLeft] = useState(seconds)
  const done = useRef(onDone); done.current = onDone
  useEffect(() => {
    if (!end) return
    const id = setInterval(() => {
      const l = Math.max(0, Math.round((end - Date.now()) / 1000))
      setLeft(l)
      if (!l) { setEnd(null); navigator.vibrate?.(400); done.current?.() }
    }, 250)
    return () => clearInterval(id)
  }, [end])
  const shown = end ? left : seconds
  return (
    <button className={ghost} onClick={() => { if (end) setEnd(null); else { setLeft(seconds); setEnd(Date.now() + seconds * 1000) } }}>
      {end ? '■' : '▶'} {label} {Math.floor(shown / 60)}:{String(shown % 60).padStart(2, '0')}
    </button>
  )
}

// Saves only the fields you changed, shortly after you stop typing, and again if you leave the page.
let queue = Promise.resolve()
export const whenSaved = () => queue

export function useAutoSave(date) {
  const [status, setStatus] = useState('')
  const pending = useRef({}), timer = useRef(null)
  const flush = useRef(() => {})
  flush.current = () => {
    clearTimeout(timer.current)
    const patch = pending.current
    if (!Object.keys(patch).length) return
    pending.current = {}
    queue = queue.then(() => saveLog(date, patch)).then(
      () => setStatus('Saved'),
      e => { pending.current = { ...patch, ...pending.current }; setStatus(`Not saved: ${e.message}`) })
  }
  useEffect(() => {
    const now = () => flush.current()
    window.addEventListener('pagehide', now)
    return () => { window.removeEventListener('pagehide', now); now() }
  }, [])
  const save = patch => {
    Object.assign(pending.current, patch)
    setStatus('Saving…')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => flush.current(), 900)
  }
  return [save, status]
}

export const SaveStatus = ({ status }) => (
  <span className={`text-xs font-medium ${status.startsWith('Not') ? 'text-red-500' : 'text-teal-600'}`}>{status}</span>
)

export function useLoad(fn, deps = []) {
  const [state, setState] = useState({ data: null, error: '' })
  const [tick, setTick] = useState(0)
  useEffect(() => {
    let live = true
    whenSaved().then(fn).then(
      data => live && setState({ data, error: '' }),
      e => live && setState({ data: null, error: e.message }))
    return () => { live = false }
  }, [...deps, tick])
  return { ...state, reload: () => setTick(t => t + 1) }
}
