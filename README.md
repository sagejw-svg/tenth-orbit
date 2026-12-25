# The Tenth Orbit

A free, turn-based roguelike that runs in the browser. Your station burns up in ten orbits, and the parts you need to leave it are scattered through the past.

**Play it: https://dxedge.net/tenth-orbit/**

A copy also runs from this repository at https://sagejw-svg.github.io/tenth-orbit/

<p>
<img src="screenshot-title.png" width="280" alt="The title screen: pick a character and a kind of run">
<img src="screenshot.png" width="280" alt="Deck 1 of the station Kestrel, with two vent roaches closing in">
</p>

## What it is

- **Inspired by Dungeon Crawl Stone Soup.** Turn-based time and speed, auto-explore, stealth and awareness, hand-built rooms inside generated levels, and the same keys where it makes sense. It is a new game written for the browser, not a fork, and it contains no DCSS source code. The art is rearranged from the DCSS tiles.
- **Written by AI.** The code was written by Claude, directed and play-tested by a person. Bug reports are welcome.
- **Free.** No ads, no purchases, no sign-up. It works on a phone, with on-screen buttons, and on a desktop with a keyboard.
- **Hard on purpose.** It is tuned so that about one run in ten gets off the station.
- **Not everything wants you dead.** Some creatures ignore you, some help, and factions remember what you did in one past when you arrive in another.
- **The sound and music need work.** The effects and tracks are free CC0 recordings, and they are the weakest part of the game. Music is off until you turn it on in Settings. Suggestions for better ones are welcome.

There are four ways to play: Fixed (the same levels for everyone, every time), Shifting (new moons each run), Daily (one shared map a day) and Warrant (a shorter boss mode).

## The two copies

The game at [dxedge.net/tenth-orbit](https://dxedge.net/tenth-orbit/) has optional accounts and a shared run board. The copy served from this repository is the same game with those parts switched off, because GitHub Pages cannot run a server. It keeps your runs, codex and settings in your browser and sends nothing anywhere.

## Download and play offline

**[tenth-orbit.html](https://sagejw-svg.github.io/tenth-orbit/tenth-orbit.html)** is the whole game in one file, about 1 MB. Save it (right-click the link, then "Save link as"), then double-click it. It needs no internet connection and makes no network requests. It has the sound effects but not the music, and it keeps your runs in the browser you open it with.

On an iPhone or iPad, use the web links above instead: iOS does not run a saved HTML file.

The full game is one page, `index.html`, that loads five plain scripts, a stylesheet, one sheet of art, four font files and 33 sound files. That is about 13 MB in all, of which 12 MB is music. There is no build step for it and nothing is minified: the files here are the source. To run the full game yourself, download this repository and serve the folder with any static web server, for example `python3 -m http.server`.

## Development

The game is developed in the [dxedge](https://github.com/sagejw-svg/dxedge) repository, under `frontend/public/tenth-orbit/`, with its tests and balance bots in `frontend/test/`. This repository is rebuilt from it with `node tools/sync.mjs /path/to/dxedge`. That script also lists every difference between the two copies. `tools/single.mjs` then packs the single file.

## License and credits

The code is free software under the GNU General Public License, version 2 or later. See [LICENSE](LICENSE).

The art comes from the Dungeon Crawl Stone Soup tiles (CC0), the sound effects from Kenney's packs (CC0), the music from OpenGameArt (CC0), and the fonts are under the SIL Open Font License. The full list, with each track and its author, is in [NOTICE.txt](NOTICE.txt).
