// Kevin's 2027 plan. Edit numbers here; the app reads everything from this file.
export const SEASONS = [
  { n: 1, name: 'Foundation', start: '2027-01-04', end: '2027-03-28',
    focus: 'Consistency without flare-ups. Rebuild technique.',
    goals: { pullups: 5, diamond: 15, deadhang: 20, plank: 30, steps: 6000, meditation: 2 } },
  { n: 2, name: 'Build', start: '2027-04-05', end: '2027-06-27',
    focus: 'Keep building pull-ups; diamonds drop to upkeep, skills grow.',
    goals: { pullups: 10, diamond: 15, deadhang: 30, plank: 45, steps: 7000, meditation: 5 } },
  { n: 3, name: 'V-taper', start: '2027-07-05', end: '2027-09-26',
    focus: 'Skills come first: handstand and planche work, with pull-ups still climbing.',
    goals: { pullups: 14, diamond: 15, deadhang: 40, plank: 60, steps: 8000, meditation: 7 } },
  { n: 4, name: 'Consolidate', start: '2027-10-04', end: '2027-12-26',
    focus: 'Reach 15 pull-ups, hold it, and spend the session on skills.',
    goals: { pullups: 15, diamond: 15, deadhang: 50, plank: 75, steps: 9000, meditation: 10 } },
]

export const MILESTONES = [
  { date: '2027-01-31', label: 'By 31 January', goals: { pullups: 3, diamond: 15, deadhang: 18, plank: 25 }, note: 'Sets of 15 diamond push-ups. Test on 31 January.' },
  { date: '2027-05-09', label: 'By book launch week (10 May)', goals: { pullups: 7, diamond: 15, deadhang: 28, plank: 40 }, body: { waist: -4, shoulders: 1, arm: 0.5 }, note: 'Weight about 72-73 kg. Legs: 8 split squats each side. Handstand: 15 s wall hold.' },
  { date: '2027-07-30', label: 'By the August bank holiday (31 Jul)', goals: { pullups: 11, diamond: 15, deadhang: 35, plank: 50 }, body: { waist: -5, shoulders: 2.5, arm: 1 }, note: 'Hold about 72 kg. 3 assisted shrimp squats each, 20 s wall handstand.' },
  { date: '2027-12-31', label: 'By 31 December', goals: { pullups: 15, diamond: 15, deadhang: 50, plank: 75 }, note: 'First assisted dragon squats, 40 s wall handstand, 2 handstand negatives, first short tuck hold.' },
]

// Anterior pelvic tilt: check first, then work on it. Evidence for "correcting" it is weak,
// so judge progress by how you move and feel as much as by how you stand.
export const POSTURE = {
  check: [
    'Thomas test: lie at the end of a bed, hug one knee to your chest, let the other leg hang. If the hanging thigh cannot rest level, that hip flexor is tight.',
    'Wall test: heels, bum and shoulders on a wall. Much more than a flat hand of space behind your low back suggests some tilt.',
    'Take a relaxed side-on photo. Repeat all three on 30 April and 31 July.',
  ],
  daily: ['Pelvic tucks lying down, 10 slow reps', 'Half-kneeling hip-flexor stretch, 30-45 s each side, glute squeezed', 'Glute bridge, 8 easy reps with a tuck', 'Stomach vacuums: breathe all the way out, draw your navel in, hold 10 s (build to 30 s), 4 times', '5 slow breaths with ribs down', 'Jaw: 10 slow chin tucks, holding a double chin for 3 s', 'Jaw: whole tongue flat against the roof of your mouth, lips closed, hold 10 s, 5 times', 'Stand up and reset every hour at your desk'],
  phases: [
    ['January to April: control', 'Learn to tuck the pelvis; glute bridges, dead bugs, planks in the workouts.'],
    ['May to July: strength', 'Split squats, reverse crunches and hollow holds, keeping the tuck.'],
    ['August to December: carry it over', 'Hold the position in push-ups, pull-ups and handstand holds.'],
  ],
}
// 2 minutes before a morning block
export const WARMUP = ['Arm circles, both directions (20 s)', '8 wall slides', '6 cat-cows', '8 scapular push-ups', 'Gentle heel bounces with relaxed arms, "lymphatic hops" (30 s)']

