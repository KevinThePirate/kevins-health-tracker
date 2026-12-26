import { SEASONS, EXERCISES, SCHEDULE, SUPP_LIMITS, MEDITATION } from '../data/plan.js'

// Local-time date strings (toISOString shifts days during Irish summer time)
export const iso = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const fromIso = s => new Date(s + 'T12:00:00')
export const addDays = (s, n) => { const d = fromIso(s); d.setDate(d.getDate() + n); return iso(d) }
export const daysBetween = (a, b) => Math.round((fromIso(b) - fromIso(a)) / 864e5)
export const niceDate = s => fromIso(s).toLocaleDateString('en-IE', { weekday: 'short', day: 'numeric', month: 'short' })
export const avg = a => a.length ? a.reduce((x, y) => x + Number(y), 0) / a.length : 0

export function seasonFor(date) {
  if (date < SEASONS[0].start) return { ...SEASONS[0], week: 0, pre: true, label: 'Pre-season (starts 4 Jan)' }
  for (let i = 0; i < SEASONS.length; i++) {
    const s = SEASONS[i], next = SEASONS[i + 1]
    if (date <= s.end) {
      const week = Math.floor(daysBetween(s.start, date) / 7) + 1
      const deload = week === 4 || week === 8
      return { ...s, week, deload, test: week === 12,
        label: `Season ${s.n}: ${s.name}, week ${week}/12${deload ? ' (easy week)' : week === 12 ? ' (test week)' : ''}` }
    }
    if (next && date < next.start) return { ...s, week: 12, rest: true, label: `Rest week after season ${s.n}` }
  }
  return { ...SEASONS[3], week: 12, rest: true, label: '2027 complete' }
}

export const habitTarget = (h, season) => h.targets?.[season]
export const meditationGoal = date => MEDITATION[calendarStep(seasonFor(date))]
export const monday = d => addDays(d, -((fromIso(d).getDay() + 6) % 7))

// Weekly or every-few-weeks habits. doneDates: every date it was ticked.
export function periodicStatus(habit, doneDates, date) {
  const last = doneDates.filter(d => d <= date).sort().pop()
  if (habit.every_weeks === 1) return { last, state: last >= monday(date) ? 'done' : 'open' }
  if (!last) return { last, state: 'due' }
  const due = addDays(last, habit.every_weeks * 7)
  const left = daysBetween(date, due)
  return { last, due, left, state: left <= 0 ? 'due' : left <= (habit.remind_days || 0) ? 'soon' : 'done' }
}

// tea, coffee, milk and soft drinks count towards water
export const drinkMl = parsed => (parsed || []).reduce((n, i) => n + (i.ml || 0), 0)

export function habitDone(habit, log, season, hasSession) {
  if (log.habit_ids?.includes(habit.id)) return true
  const goal = habit.metric === 'meditation_min' && log.log_date ? meditationGoal(log.log_date) : habitTarget(habit, season)
  switch (habit.metric) {
    case 'training': return !!hasSession
    case 'supplements': return (log.supplements?.length || 0) > 0
    case 'protein': return !!goal && (log.nutrients?.protein || 0) >= goal
    case 'water_ml': return !!goal && Number(log.water_ml || 0) + drinkMl(log.food_parsed) >= goal
    case 'steps': case 'meditation_min': case 'sleep_hours':
      return !!goal && Number(log[habit.metric] || 0) >= goal
    default: return false
  }
}

const bigFlare = r => r.ulcer_clear === false && ((r.ulcer_pain || 0) >= 3 || (r.ulcer_count || 0) >= 3)

