# Setup and deploy guide

About 20 minutes. Do the steps in order.

## 1. Supabase
1. At supabase.com create a **new project** (region: West EU / Ireland). Save the database password.
2. **SQL Editor → New query**: paste all of `SUPABASE_SETUP.sql`, press **Run**. It should say "Success".
3. **Authentication → Users → Add user**: your email and a strong password, tick **Auto confirm**.
4. **Authentication → Sign In / Providers**: turn **off** "Allow new users to sign up".
5. **Project Settings → API Keys**: copy the **Project URL**, the **publishable** key and a **secret** key.
   The secret key bypasses all security: it goes only into GitHub Secrets, never into `.env` or code.

## 2. Push reminder keys (optional)
Run `npx web-push generate-vapid-keys`. Keep both keys.

## 3. Run it locally
Edit `.env` (the old values point at your old project):

    VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
    VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
    VITE_VAPID_PUBLIC_KEY=...

Then:

    npm install
    npm run dev

Sign in. Habits are created automatically the first time. If you had already signed in before this update, run `delete from habits; delete from profiles;` once in the SQL Editor (after running the new SQL file) and reload, to get the new habit list, supplements and targets.

## 4. Deploy to GitHub Pages
1. Repo → **Settings → Secrets and variables → Actions**. Add or replace:
   `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_VAPID_PUBLIC_KEY`,
   `VAPID_PRIVATE_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (the secret key).
2. **Settings → Pages → Source: GitHub Actions**.
3. Push:

       git add -A
       git commit -m "2027 rebuild"
       git push

4. Wait for the green tick under **Actions**, open the site and press **Ctrl+Shift+R**.

To redeploy after any change, repeat step 3. If you change only secrets, use **Actions → Deploy to GitHub Pages → Run workflow**.

## Reading list (Emer's articles)
The Business Post's site rules block automated reading, so the app does not scrape it. Instead:
1. At google.com/alerts create an alert for `"<her full name>" site:businesspost.ie`. Under options set **Deliver to: RSS feed**.
2. Copy the feed address into a GitHub secret called `ARTICLE_FEED_URL`.
3. In the app, **Settings → Reading list**, paste the link to her author page.

New items appear on the Today tab and stay until you tap **Read**. Alerts can miss articles or include ones that only mention her: use her page to check, and **Add a link** for any that are missing.

## Notion Work Journal
A page titled like `January 4, 2027` is made each weekday morning, with your hours, that day's sets and unread articles. Ticks are copied back about every 30 minutes (GitHub can run late).
1. At notion.so/my-integrations create an internal integration for the workspace and copy its token.
2. Open the Work Journal database, **... menu → Connections**, and add the integration.
3. Add the token as a GitHub secret called `NOTION_TOKEN`.
4. Test it: **Actions → Notion journal → Run workflow** (weekdays only).

If a page with today's title already exists it is left alone, so turn off any Notion repeating template.

## 5. First-run checklist
- **Settings:** check your age (set to 27 as a placeholder) and enter the amounts from every supplement packet.
- **Settings:** turn on the daily reminder. On a phone, first add the site to your home screen and open it from there.
- **Goals:** on a green day, record baseline tests and measurements.
- **Test the reminder:** set a time a few minutes ago, make sure yesterday has no mood logged, then run **Actions → Send Push Notifications → Run workflow**.

## 6. Daily use
- **Morning (1 minute):** Train tab check-in for *today* (sleep, fatigue, mouth). This sets the traffic light.
- **Morning:** Today tab opens on *yesterday*: mood, food, habits, reflection.
- **Sunday:** Goals → weekly wellbeing check.

## Troubleshooting
| Problem | Fix |
|---|---|
| "permission denied for table" | Run the whole SQL file again (it includes the grants). |
| Blank page | Check the two `VITE_SUPABASE_` secrets, then redeploy. |
| Old version showing | Ctrl+Shift+R, or close all tabs and reopen. |
| No reminders | Check the Actions log. GitHub can run scheduled jobs late, and switches them off after 60 days without repo activity (re-enable in Actions). |
| Project paused | Free Supabase projects pause when idle. Press Restore in the dashboard. |

## Privacy
Your logs are protected by your login. The **code** (including your plan, height, weight and supplement list) is visible to anyone if the repo is public.

## How the training plan works
- Four 12-week seasons from 4 January, one rest week after each. Weeks 4 and 8 are easy weeks.
- **Green:** planned session. **Amber:** one set at about 70% of the reps, no negatives or max work. **Red:** rest.
- Red: ill, under 5 h sleep, a new or significant ulcer, or two warning signs together.
- Train tab: any day's workout by time of day, plus the Year plan. Reps rise in 12 steps (one per 4 weeks), and each step unlocks only after three calm, consistent weeks.
- Spread through the day in season 1, moving to one session of 30 minutes or less (with 3 minute rests) by season 4.
- Rest 3 to 5 minutes; no circuits, no failure.
- Pull-up work every weekday: strict sets on Monday, Wednesday and Friday, assisted pull-ups on Tuesday and Thursday. Log your max pull-ups under Goals every 3 weeks, or the reps follow the target rather than you.
- Diamond push-ups: 3 sets on Monday, Tuesday and Thursday, building from 11 to 15 reps in January, then staying at 15.
- pike push-ups and wall holds progress toward handstand push-ups. Squat work heads toward assisted dragon squats.

The app lowers the odds of overdoing it. It cannot guarantee you won't get an ulcer, and it isn't medical advice.

## Checkpoints (book launch week and the August bank holiday)
- **Baseline (first green day after 4 January):** all tests, waist, shoulders, upper arm, weight, and front/side photos kept on your phone.
- **Every 4 weeks:** waist, shoulders, arm, weight, same morning conditions.
- **Food:** 2,300 kcal and 125 g protein. Weight should fall no faster than about 0.5 kg a week. Go back to about 2,500 if ulcers increase, sleep worsens or you feel run down.
- **Posture:** the 5-minute routine is a daily habit, separate from the 30-minute workout.

## Worth raising with your GP or dentist
- **Vitamin D:** 100 µg is the adult daily upper limit, and an A-Z tablet usually adds more.
- **Overlaps:** zinc (25 mg max), B6 (10 mg max) and iron across A-Z, B complex and single tablets.
- **Iron:** ask whether you need it at all, and whether ferritin, B12, folate and coeliac tests were included.
- **B12:** one placebo-controlled trial found 1000 µg under the tongue reduced ulcers even with normal B12 levels. Ask before changing your dose.
- **SLS-free toothpaste:** trials support it, and it's cheap to try.

## Where the numbers come from
Season targets, calorie and protein targets, the traffic-light thresholds and food values are my estimates built on your brief. No study tests this exact programme.
- [HSE: mouth ulcers](https://www.hse.ie/conditions/mouth-ulcers/) and [NHS](https://www.nhs.uk/conditions/mouth-ulcers/)
- [SLS-free toothpaste, systematic review](https://pubmed.ncbi.nlm.nih.gov/30839136/)
- [B12 trial for recurrent ulcers](https://pubmed.ncbi.nlm.nih.gov/19124628/)
- [HSE: B vitamins (B6 limit)](https://www.hse.ie/conditions/vitamins-and-minerals/b-vitamins-and-folic-acid/)
- [Daily steps and depression (observational)](https://pmc.ncbi.nlm.nih.gov/articles/PMC11650418/)
- [Harvard Health: meditation](https://www.health.harvard.edu/mental-health/meditation-techniques-how-to-meditate-for-stress-sleep-and-focus)
- [Supabase: table grants change](https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically)
