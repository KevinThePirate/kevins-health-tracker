/**
 * Adds new items from an RSS/Atom feed (for example a Google Alert) to the reading list.
 * Env: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ARTICLE_FEED_URL
 */
import { createClient } from '@supabase/supabase-js'

const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ARTICLE_FEED_URL } = process.env
const START = '2027-01-04'

const decode = s => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&')

export function parseFeed(xml) {
  return (xml.match(/<(entry|item)[\s>][\s\S]*?<\/\1>/g) || []).map(block => {
    const tag = name => decode(block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`))?.[1] || '').trim()
    let url = decode(block.match(/<link[^>]*href="([^"]+)"/)?.[1] || tag('link'))
    let parsed
    try {
      parsed = new URL(url)
      // Google Alerts wraps the real address in ?url=
      if (parsed.hostname.endsWith('google.com')) parsed = new URL(parsed.searchParams.get('url'))
    } catch { return null }
    const when = new Date(tag('published') || tag('pubDate') || tag('updated'))
    if (isNaN(when) || !/(^|\.)businesspost\.ie$/.test(parsed.hostname)) return null
    return {
      url: parsed.origin + parsed.pathname,
      title: decode(tag('title')).replace(/<[^>]+>/g, '').trim(),
      published_on: new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Dublin', dateStyle: 'short' }).format(when),
    }
  }).filter(a => a && a.title && a.published_on >= START)
}

async function run() {
  if (!ARTICLE_FEED_URL) return console.log('No ARTICLE_FEED_URL set; nothing to do.')
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
  const res = await fetch(ARTICLE_FEED_URL)
  if (!res.ok) throw new Error(`Feed returned ${res.status}`)
  const items = parseFeed(await res.text())
  const { data, error } = await supabase.auth.admin.listUsers()
  if (error) throw error
  for (const user of data.users) {
    if (!items.length) break
    const { error: e } = await supabase.from('articles')
      .upsert(items.map(a => ({ ...a, user_id: user.id })), { onConflict: 'user_id,url', ignoreDuplicates: true })
    if (e) throw e
  }
  console.log(`Checked feed: ${items.length} matching item(s)`)
}

if (process.argv[1]?.endsWith('fetch-articles.js')) run().catch(e => { console.error(e.message); process.exit(1) })
