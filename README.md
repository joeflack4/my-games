# My games

Games by Joe Flack. The first two are short 16-bit style adventures made for family. They run in the browser on one shared engine, and each takes about 2 to 3 minutes.

**Play now: [jf4.dev/my-games](https://jf4.dev/my-games)** (the first visit after a quiet spell takes a few seconds longer)

| Game | Where | Built with |
|---|---|---|
| [Dr. Flack: Scalpel Ninja](#dr-flack-scalpel-ninja) | [Play in the browser](https://jf4.dev/dr-flack) | The engine in this repo |
| [Bentley Comes Home](#bentley-comes-home) | [Play in the browser](https://jf4.dev/bentley) | The engine in this repo |
| [Speech Craft](#speech-craft) | [Its own repo](https://github.com/joeflack4/speech-craft), Windows download | three.js, Node.js, Electron |
| [Speech Craft Minecraft mod](#speech-craft-minecraft-mod) | Not released yet | Fabric, Java |

## Dr. Flack: Scalpel Ninja

![Dr. Flack throws scalpels at germs, fights King Superbug and finishes the operation](docs/media/dr-flack.gif)

A late-night call from the hospital: germs are running wild and the whole team is missing. Dr. Flack jumps into his black Porsche, fights through the corridors with thrown scalpels, beats King Superbug, unties the team and gets to work in surgery. Coffee heals, and golden scalpels fly three at a time.

## Bentley Comes Home

![Bentley barks his way out of a cage, crosses the suburbs and calls in Pixie, the rocket pug](docs/media/bentley.gif)

Grandma leaves the front door open, and two dognappers in a van grab Bentley. Help him bark his way out of a cage and get home through suburbs full of cats, crows, raccoons and one angry goose. Collect bones to call in Pixie, the pug with a rocket on her back.

### Controls

| | Keyboard | Gamepad | Phone or tablet |
|---|---|---|---|
| Move | Arrow keys or A / D | D-pad or left stick | Arrow buttons |
| Jump | Z, Space or Up | A | JUMP |
| Throw or bark | X or J | X or B | THROW / BARK |
| Call Pixie | C or K | Y | PIXIE |
| Skip a cutscene | Enter | Start | |
| Sound on or off | M | | SOUND, bottom right |

There are no lives to run out of. You start again at the last checkpoint, and a boss keeps the damage you did.

## Speech Craft

![A castle rises in a meadow after a player asks Pip for one](docs/media/speech-craft.gif)

A voxel sandbox where you change the world by talking to Pip, a lantern-robot helper: "build a huge castle here". It has creative and survival modes, and friends on the same network can join.

- **Get it:** [code](https://github.com/joeflack4/speech-craft) and [Windows download](https://github.com/joeflack4/speech-craft/releases/latest/download/SpeechCraft-Setup.exe)
- **Built with:** TypeScript, three.js and Vite for the game, Node.js with Express and ws for the server, Electron for the Windows app, and whisper.cpp for speech recognition on your own computer. Its own small library turns what you say into one of a fixed list of actions.

## Speech Craft Minecraft mod

The same idea inside Minecraft: talk to Wisp, a small helper, in chat ("wisp, build me a small house here"), and "wisp, undo" takes it back. It is in development, so there is no download or picture yet.

- **Built with:** Java 21, Fabric and Gradle for Minecraft 1.21.1, plus a small TypeScript service that asks a language model to pick an action. The builders and the word-to-action library come from Speech Craft.

**NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.**

## The shared 2D engine

`engine/` is about 700 lines of TypeScript with no game framework underneath: just the browser's canvas and Web Audio, bundled by Vite. A new game brings its own art, songs and level, and gets the rest from here.

| File | What it gives a game |
|---|---|
| `core.ts` | 60 steps a second at 384x216, sharp scaling, keyboard, gamepad and touch input, pixel text, fades |
| `paint.ts` | A pixel painter. All art except the two dogs' portraits is drawn in code, then shaded and outlined the same way, so everything matches |
| `people.ts`, `dogs.ts` | One adjustable person and one adjustable dog, with every pose. A new character is one line of options |
| `level.ts` | Physics, camera, layered backgrounds, player, five ready-made enemy behaviours, pickups, checkpoints, boss bar |
| `story.ts` | Title screens, and cutscenes written as a simple list of steps |
| `audio.ts` | A small synthesizer. Songs are lines of text (chords and a tune); bass, drums and echo are filled in. 30 sound effects |

### Add a game

1. Copy `games/bentley/` and `bentley/` under a new name. The first holds the art, songs and level; the second is its web page.
2. Add the page to `vite.config.ts`, a card to `index.html`, and its address to `server/server.mjs`.
3. Look at your sprites at `/sheet.html?k=<name>` while `npm run dev` is running.
4. Run the test bot: `npm run playtest -- <name>`.

## Run it

Needs [Node.js](https://nodejs.org) 22 or newer.

```
npm ci
npm run dev        # http://localhost:5173
npm run build && npm start   # the production version, http://localhost:8080
npm test           # server tests, after a build
```

`npm run playtest -- dr-flack http://localhost:5173` has a bot play a whole game in a hidden Chrome and saves pictures in `out/`. `npm run gif -- dr-flack http://localhost:5173` records the GIF above (needs ffmpeg).

Each push to `main` runs the tests, has the bot finish both games, then deploys one small Google Cloud Run service that serves every game on its own path. The games store nothing and send nothing.

## Known gaps

Phone layouts were checked with emulated phones, not real ones, and there is no pause menu yet. Open questions are in [docs/questions.md](docs/questions.md), and the rest is in the [issues](https://github.com/joeflack4/my-games/issues).

## Issues

[Issues](https://github.com/joeflack4/my-games/issues). For Joe: the [board](https://jf4.dev/my-games-board), and the [private board](https://jf4.dev/my-games-private-board) with its [private repo](https://github.com/joeflack4/my-games-private) for security, accounts and hosting.
