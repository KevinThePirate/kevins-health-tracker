import { useState, useRef } from 'react'
import { Page, Card, Spinner, ErrorBox, Countdown, SaveStatus, useAutoSave, useLoad, ghost, input } from '../components/ui.jsx'
import { BodyCheck, UlcerCheck, Readiness } from '../components/CheckIn.jsx'
import { getLogs, getSessions, getSettings, getMeasurements, saveSettings, saveSession } from '../utils/db.js'
import { iso, addDays, niceDate, readiness, planFor, progressionGate, seasonFor, calendarStep, fromIso, restFor, isPaused } from '../utils/logic.js'
import { POSTURE, EXERCISES, WARMUP, VIDEOS, EXTRA_VIDEOS } from '../data/plan.js'
import YearPlan from '../components/YearPlan.jsx'

export default function Train() {
  const today = iso()
  const { data, error } = useLoad(async () => {
    const [logs, sessions, settings, tests] = await Promise.all([getLogs(addDays(today, -35)), getSessions(addDays(today, -60)), getSettings(), getMeasurements()])
    const maxes = Object.fromEntries(tests.filter(t => t.metric === 'pullups' || t.metric === 'diamond').map(t => [t.metric, Number(t.value)]))
    return { logs, sessions, settings, maxes }
  })
  if (error) return <Page title="Train"><ErrorBox error={error} /></Page>
  if (!data) return <Spinner />
  return <TrainDay today={today} {...data} />
}

