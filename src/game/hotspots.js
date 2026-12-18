import * as THREE from 'three'
import { world } from '../input'
import { SWITCH_POS } from './Room'
import { TREE, SEAT, RADIO, TV, KITCHEN_DOOR } from './layout'
import { switchClick, startRadio, stopRadio, SONGS, doorOpen, doorClose, pop, mixerBuzz, rollSwish, stamp, ovenClunk, sizzle, ding, crunch, pour, gulp, creamSpray } from '../audio'
import { store, PLATE_POS, SPOTS, SHAPES, CUTTER_X, CUTTER_Z, INGREDIENTS, OVEN, FRIDGE, MAX_COOKIES, BAKE_SECONDS, allAdded } from './kitchenStore'

const v = (x, y, z) => new THREE.Vector3(x, y, z)
const lit = () => world.lightsOn

// Everything the player can look at and use.
//  pos       where the "target" sits in the room
//  maxDist   how close you must be
//  enabled   when it can be used
//  always    shown even when you're not aiming at it (e.g. "stand up" while seated)
//  label     text key or function(t) for the button
export const HOTSPOTS = [
  {
    id: 'switch', pos: SWITCH_POS, maxDist: 3.4,
    enabled: () => !lit() && !world.seated,
    label: (t) => t.useSwitch,
    action: () => { world.lightsOn = true; switchClick() },
  },
  {
    id: 'sit', pos: v(SEAT.x, 0.7, SEAT.z), maxDist: 3.2,
    enabled: () => lit() && !world.seated,
    label: (t) => t.sit,
    action: () => { world.seated = true },
  },
  {
    id: 'stand', pos: v(SEAT.x, 0.7, SEAT.z), maxDist: 99, always: true,
    enabled: () => world.seated,
    label: (t) => t.stand,
    action: () => { world.seated = false },
  },
  {
    id: 'tv', pos: v(TV.x, 1.25, TV.z), maxDist: 6,
    enabled: () => lit(),
    label: (t) => (world.tvOn ? t.tvControl : t.tvOn),
    action: () => { if (!world.tvOn) { world.tvOn = true; switchClick() } world.openPanel?.('tv') },
  },
  {
    id: 'radio', pos: v(RADIO.x, 0.95, RADIO.z), maxDist: 3.6,
    enabled: () => lit() && !world.seated,
    label: (t) => (world.radio < 0 ? t.radioPlay : world.radio >= SONGS.length - 1 ? t.radioOff : t.radioNext),
    action: (t) => {
      if (world.radio >= SONGS.length - 1) { world.radio = -1; stopRadio(); return }
      world.radio += 1
      const name = startRadio(world.radio)
      world.toast?.(t.nowPlaying(name))
    },
  },
  {
    id: 'tree', pos: v(TREE.x, 1.3, TREE.z), maxDist: 4.2,
    enabled: () => lit() && !world.seated,
    label: (t) => t.hangPhoto,
    action: () => { world.pickPhoto?.() },
  },
  {
    id: 'front_door', pos: v(-3.0, 1.1, 0.5), maxDist: 4.6, minAlign: 0.95,
    enabled: () => lit() && !world.seated,
    label: (t) => (world.frontDoorOpen ? t.closeHouse : t.openHouse),
    action: () => {
      if (world.frontDoorOpen) { world.frontDoorOpen = false; doorClose() } else { world.frontDoorOpen = true; doorOpen() }
    },
  },
  {
    id: 'door', pos: v(3.1, 1.15, 0), maxDist: 4.4, minAlign: 0.95,
    // you can't close the door while standing in the doorway
    enabled: () => lit() && !world.seated && (!world.kitchenDoorOpen || Math.abs(world.px - 3.1) > 0.9),
    label: (t) => (world.kitchenDoorOpen ? t.closeKitchen : t.openKitchen),
    action: () => {
      if (world.kitchenDoorOpen) { world.kitchenDoorOpen = false; doorClose() } else { world.kitchenDoorOpen = true; doorOpen() }
    },
  },
  ...kitchenHotspots(),
]

export const byId = (id) => HOTSPOTS.find((h) => h.id === id)

/* ------------------------------------------------------------------ *
 *  Cookie recipe hotspots (kitchen)
 * ------------------------------------------------------------------ */
