# Hubičkatour v Japonsku

A Czech-language original browser-based cartoon puzzle adventure.

Episode 1: Narita, máme problém! The five travellers must land, clear immigration, withdraw cash, obtain Suica cards, navigate age verification and reserve seats on two Skyliners before reuniting in Nippori and continuing through Tokyo to the lodging.

## Run locally

Open `dist/index.html` in a modern browser, or serve `dist/` with any static web server. The game has no build process, external dependencies or network requests. 

## Controls

- Click a traveller, or use keys 1–5, to switch characters.
- Click a scene hotspot to walk over and interact.
- Click the floor or use the arrow keys to walk.
- Enter interacts with the nearest hotspot.
- The sound button enables original generated sound effects.
- Restart replays the episode.

The airport and ticket machines are fictional cartoon approximations, not travel guidance. Prices and procedures are game mechanics.

## Source

- `dist/index.html`: game shell
- `dist/style.css`: responsive UI
- `dist/game.js`: original canvas animation, scene rendering, character controls and puzzles

## Woodblock edition

The four WebP illustrations are original AI-generated ukiyo-e-inspired scenery. The animated travellers, petals, trains and fireworks are drawn on the canvas. Honza reconstructs a shuffled map, Hugo repeats a five-note station chime (also shown visually), and the group solves seating clues. A missed departure restarts just the reservation round.

The music button starts or stops “Narita Sunrise”, an original synthesized instrumental in `dist/music.js`. The tempo increases during the reservation rush. All audio runs locally using Web Audio.

## Storm approach

Hold Left or A to run Tomáš aft and climb. Hold Right or D to run forward and descend. Release to centre him. The two sides of the canvas and the buttons also support touch. P pauses the flight. Avoid clouds and vortices. Three hits restart the storm. Once the runway appears, release around three game metres above it and aim for a descent of at most 3 m/s. A hard landing retries the approach.

Type `egg` to reveal the scene picker in the header. Picking a scene resets progress to that checkpoint. The icon remains visible until reload.

The new jet, cast and storm artwork are generated sprites and scenery. The flight movement, cabin animation, original storm music and tile connections are rendered locally.

## Cabin and comedy update

The 38-second storm has 39 approaching, vertically moving obstacles across
21 formations, including paired hazards with safe lanes and eight wind gusts. Tomáš stops running on landing. Click Vystoupit z letadla
to watch the family and the other passengers leave through the front door.
The new Japanese passenger sprite sheet is original generated artwork.

The ATM and Suica mistakes now play short, skippable animated comic cutaways
in `dist/comedy.js`; these do not withdraw money or buy unwanted tickets.
The Tokyo scene ends the episode with the five travellers reuniting, dancing,
fireworks, confetti and a victory fanfare (with sound enabled).

## Abu Dhabi prologue

The first screen is a fictional passport booth. Enter one of the game passwords:
`Honza`, `Eva`, `Tomas`, `Hugo`, or `Ema` (case-insensitive; Tomáš and
Emma also work). Only then does the main title appear. The choice lasts for the
whole episode, including retries and debug-scene jumps; restart chooses a new
route. All five characters remain playable.

- Honza: extra Japanese menu hints.
- Eva: 5,000 yen reserve and an ATM amount hint.
- Tomáš: faster aircraft weight-shift response.
- Hugo: faster walking and 70 rather than 55 seconds for the reservation rush.
- Ema: two route-map pieces already in their correct orientations.

This is a fictional gameplay password, **not website authentication**. The
typed text is not transmitted or saved. It does not restrict access to the
source code or protect private information.

## GitHub Pages

In the public GitHub repository, open **Settings → Pages**. Set **Source** to
**Deploy from a branch**, select branch **main**, folder **/(root)**, and Save.
The root `index.html` redirects to `dist/`, where the playable game and all
assets live. No build command or custom domain is required.

Once Pages finishes publishing, play at:
https://janhubicka.github.io/japan/

## Abu Dhabi boarding, takeoff and fair storm gates

The departure cinematic fills twelve forward-facing seats: the five family
members and seven other passengers. The captain walks to Tomáš and asks
“Mr. Tomáš, are you ready?” Press **Jsem připraven!** to answer; the captain
runs to the cockpit, the plane accelerates and lifts off to its own fanfare.
Then the storm controls become available. A storm retry does not repeat
boarding. The scene picker includes **Nástup a vzlet**.

The storm now has 21 timed formations with a rapid altitude slalom,
vertically drifting hazards, and wind gusts. The HUD warns of a gust and
its direction. Green rectangles mark the safe center altitude at impact;
start changing altitude while the formation approaches. The upper and lower
limits remain enforced.

