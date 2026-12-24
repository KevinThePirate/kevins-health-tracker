import { useState } from 'react'
import { Page, Card, Spinner, ErrorBox, useLoad, button, ghost } from '../components/ui.jsx'
import { Habits, Targets, CustomFoods } from '../components/SettingsForms.jsx'
import Notifications from '../components/Notifications.jsx'
import { getHabits, getSettings, getCustomFoods, must } from '../utils/db.js'
import { iso } from '../utils/logic.js'
import { supabase } from '../supabase.js'

const TABLES = ['profiles', 'habits', 'daily_logs', 'workout_sessions', 'measurements', 'weekly_checks', 'custom_foods', 'articles']

export default function Settings() {
  const { data, error, reload } = useLoad(async () => {
    const [habits, settings, foods] = await Promise.all([getHabits(), getSettings(), getCustomFoods()])
    return { habits, settings, foods }
  })
  const [msg, setMsg] = useState('')
  if (error) return <Page title="Settings"><ErrorBox error={error} /><button className={button} onClick={() => supabase.auth.signOut()}>Sign out</button></Page>
  if (!data) return <Spinner />

  const exportData = async () => {
    try {
      const all = {}
      for (const t of TABLES) all[t] = must(await supabase.from(t).select('*'))
      const url = URL.createObjectURL(new Blob([JSON.stringify(all, null, 2)], { type: 'application/json' }))
      Object.assign(document.createElement('a'), { href: url, download: `health-tracker-${iso()}.json` }).click()
      URL.revokeObjectURL(url)
    } catch (e) { setMsg(e.message) }
  }

  return (
    <Page title="Settings">
      <Notifications />
      <Targets initial={data.settings} />
      <Habits habits={data.habits} reload={reload} />
      <CustomFoods foods={data.foods} reload={reload} />
      <Card title="Data and account">
        <div className="flex gap-2">
          <button className={ghost} onClick={exportData}>📥 Export everything</button>
          <button className={ghost} onClick={() => supabase.auth.signOut()}>Sign out</button>
        </div>
        <p className="text-xs text-red-500">{msg}</p>
        <p className="text-xs text-gray-400 mt-3">If things ever feel too much: Samaritans 116 123 (free, 24/7), text HELLO to 50808, or 999/112 in an emergency.</p>
      </Card>
    </Page>
  )
}