// Demo videos under 90 seconds: [YouTube id, length]
export const VIDEOS = {
  scap: ['tM-oXLlvpiA', '1:19'], single: ['9yVGh3XbJ34', '0:21'], assist: ['B_VkNQS5YLs', '0:16'], neg: ['gbPURTSxQLY', '1:02'],
  hang: ['2vspW4N4BMs', '0:13'], ringrow: ['sEAOZc77wk8', '0:49'], ringface: ['5rTLKrgUn6A', '0:25'], diamond: ['jaxbEHLC4qU', '0:59'],
  pike: ['TVD_23kUi-k', '1:16'], latraise: ['QqyKKd3dXGk', '0:31'], knee: ['l7OroezzX9k', '0:23'], legraise: ['_jLskVdzS4o', '0:45'],
  lean: ['9R4OxINluw0', '1:05'], wallhs: ['2v1YDTzMcO8', '0:43'], split: ['hbw7hdyOpq0', '0:21'], shrimp: ['_K3mchRTtqM', '0:44'],
  dragon: ['PRrb64GjqZ0', '1:30'],
}
export const EXTRA_VIDEOS = [['Chin tucks', '7rnlAVhAK-8', '0:29'], ['Stomach vacuum', 'cub3xhJXsAA', '0:57'], ['Hip-flexor stretch', 'bnVfloe6yTo', '0:33']]

export const FLARE_CARE = [
  'Rinse with half a teaspoon of salt in warm water, then spit',
  'Ask a pharmacist about an antimicrobial mouthwash or protective gel',
  'Soft toothbrush, SLS-free toothpaste',
  'Skip acidic, spicy, salty, rough and very hot food and drink',
  'Sleep, water, and no hard training',
]

export const TESTS = [
  { id: 'pullups', label: 'Max clean pull-ups', unit: 'reps', note: 'Stop when form changes. Green days only.' },
  { id: 'diamond', label: 'Diamond push-ups', unit: 'reps', note: 'Stop with 1 rep in hand.' },
  { id: 'pushups', label: 'Push-ups', unit: 'reps', note: 'Stop with 1 rep in hand.' },
  { id: 'pike', label: 'Pike push-ups', unit: 'reps', note: '' },
  { id: 'deadhang', label: 'Dead hang', unit: 'sec', note: '' },
  { id: 'wallhs', label: 'Wall handstand hold', unit: 'sec', note: 'From season 2, green days only.' },
  { id: 'shrimp', label: 'Shrimp squats (each leg)', unit: 'reps', note: 'From season 3, holding a doorframe.' },
  { id: 'tuck', label: 'Tuck planche hold', unit: 'sec', note: 'Season 4, green days only.' },
  { id: 'plank', label: 'Plank', unit: 'sec', note: '' },
  { id: 'weight', label: 'Body weight', unit: 'kg', note: 'Same time of day.' },
  { id: 'waist', label: 'Waist at navel', unit: 'cm', note: 'Best guide to a leaner stomach.' },
  { id: 'shoulders', label: 'Shoulders (around)', unit: 'cm', note: 'Shoulders ÷ waist tracks your V-taper.' },
  { id: 'arm', label: 'Upper arm', unit: 'cm', note: '' },
]

