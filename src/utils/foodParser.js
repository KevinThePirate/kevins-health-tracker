import Fuse from 'fuse.js'
import { FOODS, NUTRIENTS } from '../data/foods.js'
import legacy from '../data/food_lookup.json' with { type: 'json' }

const norm = s => s.toLowerCase().replace(/['’.]/g, '').replace(/&/g, 'and').replace(/\s+/g, ' ').trim()
const single = s => s.replace(/(ies)\b/g, 'y').replace(/([^s])s\b/g, '$1')
const RISK = [
  ['acidic', /tomato|lemon|lime|orange|grapefruit|pineapple|kiwi|strawberr|raspberr|vinegar|pickle|cola|coke|fizzy|wine|sour|salsa|ketchup/],
  ['spicy', /spicy|chilli|chili|curry|sriracha|tabasco|jalape|cayenne|wasabi|tandoori|peri peri|salsa/],
  ['salty', /crisps|tayto|pringles|doritos|salted|salt and/],
  ['rough', /crisps|tayto|doritos|popcorn|toast|cracker|crouton|corn chips/],
]
export const flagsFor = name => RISK.filter(([, re]) => re.test(name)).map(([f]) => f)

function buildIndex(custom) {
  const exact = new Map(), list = []
  const add = (food, label) => {
    const key = norm(label)
    if (exact.has(key)) return
    const entry = { key, food }
    exact.set(key, food); list.push(entry)
    if (!exact.has(single(key))) exact.set(single(key), food)
  }
  for (const f of [...custom, ...FOODS]) [f.name, ...(f.aliases || [])].forEach(a => add(f, a))
  for (const f of legacy) add({ name: f.name, kcal: f.calories, kcalOnly: true, flags: flagsFor(f.name) }, f.name)
  return { exact, fuse: new Fuse(list, { keys: ['key'], threshold: 0.25, includeScore: true, ignoreLocation: true }) }
}

let cache = { custom: null, index: null }
const indexFor = custom => {
  if (cache.custom !== custom) cache = { custom, index: buildIndex(custom) }
  return cache.index
}

// entries whose portion is several pieces: "3 scrambled eggs" means 3 eggs, not 3 portions
const PIECES = { 'scrambled eggs': 2, 'chicken nuggets': 6, 'fish fingers': 4, 'digestive biscuits': 2, 'rice cakes': 2,
  almonds: 25, walnuts: 7, strawberries: 8, grapes: 20, raspberries: 20, blueberries: 40, 'strawberry pencils': 5 }
const DRINK = /(^|\s)(tea|coffee|latte|water|milk|oat milk|juice|hot chocolate|shake)($| with honey| with milk)|^(can|bottle) of (coke|7up|fanta|monster|lucozade)|red bull/
const NOT_DRINK = /porridge|oats|cornflakes|granola|muesli|chocolate bar|dairy milk/

const WORDS = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, double: 2, half: 0.5 }

function match(text, { exact, fuse }) {
  const direct = exact.get(text) || exact.get(single(text))
  if (direct) return { food: direct, qty: 1 }
  let rest = text, qty = 1, grams = null, m
  if ((m = rest.match(/^(\d+(?:\.\d+)?)\s*(?:g|ml)\s+(?:of\s+)?(.+)$/))) { grams = +m[1]; rest = m[2] }
  else if ((m = rest.match(/^(\d+(?:\.\d+)?)\s*x?\s+(.+)$/))) { qty = +m[1]; rest = m[2] }
  else if ((m = rest.match(/^(a|an|one|two|three|four|five|six|double|half)\s+(?:an?\s+)?(.+)$/))) { qty = WORDS[m[1]]; rest = m[2] }
  rest = rest.replace(/^(slices? of|bowls? of|plates? of|portions? of|servings? of)\s+/, '')
  let food = exact.get(rest) || exact.get(single(rest))
  if (!food && rest.length > 3) {
    const hit = fuse.search(single(rest))[0]
    // guard against short names swallowing long phrases
    if (hit && Math.abs(hit.item.key.length - rest.length) <= Math.max(5, rest.length * 0.4)) food = hit.item.food
  }
  if (!food) return null
  if (grams) qty = food.grams ? grams / food.grams : 1
  else if (PIECES[food.name] && /^\d/.test(text) && !/ (bowls?|plates?|portions?|servings?) /.test(text)) qty /= PIECES[food.name]
  return { food, qty }
}

export function parseFood(raw, custom = NONE) {
  if (!raw?.trim()) return []
  const index = indexFor(custom)
  const out = []
  const push = (text, hit) => {
    const item = { name: text, matched_name: hit?.food.name ?? null, calories: null,
      flags: hit ? [...new Set([...(hit.food.flags || []), ...flagsFor(text)])] : flagsFor(text),
      kcalOnly: !!hit?.food.kcalOnly }
    if (hit) {
      for (const k of NUTRIENTS) if (hit.food[k] != null) item[k] = Math.round(hit.food[k] * hit.qty * 100) / 100
      item.calories = Math.round(item.kcal)
      if (DRINK.test(hit.food.name) && !NOT_DRINK.test(hit.food.name)) item.ml = Math.round((hit.food.grams || 250) * hit.qty)
    }
    item.ulcer_risk = item.flags.some(f => f !== 'sweets' && f !== 'fizzy')
    out.push(item)
  }
  const handle = text => {
    const hit = match(text, index)
    if (hit) return push(text, hit)
    // only split "x and y" / "x with y" when the whole phrase is unknown
    const parts = text.split(/\s+(?:and|with)\s+/)
    if (parts.length > 1) parts.forEach(handle)
    else push(text, null)
  }
  raw.split(/[,;+\n]/).map(norm).map(t => t.replace(/^(\d+) eggs? scrambled$/, '$1 scrambled eggs')).filter(Boolean).forEach(handle)
  return out
}
const NONE = []

export function totals(parsed) {
  const t = Object.fromEntries(NUTRIENTS.map(k => [k, 0]))
  for (const item of parsed) for (const k of NUTRIENTS) t[k] += item[k] || 0
  for (const k of NUTRIENTS) t[k] = Math.round(t[k] * 10) / 10
  t.kcal = Math.round(t.kcal)
  return t
}