function kitchenHotspots() {
  const S = () => store.get()
  const inK = () => lit() && world.inKitchen && !world.seated
  const table = (id, x, y, z, extra) => ({ id, pos: v(x, y, z), maxDist: 2.8, minAlign: 0.985, ...extra })
  const list = []

  for (const id of INGREDIENTS) {
    list.push(table('ck_' + id, SPOTS[id][0], 1.0, SPOTS[id][1], {
      enabled: () => inK() && !S().added[id],
      label: (t) => t.add(t.ing[id]),
      action: () => { store.set((s) => ({ added: { ...s.added, [id]: true } })); pop() },
    }))
  }

  list.push(table('ck_mix', SPOTS.bowl[0], 1.0, SPOTS.bowl[1], {
    minAlign: 0.97,
    enabled: () => inK() && allAdded(S()) && !S().mixed && !S().mixing,
    label: (t) => t.mix,
    action: () => {
      store.set({ mixing: true }); mixerBuzz(3)
      store.later(() => store.set({ mixing: false, mixed: true }), 3000)
    },
  }))

  list.push(table('ck_roll', SPOTS.dough[0], 0.95, SPOTS.dough[1], {
    minAlign: 0.96,
    enabled: () => inK() && S().mixed && !S().rolled && !S().rolling,
    label: (t) => t.roll,
    action: () => {
      store.set({ rolling: true }); rollSwish(2.2)
      store.later(() => store.set({ rolling: false, rolled: true }), 2200)
    },
  }))

  for (const shape of SHAPES) {
    list.push(table('ck_cut_' + shape, CUTTER_X[shape], 0.97, CUTTER_Z, {
      enabled: () => inK() && S().rolled && !S().onTray && S().cuts.length < MAX_COOKIES,
      label: (t) => t.cutShape(t.shapes[shape]),
      action: () => {
        const at = performance.now()
        store.set((s) => ({ cuts: [...s.cuts, { shape, at }], lastCut: { shape, at } }))
        stamp()
      },
    }))
  }

  list.push(table('ck_tray', SPOTS.tray[0], 0.97, SPOTS.tray[1], {
    minAlign: 0.97,
    enabled: () => inK() && S().rolled && S().cuts.length >= 1 && !S().onTray,
    label: (t) => t.toTray,
    action: () => { store.set({ onTray: true }); pop() },
  }))

  list.push({
    id: 'ck_oven_in', pos: v(OVEN.x, 0.4, -1.78), maxDist: 4.2, minAlign: 0.96,
    enabled: () => inK() && S().onTray && !S().trayInOven && S().oven === 'idle' && !S().baked,
    label: (t) => t.ovenIn,
    action: (t) => {
      store.set({ trayInOven: true, ovenDoor: true, oven: 'baking', bakeStart: performance.now() })
      ovenClunk()
      store.later(() => { store.set({ ovenDoor: false }); ovenClunk(); sizzle(BAKE_SECONDS - 1.5) }, 1500)
      store.later(() => { store.set({ oven: 'done' }); ding(); world.toast?.(world.t.cookiesReady) }, BAKE_SECONDS * 1000)
    },
  })

  list.push({
    id: 'ck_oven_out', pos: v(OVEN.x, 0.4, -1.78), maxDist: 4.2, minAlign: 0.96,
    enabled: () => inK() && S().oven === 'done',
    label: (t) => t.ovenOut,
    action: () => {
      store.set({ ovenDoor: true }); ovenClunk()
      store.later(() => store.set({ trayInOven: false, oven: 'idle', baked: true }), 700)
      store.later(() => store.set({ ovenDoor: false }), 2400)
    },
  })

  list.push(table('ck_cream', SPOTS.cream[0], 1.0, SPOTS.cream[1], {
    enabled: () => inK() && S().baked && S().onTray && !S().trayInOven && !S().creamed,
    label: (t) => t.cream,
    action: () => { store.set({ creamed: true }); creamSpray() },
  }))

  const eatOne = () => {
    const left = S().cuts.length - S().eaten - 1
    store.set((s) => ({ eaten: s.eaten + 1 })); crunch()
    if (left <= 0) world.toast?.(world.t.allEaten)
  }
  const platePos = () => { const [x, y, z] = PLATE_POS[S().plateLoc] || PLATE_POS.kitchen; return v(x, y + 0.08, z) }
  const trayPos = () => v(SPOTS.tray[0], 0.97, SPOTS.tray[1])
  const cookiesLeft = () => S().eaten < S().cuts.length

  list.push(table('ck_eat', SPOTS.tray[0], 0.97, SPOTS.tray[1], {
    minAlign: 0.97,
    enabled: () => inK() && S().baked && !S().plated && !S().trayInOven && cookiesLeft(),
    label: (t) => t.eat,
    action: eatOne,
  }))

  list.push(table('ck_plate', SPOTS.tray[0], 0.97, SPOTS.tray[1], {
    minAlign: 0.97,
    enabled: () => inK() && S().baked && S().onTray && !S().plated && !S().trayInOven && cookiesLeft(),
    label: (t) => t.toPlate,
    action: () => { store.set({ plated: true, plateLoc: 'kitchen' }); pop() },
  }))

  list.push({
    id: 'ck_plate_at', pos: v(0, 0, 0), getPos: platePos, maxDist: 4.6, minAlign: 0.96,
    enabled: () => inK() && S().baked && S().onTray && !S().plated && !S().trayInOven && cookiesLeft(),
    label: (t) => t.toPlate,
    action: () => { store.set({ plated: true, plateLoc: 'kitchen' }); pop() },
  })

  list.push({
    id: 'ck_pickup', pos: v(0, 0, 0), getPos: platePos, maxDist: 4.6, minAlign: 0.96,
    enabled: () => inK() && S().plated && S().plateLoc === 'kitchen' && cookiesLeft(),
    label: (t) => t.pickPlate,
    action: () => { store.set({ plateLoc: 'carried' }); pop(); world.toast?.(world.t.carryHint) },
  })

  list.push({
    id: 'put_coffee', pos: v(0.5, 0.55, 1.42), maxDist: 3.8, minAlign: 0.96,
    enabled: () => lit() && S().plateLoc === 'carried' && !world.inKitchen,
    label: (t) => t.putPlate,
    action: () => { store.set({ plateLoc: 'coffee' }); pop() },
  })

  list.push({
    id: 'put_kitchen', pos: v(6.85, 1.05, -2.15), maxDist: 4.6, minAlign: 0.96,
    enabled: () => inK() && S().plateLoc === 'carried',
    label: (t) => t.putPlateBack,
    action: () => { store.set({ plateLoc: 'kitchen' }); pop() },
  })

  list.push({
    id: 'eat_plate', pos: v(0, 0, 0), getPos: platePos, maxDist: 4.4, minAlign: 0.97,
    enabled: () => {
      const s = S()
      return s.plated && cookiesLeft() && ((s.plateLoc === 'kitchen' && inK()) || (s.plateLoc === 'coffee' && lit() && !world.inKitchen))
    },
    label: (t) => t.eat,
    action: eatOne,
  })

  list.push({
    id: 'ck_reset', pos: v(0, 0, 0), getPos: () => (S().plated ? platePos() : trayPos()), maxDist: 3.4, minAlign: 0.96,
    enabled: () => lit() && S().baked && S().cuts.length > 0 && S().eaten >= S().cuts.length && S().plateLoc !== 'carried',
    label: (t) => t.bakeAgain,
    action: () => { store.reset(); pop() },
  })

  list.push(table('ck_card', SPOTS.card[0], 0.99, SPOTS.card[1], {
    maxDist: 3.0,
    enabled: () => inK(),
    label: (t) => t.readCard,
    action: () => { world.openPanel?.('card') },
  }))

  list.push({
    id: 'ck_milk', pos: v(FRIDGE.x, FRIDGE.y, FRIDGE.z), maxDist: 3.5, minAlign: 0.95,
    enabled: () => inK() && S().milk === 0,
    label: (t) => t.milkPour,
    action: () => { store.set({ milk: 3, milkEver: true }); pour() },
  })

  list.push(table('ck_drink', SPOTS.glass[0], 1.0, SPOTS.glass[1], {
    enabled: () => inK() && S().milk > 0,
    label: (t) => t.milkDrink,
    action: () => { store.set((s) => ({ milk: s.milk - 1 })); gulp() },
  }))

  return list
}
if (typeof window !== 'undefined') window.__hotspots = HOTSPOTS // debugging
