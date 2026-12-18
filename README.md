# Cozy Cookies 🍪🎄

Christmas cookie-baking game. React + three.js (react-three-fiber), first-person, desktop + mobile.

## Run it
```bash
npm install
npm run dev        # opens on http://localhost:5173 (also reachable from your phone on the same Wi-Fi)
npm run build      # production build in /dist
```

## Controls
- Desktop: click the screen to lock the mouse, W A S D to walk, mouse to look, E (or click) to interact.
- Mobile: left thumb = joystick, drag anywhere else to look, tap the button that appears to interact.

## What's in this version
- Registration (name, age, Arabic / English), black story screen, door opening, dark room, light switch
- Living room: fireplace, tree (hang your own photos as Polaroids), sofa, TV, radio, lamp, decorations
- Kitchen (red / green / checkered floor): open **and close** the kitchen door from either side
- The cookie recipe, step by step (look at an item and press E / tap the button):
  add ingredients, mix, roll, cut shapes, tray, oven (12 s), take out, decorate with cream
- **Plate**: an empty plate waits on the kitchen counter. Put the cookies on it, pick it up, carry it to the living room,
  put it on the coffee table and eat the cookies sitting on the sofa
- **Card**: a greeting card on the kitchen table with a message from Ilaf
- **TV + YouTube**: look at the TV, paste a YouTube link in the remote panel, and the video plays on the 3D TV screen
  (pause / resume / turn off from the same panel)
- Both doors (kitchen and front door) can be opened and closed
- Furniture collision, footsteps and many synthesised sounds

## Edit the card message
Open `src/i18n.js` and change `cardMessage` and `cardSign` (Arabic block and English block).

## Where things live
- `src/i18n.js`          all texts (AR/EN)
- `src/audio.js`         sound effects (Web Audio). Put real MP3s in `public/audio` and use `playFile()`
- `src/game/Room.jsx`    the living room geometry and lights
- `src/game/hotspots.js` list of interactive things (`HOTSPOTS`): add new ones here
- `src/game/Game.jsx`    scene setup and the aiming logic
- `src/game/layout.js`   where furniture stands + collision boxes + walkable areas
- `src/game/kitchenStore.js`  the recipe state, table positions, baking time (`BAKE_SECONDS`)
- `src/game/KitchenRoom.jsx`, `CookieGame.jsx`, `Plate.jsx`, `shapes.js`  the kitchen, the recipe objects and the plate
- `src/ui/Panels.jsx`    the card and the TV remote panels
- `src/game/TVVideo.jsx` puts the YouTube player on the 3D TV (HTML layer behind a transparent canvas)
- `src/game/Furniture.jsx`, `Fireplace.jsx`, `Tree.jsx`, `Lights.jsx`  the room's objects
- `src/game/Player.jsx`  first-person movement, arrival sequence
- `public/models`        drop free GLB models here later (Poly Pizza, Sketchfab, Quaternius...)

## Debug helpers (browser console)
- `__world.lightsOn = true`, `__world.teleport = { x, z, yaw }`, `__gl.info` (draw calls)