function TrainDay({ today, logs, sessions, settings: initial, maxes }) {
  const [view, setView] = useState('day')
  const [date, setDate] = useState(today)
  const [log, setLog] = useState(logs.find(l => l.log_date === today) || { log_date: today })
  const [save, status] = useAutoSave(today)
  const set = patch => { setLog(l => ({ ...l, ...patch })); save(patch) }
  const [settings, setSettings] = useState(initial)
  const existing = sessions.find(s => s.session_date === today)
  const [session, setSession] = useState(existing || { sets: {}, effort: null, notes: '' })
  const [msg, setMsg] = useState('')
  const chain = useRef(Promise.resolve())

  const light = readiness(log, logs)
  const step = settings.step || 0
  const pauses = settings.pauses || []
  const paused = isPaused(today, pauses)
  const plan = planFor(today, light.level, step, maxes, pauses)
  const target = calendarStep(seasonFor(today))
  const shown = date === today ? plan : planFor(date, 'green', step, maxes, pauses)
  const isToday = date === today
  const all = [...sessions.filter(s => s.session_date !== today), ...(Object.keys(session.sets).length ? [{ ...session, session_date: today }] : [])]
  const gate = progressionGate(today, [...logs.filter(l => l.log_date !== today), log], all, settings.lastIncrease)

  const update = next => {
    setSession(next)
    const row = { session_date: today, session_key: plan.name || 'extra', readiness: light.level,
      sets: next.sets, effort: next.effort, notes: next.notes }
    setMsg('Saving…')
    chain.current = chain.current.then(() => saveSession(row)).then(() => setMsg('Saved'), e => setMsg(`Not saved: ${e.message}`))
  }
  const setRep = (id, i, v) => {
    const arr = [...(session.sets[id] || [])]
    arr[i] = v === '' ? 0 : Math.max(0, Math.round(Number(v)))
    update({ ...session, sets: { ...session.sets, [id]: Array.from(arr, x => x || 0) } })
  }
  const moveUp = async () => {
    const next = { ...settings, step: step + 1, lastIncrease: today }
    try { await saveSettings(next); setSettings(next) } catch (e) { setMsg(e.message) }
  }

  const togglePause = async () => {
    const list = paused ? pauses.map(p => p.to ? p : { ...p, to: today }) : [...pauses, { from: today, to: null }]
    const next = { ...settings, pauses: list }
    try { await saveSettings(next); setSettings(next) } catch (e) { setMsg(e.message) }
  }

  return (
    <Page title="Train" sub={`${niceDate(today)} · ${plan.season.label}`} right={<SaveStatus status={msg || status} />}>
      <div className="flex gap-2">
        {[['day', 'Daily workout'], ['year', 'Year plan']].map(([k, l]) => (
          <button key={k} onClick={() => setView(k)} className={`${ghost} flex-1 ${view === k ? '!bg-teal-500 !text-white' : ''}`}>{l}</button>
        ))}
      </div>
      {view === 'year' ? <YearPlan step={step} /> : <>
      <Readiness value={light} />
      <BodyCheck log={log} set={set} />
      <UlcerCheck log={log} set={set} />

      <button className={`${ghost} w-full ${paused ? '!bg-amber-500 !text-white' : ''}`} onClick={togglePause}>
        {paused ? 'Paused. Tap when you are ready to start again' : 'Pause training (ulcers or illness)'}
      </button>
      {paused && <p className="text-xs text-gray-500">Targets wait for you. Your first week back is an easy one, then you carry on where you left off.</p>}

      <Card title={shown.name || 'No session'}>
        <div className="flex items-center gap-2 mb-3">
          <button className={ghost} onClick={() => setDate(addDays(date, -1))}>‹</button>
          <input type="date" className={`${input} flex-1`} value={date} onChange={e => e.target.value && setDate(e.target.value)} />
          <button className={ghost} onClick={() => setDate(addDays(date, 1))}>›</button>
        </div>
        <p className="text-xs text-gray-500 mb-2">
          {shown.season.pre ? 'Season 1 starts Monday 4 January. Pick a later date to preview it. Until then: walk, sleep, and test on a green day.'
            : !shown.blocks.length ? 'Recovery is part of the plan. A gentle walk if you feel like it.'
            : `${isToday ? '' : 'Preview. '}${shown.sets} sets. ${fromIso(date).getDay() % 5 === 1 ? 'Work from home day' : 'Office day'}. Tap a rest to start its timer.${isToday && light.level === 'unknown' ? ' This is the light version: check in above to get the full plan.' : ''}`}
        </p>
        {isToday && plan.blocks.length > 0 && (
          <div className="flex gap-2 mb-2"><Countdown seconds={180} label="Rest 3" /><Countdown seconds={300} label="Rest 5" /></div>
        )}
        {shown.blocks.map((block, b) => {
          const sets = block.items.flatMap(e => Array.from({ length: e.sets }, (_, i) => ({ ...e, i: e.first + i })))
          const rest = restFor(sets.length)
          return (
            <div key={block.slot + date} className="mt-4">
              <h3 className="text-xs font-bold uppercase text-teal-700 mb-1">{block.slot}{block.slot === 'At work' ? ' · spread through the day, not at lunch' : ` · about ${shown.minutes[b]} min`}</h3>
              {block.slot.startsWith('Morning') && (
                <details className="mb-2 text-xs text-gray-600"><summary className="font-semibold cursor-pointer">2-minute warm-up first</summary>
                  <ul className="list-disc pl-4 mt-1">{WARMUP.map(x => <li key={x}>{x}</li>)}</ul></details>
              )}
              <p className="text-xs text-gray-400 mb-2">{[...new Set(block.items.flatMap(e => e.muscles.split(', ')))].join(', ')}</p>
              {sets.map((e, n) => (
                <div key={`${e.id}${e.i}`}>
                  {n > 0 && block.slot !== 'At work' && <div className="py-1 pl-2"><Countdown seconds={rest * 60} label={`Rest (${rest} minutes)`} /></div>}
                  <div className="flex items-center justify-between gap-2 py-2">
                    <div>
                      <div className="text-sm font-semibold text-gray-800">{e.reps} × {e.name}</div>
                      <div className="text-xs text-teal-600">{e.muscles}{VIDEOS[e.id] && <a className="ml-2 underline" target="_blank" rel="noreferrer" href={`https://youtu.be/${VIDEOS[e.id][0]}`}>▶ demo {VIDEOS[e.id][1]}</a>}</div>
                      {(n === 0 || sets[n - 1].id !== e.id) && <div className="text-xs text-gray-400">{e.how}</div>}
                    </div>
                    {isToday && (
                      <input type="number" inputMode="numeric" min={0} aria-label={`${e.name} set ${e.i + 1}`} placeholder="done"
                        value={session.sets[e.id]?.[e.i] || ''} onChange={ev => setRep(e.id, e.i, ev.target.value)} className={`${input} w-20`} />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        })}
        {shown.blocks.length > 0 && (
          <div className="mt-4 rounded-xl bg-teal-50 p-3">
            <h3 className="text-xs font-bold uppercase text-teal-700 mb-1">Posture, vacuums and jaw · about 5 min</h3>
            <p className="text-xs text-gray-500 mb-1">For pelvic tilt, deep abs and under the jaw. Do these in your rest breaks, so they add no time.</p>
            <ul className="list-disc pl-4 text-sm text-gray-700">{POSTURE.daily.filter(x => !x.startsWith('Stand up')).map(x => <li key={x}>{x}</li>)}</ul>
          </div>
        )}
        {isToday && plan.blocks.length > 0 && (
          <div className="border-t border-gray-100 pt-3">
            <p className="text-sm font-medium text-gray-700 mb-2">How hard was it? (aim for 5 to 7 out of 10)</p>
            <div className="flex flex-wrap gap-1">
              {[1,2,3,4,5,6,7,8,9,10].map(x => (
                <button key={x} onClick={() => update({ ...session, effort: x })}
                  className={`w-8 h-8 rounded-lg text-xs font-bold ${session.effort === x ? (x > 7 ? 'bg-coral-500' : 'bg-teal-500') + ' text-white' : 'bg-gray-100 text-gray-500'}`}>{x}</button>
              ))}
            </div>
          </div>
        )}
      </Card>

      <Card title="Exercise videos">
        {[...Object.entries(VIDEOS).map(([id, [v, len]]) => [EXERCISES[id].name, v, len]), ...EXTRA_VIDEOS].map(([name, v, len]) => (
          <a key={v} href={`https://youtu.be/${v}`} target="_blank" rel="noreferrer" className="flex justify-between text-sm py-1.5 border-b border-gray-50 text-teal-700">
            <span>▶ {name}</span><span className="text-xs text-gray-400">{len}</span></a>
        ))}
      </Card>

      <Card title="Progression gate">
        <p className="text-sm text-gray-700 mb-2">You're on step {step + 1} of 12. The calendar allows step {target + 1}.</p>
        {step >= target ? <p className="text-xs text-gray-500">Up to date. The next step opens with the next 4-week block.</p>
          : gate.ok && light.level === 'green'
            ? <button className={ghost} onClick={moveUp}>Move up to step {step + 2}</button>
            : <ul className="list-disc pl-5 text-xs text-gray-500">{(gate.ok ? ['Wait for a green day'] : gate.blockers).map(x => <li key={x}>{x}</li>)}</ul>}
      </Card>

      <Card title="Recent sessions">
        {all.length === 0 && <p className="text-sm text-gray-400">Nothing logged yet.</p>}
        {[...all].sort((a, b) => b.session_date.localeCompare(a.session_date)).slice(0, 8).map(s => (
          <div key={s.session_date} className="text-xs py-1.5 border-b border-gray-50">
            <b>{niceDate(s.session_date)}</b>{s.effort ? ` · effort ${s.effort}` : ''}
            <div className="text-gray-500">{Object.entries(s.sets).map(([id, r]) => `${EXERCISES[id]?.name || id} ${r.join('/')}`).join(' · ')}</div>
          </div>
        ))}
      </Card>
      </>}
      <p className="text-xs text-gray-400">Sharp or joint pain, chest pain or dizziness: stop. Fever or a chest infection: no training until well, then ease back.</p>
    </Page>
  )
}
