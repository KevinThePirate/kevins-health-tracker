import { supabase } from '../supabase.js'
import { DEFAULT_HABITS, DEFAULT_SETTINGS } from '../data/plan.js'

const must = ({ data, error }) => { if (error) throw error; return data }
export const userId = async () => (await supabase.auth.getSession()).data.session.user.id

export async function getSettings() {
  const row = must(await supabase.from('profiles').select('settings').maybeSingle())
  const s = row?.settings || {}
  return { ...DEFAULT_SETTINGS, ...s, targets: { ...DEFAULT_SETTINGS.targets, ...s.targets } }
}
export async function saveSettings(settings) {
  must(await supabase.from('profiles').upsert({ user_id: await userId(), settings }))
}

let seeding = null // stops two screens seeding the habit list twice
export async function getHabits() {
  const read = async () => must(await supabase.from('habits').select('*').order('sort_order'))
  let rows = await read()
  if (!rows.length) {
    seeding ||= (async () => {
      const uid = await userId()
      must(await supabase.from('habits').insert(DEFAULT_HABITS.map((h, i) => ({ ...h, user_id: uid, sort_order: i }))))
    })().finally(() => { seeding = null })
    await seeding
    rows = await read()
  }
  return rows.filter(h => !h.is_deleted)
}

export const getLog = async date =>
  must(await supabase.from('daily_logs').select('*').eq('log_date', date).maybeSingle())
export const getLogs = async (from = '2026-01-01') =>
  must(await supabase.from('daily_logs').select('*').gte('log_date', from).order('log_date').limit(1000))
export const getSessions = async (from = '2026-01-01') =>
  must(await supabase.from('workout_sessions').select('*').gte('session_date', from).order('session_date').limit(1000))

// Only the given columns are written, so the check-in and the journal never overwrite each other.
export async function saveLog(date, patch) {
  must(await supabase.from('daily_logs')
    .upsert({ ...patch, user_id: await userId(), log_date: date }, { onConflict: 'user_id,log_date' }))
}
export async function saveSession(row) {
  must(await supabase.from('workout_sessions')
    .upsert({ ...row, user_id: await userId() }, { onConflict: 'user_id,session_date' }))
}

export const getMeasurements = async () =>
  must(await supabase.from('measurements').select('*').order('measured_on'))
export async function saveMeasurement(measured_on, metric, value) {
  must(await supabase.from('measurements')
    .upsert({ user_id: await userId(), measured_on, metric, value }, { onConflict: 'user_id,measured_on,metric' }))
}
export const getWeeklyChecks = async () =>
  must(await supabase.from('weekly_checks').select('*').order('week_start'))
export async function saveWeeklyCheck(row) {
  must(await supabase.from('weekly_checks')
    .upsert({ ...row, user_id: await userId() }, { onConflict: 'user_id,week_start' }))
}

export const getCustomFoods = async () =>
  must(await supabase.from('custom_foods').select('*').order('name'))
    .map(r => ({ ...r.nutrients, name: r.name, id: r.id, aliases: [], flags: r.nutrients.flags || [] }))
export async function saveCustomFood(name, nutrients) {
  must(await supabase.from('custom_foods')
    .upsert({ user_id: await userId(), name, nutrients }, { onConflict: 'user_id,name' }))
}
export const deleteRow = async (table, id) => must(await supabase.from(table).delete().eq('id', id))
export { must }
