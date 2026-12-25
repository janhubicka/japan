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
side, then Ema shows her own passport. This triggers a fictional animated
interrogation minigame: as Honza, answer three Japanese prompts (1–3 or click),
manage the suspicious Suica machine's reactions and hit the green timing
window twice (Space or click) to stamp the form. Wrong answers and mistimed
stamps produce comic reactions, retry hints and forgiving timing windows.
Only after winning does the child's purchase unlock; it resumes at the
pending payment step, where Eva or Tomáš pays. Adult cards remain a separate
purchase, and either order works. The Japanese railway age rule is
based on [JR East's official Suica regulations](https://www.jreast.co.jp/e/pass/suica/regulations.pdf);
the shutter and Honza's role are fictional.

Run the purchase state regression with `node tests/suica.cjs` and the
interrogation and retry regression with `node tests/suica-check.cjs`.

## Episode 2 – Cesta domů

After buying the Skyliner reservations, the two halves of the group travel in
two separate trains and reunite at Nippori. The dispatcher game follows actual
station connections: Narita Airport T1 → Nippori (Keisei Skyliner / Narita Sky
Access), Nippori → Nishi-Nippori → Tabata → Komagome → Sugamo (JR Yamanote),
and Sugamo → Nishi-Sugamo (Toei Mita). The map shows the entire Yamanote loop
and selected corridors of fifteen operators/lines, including the Ginza, Marunouchi,
Hibiya, Chiyoda, Namboku, Tōzai, Hanzōmon, Yūrakuchō, Ōedo, Asakusa and
JR Chūō-Sōbu lines. Intermediate stops are omitted; transfer complexes and
route colors are schematic, not a complete official subway diagram. Track
geometry, timetable, single-block occupancy, branches and manual control are
simplified **game mechanics**, not Japanese railway operating instructions.
Train 1 and train 2 have independent stop/continue controls; set switches
directly on the map before departing, hold at red signals, and select STOP at the destination.
Other trains have independent timetables but react to shared switch overrides;
AUTO junctions can be left to the schedule or manually overridden. Waits,
wrong destinations, or emergency collisions reduce network reliability and
queue animated station-staff apologies. The simulation pauses during each
comedy cutaway, and the final reliability score rewards safe dispatch.
The two transfers are short, timed colored-arrow choices.

The night walk is a free-roaming isometric exploration game around
Nishi-Sugamo. Its road centre-lines come from six calculated walking routes
around the actual publicly listed address, Nishisugamo 1-36-10 (the shortest
graph route is about 435 m). This is a connected, partial street graph, not
a comprehensive map or a survey of storefronts. Buildings, shops, pedestrians,
and conversations are fictional gameplay scenery. Walk with WASD, arrows,
touch buttons or click a mapped street. The camera is zoomed 1.8× around the
characters. At first there is no minimap: look for a printed neighborhood map
near an information board on a side street, or ask a local resident where to
find one. Pick it up with E; only then can M open the north-up map and clicking
a street on it sets a route. Heavy rain, umbrellas, wet streets
and splashing puddles create a nighttime storm. Hold Shift to sprint, use Space
to dodge approaching cyclists and jump puddles, or pause so tired companions
can catch up and stamina recovers. Press E near a shop, local resident,
or doorway; M toggles the north-up map once collected. Only Honza and Eva lead. Dense moving
crowds make Eva uncomfortable, requiring a pause or detour. The group must obtain a
beer for Tomáš (mood), food, and a juice for Ema (energy), then discover the
correct address; even when tired they can keep walking slowly. Ask residents
with different phrasings to get directions, or show the Japanese address.
The woodblock artwork opens and concludes the walk. The debug-scene picker
includes the night walk. Run `node tests/night.cjs` to validate connectivity,
distance, navigation, venue reachability, and collection objectives. Run
`node tests/night-action.cjs` to validate camera coordinates, rainy street
hazards, stamina, dodging, and a complete simulated walk.

The sound button controls original music and sound effects. Station music
automatically goes silent during the entire chime puzzle (not the chime
itself); the other arrangements switch to clacking railway rhythms and a
dark night melody.

Official references for the route:
- [Tokyo Metro network map](https://www.tokyometro.jp/en/subwaymap/index.html)
- [Keisei Skyliner route](https://www.keisei.co.jp/keisei/tetudou/skyliner/us/traffic/skyliner_1101.php)
- [Toei Sugamo (I-15)](https://www.kotsu.metro.tokyo.jp/eng/subway_stations/sugamo.html)
- [Toei Nishi-sugamo (I-16)](https://www.kotsu.metro.tokyo.jp/eng/subway_stations/nishi-sugamo.html)

Run `node tests/rail.cjs` to verify all three perfect dispatch routes,
network topology, automatic routing, diversions, delays, emergency collisions,
and queued apology events. `node tests/music.cjs` checks the background-music
mute/resume behavior with a mocked audio clock.

## Angry ATM: Bitva o jeny (arcade fighter)

Correct ATM choices lead to the normal withdrawal of one ¥10,000 banknote.
The cash is credited once after the friendly dispensing animation. A wrong
choice first explains its Japanese meaning and plays the original comic gag,
then the machine throws a tantrum and launches a real-time side-view duel.
Skipping the comic still starts that duel, and resetting cancels it. Eva is
faster, Tomáš deals more damage. After the first defeat the frightened family
selects the next fighter: Honza is balanced, Hugo is a nimble jumper, and
Ema charges Kiai especially quickly. All five can fight (including a rematch
with the defeated fighter); each round starts afresh. **A/D** or arrow keys move, **W/Up** jumps,
**S/Down** crouches, **J** punches, **K** kicks, **L/Space** holds guard,
and **I** activates a charged Kiai special. **P/Esc** pauses and **Enter**
starts the selected round. After a loss, click a portrait button or press
**1–5** to choose the next fighter. Hold the movement or guard keys and press attack keys
to strike; the same controls work with touch. Attack at close range, jump
over coins, crouch under receipts, and block charges. The ATM can learn
to guard repeated attacks, so vary punches and kicks; build energy by
landing hits or blocking, then use a special attack. Below 45% HP the ATM
becomes enraged and attacks faster, visibly steaming, shouting and stomping. Win by exhausting its health before
65 seconds expire. After a short defeat animation, everyone trembles,
complains and sweats in an animated roster. Winning returns to the original
ATM customer (Eva or Tomáš) and menu without awarding money; only that
customer can withdraw the cash. Suica and passport scenes are unchanged.
The boss has its own generated arcade-karate soundtrack and ten recorded
sound cues: punch, kick, block, movement, charge, coins, receipt, Kiai, rage
and surrender. The existing sound switch enables both music and effects.
The airport soundtrack is suspended in the arena and resumes when the
player returns to the ATM; pause, mute and the scene-debug menu silence the
fight. Run `node tests/karate-audio.cjs` to test audio transitions.

Type `egg`, then choose **Bankomat · finální boss** to test the scene.

Run `node tests/atm-boss.cjs` to validate spatial combat, defense, AI and
the real ATM menu, all six original wrong-choice gags, transitions,
and normal cash collection. The tests simulate tactical play and button-mashing
over 30 deterministic seeds for each fighter and assert that variety and
defense make a real difference.

## Day two · Rjógoku and sumó

After the first-day reunion, choose **Druhý den · Rjógoku**. The family visits
the Edo-Tokyo Museum area and misses the morning sumó practice, so Honza
invents an alternative training session. The three original illustrated
backgrounds in the atlas are stylized fictional game scenery.

- **Chanko-nabe:** five cooks shout before tossing bowls into the room.
  Move with A/D, the arrow keys, or tap the floor; Space gives a short dash.
  Rival sumists compete to catch the flying bowls. Each catch adds elastic
  cartoon power and makes Honza visibly bigger.
- **Covered dishes:** wait until a lid lifts, then press Space before the rival.
  Candy and mochi add fictional power; broccoli and wasabi shrink the cartoon
  power meter. Let the rival take those. Reaction windows tighten and early
  presses briefly lock the action.
- **Sumó:** the ring is a real circular playfield, with sideways footwork and
  a timed shikiri/tachi-ai opening (pressing J before HAKKEYOI costs balance
  and stamina). WASD or arrows move in two dimensions. Hold J for continuous
  oshidashi pressure, never an instant punch. L lowers the stance and braces;
  move sideways while braced to escape the opponent's belt grip. K takes the
  mawashi during an opening. Pull back and then turn sideways to unbalance the
  opponent; when K lights up, attempt uwatenage. U hooks the opponent's leg for
  sotogake, but only if their balance and timing permit it. The opponent can
  counter, break a repeated hold, or exploit depleted stamina; three ranks
  use progressively tighter windows. Push with the belt held to win by
  yorikiri, or without it to win by oshidashi. The model animates a planted
  low stance, leg hooking, a turning belt throw and a fall, with depth-sorted
  wrestlers. I picks up nearby metal boots from Hugo. The fictional 55-second
  limit is an arcade rule, not a competition rule. A large Honza has more
  sustained pressure and resistance; the smaller Takanoyama-inspired Honza
  has faster techniques. Loss permits a rematch.

The size and power effects are whimsical arcade mechanics and not real
nutrition or sport advice. The boots and opponents are original fictional
game elements. Touch buttons are available throughout. Debug menu (type
\`egg\`) includes the museum, both restaurant puzzles, tournament, victory, and separate lean and giant Honza fight previews.

Run \`node tests/sumo.cjs\` to check bowl interception, food reactions, all
three possible wins, blind-rush loss, boot pickup, body morphs, fear,
size-dependent pressure, timing, circular ring-outs, repeat attacks, escapes
and both named techniques.

## Local party mode and gamepads

Select **Party 2P** before departure (the choice is remembered on the device). Solo mode keeps the AI-controlled opponents and original flight rules. Party is same-screen local play, not network multiplayer. Both players can navigate menus on standard-mapped USB/Bluetooth gamepads.

- **Flight:** Tomáš (A/D or first left stick) and Honza (J/L, arrows or second left stick) both move along the cabin. Aircraft pitch is proportional to their equal-weight mean position. Moving together gives full climb/descent authority; opposite positions cancel. Six storm double gates demand both pilots’ authority; one stationary pilot cannot navigate them in time. Keep the centre of mass near the middle for a soft landing. Independent touch controls work too.
- **ATM:** P1 controls the traveller (WASD, Q punch, E kick, R guard, C Kiai); P2 controls the ATM (J/L or arrows to move; U stamp, O charge, P coins, H guard, N receipt, M slam). Retain correct cash withdrawal and the original wrong-choice animation. After a loss choose a new fighter or return to the ATM.
- **Sumo:** P1 WASD, Q drive, E mawashi/throw, F trip, R brace, C boots. P2 IJKL (or arrows), U drive, O mawashi/throw, P trip, H brace. Three rounds count both players' wins. Both wrestlers move around the dohyo, use stance and leverage, and can win by ring-out or a legitimate game technique.
- **Gamepad:** D-pad/stick navigation; A confirms; B backs out; LB/RB select character; Start opens help/pauses; View/Select opens debug scenes after the passport challenge. Onscreen keyboard supports entering the existing game passphrase. Train switches use direct spatial focus; walking uses the stick. The first and second connected standard pads are assigned P1/P2. Some browsers require an initial click/key gesture before exposing pads or enabling audio.
- **Audio:** original instrumental tracks for chanko/food (restaurant) and sumo (fight), with looped MP3 assets under `dist/music/`. Music is optional and uses the existing sound toggle.

Run `node tests/party-flight.cjs` for the six double-gate authority bounds, a clean two-pilot flight, and failed one-pilot flights. Run `node tests/party.cjs` for equal pitch authority, controller mapping, human ATM and sumo opponents, and both outcomes. Existing solo tests remain applicable.

Party keyboard clusters are intentionally disjoint and work on compact Czech ThinkPad QWERTZ layouts without a numpad: P1 WASD/QERFCV, P2 IJKL/UOPHNM. Q/U confirm menus; F/P go back. Both players share puzzle navigation. Arena art uses a 2.5D fixed-length articulated rig with ground-aligned feet and depth-sorted complete fighters (including their arms and belts).