// reps are per step: 12 steps = 4 seasons x three 4-week blocks
export const EXERCISES = {
  scap: { name: 'Scapular Pull-Ups', muscles: 'Upper back, grip', reps: [3,4,5,5,6,6,6,7,8,8,8,8], how: 'Straight arms; shoulder blades down, pause, release.' },
  single: { name: 'Strict Pull-Ups', muscles: 'Lats, biceps, upper back', reps: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 11, 12], how: 'Never grind. If it is not clean, use the band.', hard: true, easyAs: 'assist', test: 'pullups', reserve: 1 },
  assist: { name: 'Band-Assisted Pull-Ups', muscles: 'Lats, biceps, upper back', reps: [3,4,4,5,5,6,4,5,5,5,6,6], how: 'Black band in seasons 1-2, red from season 3 if comfortable.' },
  neg: { name: 'Slow Negative Pull-Ups', muscles: 'Lats, biceps, forearms', reps: [1,2,2,2,2,3,3,3,3,3,3,3], how: 'Step up, lower over 3-5 s.', hard: true, fromWeek: 3 },
  hang: { name: 'Dead Hang (sec)', muscles: 'Grip, forearms, shoulders', reps: [10,12,15,18,22,25,28,32,35,38,42,45], how: 'Relaxed hang, then pack the shoulders.' },
  ringrow: { name: 'Ring Rows', muscles: 'Mid back, lats, rear shoulders, biceps', reps: [6,8,8,8,10,10,10,11,12,12,12,12], how: 'Feet forward to make it harder. Body straight.' },
  ringface: { name: 'Ring Face Pulls', muscles: 'Rear shoulders, upper back', reps: [6,8,8,8,10,10,10,12,12,12,12,12], how: 'Pull rings to eyebrows, elbows high. Stand more upright to make it easier.' },
  drow: { name: 'One-Arm 8 kg Rows (each side)', muscles: 'Lats, mid back, biceps', reps: [8,8,10,10,10,10,10,11,12,12,12,12], how: 'Flat back, braced on a chair.' },
  diamond: { name: 'Diamond Push-Ups', muscles: 'Triceps, chest, front shoulders', reps: [15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15], january: [11, 12, 13, 15], how: 'Full range. If the last rep would be a grind, stop one short. Build ease, not reps.' },
  pushup: { name: 'Push-Ups', muscles: 'Chest, triceps, front shoulders', reps: [8, 8, 10, 10, 10, 12, 12, 14, 15, 15, 15, 15], how: 'Body in one line.' },
  pike: { name: 'Pike Push-Ups', muscles: 'Shoulders, triceps', reps: [3,4,5,5,6,6,6,7,8,8,9,10], how: 'Hands raised at first; later raise feet.' },
  latraise: { name: 'Lateral Raises (band or 5 kg)', muscles: 'Side shoulders', reps: [10,11,12,12,13,15,12,13,15,14,15,15], how: 'Band first; 5 kg only if strict.' },
  pullapart: { name: 'Band Pull-Aparts', muscles: 'Rear shoulders, upper back', reps: [12,12,15,15,15,15,15,15,15,15,15,15], how: 'Arms straight, squeeze.' },
  curl: { name: 'Curls (5 kg or band)', muscles: 'Biceps', reps: [8,10,10,10,11,12,12,12,12,12,12,12], how: 'Alternate hammer and normal.' },
  wrcurl: { name: 'Wrist Curls (5 kg, each)', muscles: 'Forearms', reps: [10,12,12,12,15,15,12,15,15,15,15,15], how: 'Slow, both directions.' },
  glute: { name: 'Glute Bridges', muscles: 'Glutes, hamstrings', reps: [10,10,12,12,12,15,15,15,15,12,12,12], how: 'Tuck pelvis. Single-leg in season 4.' },
  deadbug: { name: 'Dead Bugs (each side)', muscles: 'Deep abs', reps: [5,6,6,7,8,8,9,10,10,10,10,10], how: 'Low back stays down.' },
  birddog: { name: 'Bird Dogs (each side)', muscles: 'Lower back, glutes, abs', reps: [6,6,6,8,8,8,8,8,8,10,10,10], how: 'Slow, hips level.' },
  revcr: { name: 'Reverse Crunches', muscles: 'Lower abs', reps: [8,8,10,10,10,12,12,12,12,12,14,15], how: 'Curl the pelvis, no swinging.' },
  knee: { name: 'Hanging Knee Raises', muscles: 'Abs, hip flexors, grip', reps: [5, 6, 7, 8, 8, 9, 10, 10, 11, 12, 12, 12], how: 'No swinging. Curl your hips up at the top, do not just lift the knees.' },
  legraise: { name: 'Hanging Leg Raises', muscles: 'Abs, hip flexors, grip', reps: [3, 3, 4, 4, 5, 5, 5, 6, 7, 8, 9, 10], how: 'Legs as straight as you can control. Tuck the pelvis at the top.', needs: 6, instead: 'knee' },
  dragon: { name: 'Assisted Dragon Squats (each leg)', muscles: 'Quads, glutes, hips, balance', reps: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 5], how: 'Hold rings or a doorframe. Only go as deep as the knee is happy with.', needs: 9, instead: 'shrimp' },
  plank: { name: 'Plank (sec)', muscles: 'Abs, shoulders', reps: [15,18,20,25,30,35,40,45,50,50,55,60], how: 'Stop before hips sag.' },
  hollow: { name: 'Hollow Hold (sec)', muscles: 'Abs, hip flexors', reps: [8,10,10,10,12,15,15,20,25,20,25,30], how: 'Bend knees to make it easier.' },
  lean: { name: 'Planche Lean (sec)', muscles: 'Front shoulders, wrists, abs', reps: [8,8,8,8,8,8,10,12,15,15,18,20], how: 'Shoulders just past hands.' },
  squat: { name: 'Bodyweight Squats', muscles: 'Quads, glutes', reps: [8,10,12,12,15,15,15,15,15,15,15,15], how: '3 s down, full depth, heels flat.' },
  split: { name: 'Bulgarian Split Squats (each leg)', muscles: 'Quads, glutes', reps: [5,6,8,8,8,10,10,10,10,10,10,10], how: 'Back foot on a chair. Hold something if needed.' },
  sissy: { name: 'Assisted Sissy Squats', muscles: 'Quads', reps: [4,4,4,5,6,6,6,8,8,8,10,10], how: 'Hold a doorframe; only as deep as knees like.' },
  shrimp: { name: 'Assisted Shrimp Squats (each leg)', muscles: 'Quads, glutes', reps: [2,2,2,2,2,2,3,4,5,5,6,6], how: 'Hold a doorframe.', needs: 6, instead: 'split' },
  pistol: { name: 'Box Pistol Squats (each leg)', muscles: 'Quads, glutes', reps: [2,2,2,2,2,2,2,2,2,3,4,5], how: 'Sit to a chair on one leg.', needs: 9, instead: 'shrimp' },
  wallhs: { name: 'Wall Handstand Hold (sec)', muscles: 'Shoulders, upper back, abs', reps: [10,10,10,10,15,20,20,25,30,30,35,40], how: 'Walk feet up only as high as feels controlled.' },
  epike: { name: 'Feet-Raised Pike Push-Ups', muscles: 'Shoulders, triceps', reps: [3,3,3,3,3,3,4,5,6,6,7,8], how: 'Feet on a chair, head in front of hands.', needs: 6, instead: 'pike' },
  hsneg: { name: 'Wall Handstand Negatives', muscles: 'Shoulders, triceps', reps: [1,1,1,1,1,1,1,1,1,1,2,2], how: 'Lower 3-5 s onto a cushion, then step down.', hard: true, needs: 9, instead: 'wallhs' },
  tuck: { name: 'Tuck Planche Hold (sec)', muscles: 'Front shoulders, abs, wrists', reps: [3,3,3,3,3,3,3,3,3,3,4,5], how: 'Toward Azula push-ups: lean forward, lift one foot then both.', hard: true, needs: 9, instead: 'lean' },
}

