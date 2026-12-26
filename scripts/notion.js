/**
 * node scripts/notion.js create   makes today's Work Journal page (Monday to Friday)
 * node scripts/notion.js sync     copies ticks on that page back into the app
 * Env: NOTION_TOKEN, NOTION_DATABASE_ID, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, APP_URL
 */
import { createClient } from '@supabase/supabase-js'
import { planFor, restFor, fromIso } from '../src/utils/logic.js'

const TIME_ZONE = 'Europe/Dublin'
const HOURS = ['9 - 10', '10 - 11', '11 - 12', '12 - 1', '1 - 2', '2 - 3', '3 - 4:30']
const FIXED = { '9 - 10': ['Yesterday’s Habit Tracker', 'Drink water'], '10 - 11': ['Daily Meeting'], '1 - 2': ['Lunch'], '2 - 3': ['Clockify'], '3 - 4:30': ['', 'Tomorrow’s Plan'] }
// home blocks get their own headings either side of work; 'At work' sets are spread out, never at lunch
const SLOT = { 'Morning (home)': 'Before work', Morning: '10 - 11', Afternoon: '3 - 4:30' }
const WORK_HOURS = ['10 - 11', '11 - 12', '12 - 1', '2 - 3', '3 - 4:30']

export const todayIn = (now = new Date()) => new Intl.DateTimeFormat('sv-SE', { timeZone: TIME_ZONE, dateStyle: 'short' }).format(now)
export const titleFor = date => fromIso(date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

const text = (content, url) => [{ type: 'text', text: { content, link: url ? { url } : null } }]
const todo = (content, url, children) => ({ type: 'to_do', to_do: { rich_text: text(content, url), checked: false, ...(children?.length && { children }) } })
const heading = content => ({ type: 'paragraph', paragraph: { rich_text: text(content) } })

export function pageBlocks({ date, step, maxes, pauses, articles, appUrl }) {
  const plan = planFor(date, 'green', step, maxes, pauses)
  const extra = {}
  plan.blocks.forEach(block => {
    const sets = block.items.flatMap(e => Array.from({ length: e.sets }, (_, i) => ({ ...e, i: e.first + i })))
    const atWork = block.slot === 'At work'
    const where = SLOT[block.slot] || 'Evening'
    sets.forEach((e, n) => {
      const rest = !atWork && n < sets.length - 1 ? `, then rest ${restFor(sets.length)} min` : ''
      // spread evenly across the working day
      const slot = atWork ? WORK_HOURS[Math.floor(n * WORK_HOURS.length / sets.length)] : where
      ;(extra[slot] ||= []).push(todo(`${e.reps} × ${e.name}${rest}`, `${appUrl}#/train?set=${e.id}.${e.i}.${e.reps}`))
    })
    if (block.slot.startsWith('Morning')) extra[where].unshift(todo('2-minute warm-up'))
  })
  const hour = h => todo(h, null, [...(FIXED[h] || ['']).map(t => todo(t, t.startsWith('Yesterday') ? `${appUrl}#/today` : null)), ...(extra[h] || [])])
  return [
    heading('To-Do Today:'),
    ...(extra['Before work'] ? [todo('Before work', null, extra['Before work'])] : []),
    ...(fromIso(date).getDay() === 1 ? [todo('Weigh in (before breakfast)', `${appUrl}#/today`)] : []),
    ...HOURS.map(hour),
    ...(extra.Evening ? [todo('Evening', null, extra.Evening)] : []),
    ...(plan.blocks.length ? [heading('Check in on the app before training: on an amber or red day follow the app, not this list. Posture, vacuums and jaw work go in the rest breaks.')] : []),
    ...(articles.length ? [heading('To read:'), ...articles.map(a => todo(a.title, a.url))] : []),
  ]
}

async function notion(path, method = 'GET', body) {
  const res = await fetch(`https://api.notion.com/v1/${path}`, {
    method,
    headers: { Authorization: `Bearer ${process.env.NOTION_TOKEN}`, 'Notion-Version': '2025-09-03', 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  })
  const json = await res.json()
  if (!res.ok) throw new Error(`Notion ${res.status}: ${json.message}`)
  return json
}

async function findPage(title) {
  const db = await notion(`databases/${process.env.NOTION_DATABASE_ID}`)
  const sourceId = db.data_sources[0].id
  const source = await notion(`data_sources/${sourceId}`)
  const titleProp = Object.keys(source.properties).find(k => source.properties[k].type === 'title')
  const { results } = await notion(`data_sources/${sourceId}/query`, 'POST', { filter: { property: titleProp, title: { equals: title } } })
  return { sourceId, titleProp, page: results[0] }
}

async function checkedLinks(blockId, out = []) {
  let cursor
  do {
    const res = await notion(`blocks/${blockId}/children?page_size=100${cursor ? `&start_cursor=${cursor}` : ''}`)
    for (const b of res.results) {
      const link = b.to_do?.checked && b.to_do.rich_text[0]?.href
      if (link) out.push(link)
      if (b.has_children) await checkedLinks(b.id, out)
    }
    cursor = res.has_more && res.next_cursor
  } while (cursor)
  return out
}

const must = ({ data, error }) => { if (error) throw error; return data }

async function run(mode) {
  const { NOTION_TOKEN, NOTION_DATABASE_ID, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, APP_URL } = process.env
  if (!NOTION_TOKEN || !NOTION_DATABASE_ID) return console.log('Notion is not set up; nothing to do.')
  const date = process.env.NOTION_DATE || todayIn()
  if ([0, 6].includes(fromIso(date).getDay())) return console.log('Weekend; nothing to do.')

  const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
  // single-user app
  const uid = must(await db.auth.admin.listUsers()).users[0]?.id
  if (!uid) return console.log('No app user yet.')
  const mine = table => db.from(table).select('*').eq('user_id', uid)
  const found = await findPage(titleFor(date))

  if (mode === 'create') {
    if (found.page) return console.log('Today already has a page; left as it is.')
    const settings = must(await mine('profiles').maybeSingle())?.settings || {}
    const tests = must(await mine('measurements').order('measured_on'))
    const maxes = Object.fromEntries(tests.filter(t => ['pullups', 'diamond'].includes(t.metric)).map(t => [t.metric, Number(t.value)]))
    const since = date < '2027-01-04' ? '2000-01-01' : '2027-01-04'
    const articles = must(await mine('articles').is('read_at', null).gte('published_on', since).lte('published_on', date).order('published_on', { ascending: false }).limit(20))
    await notion('pages', 'POST', {
      parent: { type: 'data_source_id', data_source_id: found.sourceId },
      properties: { [found.titleProp]: { title: text(titleFor(date)) } },
      children: pageBlocks({ date, step: settings.step || 0, maxes, pauses: settings.pauses || [], articles, appUrl: APP_URL }),
    })
    return console.log('Page created.')
  }

  if (!found.page) return console.log('No page for today.')
  const links = await checkedLinks(found.page.id)
  const done = links.map(l => l.match(/#\/train\?set=(\w+)\.(\d+)\.(\d+)$/)).filter(Boolean)
  if (done.length) {
    const session = must(await mine('workout_sessions').eq('session_date', date).maybeSingle())
    const sets = session?.sets || {}
    let changed = false
    for (const [, id, i, reps] of done) {
      sets[id] ||= []
      // never overwrite a number typed into the app
      if (!sets[id][i]) { sets[id][i] = Number(reps); changed = true }
    }
    if (changed) must(await db.from('workout_sessions').upsert(
      { user_id: uid, session_date: date, session_key: session?.session_key || planFor(date, 'green').name || 'extra', sets: Object.fromEntries(Object.entries(sets).map(([k, v]) => [k, Array.from(v, x => x || 0)])) },
      { onConflict: 'user_id,session_date' }))
  }
  const read = links.filter(l => !l.includes('#/'))
  if (read.length) must(await db.from('articles').update({ read_at: new Date().toISOString() }).eq('user_id', uid).is('read_at', null).in('url', read))
  console.log('Synced.')
}

if (process.argv[1]?.endsWith('notion.js')) run(process.argv[2]).catch(e => { console.error(e.message); process.exit(1) })
