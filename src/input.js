// Shared, mutable game state. Kept outside React so the render loop can
// read it every frame without causing re-renders.
export const world = {
  phase: 'idle',        // idle | arriving | free
  lightsOn: false,
  locked: false,        // desktop pointer lock
  isTouch: typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches,
  move: { x: 0, y: 0 },        // -1..1 (x = strafe, y = forward)
  look: { dx: 0, dy: 0 },      // accumulated rotation this frame (radians)
  keys: {},
  startArrival: null,   // set by <Player/>
  use: null,            // set by <Game/>
  paused: false,
  seated: false,
  kitchenDoorOpen: false,
  frontDoorOpen: false,
  tvCommand: null,      // set by <TVVideo/>: sends play/pause to the YouTube player
  px: 0, pz: 0,         // player position (x, z)
  openPanel: null,      // set by <App/>: opens 'card' or 'tv'
  stopVideo: null,      // set by <App/>: stops the YouTube video
  hasVideo: false,
  inKitchen: false,
  tvOn: false,
  radio: -1,            // -1 = off, otherwise song index
  pickPhoto: null,      // set by <App/>: opens the file picker
  toast: null,          // set by <App/>: shows a short message
  notify: null,         // set by <App/>: re-renders the HUD after an action
}
if (typeof window !== 'undefined') window.__world = world // handy for debugging in the browser console