// SCHEDULE[season][Mon..Fri]: blocks of [time of day, 'exercise:sets ...']. One-session days are at most 8 sets; spread days at most 10.
// Pull-up work every weekday. Office days (Tue-Thu): bar and rings at home, floor moves anywhere.
export const SCHEDULE = [
  [
    { name: 'Push + pull', blocks: [['Morning', 'diamond:3 lean:1'], ['Afternoon', 'single:2 assist:1 knee:1'], ['Evening', 'ringrow:1 wallhs:1']] },
    { name: 'Pull + diamonds', blocks: [['Morning (home)', 'assist:1 knee:2'], ['At work', 'diamond:3 latraise:2'], ['Evening (home)', 'ringface:1']] },
    { name: 'Pull + skills + legs', blocks: [['Morning (home)', 'single:2 ringface:1'], ['At work', 'squat:1 pike:1 wallhs:1'], ['Evening (home)', 'split:1 glute:1 knee:1']] },
    { name: 'Pull + diamonds', blocks: [['Morning (home)', 'assist:1 lean:1'], ['At work', 'diamond:3 latraise:2'], ['Evening (home)', 'ringrow:1 ringface:1']] },
    { name: 'Shoulders + pull', blocks: [['Morning', 'pike:2 latraise:1 lean:1'], ['Afternoon', 'single:2 assist:1 neg:1'], ['Evening', 'wallhs:1 ringrow:1']] },
  ],
  [
    { name: 'Push + pull', blocks: [['Morning', 'diamond:3 lean:1'], ['Afternoon', 'single:3 knee:1'], ['Evening', 'ringrow:1 wallhs:1']] },
    { name: 'Pull + handstand', blocks: [['Morning (home)', 'assist:1 knee:2'], ['At work', 'pike:2 latraise:2'], ['Evening (home)', 'ringface:2']] },
    { name: 'Pull + skills + legs', blocks: [['Morning (home)', 'single:2'], ['At work', 'sissy:1 pike:2'], ['Evening (home)', 'wallhs:1 ringrow:1 split:1']] },
    { name: 'Pull + planche', blocks: [['Morning (home)', 'assist:1 lean:2'], ['At work', 'diamond:2 latraise:2'], ['Evening (home)', 'ringface:1 knee:1 plank:1']] },
    { name: 'Shoulders + pull', blocks: [['Morning', 'pike:2 latraise:1 lean:1'], ['Afternoon', 'single:2 neg:1'], ['Evening', 'wallhs:2 ringrow:1']] },
  ],
  [
    { name: 'Planche + pull', blocks: [['One session', 'lean:1 wallhs:1 single:3 ringrow:2 legraise:1']] },
    { name: 'Handstand + legs', blocks: [['Morning (home)', 'assist:1 ringface:1'], ['At work', 'diamond:2 latraise:1'], ['Evening (home)', 'wallhs:1 lean:1 shrimp:2']] },
    { name: 'Pull + pike', blocks: [['Morning (home)', 'single:2 legraise:2'], ['Evening (home)', 'epike:2 tuck:1 ringrow:1']] },
    { name: 'Handstand + rear delts', blocks: [['Morning (home)', 'assist:1 wallhs:1'], ['At work', 'diamond:2 latraise:2'], ['Evening (home)', 'ringface:2 shrimp:1']] },
    { name: 'Skills + pull', blocks: [['One session', 'epike:3 hsneg:1 tuck:1 single:2 lean:1']] },
  ],
  [
    { name: 'Handstand + pull', blocks: [['One session', 'wallhs:1 hsneg:2 single:2 ringrow:1 dragon:2']] },
    { name: 'Planche + abs', blocks: [['One session', 'tuck:2 lean:1 assist:1 diamond:2 legraise:2']] },
    { name: 'Pike + back', blocks: [['One session', 'epike:3 single:1 ringrow:2 latraise:2']] },
    { name: 'Skills + legs', blocks: [['One session', 'wallhs:1 tuck:1 assist:1 ringface:2 latraise:1 dragon:2']] },
    { name: 'Handstand + planche', blocks: [['One session', 'hsneg:1 epike:2 lean:1 single:2 diamond:2']] },
  ],
]
// meditation minutes, one value per 4-week block
export const MEDITATION = [2, 3, 4, 5, 5, 6, 7, 7, 8, 8, 9, 10]
export const FORMATS = ['Spread through the day', 'Two blocks on Mon/Fri, single sets on office days', 'One session Mon/Fri, two blocks Tue-Thu', 'One session every weekday, 30 minutes or less']

