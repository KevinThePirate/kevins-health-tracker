import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Card, ErrorBox, useLoad, input, button, ghost } from './ui.jsx'
import { supabase } from '../supabase.js'
import { must, userId } from '../utils/db.js'
import { addDays, fromIso, niceDate } from '../utils/logic.js'

const START = '2027-01-04'
const lastBusinessDay = today => {
  let d = addDays(today, -1)
  while ([0, 6].includes(fromIso(d).getDay())) d = addDays(d, -1)
  return d
}
const titleFrom = url => decodeURIComponent(url.split('?')[0].replace(/\/$/, '').split('/').pop()).replace(/-/g, ' ')

export default function Articles({ today, authorUrl }) {
  const recent = lastBusinessDay(today)
  const [url, setUrl] = useState('')
  const [day, setDay] = useState(recent)
  const [problem, setProblem] = useState('')
  const { data, error, reload } = useLoad(async () => must(await supabase.from('articles').select('*')
    .is('read_at', null).gte('published_on', today < START ? '2000-01-01' : START).lte('published_on', today).order('published_on', { ascending: false })), [today])

  const run = async fn => { try { await fn(); setProblem(''); reload() } catch (e) { setProblem(e.message) } }
  const read = id => run(async () => must(await supabase.from('articles').update({ read_at: new Date().toISOString() }).eq('id', id)))
  const add = () => /^https?:\/\//.test(url) ? run(async () => {
    must(await supabase.from('articles').upsert({ user_id: await userId(), url, title: titleFrom(url), published_on: day },
      { onConflict: 'user_id,url', ignoreDuplicates: true }))
    setUrl('')
  }) : setProblem('Paste the full link, starting with https://')

  const groups = today < START ? [['Preview: recent articles', data || []]] : [
    ['New', (data || []).filter(a => a.published_on >= recent)],
    ['Still unread', (data || []).filter(a => a.published_on < recent)],
  ]
  return (
    <Card title="Emer's articles" right={authorUrl && <a className={ghost} href={authorUrl} target="_blank" rel="noreferrer">Her page ↗</a>}>
      <ErrorBox error={error || problem} />
      {data && !data.length && <p className="text-sm text-gray-500">{today < START ? 'Nothing to preview yet. The daily list starts on 4 January.' : 'All caught up.'}</p>}
      {groups.map(([label, list]) => list.length > 0 && (
        <div key={label}>
          <h3 className="text-xs font-bold uppercase text-gray-400 mt-2">{label}</h3>
          <AnimatePresence>
            {list.map(a => (
              <motion.div key={a.id} layout exit={{ opacity: 0, x: 30 }} className="flex items-center gap-2 py-2 border-b border-gray-50">
                <a href={a.url} target="_blank" rel="noreferrer" className="flex-1 text-sm text-teal-700 underline">{a.title}
                  <span className="block text-xs text-gray-400 no-underline">{niceDate(a.published_on)}</span></a>
                <button className={ghost} onClick={() => read(a.id)}>Read ✓</button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ))}
      <details className="mt-3">
        <summary className="text-sm font-semibold text-gray-600 cursor-pointer">Add a link</summary>
        <input className={`${input} w-full mt-2`} placeholder="https://…" value={url} onChange={e => setUrl(e.target.value)} />
        <div className="flex gap-2 mt-2">
          <input type="date" className={input} value={day} onChange={e => setDay(e.target.value)} />
          <button className={button} onClick={add}>Add</button>
        </div>
      </details>
    </Card>
  )
}
