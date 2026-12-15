# Orrin — briefing for any Claude working on this repo

Read this first. It replaces the conversation the game was designed in.

## What the game is

A turn-based space trading and combat game played from inside a small ship, KITE (a Tern-class hauler). An 80-tick season runs while Orrin, the star every jump drive feeds on, slowly dies. The player trades between three systems (Haldane, Vey, Cinder Reach), hides from or hunts raiders on sensors, and fights with power allocation, range bands and 2d6 dice. They walk between five painted rooms to work the ship. The design leans on Objects in Space (consoles, stealth, heat) and Elite (trading, economy).

**Who it's for:** Dave and his son Dan first. Later Dave's brother Alan, his friend Liam, and a Claude player, in one shared galaxy.

## Who works on what

- **Dave's Claude:** the engine. That's game rules, combat, economy, rooms, multiplayer and the server.
- **Dan (with his Claude):** content packs in `content/packs/dan/`, meaning characters, trinkets, posters and lore. See `CONTENT.md`. Dan's Claude should not edit `js/` files. If a pack needs something the engine can't do, write it down in `content/packs/dan/REQUESTS.md` instead.
- Work on a branch, never on `main`. Dave merges.

## Running it

No build step. Plain HTML, CSS and JavaScript.

```
python3 -m http.server 8000
# open http://localhost:8000
```

**Online (two players):** `PLAYERS="dave:KITE:<token>,dan:<SHIP>:<token>" npm start`, then each player opens `/?p=<their token>`. Tokens are at least 16 characters and live only in the host's environment. Never commit them; this repo is public. Optional: `STATE_FILE` (default `data/state.json`), `DEADLINE_HOURS` (default 12), `PORT`.

Opening `index.html` straight from disk half-works: the painted rooms need a web server, because their screen masks read image pixels.

## File map

| File | What's in it |
|---|---|
| `js/engine.js` | Data (systems, goods, ships), state `G`, combat, NPC AI, movement, the world tick `advance()`, save/load, trading |
| `js/ui.js` | Header, station terminal, battle display, jump map, season end, sensors, power levers, helm, comms, nav plot, viewscreen |
| `js/ship.js` | Top-down ship map, walking between rooms, real-time heat and breakers, battle timer, audio, room consoles (`rConsole`) |
| `js/home.js` | Cabin decorating: trinkets (`ITEMS`), shops (`SHOP`), placing and dragging, item drawings |
| `js/rooms.js` | Painted rooms: cabin, bridge, reactor, sensor room, cargo bay, zoom views, ship sprites |
| `js/mods.js` | Hull modules, shipyards, pixel exterior with paint |
| `js/main.js` | Input handlers, help text, startup |
| `js/content.js` | Loads content packs |
| `js/net.js` | Online client: polls `/api/view`, sends commits, actions and cabin edits |
| `server/server.js` | Node server, no dependencies. Runs the engine in a `vm` sandbox, serves files and the API |
| `server/world.js` | Shared galaxy: players, views, commits, ticks, deadline |
| `css/style.css` | All styles |
| `assets/` | Room paintings, hull, ship sprite atlas (ships are CC0, by Wisedawn) |

Scripts are classic scripts sharing globals, and the load order in `index.html` matters. Most cross-file calls happen at runtime, so the order mostly affects startup.

## How the game runs

- **One state object, `G`**, saved to localStorage under `orrin-slice1-v1`. When you add a field, give it a default in `newGame()` and a migration where old saves load (see `homeInit()` and `modInit()`). Never break old saves.
- **Turns:** `advance()` runs one tick: battles resolve, the player and NPCs move, the economy drifts, things spawn, the light dims, lanes close.
- **Real time:** `frame()` runs every animation frame and handles heat, walking, the battle timer, the hum and every canvas.
- **UI:** `render()` rebuilds the header, room buttons, the current room's console and the HUD. Console HTML is regenerated on every render, so don't keep state in the DOM.
- **Test hook:** `window.__orrin` exposes `G`, `advance`, `newGame`, `render` and `setStill`.

## Multiplayer (how the engine shares one galaxy)

- Per-player fields (`PF` in engine.js: credits, order, heat, home, feed and so on) live in `G.players[id]` on the server. `withPlayer(id, fn)` swaps them onto `G` while `fn` runs, so most engine code still reads `G.credits` and `you()`.
- `CUR` is the player being run. `PL(id)` gets any player's data. In single-player `CUR` is `'you'` and `PL` returns `G`.
- The server's view maps the player's own ship id to `'you'`, so the client UI doesn't know it is online. Every player action goes through `doAct()` with the names in `ACTS`; the server validates it. Add new actions there, not as direct state edits in `main.js`.
- The galaxy ticks when every player has committed (players in battle count as ready), or at the deadline. A battle with humans in it resolves a round when all of them commit, or at the deadline.
- Players can fight each other under the same rules as raiders (crimes, bounties, Wardens).

## Painted rooms (how to add one)

Each room is a 1024×1024 pixel-art painting with live layers on top:

1. Save the painting to `assets/`.
2. On load, build a **mask** of the painting's dark screen pixels inside chosen rectangles. Content drawn on the screens is clipped to the mask, so furniture in front (like the bridge chair) stays in front.
3. Draw live content into a 512 or 256 offscreen buffer and scale it up with smoothing off. That keeps it chunky and pixel-matched.
4. Hit-test in 1024 image coordinates (`bxy()`), show a hover label, and wire the click to the real game action.
5. Add the canvas to that room's case in `rConsole()` and its draw call in `frame()`.

## Art style (keep every image consistent)

Use the bridge painting as the style reference when generating. Template:

```
Flat clean pixel art, interior of a small cargo starship, light grey-blue walls with teal trim, bright white ceiling strip lights, thick dark outlines, viewed through an open doorway frame at standing eye height, one-point perspective, square composition. [ROOM CONTENTS, naming each object and where it goes]
```

Negative prompt:

```
people, characters, text, letters, numbers, labels, signs, logos, writing on screens, plants, posters, extra furniture, planets, nebula, blur, photorealistic, 3D render, fisheye
```

Ask for **blank dark screens**, because the game draws onto them. Name every object, or the generator fills the gaps with nonsense.

## Rules of thumb

- Every module, item and choice should have a cost alongside its benefit. Don't add anything that's simply better.
- Show state in the world, not just in numbers: crates in the racks, glow on the core, fins that heat up.
- Before committing: start a new game, play ten ticks, enter a fight, visit every room, and check the console for errors. If you touched the engine, also run the server with two test tokens and play a few ticks in two browser tabs.

## Roadmap

See `docs/ROADMAP.md`.