export const DEFAULT_SETTINGS = {
  age: 27, height_cm: 180, weight_kg: 77.5, goal_weight_kg: 72,
  targets: { kcal: 2150, protein: 125, fibre: 30, sugar: 90, satfat: 30, salt: 6,
    iron: 11, calcium: 950, potassium: 3500, folate: 330, b12: 4, zinc: 11, magnesium: 350, water_ml: 2500 },
  // 0 = not entered yet; copy the amounts from each packet in Settings
  supplements: [
    { id: 'b12', name: 'Vitamin B12', b12: 100 },
    { id: 'd3', name: 'Vitamin D3', vitd: 100 },
    { id: 'bcomplex', name: 'Boots B Complex', b6: 0, b12: 0, folate: 0 },
    { id: 'az', name: 'Boots A-Z', vitd: 0, b6: 0, b12: 0, zinc: 0, iron: 0 },
    { id: 'iron', name: 'Iron', iron: 0 },
    { id: 'zinc', name: 'Zinc', zinc: 0 },
  ],
}
export const SUPP_FIELDS = { vitd: 'Vit D µg', zinc: 'Zinc mg', iron: 'Iron mg', b6: 'B6 mg', b12: 'B12 µg', folate: 'Folate µg' }
// Daily supplement ceilings (HSE/EU). Iron 17 mg is Food Standards Scotland's "unlikely to harm" level.
export const SUPP_LIMITS = { vitd: 100, zinc: 25, b6: 10, iron: 17 }