// Traffic light for training. Deliberately cautious: when in doubt it eases off.
export function readiness(log, recent = []) {
  const red = [], amber = []
  if (log.illness) red.push('You are ill')
  const hasUlcer = log.ulcer_clear === false
  const yesterday = recent.find(r => r.log_date === addDays(log.log_date, -1))
  if (bigFlare(log)) red.push('Significant ulcer flare')
  else if (hasUlcer && yesterday?.ulcer_clear === true) red.push('A new ulcer appeared')
  else if (hasUlcer) amber.push('Ulcer present')
  if (log.sleep_hours != null && log.sleep_hours < 5) red.push('Under 5 hours sleep')
  else if (log.sleep_hours != null && log.sleep_hours < 6.5) amber.push('Short sleep')
  if (log.sleep_quality != null && log.sleep_quality <= 2) amber.push('Poor sleep quality')
  if (log.fatigue >= 4) amber.push('High fatigue')
  if (log.soreness >= 4) amber.push('Very sore')
  if (log.stress >= 4) amber.push('High stress')
  if (log.anxiety >= 4) amber.push('High anxiety')
  if (red.length || amber.length >= 2) return { level: 'red', reasons: [...red, ...amber] }
  // ease back in for 7 days after illness or a bad flare
  const rough = recent.some(r => r.log_date < log.log_date && daysBetween(r.log_date, log.log_date) <= 7 &&
    (r.illness || bigFlare(r)))
  if (rough) amber.push('Easing back after illness or a flare')
  if (amber.length) return { level: 'amber', reasons: amber }
  if (log.sleep_hours == null || log.fatigue == null || log.ulcer_clear == null)
    return { level: 'unknown', reasons: ['Add sleep, fatigue and mouth status. Until then the light version is shown.'] }
  return { level: 'green', reasons: ['Sleep, fatigue and mouth all look fine'] }
}

// no set ever goes past this many reps (timed holds are counted in seconds instead)
export const MAX_REPS = 15

// ---- pauses (ulcer or illness weeks): [{ from, to }], to = first day back, null while paused
export const isPaused = (date, pauses = []) => pauses.some(p => date >= p.from && (!p.to || date < p.to))
export function activeDays(date, pauses = []) {
  const start = SEASONS[0].start
  const lost = pauses.reduce((n, p) => {
    const from = p.from > start ? p.from : start, to = p.to && p.to < date ? p.to : date
    return n + Math.max(0, daysBetween(from, to))
  }, 0)
  return Math.max(0, daysBetween(start, date) - lost)
}
// first week back after a pause of 3+ days is an easy one
export const returning = (date, pauses = []) => pauses.some(p => p.to && date >= p.to && daysBetween(p.to, date) < 7 && daysBetween(p.from, p.to) >= 3)
// one extra pull-up every three training weeks, starting from 2
export const pullTarget = (date, pauses = []) => Math.min(MAX_REPS, 2 + Math.floor(activeDays(date, pauses) / 21))

export const calendarStep = season => (season.n - 1) * 3 + Math.min(2, Math.floor(Math.max(0, season.week - 1) / 4))

// warm-up 2 min, about 45 s per set; 5 min rest in short blocks, 3 min in a full session
export const restFor = sets => sets <= 4 ? 5 : 3
export const minutesFor = sets => sets ? Math.round(2 + sets * 0.75 + (sets - 1) * restFor(sets)) : 0

// Once you have tested 15, one set of 15 is the whole job: the spare sets go to skills.
const SKILLS = ['wallhs', 'lean', 'tuck', 'hsneg', 'epike', 'pike']
const PULLS = ['single', 'assist', 'neg']
function applyGoalReached(day, season, maxes) {
  const done = { pull: maxes.pullups >= MAX_REPS, diamond: season.n > 1 && maxes.diamond >= MAX_REPS }
  if (!done.pull && !done.diamond) return day
  const seen = {}
  let spare = 0
  const blocks = day.map(([slot, list]) => [slot, list.split(' ').map(t => t.split(':')).map(([id, n]) => {
    const kind = done.pull && PULLS.includes(id) ? 'pull' : done.diamond && id === 'diamond' ? 'diamond' : null
    if (!kind) return [id, Number(n)]
    spare += Number(n) - (seen[kind] ? 0 : 1)
    if (seen[kind]) return null
    seen[kind] = true
    return [kind === 'pull' ? 'single' : id, 1]
  }).filter(Boolean)])
  // at most two extra skill sets a day
  let extra = Math.min(2, spare)
  for (const [, items] of blocks) for (const item of items) if (extra && SKILLS.includes(item[0])) { item[1]++; extra-- }
  return blocks.map(([slot, items]) => [slot, items.map(i => i.join(':')).join(' ')]).filter(([, l]) => l)
}

