import { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { Page, Card, Spinner, ErrorBox, Bar, NumberField, useLoad, button, input } from '../components/ui.jsx'
import { getMeasurements, saveMeasurement, getWeeklyChecks, saveWeeklyCheck, getLogs, getHabits, must } from '../utils/db.js'
import { iso, addDays, daysBetween, fromIso, niceDate, seasonFor, avg } from '../utils/logic.js'
import { SEASONS, TESTS, MILESTONES, POSTURE } from '../data/plan.js'

const QUESTIONS = ['I felt cheerful', 'I felt calm and relaxed', 'I felt active and energetic', 'I woke up rested', 'My days had things that interested me']
const SCALE = ['Never', 'Rarely', 'Less than half', 'More than half', 'Mostly', 'Always']
const monday = d => addDays(d, -((fromIso(d).getDay() + 6) % 7))

export default function Goals() {
  const today = iso()
  const { data, error, reload } = useLoad(async () => {
    const [m, checks, logs] = await Promise.all([getMeasurements(), getWeeklyChecks(), getLogs(addDays(today, -13))])
    return { m, checks, logs }
  })
  if (error) return <Page title="Goals"><ErrorBox error={error} /></Page>
  if (!data) return <Spinner />
  return <GoalsView today={today} {...data} reload={reload} />
}

function GoalsView({ today, m, checks, logs, reload }) {
  const season = seasonFor(today)
  const latest = id => [...m].reverse().find(x => x.metric === id)?.value
  const best = id => Math.max(0, ...m.filter(x => x.metric === id).map(x => Number(x.value)))
  const mean = k => Math.round(avg(logs.filter(l => l.log_date >= addDays(today, -7) && l[k] != null).map(l => l[k])))
  const [metric, setMetric] = useState('pullups')
  const [value, setValue] = useState(null)
  const [msg, setMsg] = useState('')
  const test = TESTS.find(t => t.id === metric)
  const series = m.filter(x => x.metric === metric).map(x => ({ date: x.measured_on.slice(5), value: Number(x.value) }))
  const ratio = latest('shoulders') && latest('waist') ? (latest('shoulders') / latest('waist')).toFixed(2) : null

  const next = MILESTONES.find(x => x.date >= today)
  const change = id => {
    const list = m.filter(x => x.metric === id)
    return list.length > 1 ? Math.round((list[list.length - 1].value - list[0].value) * 10) / 10 : null
  }
  const signed = n => (n > 0 ? '+' : '') + n

  const week = monday(today)
  const current = checks.find(c => c.week_start === week)
  const [answers, setAnswers] = useState(current?.answers || [])
  const [reflection, setReflection] = useState(current?.reflection || '')

  const run = async (fn, ok) => { try { await fn(); setMsg(ok); reload() } catch (e) { setMsg(e.message) } }

  return (
    <Page title="Goals" sub={season.label}>
      {next && <p className="rounded-2xl bg-teal-50 text-teal-800 px-4 py-3 text-sm font-semibold">{daysBetween(today, next.date)} days to your checkpoint: {next.label.replace('By ', '')}</p>}
      <Card title={`Season ${season.n}: ${season.name}`}>
        <p className="text-sm text-gray-500 mb-3">{season.focus}</p>
        <div className="space-y-3">
          <Bar label="Best clean pull-ups" value={best('pullups')} goal={season.goals.pullups} />
          <Bar label="Best diamond push-ups" value={best('diamond')} goal={season.goals.diamond} />
          <Bar label="Best dead hang" value={best('deadhang')} goal={season.goals.deadhang} unit="s" />
          <Bar label="Best plank" value={best('plank')} goal={season.goals.plank} unit="s" />
          <Bar label="Steps (7-day average)" value={mean('steps')} goal={season.goals.steps} />
          <Bar label="Meditation (7-day average)" value={mean('meditation_min')} goal={season.goals.meditation} unit=" min" />
        </div>
      </Card>

      <Card title="Checkpoints">
        {MILESTONES.map(x => (
          <div key={x.date} className="py-2 border-b border-gray-50">
            <div className="text-sm font-semibold text-gray-800">{x.label}</div>
            <div className="text-xs text-gray-600">{x.goals.pullups} pull-ups (best {best('pullups')}) · {x.goals.diamond} diamond (best {best('diamond')}) · {x.goals.deadhang}s hang · {x.goals.plank}s plank</div>
            {x.body && (
              <div className="text-xs text-gray-600">
                {[['waist', 'Waist'], ['shoulders', 'Shoulders'], ['arm', 'Arm']].map(([k, l]) => `${l} ${signed(x.body[k])} cm (now ${change(k) == null ? '–' : signed(change(k))})`).join(' · ')}
              </div>
            )}
            <div className="text-xs text-gray-400">{x.note}</div>
          </div>
        ))}
      </Card>

      <Card title="Posture (anterior pelvic tilt)">
        <details>
          <summary className="text-sm font-semibold text-gray-600 cursor-pointer">Check, daily routine and stages</summary>
          <h3 className="text-xs font-bold uppercase text-gray-400 mt-3">Check first</h3>
          <ul className="list-disc pl-5 text-sm text-gray-600">{POSTURE.check.map(x => <li key={x}>{x}</li>)}</ul>
          <h3 className="text-xs font-bold uppercase text-gray-400 mt-3">Daily, about 5 minutes</h3>
          <ul className="list-disc pl-5 text-sm text-gray-600">{POSTURE.daily.map(x => <li key={x}>{x}</li>)}</ul>
          {POSTURE.phases.map(([t, d]) => <p key={t} className="text-sm text-gray-600 mt-2"><b>{t}.</b> {d}</p>)}
        </details>
      </Card>

      <Card title="The year">
        {SEASONS.map(s => (
          <div key={s.n} className={`py-2 border-b border-gray-50 ${s.n === season.n ? 'text-teal-700' : 'text-gray-600'}`}>
            <div className="text-sm font-semibold">{s.n}. {s.name} <span className="text-xs font-normal text-gray-400">{niceDate(s.start)} to {niceDate(s.end)}</span></div>
            <div className="text-xs">{s.goals.pullups} pull-ups · {s.goals.diamond} diamond · {s.goals.steps} steps · {s.goals.meditation} min meditation</div>
          </div>
        ))}
        <p className="text-xs text-gray-400 mt-2">Weeks 4 and 8 are easy weeks. Week 12 is for testing. 3 × 15 pull-ups stays as the long-term goal, realistically beyond 2027.</p>
      </Card>

      <Card title="Tests and measurements">
        <div className="flex gap-2 items-end">
          <label className="flex-1 text-xs font-medium text-gray-500">What
            <select className={`${input} w-full mt-1`} value={metric} onChange={e => { setMetric(e.target.value); setValue(null) }}>
              {TESTS.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
            </select>
          </label>
          <div className="w-24"><NumberField label={test.unit} step={0.1} value={value} onChange={setValue} /></div>
          <button className={button} disabled={value == null} onClick={() => run(() => saveMeasurement(today, metric, value), 'Saved').then(() => setValue(null))}>Add</button>
        </div>
        <p className="text-xs text-gray-400 mt-2">{test.note} {msg}</p>
        {series.length > 0 && (
          <div className="h-40 mt-3">
            <ResponsiveContainer>
              <LineChart data={series}><XAxis dataKey="date" fontSize={10} /><YAxis width={30} fontSize={10} domain={['auto', 'auto']} /><Tooltip />
                <Line dataKey="value" stroke="#14b8a6" strokeWidth={2} /></LineChart>
            </ResponsiveContainer>
          </div>
        )}
        {ratio && <p className="text-sm text-gray-700 mt-2">V-taper ratio (shoulders ÷ waist): <b>{ratio}</b>. Watch it rise over the year.</p>}
      </Card>

      <Card title="Weekly wellbeing check" right={current && <span className="text-sm font-bold text-teal-600">{current.score}/100</span>}>
        <p className="text-xs text-gray-400 mb-2">Think about the last week.</p>
        {QUESTIONS.map((q, i) => (
          <label key={q} className="flex justify-between items-center gap-2 py-1 text-sm text-gray-700">{q}
            <select className={input} value={answers[i] ?? ''} onChange={e => { const a = [...answers]; a[i] = e.target.value === '' ? null : Number(e.target.value); setAnswers(a) }}>
              <option value="">–</option>{SCALE.map((s, n) => <option key={s} value={n}>{s}</option>)}
            </select>
          </label>
        ))}
        <textarea className={`${input} w-full mt-2`} rows={2} placeholder="What helped this week? What got in the way?" value={reflection} onChange={e => setReflection(e.target.value)} />
        <button className={`${button} mt-2`} disabled={QUESTIONS.some((_, i) => answers[i] == null)}
          onClick={() => run(() => saveWeeklyCheck({ week_start: week, answers, reflection, score: answers.reduce((a, b) => a + b, 0) * 4 }), 'Check saved')}>Save check</button>
        {checks.length > 0 && <p className="text-xs text-gray-500 mt-2">Recent: {checks.slice(-6).map(c => c.score).join(' → ')}</p>}
        {current && current.score <= 50 && (
          <p className="text-xs text-amber-800 bg-amber-50 rounded-xl px-3 py-2 mt-2">That's a low week. It's worth telling someone you trust, and your GP if it continues. Samaritans are on 116 123, any time.</p>
        )}
      </Card>
    </Page>
  )
}
