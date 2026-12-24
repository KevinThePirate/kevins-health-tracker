import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '../supabase.js'

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw = atob(base64)
  return Uint8Array.from([...raw].map(c => c.charCodeAt(0)))
}

// Register (or retrieve) the dedicated push-only service worker.
// It lives at /push/ scope so it doesn't conflict with the main PWA SW.
async function getPushReg() {
  const swUrl = '/kevins-health-tracker/push-sw.js'
  const scope  = '/kevins-health-tracker/push/'

  // Reuse if already active
  const regs = await navigator.serviceWorker.getRegistrations()
  const existing = regs.find(r => r.scope.endsWith('/push/'))
  if (existing?.active) return existing

  // Register and wait for activation
  const reg = await navigator.serviceWorker.register(swUrl, { scope })
  if (reg.active) return reg

  return new Promise((resolve, reject) => {
    const sw = reg.installing || reg.waiting
    if (!sw) { reject(new Error('Push service worker failed to start')); return }
    sw.addEventListener('statechange', function handler(e) {
      if (e.target.state === 'activated') {
        sw.removeEventListener('statechange', handler)
        resolve(reg)
      }
      if (e.target.state === 'redundant') {
        sw.removeEventListener('statechange', handler)
        reject(new Error('Push service worker became redundant'))
      }
    })
  })
}

export default function Notifications() {
  const [notifTime, setNotifTime] = useState('09:00')
  const [notifEnabled, setNotifEnabled] = useState(false)
  const [notifPermission, setNotifPermission] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  )
  const [notifStatus, setNotifStatus] = useState('')
  useEffect(() => { loadNotifPrefs() }, [])

  async function loadNotifPrefs() {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      const { data } = await supabase
        .from('push_subscriptions').select('notification_time').eq('user_id', user.id).maybeSingle()
      if (data) {
        setNotifTime(data.notification_time)
        setNotifEnabled(true)
      }
    } catch (e) { /* no subscription yet */ }
  }

  async function enableNotifications() {
    setNotifStatus('requesting')
    try {
      // 1. Check browser support
      if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        setNotifStatus('error: Push notifications not supported in this browser')
        return
      }

      // 2. Request permission
      const permission = await Notification.requestPermission()
      setNotifPermission(permission)
      if (permission !== 'granted') { setNotifStatus(''); return }

      // 3. Check VAPID key is set
      const vapidKey = import.meta.env.VITE_VAPID_PUBLIC_KEY
      if (!vapidKey) {
        setNotifStatus('error: VITE_VAPID_PUBLIC_KEY not set — add it to GitHub Secrets and redeploy')
        return
      }

      // 4. Register (or retrieve) the push-only SW
      let reg
      try {
        reg = await getPushReg()
      } catch (swErr) {
        setNotifStatus(`error: ${swErr.message}`)
        return
      }

      // 5. Subscribe to push
      let pushSub = await reg.pushManager.getSubscription()
      if (!pushSub) {
        pushSub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidKey)
        })
      }

      // 6. Save subscription + time to Supabase
      const { data: { user } } = await supabase.auth.getUser()
      const { error } = await supabase.from('push_subscriptions').upsert({
        user_id: user.id,
        subscription: pushSub.toJSON(),
        notification_time: notifTime,
        time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone
      }, { onConflict: 'user_id' })

      if (error) { setNotifStatus(`error: ${error.message}`); return }
      setNotifEnabled(true)
      setNotifStatus('saved')
      setTimeout(() => setNotifStatus(''), 2500)
    } catch (e) {
      setNotifStatus(`error: ${e.message}`)
    }
  }

  async function disableNotifications() {
    try {
      const regs = await navigator.serviceWorker.getRegistrations()
      const pushReg = regs.find(r => r.scope.endsWith('/push/'))
      if (pushReg) {
        const pushSub = await pushReg.pushManager.getSubscription()
        if (pushSub) await pushSub.unsubscribe()
      }
      const { data: { user } } = await supabase.auth.getUser()
      await supabase.from('push_subscriptions').delete().eq('user_id', user.id)
    } catch (e) { console.error(e) }
    setNotifEnabled(false)
    setNotifStatus('')
  }

  async function updateNotifTime(time) {
    setNotifTime(time)
    if (!notifEnabled) return
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('push_subscriptions')
      .update({ notification_time: time, last_sent_on: null })
      .eq('user_id', user.id)
  }

  return (
    <>
      {/* Notifications */}
      <section className="bg-white rounded-2xl shadow-sm p-5">
        <h2 className="font-bold text-gray-800 mb-3">Notifications</h2>

        {notifPermission === 'unsupported' && (
          <p className="text-xs text-amber-600 bg-amber-50 rounded-xl px-3 py-2 mb-3">
            Your browser doesn't support push notifications.
          </p>
        )}
        {notifPermission === 'denied' && (
          <p className="text-xs text-red-500 bg-red-50 rounded-xl px-3 py-2 mb-3">
            Notifications are blocked. Open site settings for this page, set Notifications to "Allow", then try again.
          </p>
        )}

        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-sm text-gray-700 font-medium">Daily reminder</p>
            <p className="text-xs text-gray-400">Fires even when the app is closed</p>
          </div>
          <button
            disabled={notifPermission === 'unsupported' || notifPermission === 'denied' || notifStatus === 'requesting'}
            onClick={() => notifEnabled ? disableNotifications() : enableNotifications()}
            className={`relative w-12 h-6 rounded-full transition-colors disabled:opacity-40 ${notifEnabled ? 'bg-teal-500' : 'bg-gray-200'}`}
          >
            <motion.div
              animate={{ x: notifEnabled ? 24 : 2 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              className="absolute top-1 w-4 h-4 bg-white rounded-full shadow"
            />
          </button>
        </div>

        {notifEnabled && (
          <div className="flex items-center gap-3 mb-3">
            <label className="text-sm text-gray-600">Remind me at</label>
            <input
              type="time"
              value={notifTime}
              onChange={e => updateNotifTime(e.target.value)}
              className="px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
            />
          </div>
        )}

        {notifStatus === 'requesting' && (
          <p className="text-xs text-gray-400 mt-2">Setting up notifications…</p>
        )}
        {notifStatus === 'saved' && (
          <p className="text-xs text-teal-600 bg-teal-50 rounded-xl px-3 py-2 mt-2">
            ✓ You'll be reminded at {notifTime} if yesterday isn't logged yet.
          </p>
        )}
        {notifStatus.startsWith('error') && (
          <p className="text-xs text-red-500 bg-red-50 rounded-xl px-3 py-2 mt-2">{notifStatus}</p>
        )}
        {notifEnabled && notifStatus === '' && (
          <p className="text-xs text-teal-600 mt-2">✓ Reminders on — daily at {notifTime}</p>
        )}

        <p className="text-xs text-gray-400 mt-2">
          Works on desktop Chrome/Firefox/Edge and Android Chrome. iOS requires adding to home screen first.
        </p>
      </section>
    </>
  )
}
