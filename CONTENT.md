# Content packs

A content pack adds people and things to the galaxy without touching the game's code. Each pack is a folder of images plus one `pack.json` file. The game loads it at startup.

Dan's pack lives in `content/packs/dan/`. There's a working example in `content/packs/example/`: copy it and change it.

## Turning a pack on

Add the folder name to `content/packs/index.json`:

```json
["example", "dan"]
```

## pack.json

```json
{
  "name": "Dan's pack",
  "author": "Dan",
  "items": [ ... ],
  "cast": [ ... ]
}
```

### Items (trinkets for the cabin)

```json
{
  "id": "candle",
  "name": "Lamplighter candle",
  "image": "candle.png",
  "kind": "small",
  "price": 20,
  "sold_at": ["clh"],
  "colour": "#ffb347",
  "description": "Burns for exactly one tick."
}
```

| Field | Meaning |
|---|---|
| `id` | Short, unique within the pack, letters and numbers only |
| `name` | What the player sees |
| `image` | PNG in the same folder, transparent background |
| `kind` | Where it can go: `small` (bed, shelf, desk, floor), `floor` (floor or bed), `wall` (posters, plates), `ceil` (hangs from the ceiling), `flat` (rugs) |
| `price` | In credits. Trinkets are usually 6 to 70 |
| `sold_at` | Which station trinket stalls sell it (codes below) |
| `colour` | Optional. The dot that shows the item on the ship map |
| `description` | One line |

**Item art:** pixel art, 32×32 (64×64 for posters), transparent background, thick dark outline (#1e1c2a), flat colours. Draw it facing the viewer, standing on its bottom edge. The game scales it to fit the room.

### Cast (characters at station bars)

```json
{
  "id": "mags",
  "name": "Old Mags",
  "station": "vho",
  "portrait": "mags.png",
  "bio": "Retired belt miner. Drinks alone, hears everything.",
  "rumours_true": ["{raider} has been sitting dark in the belt for days."],
  "rumours_false": ["The belt's been quiet. Nobody's out there."]
}
```

- `portrait`: 64×64 pixel art, head and shoulders.
- `bio`: one or two lines, shown in the station terminal under "At the bar".
- When the player docks, a character from that station may pass on a rumour. They use `rumours_true` when raiders really are in the system, and `rumours_false` otherwise (or when they're wrong). `{raider}` is replaced with a real raider's name.
- A character's lines should sound like them. Two people at the same bar should not sound alike.

### Conversations (talking to a character)

Give a character a `talk` block and a **Talk to …** button appears under them at the bar. A conversation is a set of **nodes**. Each node is something the character says, plus up to six replies the player can pick. Old Mags in `content/packs/example/pack.json` has a full working one to copy from.

```json
"talk": {
  "start": "hello",
  "nodes": {
    "hello": {
      "say": "Sit down, you're blocking my light. What do you want?",
      "options": [
        { "text": "Anything moving out in the belt?", "go": "belt" },
        { "text": "Buy her a drink", "cost": 5, "go": "drink", "unless": "bought_drink" },
        { "text": "Ask about the tin robot", "go": "robot", "if": "bought_drink", "unless": "has_robot" },
        { "text": "Leave" }
      ]
    },
    "belt": {
      "say": "{raider}'s out there with the engines cold.",
      "say_quiet": "Quiet as a grave. Doesn't mean it'll stay that way.",
      "options": [ { "text": "Thanks, Mags.", "go": "hello" } ]
    },
    "drink": { "say": "Well. Manners.", "set": "bought_drink", "options": [ { "text": "Back to it", "go": "hello" } ] },
    "robot": {
      "say": "Take it, {ship}. It likes travelling.",
      "options": [ { "text": "Take the robot", "gift": "tinbot", "set": "has_robot", "log": "Old Mags gave me a tin robot.", "go": "hello" } ]
    }
  }
}
```

**A node** has:

- `say`: what the character says. Keep it to one to three sentences.
- `say_quiet` (optional): said instead of `say` when there are no raiders in this system. Use it whenever `say` mentions `{raider}`.
- `set` (optional): a flag (or a list of flags) switched on when the player reaches this node.
- `options`: the replies, in order.

**An option** has:

- `text`: what the player says or does.
- `go`: the node it leads to. Leave `go` out and choosing the option ends the conversation, so every conversation needs at least one way out.
- `cost` (optional): credits the player pays, for a drink or a bribe. The button greys out if they can't afford it.
- `if` / `unless` (optional): a flag, or a list of flags. The option only shows if those flags are on (`if`) or off (`unless`). This is how a character remembers you: what you bought, what you were told, what you've already been given.
- `raider` (optional): `true` shows the option only when a raider is in this system; `false` only when none is.
- `set` (optional): flags to switch on when the player picks this option.
- `gift` (optional): the `id` of one of **your own pack's** items. The player gets it in the crate in their bunk room. Use `unless` with a flag so it can only be given once.
- `log` (optional): a line written into the player's captain's log.

**Words that get filled in:** `{raider}` (a real raider in this system, or "nobody"), `{ship}` (the player's ship name), `{station}` and `{system}`.

**Flags** are just names you make up, like `bought_drink` or `asked_about_friend`. Each player has their own, they last all season, and your flags can't clash with another pack's.

**Rules of thumb**

- Good things should cost something: credits, or having done something first. A character shouldn't hand out a free trinket on the first line.
- Keep it short. Three to eight nodes is plenty for one character, and you can add more later.
- Conversations can't change game rules (prices, missions, combat). If you want one to do something it can't, add it to your `REQUESTS.md`.

## Station codes

| Code | Place | Who runs it | Feel |
|---|---|---|---|
| `hst` | Haldane Station | Haldane Authority | Orderly, rules, uniforms, bureaucrats |
| `hpl` | Haldane Prime | Haldane Authority | A planet port; families, markets |
| `vho` | Vey Hollow | Vey Free Cooperative | Miners, smugglers, loose law |
| `clh` | Lamp House | The Lamplighters | Engineers half-religious about the dying star |
| `cas` | Ashfield | The Lamplighters | Farming frontier, cut off when the lane dies |

## Lore so far

- **Orrin** is a dying star. Jump drives charge on its light. Each season it dims, and the outer lanes go dark.
- **Haldane Authority** holds the bright core. Lawful, patrolled, proud of its regulations.
- **Vey Free Cooperative** are belt miners. No police, no questions, ore and smuggling.
- **The Lamplighters** run Lamp House in Cinder Reach. They believe the light can be slowed, and take donations to try.
- **Raiders** ("Shrikes") hide dark in asteroid belts and ambush haulers.

Anything not written here is open. Lore ideas go in `content/packs/dan/LORE.md`.

## Ideas for a first pack

- One character for each station's bar (five portraits)
- A propaganda poster for each faction (as `wall` items)
- Three silly trinkets sold somewhere that suits them
