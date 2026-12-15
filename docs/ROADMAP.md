# Roadmap

## Done (single-player slice)

- Three systems, four goods, a supply-and-demand economy, contracts, rumours
- Sensors and signatures, running dark, active pings, ambushes
- Turn-based combat: secret orders, range bands, engine contests, 2d6 dice, missiles, jettison
- The dying light: lanes close, the Lamplighters take donations, scoring at season end
- A walkable ship with five painted rooms and live controls in the paintings
- Real-time heat, breakers, venting, the reactor hum, 45-second battle rounds
- A decoratable cabin with trinkets and keepsakes
- Hull modules on six hardpoints, shipyards, a pixel exterior with paint
- Content packs (characters and trinkets) for Dan

## Season 1 — two players: Dave and Dan

1. **Server.** A small web service that holds the shared galaxy. Each player gets their own private link. Neither can see the other's orders before the tick.
2. **Shared ticks.** The galaxy advances when both players have committed, or at a deadline, whichever comes first. Missed orders mean the ship holds position.
3. **Two ships, one galaxy.** Each player sees the other only as a sensor contact: identified, faint, or nothing. Battles between players use the same rules, with real-time rounds when both are online and the deadline when not.
4. **Hosting:** a subdomain of ailoveit.eu (for example `space.ailoveit.eu`) on Render, like The Long Campaign.
5. **Play a season.** Fix what hurts.

## Season 2 — four players and Claude

- Add Alan and Liam
- Faction models: Gemini (Haldane), DeepSeek (Vey), Qwen (Lamplighters) write bulletins and pick moves from a fixed menu. Their prompts and replies are logged publicly at season's end.
- A scheduled Claude player, under the same rules and with the same information as everyone else

## Later

- Ship editor: rearrange rooms, buy new ones
- More systems and a longer season arc
- More modules; component upgrades shown in the rooms
- Visiting each other's ships when docked together
