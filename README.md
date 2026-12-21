# Abhi's Train Game

[Play in your browser](https://abhikhur.com/train/)

![The train at Port Alder, with the title rendered in gold block letters above the station](port-alder.png)

Port Alder to Pacific Terminus is 3,000 miles. You start with a 4-4-0 American, a coal tender, a coach, and $400. Leave it in Cruise and it'll make the stops for you. Or find a crossing, lean on the whistle and watch the birds scatter.

I wanted to see how much of a steam locomotive I could get out of a monospace font. The wheels, valve gear, moving smoke and lettering all use the same grid. There are no external assets or recorded sounds.

## First trip

- Press **Play**. The first crossing is six miles west of town. Hold **Space** to blow the whistle. Tap **F** to stoke the fire.
- Open the **Map** with **T**. A freight offer tells you which car to fit in the **Yard** (**Y**) before accepting. Deliveries pay at the destination.
- Try a Vista Dome, then cycle the cameras with **V**. Drag to orbit, scroll or pinch to zoom. **Z** or a double tap on the sky hides and restores the controls.
- **W/S** move between Stop, Scenic, Cruise and Express. Press **E** in the last two miles before a stop to hold the train there, then **E** again to step outside. You can also get out during boarding. Braking in open country won't let you walk onto the tracks.
- Walk with **WASD** or the left stick. Drag to look around or use the arrow keys. Follow the bench marker or choose **Walk to Vista**. **E** sits down by the bench and stands back up. Away from the bench, **E** boards the train.
- From the seat, tap or hold **C** for a puff. Six puffs take you through sunset and stamp a postcard. Conductor's Calm gives you 20% extra in Scenic for the next 30 miles and more chances to spot wildlife and shooting stars.
- Tap landmarks or shooting stars to collect postcards. **J** opens the journal. **M** mutes, **B** toggles music, **G** cycles density. **Esc** opens the menu and **H** shows controls. Use arrows and Enter to navigate menus.
- On a phone, use the bottom two rows of controls. Try landscape to see more cars at once.

All 21 stations and 20 overlooks are open from the start. Pick a region or tap a map node. Use the left and right arrows for neighboring stops. Choose **Fast Travel Here** to park there. A jump cancels the current delivery, pays nothing and adds no fare mileage. You can change seasons without moving.

Drive a whole coast-to-coast leg to earn a permanent 10% Heritage bonus. At the terminus the train turns around and the automatic season changes. A leg with a jump earns no crossing bonus.

### Saves

The game saves in this browser's local storage (`abhi.train.v1`). Leave it moving and come back after a minute for a dispatch receipt. The starting tender covers four hours away; four upgrades bring it to 24. Stop the train before you leave if you want to stay put. Clearing site data removes your save.

### Run locally

Serve this directory over HTTP, for example:

```sh
python -m http.server 8000
```

Open [localhost:8000](http://localhost:8000/). No install, build step or API key. The optional simulation tests run with `node --test` on Node 22 or newer.

### How a frame works

1. `main.js` advances the simulation at 60 ticks per second. `continent.js` describes the track relative to the locomotive, so the camera never has to work with a continent's worth of world coordinates.
2. `sky.js` draws the sky. Nearby terrain rays refine against a local heightfield; distant rays fade into a layered skyline. `wild.js` and `depot.js` place the forests, wildlife, stations and walkable platforms. `train.js` places each car in a frame tangent to the track at that car's center.
3. `renderer.js` casts one ray per text cell against shapes within their projected bounds. Hard edges use analytic intersections; smoke uses the smooth distance fields in `field.js`. Depth and object IDs separate adjacent cars and let you tap things in the scene.
4. `ui.js`, `atlas.js` and `yard.js` write directly into the same glyph grid. A sparse atlas and color table turn the grid into one black-backed pixel buffer. The browser receives one image per frame.
5. `audio.js` uses wheel angle to time the exhaust beats. The whistle is a chord of oscillators feeding a delay line. Audio starts only after a gesture.

[MIT license](LICENSE)