// userStep: how far you have actually unlocked. maxes: latest tested { pullups, diamond }.
export function planFor(date, level, userStep = 0, maxes = {}, pauses = []) {
  const season = seasonFor(date)
  const day = SCHEDULE[season.n - 1][fromIso(date).getDay() - 1]
  const none = name => ({ season, name, blocks: [], step: userStep })
  if (season.pre || !day) return none(null)
  if (isPaused(date, pauses)) return none('Paused')
  if (level === 'red') return none('Rest day')
  if (season.rest) return none('Rest week')
  const step = Math.min(userStep, calendarStep(season))
  const best = { pullups: pullTarget(date, pauses), ...maxes }
  const trainingWeek = Math.floor(activeDays(date, pauses) / 7) // 0 = first week
  const back = returning(date, pauses)
  const easy = level !== 'green' || back || season.deload || season.test
  const ramp = season.n === 4 && season.week <= 3 ? 2 : 9
  const used = {}
  const blocks = applyGoalReached(day.blocks, season, maxes).map(([slot, list]) => ({ slot, items: list.split(' ').map(token => {
    let [id, sets] = token.split(':')
    sets = Number(sets)
    // harder skills wait until you have unlocked the step for them
    while (EXERCISES[id].needs > step) id = EXERCISES[id].instead
    // on easy days a hard pull move becomes an assisted one, so there is still pull work
    if (easy && EXERCISES[id].easyAs) id = EXERCISES[id].easyAs
    const e = EXERCISES[id]
    if (e.fromWeek && season.n === 1 && season.week < e.fromWeek) return null
    // the January build to 15 diamonds runs through the first easy week
    const building = e.january && season.n === 1 && level === 'green' && !back && trainingWeek < e.january.length
    if (easy && !building) sets = e.hard ? 0 : 1
    sets = Math.min(sets, ramp)
    if (!sets) return null
    let reps = e.reps[step]
    if (season.n === 1 && !season.pre && e.january?.[trainingWeek]) reps = e.january[trainingWeek]
    // pull-ups: working sets at about 70% of your latest tested max (or the target until you test)
    else if (e.test) reps = Math.max(1, Math.round(best[e.test] * 0.7))
    // goal reached: the full 15 every time
    if (e.test && maxes[e.test] >= MAX_REPS) reps = MAX_REPS
    if (easy && !building) reps = Math.max(1, Math.round(reps * 0.7))
    if (!e.name.includes('(sec)')) reps = Math.min(reps, MAX_REPS)
    const first = used[id] || 0 // the same move can appear twice in a day
    used[id] = first + sets
    return { ...e, id, sets, reps, first }
  }).filter(Boolean).reduce((list, e) => {
    // two moves can fall back to the same one: show it once with the sets added
    const same = list.find(x => x.id === e.id)
    if (same) same.sets += e.sets
    else list.push(e)
    return list
  }, []) })).filter(b => b.items.length)
  const count = b => b.items.reduce((n, e) => n + e.sets, 0)
  return { season, step, name: day.name, blocks, sets: blocks.reduce((n, b) => n + count(b), 0),
    minutes: blocks.map(b => minutesFor(count(b))) }
}

// May one exercise go up by one rep? Needs a calm, consistent three weeks.
export function progressionGate(today, logs, sessions, lastIncrease) {
  const from = addDays(today, -21)
  const l = logs.filter(x => x.log_date > from && x.log_date <= today)
  const s = sessions.filter(x => x.session_date > from && x.session_date <= today)
  const blockers = []
  const answered = l.filter(x => x.ulcer_clear != null).length
  if (answered < 14) blockers.push(`Mouth status logged on ${answered} of the 14 days needed`)
  if (l.some(x => x.illness)) blockers.push('Illness in the last 3 weeks')
  const ulcerDays = l.filter(x => x.ulcer_clear === false).length
  if (ulcerDays > 3) blockers.push(`${ulcerDays} ulcer days in 3 weeks (max 3)`)
  if (s.length < 6) blockers.push(`${s.length} of 6 sessions in 3 weeks`)
  const efforts = s.map(x => x.effort).filter(Boolean)
  if (efforts.length && avg(efforts) > 7) blockers.push('Sessions have felt too hard')
  if (lastIncrease && daysBetween(lastIncrease, today) < 21) blockers.push('Less than 3 weeks since the last increase')
  return { ok: blockers.length === 0, blockers }
}