const t = (a, b, c, d) => ({ 1: a, 2: b, 3: c, 4: d })
const H = (name, category, extra = {}) => ({ name, category, metric: null, targets: {}, start_season: 1, every_weeks: null, remind_days: null, ...extra })
export const DEFAULT_HABITS = [
  H('Sleep 8 hours', 'Recovery', { metric: 'sleep_hours', targets: t(7.5, 8, 8, 8) }),
  H('Nox', 'Recovery'), H('Brush teeth', 'Recovery'), H('SLS-free toothpaste', 'Recovery'),
  H('Supplements', 'Recovery'), H('Shower', 'Life'),
  H('Meditate', 'Mind', { metric: 'meditation_min', targets: t(2, 5, 7, 10) }),
  H('Quiet time', 'Mind'), H('Read comics', 'Mind'), H('Non-comic reading', 'Mind'), H('Positive action', 'Mind'),
  H('No check social media', 'Mind'), H('Something social', 'Mind'), H('Solo evening', 'Mind'),
  H('Walk', 'Body'), H('Step goal', 'Body', { metric: 'steps', targets: t(6000, 7000, 8000, 9000) }),
  H('Exercise', 'Body', { metric: 'training' }), H('Posture routine (5 min)', 'Body'),
  H('Morning daylight', 'Mind'), H('In bed by 11', 'Recovery'),
  H('Eat well', 'Food'), H('3 meals', 'Food'),
  H('Protein target', 'Food', { metric: 'protein', targets: t(100, 110, 120, 120) }),
  H('Drink water', 'Food', { metric: 'water_ml', targets: t(2000, 2250, 2500, 2500) }),
  H('No fizzy or energy drinks', 'Food', { start_season: 2 }), H('No sweets', 'Food', { start_season: 3 }),
  H('Comic work', 'Life'), H('Daily spending budget', 'Life'),
  // weekly or every few weeks: any day counts
  H('Face mask', 'Care', { every_weeks: 1 }), H('Hair mask', 'Care', { every_weeks: 1 }),
  H('Change bed sheets', 'Care', { every_weeks: 3 }), H('Haircut', 'Care', { every_weeks: 6, remind_days: 14 }),
]
