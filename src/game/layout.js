import { world } from '../input'
// Where things stand in the living room (x: -3..3, z: -2.5..2.5, y up).
export const SOFA = { x: 0.5, z: -0.2, w: 2.1, d: 0.95 }
export const SEAT = { x: 0.5, y: 1.12, z: -0.12, yaw: Math.PI }   // yaw PI = looking at the TV (south)
export const STAND = { x: 0.5, z: 0.68 }
export const TV = { x: 0.5, z: 2.42 }
export const TREE = { x: 2.2, z: -1.75 }
export const FIRE = { x: -1.2, z: -2.5 }
export const RADIO = { x: 2.72, y: 1.12, z: 1.75 }
export const KITCHEN_DOOR = { x: 3.0, z0: -0.5, z1: 0.5, h: 2.1 }

// Axis-aligned boxes the player can't walk through: [x0, x1, z0, z1]
export const OBSTACLES = [
  [-0.55, 1.55, -0.68, 0.28],   // sofa
  [-0.05, 1.05, 1.05, 1.65],     // coffee table
  [-0.4, 1.4, 2.0, 2.5],        // TV cabinet
  [-2.78, -1.85, -1.85, -0.9],  // armchair
  [1.55, 2.85, -2.4, -1.1],     // tree + presents
  [-2.0, -0.4, -2.5, -2.02],    // fireplace hearth
  [2.5, 3.0, 1.1, 2.3],         // radio cabinet
  [1.78, 2.04, -0.32, -0.08],   // floor lamp
]
export const PLAYER_R = 0.25

// Kitchen furniture (the kitchen is east of the living room, x 3.2..8.2)
OBSTACLES.push(
  [3.3, 8.2, -2.5, -1.8],       // fridge, cabinets and stove along the north wall
  [4.6, 6.8, 0.1, 1.1],         // cooking table
  [3.88, 4.32, 0.38, 0.82],     // chair (west)
  [7.08, 7.52, 0.38, 0.82],     // chair (east)
)

export function blocked(x, z) {
  for (const [x0, x1, z0, z1] of OBSTACLES) {
    if (x > x0 - PLAYER_R && x < x1 + PLAYER_R && z > z0 - PLAYER_R && z < z1 + PLAYER_R) return true
  }
  return false
}

// Where the player's centre may be: the living room, the kitchen, and (once the door is open) the doorway.
export function inside(x, z) {
  const living = x > -2.6 && x < 2.6 && z > -2.1 && z < 2.1
  const kitchen = x > 3.6 && x < 7.8 && z > -2.1 && z < 2.1
  const doorway = world.kitchenDoorOpen && x >= 2.5 && x <= 3.7 && Math.abs(z) < 0.26
  return living || kitchen || doorway
}
