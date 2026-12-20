# Abhi's Train Game

[Play in your browser](https://abhikhur.com/train/)

![The train at Port Alder, with the title rendered in gold block letters above the station](port-alder.png)

Port Alder to Pacific Terminus is 3,000 miles. You start with a 4-4-0 American, a coal tender, a coach, and $400. Leave it in Cruise and it'll make the stops for you. Or find a crossing, lean on the whistle and watch the birds scatter.

I wanted to see how much of a steam locomotive I could get out of a monospace font. The wheels, valve gear, moving smoke and lettering all use the same grid. There are no sprites or recorded sounds.

## First trip

- Press **Play**. The first crossing is six miles west of town. Hold **Space** to blow the whistle. Tap **F** to stoke the fire.
- Open the **Map** with **T**. A freight offer tells you which car to fit in the **Yard** (**Y**) before accepting. Deliveries pay at the destination.
- Try a Vista Dome, then cycle the cameras with **V**. Drag to orbit, scroll or pinch to zoom. **Z** or a double tap on the sky hides and restores the controls.
- **W/S** move between Stop, Scenic, Cruise and Express. Press **E** to brake, again at rest to step outside. Walk with **A/D**, drag or use the arrow keys to look around, hold **C** for a smoke break, and press **E** to board.
- Tap landmarks or shooting stars to collect postcards. **J** opens the journal. **M** mutes, **B** toggles music, **G** cycles density. **Esc** opens the menu and **H** shows controls. Use arrows and Enter to navigate menus.
- On a phone, use the bottom two rows of controls. Try landscape to see more cars at once.

A completed crossing changes the season, reverses the train and adds 10% to fares. Once you've crossed, the map lets you skip ahead to stations. A leg with skipped sections doesn't earn the bonus.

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
2. `sky.js` draws the sky. Terrain rays intersect a local heightfield. `train.js` places each car in a frame tangent to the track at that car's center.
3. `renderer.js` casts one ray per text cell against shapes within their projected bounds. Hard edges use analytic intersections; smoke uses the smooth distance fields in `field.js`. Depth and object IDs separate adjacent cars and let you tap things in the scene.
4. `ui.js` writes directly into the same glyph grid. A sparse atlas and color table turn the grid into one black-backed pixel buffer. The browser receives one image per frame.
5. `audio.js` uses wheel angle to time the exhaust beats. The whistle is a chord of oscillators feeding a delay line. Audio starts only after a gesture.

[MIT license](LICENSE)
