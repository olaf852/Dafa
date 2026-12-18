import { useSyncExternalStore } from 'react'

/* ------------------------------------------------------------------ *
 *  Everything about the cookie recipe lives here: where things are on
 *  the table, and what has been done so far. 3D parts, the HUD and the
 *  hotspots all read this store.
 * ------------------------------------------------------------------ */
export const K = { x0: 3.2, x1: 8.2, z0: -2.5, z1: 2.5, h: 2.8 }
export const TABLE = { x: 5.7, z: 0.6, w: 2.2, d: 1.0, top: 0.92 }
export const SPOTS = {
  flour: [4.85, 0.3], sugar: [5.15, 0.3], salt: [5.4, 0.3], butter: [5.75, 0.3], eggs: [6.15, 0.3], chocolate: [6.55, 0.3],
  bowl: [5.2, 0.72], dough: [5.9, 0.68], tray: [6.5, 0.8], mixer: [4.8, 0.68], pin: [4.85, 1.0],
  cream: [6.42, 0.98], glass: [6.68, 0.98], card: [6.68, 0.47],
}
export const PLATE_POS = { kitchen: [6.85, 0.9425, -2.15], coffee: [0.5, 0.452, 1.42] }
export const SHAPES = ['circle', 'star', 'heart', 'tree', 'man']
export const CUTTER_X = { circle: 5.15, star: 5.4, heart: 5.65, tree: 5.9, man: 6.15 }
export const CUTTER_Z = 1.0
export const INGREDIENTS = ['flour', 'sugar', 'salt', 'butter', 'eggs', 'chocolate']
export const MAX_COOKIES = 8
export const BAKE_SECONDS = 12
export const OVEN = { x: 5.85, y: 0.5, z: -1.98 }       // where the tray sits inside the oven
export const FRIDGE = { x: 3.7, y: 1.2, z: -1.74 }

const fresh = (milk = 0) => ({
  added: Object.fromEntries(INGREDIENTS.map((i) => [i, false])),
  mixing: false, mixed: false, rolling: false, rolled: false,
  cuts: [],            // [{ shape }]  shapes cut from the dough, in order
  lastCut: null,       // { shape, at } for the little stamping animation
  onTray: false, trayInOven: false,
  oven: 'idle',        // idle | baking | done
  bakeStart: 0, ovenDoor: false,
  baked: false, creamed: false, eaten: 0,
  plated: false, plateLoc: 'kitchen',   // kitchen | carried | coffee  (the plate is always there; 'plated' = cookies are on it)
  milk,                // 0..3 glass level
  milkEver: milk > 0,
  batch: 0,
})

let state = fresh()
let timers = []
const listeners = new Set()

export const store = {
  get: () => state,
  subscribe: (l) => { listeners.add(l); return () => listeners.delete(l) },
  set(patch) {
    state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) }
    listeners.forEach((l) => l())
  },
  later(fn, ms) { timers.push(setTimeout(fn, ms)) },
  reset() {
    timers.forEach(clearTimeout); timers = []
    const b = state.batch + 1
    state = { ...fresh(state.milk), batch: b }
    listeners.forEach((l) => l())
  },
}

export const useCookie = () => useSyncExternalStore(store.subscribe, store.get)

export const allAdded = (s) => INGREDIENTS.every((i) => s.added[i])
export const addedCount = (s) => INGREDIENTS.filter((i) => s.added[i]).length

// 0 add ingredients, 1 mix, 2 roll, 3 cut, 4 oven, 5 baking, 6 take out, 7 enjoy
export function currentStep(s) {
  if (!allAdded(s)) return 0
  if (!s.mixed) return 1
  if (!s.rolled) return 2
  if (!s.onTray) return 3
  if (s.oven === 'idle' && !s.baked) return 4
  if (s.oven === 'baking') return 5
  if (s.oven === 'done') return 6
  return 7
}

if (typeof window !== 'undefined') window.__cookieStore = store // debugging