export function supplementTotals(list, takenIds) {
  const totals = {}
  for (const s of list.filter(s => takenIds.includes(s.id)))
    for (const k of ['vitd', 'zinc', 'iron', 'b6', 'b12', 'folate']) if (s[k]) totals[k] = (totals[k] || 0) + Number(s[k])
  const over = Object.keys(SUPP_LIMITS).filter(k => (totals[k] || 0) > SUPP_LIMITS[k])
  return { totals, over }
}

const flag = (d, f) => d.food_parsed?.length ? d.food_parsed.some(i => i.flags?.includes(f)) : null
const FACTORS = [
  ['Under 6.5 h sleep', d => d.sleep_hours == null ? null : d.sleep_hours < 6.5],
  ['High stress or anxiety', d => d.stress == null && d.anxiety == null ? null : Math.max(d.stress || 0, d.anxiety || 0) >= 4],
  ['Strength training', (d, x) => x.strength],
  ['Hard session (effort 7+)', (d, x) => x.effort >= 7],
  ['Acidic food or drink', d => flag(d, 'acidic')],
  ['Spicy food', d => flag(d, 'spicy')],
  ['Salty or rough food', d => d.food_parsed?.length ? flag(d, 'salty') || flag(d, 'rough') : null],
  ['Fizzy drinks', d => flag(d, 'fizzy')],
  ['Meditated', d => (d.meditation_min || 0) > 0],
  ['6,000+ steps', d => d.steps == null ? null : d.steps >= 6000],
  ['Something social', (d, x) => x.social.some(id => d.habit_ids?.includes(id))],
]

// Compares days with and without each factor. These are patterns, not causes.
export function insights(logs, sessions, habits, minDays = 5) {
  const byDate = Object.fromEntries(logs.map(l => [l.log_date, l]))
  const sess = Object.fromEntries(sessions.map(s => [s.session_date, s]))
  const social = habits.filter(h => h.name === 'Something social').map(h => h.id)
  const newUlcer = date => { // did a new ulcer start in the following 3 days?
    let seen = 0
    for (let n = 1; n <= 3; n++) {
      const cur = byDate[addDays(date, n)], prev = byDate[addDays(date, n - 1)]
      if (cur?.ulcer_clear === false && prev?.ulcer_clear === true) return true
      if (cur?.ulcer_clear != null && prev?.ulcer_clear != null) seen++
    }
    return seen === 3 ? false : null
  }
  const out = { ulcer: [], mood: [] }
  for (const [name, test] of FACTORS) {
    const u = [[], []], m = [[], []]
    for (const d of logs) {
      const s = sess[d.log_date]
      const x = test(d, { social, effort: s?.effort || 0,
        strength: !!s && s.session_key !== 'mobility' && Object.keys(s.sets || {}).length > 0 })
      if (x == null) continue
      const o = newUlcer(d.log_date)
      if (o != null && d.ulcer_clear === true) u[x ? 0 : 1].push(o ? 100 : 0)
      if (d.mood) m[x ? 0 : 1].push(d.mood)
    }
    for (const [list, g] of [[out.ulcer, u], [out.mood, m]])
      if (g[0].length >= minDays && g[1].length >= minDays)
        list.push({ name, with: avg(g[0]), without: avg(g[1]), diff: avg(g[0]) - avg(g[1]), n: [g[0].length, g[1].length] })
  }
  out.ulcer.sort((a, b) => b.diff - a.diff)
  out.mood.sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff))
  return out
}
