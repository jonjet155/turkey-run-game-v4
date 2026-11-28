# THE TURKEY HEIST — make.fun turkey-run-game-01

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/jonjet155/turkey-run-game-v4/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/jonjet155/turkey-run-game-v4/reward.svg)](https://make.fun/c/turkey-run-game-01)

Gus the turkey breaks out of the farm before Thanksgiving dinner. A 2D
canvas auto-runner with pseudo-3D depth — layered parallax, ground shadows,
perspective floors and real-looking skies — plain JavaScript, no engine, no
network, all art drawn in code, WebAudio sounds, bundled dramatic fonts.

## Play

- **SPACE / UP** — jump the fences, knives and hot pans
- **Hold DOWN** — hide in a haystack while the farmer searches (+250)
- **R** — restart after you are caught or escape

Outrun the farmer (patrol → suspicious `?` → chasing `!` with a vision
cone), grab corn (+100), pick up the gravy-boat shield, and beat the FEAST
CLOCK: **DINNER IN mm:ss**. Three stages — BARNYARD 0–400 m, KITCHEN
400–700 m, WOODS 700–1000 m — reach 1000 m and you are ESCAPED.

## Run it

Serve `game/` from any static server and open `game/index.html` in desktop
Chrome. No build step, no network request: every script, font and sound is
a file under `game/`.

Staged screenshots (used for the entry's own screenshots):

- `?shot=cover` — title screen
- `?shot=farm` — barnyard hide moment
- `?shot=kitchen` — kitchen oven + knife + shield
- `?shot=end` — escaped screen

## Hand in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to `/output` and writes `/output/dossier.json` with the vendored
`vendor/makefun-game.ts` library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.