A reproducible flight regression test runs the real physics engine for both
the ordinary and Tomáš steering profiles:

```sh
node tests/flight.cjs
```

It verifies the viable safe bands, a zero-hit full flight and soft landing,
ceiling enforcement, and failure on hard landing, timeout or no steering.


## Immigration and Suica update

Correct and incorrect immigration choices, drink orders, and Suica purchases
have original animated cutaways. At the two neighboring Suica machines, buy
four adult cards (including Hugo, 13) and one child card (Ema, 11) in either
order. Young Ema must discover the shutter; Honza opens it from the other
side, then Ema shows her own passport. The two purchases are separate;
verification only unlocks the child fare. The Japanese railway age rule is
based on [JR East's official Suica regulations](https://www.jreast.co.jp/e/pass/suica/regulations.pdf);
the shutter and Honza's role are fictional.

Run the purchase state regression with `node tests/suica.cjs`.

## Episode 2 – Cesta domů

After buying the Skyliner reservations, the two halves of the group travel in
two separate trains and reunite at Nippori. The dispatcher game follows actual
station connections: Narita Airport T1 → Nippori (Keisei Skyliner / Narita Sky
Access), Nippori → Nishi-Nippori → Tabata → Komagome → Sugamo (JR Yamanote),
and Sugamo → Nishi-Sugamo (Toei Mita). The map shows the entire Yamanote loop
and connected route portions, not a complete official subway diagram. Track
geometry, timetable, single-block occupancy, branches and manual control are
simplified **game mechanics**, not Japanese railway operating instructions.
Train 1 and train 2 have independent stop/continue controls; set switches
before departing, hold at red signals, and select STOP at the destination.
The two transfers are short, timed colored-arrow choices.

The night walk is a free-roaming isometric exploration game around
Nishi-Sugamo. Its road centre-lines come from six calculated walking routes
around the actual publicly listed address, Nishisugamo 1-36-10 (the shortest
graph route is about 435 m). This is a connected, partial street graph, not
a comprehensive map or a survey of storefronts. Buildings, shops, pedestrians,
and conversations are fictional gameplay scenery. Walk with WASD, arrows,
touch buttons or click a mapped street. Press E near a shop, local resident,
or doorway; M toggles the north-up map. Only Honza and Eva lead. Moving crowds
make Eva uncomfortable, requiring a pause or detour. The group must obtain a
beer for Tomáš (mood), food, and a juice for Ema (energy), then discover the
correct address; even when tired they can keep walking slowly. Ask residents
with different phrasings to get directions, or show the Japanese address.
The woodblock artwork opens and concludes the walk. The debug-scene picker
includes the night walk. Run `node tests/night.cjs` to validate connectivity,
distance, navigation, venue reachability, and collection objectives.

The sound button controls original music and sound effects. Station music
automatically goes silent during the entire chime puzzle (not the chime
itself); the other arrangements switch to clacking railway rhythms and a
dark night melody.

Official references for the route:
- [Keisei Skyliner route](https://www.keisei.co.jp/keisei/tetudou/skyliner/us/traffic/skyliner_1101.php)
- [Toei Sugamo (I-15)](https://www.kotsu.metro.tokyo.jp/eng/subway_stations/sugamo.html)
- [Toei Nishi-sugamo (I-16)](https://www.kotsu.metro.tokyo.jp/eng/subway_stations/nishi-sugamo.html)

Run `node tests/rail.cjs` to verify zero-conflict routes, wrong-switch and
occupied-block failures. `node tests/music.cjs` checks the background-music
mute/resume behavior with a mocked audio clock.

## Angry ATM: karate boss

Every incorrect ATM menu choice or amount triggers the fictional animated
ATM duel instead of the usual error cutaway. Eva or Tomáš (whoever is using
the ATM) must withstand five rounds of cartoon attacks. Wait until the timing
bar turns green (TEĎ), then choose **A** (dodge) or **S** (block), followed
by **J** (punch) or **K** (kick) when the vulnerable spot opens. The mobile
buttons provide the same controls. Mistimed or wrong actions cost stamina,
and losing allows a rematch. Winning returns to the original ATM prompt
without awarding cash, so the normal correct withdrawal remains necessary.
The Suica and passport comedy scenes are unchanged. Type `egg`, then choose
**Bankomat · finální boss** to test the scene directly.

Run `node tests/atm-boss.cjs` for duel timing, winning and losing,
and ATM menu/purchase regression tests.
