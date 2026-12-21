# Hubičkatour v Japonsku

A Czech-language original browser-based cartoon puzzle adventure.

Episode 1: Narita, máme problém! The five travellers must land, clear immigration, withdraw cash, obtain Suica cards, navigate age verification and reserve seats on two trains before reuniting in Tokyo.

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
