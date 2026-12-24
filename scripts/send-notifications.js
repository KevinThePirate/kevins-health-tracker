/**
 * Kevin's Health Tracker — Push Notification Sender
 * Runs via GitHub Actions cron every 15 minutes.
 *
 * Required environment variables:
 *   SUPABASE_URL              — same as VITE_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY — from Supabase dashboard → Settings → API → service_role (secret!)
 *   VAPID_PUBLIC_KEY          — same as VITE_VAPID_PUBLIC_KEY
 *   VAPID_PRIVATE_KEY         — private half of VAPID key pair
 *   VAPID_EMAIL               — e.g. mailto:kevin@premio.ie
 */

import webpush from 'web-push'
import { createClient } from '@supabase/supabase-js'

const {
  SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY,
  VAPID_PUBLIC_KEY,
  VAPID_PRIVATE_KEY,
  VAPID_EMAIL,
} = process.env

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}
if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY || !VAPID_EMAIL) {
  console.error('Missing VAPID environment variables')
  process.exit(1)
}

// Service role client — bypasses RLS so we can read all subscriptions
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

webpush.setVapidDetails(VAPID_EMAIL, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY)

async function run() {
  const { data: subs, error } = await supabase
    .from('push_subscriptions')
    .select('*')

  if (error) { console.error('Failed to load subscriptions:', error.message); process.exit(1) }
  if (!subs?.length) { console.log('No push subscriptions found.'); return }

  const nowUtc = new Date()
  console.log(`Running at ${nowUtc.toISOString()} — ${subs.length} subscription(s)`)

  for (const sub of subs) {
    // Wall-clock date and time in the user's own time zone (handles summer time)
    const [date, time] = new Intl.DateTimeFormat('sv-SE', {
      timeZone: sub.time_zone || 'Europe/Dublin', dateStyle: 'short', timeStyle: 'short'
    }).format(nowUtc).split(' ')
    // GitHub often runs cron late, so send on the first run after the chosen time, once a day
    if (time < sub.notification_time || sub.last_sent_on === date) continue

    const y = new Date(date + 'T12:00:00Z')
    y.setUTCDate(y.getUTCDate() - 1)
    const yStr = y.toISOString().split('T')[0]

    const { data: log, error: logError } = await supabase
      .from('daily_logs').select('mood').eq('user_id', sub.user_id).eq('log_date', yStr).maybeSingle()
    if (logError) { console.error(logError.message); process.exitCode = 1; continue }
    if (log?.mood) continue // yesterday already journaled

    // Send the push
    try {
      await webpush.sendNotification(
        sub.subscription,
        JSON.stringify({
          title: "Kevin's Health Tracker",
          body: "Log yesterday, then do today's recovery check-in",
          url: 'https://kevinthepirate.github.io/kevins-health-tracker/#/today'
        })
      )
      await supabase.from('push_subscriptions').update({ last_sent_on: date }).eq('id', sub.id)
      console.log('✓ Notification sent')
    } catch (err) {
      console.error(`✗ Failed to send to a subscriber: ${err.message}`)
      // Remove expired or invalid subscriptions (410 Gone, 404 Not Found)
      if (err.statusCode === 410 || err.statusCode === 404) {
        await supabase.from('push_subscriptions').delete().eq('id', sub.id)
        console.log(`  Removed stale subscription.`)
      }
    }
  }
}

run().catch(e => { console.error(e); process.exit(1) })
