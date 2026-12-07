# Paper cinema: multi-shot grammar, optical rack focus & curved cycloramas

Read this when building a **narrative papercraft short film, trailer or multi-shot video** on the 3D harness that
needs more than a single tabletop overview orbit: eye-level or low-angle hero shots, over-the-shoulder (OTS) dialogue
framing, optical Rack Focus pulls across depth layers, Dolly-Zoom perspective shifts, and curved paper theatre
cycloramas (`createCyclorama`) that close the horizon without ever exposing raw WebGL void.

Plumbing: `assets/lib/paper-cinema.js` (worked film demo: `assets/templates/popup-3d/cinema.html` + `cinema-scene.js`).

## 1. Why narrative short films need `paper-cinema.js`

1. **Closing the low-angle horizon (`createCyclorama`).** Law 6 keeps gameplay cameras at `40-55 deg` pitch so the
   far edge of the printed ground sheet never shows. To drop the camera to eye level (`10-20 deg`) or a heroic upward
   angle (`4-8 deg`), build a multi-tier curved paper backdrop (`sky` sweep + `farHorizon` ridge + `midRelief` +
   angled theatrical `wings`) around the back of the stage. Every frame stays 100 % paper from bottom edge to top edge.
2. **Optical depth of field at low pitch (`depthWeight` + `depthScale`).** At `45 deg` tabletop pitch, `PaperPost`
   blends screen-Y tilt-shift (`depthWeight: 0.8`) with pitch-coupled depth `uKD = 1 / (fovY * cot(pitch))`. Below
   `~25 deg` pitch, `cot(pitch)` blows up (`uKD -> 0`, killing depth blur) while screen-Y tilt-shift blurs the head
   and feet of a vertical figure standing right at the focus plane. `SHOT_PRESETS` and `resolveShotPreset` smoothly
   transition low-angle shots to pure 3D optical focal planes (`depthWeight -> 1.0`, explicit `depthScale: 2.9..4.8`)
   The near plane is the harness's job: after EVERY camera controller (a cinema, or your own) it fits `camera.near`
   to the distance of the target and of the focus (`fitNear`; `H.autoNear = false` keeps yours), so close foreground
   bokeh cards never clip in any film, with or without `createCinema`.
3. **Log-depth (diopter) Rack Focus (`opticalFocusLerp`).** Linear world-space focus lerps rush past foreground props
   in the first few frames. `paper-cinema.js` pulls focus logarithmically (`d = dA * (dB / dA)^p`) along the sight ray,
   with optional C2-continuous 1st-AC micro-overshoot (`overshoot: 0.035`), decoupling composition (`target`) from the
   sharp plane (`focus`).

## 2. Shot grammar presets (`SHOT_PRESETS`)

All distances (`distH`) and aim heights (`aimYH`) scale automatically with `heroHeight` (`H = 3.6` default):

| Preset | FOV (16:9) | Pitch (deg) | Distance (`x H`) | Optical `depthWeight` / `depthScale` | Use |
|---|---|---|---|---|---|
| `establishing` | 28 | 46 | 13.5 | 0.80 / auto | Opening tabletop miniature overview while the world unfolds |
| `wide` | 27 | 32 | 9.2 | 0.88 / 2.35 | Environment + action with cyclorama tiers closing upper third |
| `medium` | 24 | 18 | 5.6 | 0.97 / 2.95 | Waist/full-figure storytelling at natural eye-level perspective |
| `closeup` | 20 | 11 | 3.3 | 1.00 / 3.85 | Emotional beat or craft detail with creamy background bokeh |
| `ecu` | 18 | 8 | 2.1 | 1.00 / 4.80 | Macro cut-edge / layered-print detail |
| `lowHero` | 29 | 5 | 4.4 | 1.00 / 3.25 | Monumental landmark reveal (lighthouse, tower, giant creature) |
| `ots` | 22 | 13 | 4.6 | 1.00 / 4.10 | Over-the-shoulder dirty-frame depth shot (pair with `focus` pull) |
| `topDown` | 25 | 76 | 10.5 | 0.94 / 1.85 | Graphic flat-lay choreography or radial fold wave |

## 3. Curved paper backdrop cyclorama (`createCyclorama`)

Call `createCyclorama(H, opts)` after `H.printGround(...)`:

```js
import { createCyclorama, createCinema } from 'papercraft/lib/paper-cinema.js';

const cyc = createCyclorama(H, {
  preset: 'harbour',      // 'storybook' | 'harbour' | 'alpine' | 'nightSky' | 'studio'
  mode: 'accordion',      // 'accordion' (foldable multi-panel pop-up arc) | 'curved' (smooth C-bent cardstock sheet)
  center: [0, -4],
  radius: 39,             // defaults safely inside H.bounds so the base crease sits on the printed sheet
  arcDeg: 195,
  segments: 9,
  height: 28,
  wings: true,            // angled theatrical side flats closing wide lateral sightlines
});
```

- **Seamless creases:** `cycloramaArcLayout` evaluates continuous panoramic profiles (`'arch' | 'hills' | 'mountains' | 'clouds' | 'city' | fn(u, H)`) at shared `u` coordinates and suppresses dark cut rims (`P.rim`) on interior vertical score creases while rimming the top cut silhouette.
- **Shadow & night safety:** outer sky tiers default to `castShadow: false, receiveShadow: true` so low directional key lights behind the stage are never blocked, while stars, crescent moon and distant town panes register with `H.glowing` and light up automatically under `H.mixMood('day', 'night', k)`.

## 4. Multi-shot sequencing, camera moves & Rack Focus (`createCinema`)

```js
const cinema = createCinema(H, {
  shots: [
    {
      id: 'open', duration: 3.2, preset: 'establishing', target: [0, 2.2, -2],
      move: { kind: 'orbit', fromDeg: 8, deltaDeg: 12 },
      onEnter: () => H.setOpen(true),
    },
    {
      id: 'ots_pull', duration: 3.8, preset: 'ots', target: keeper, azimDeg: -16,
      focus: [
        { at: 0.0, target: fgLantern, focusBand: 0.12, maxBlur: 25, depthScale: 4.5 },
        { at: 0.9, to: keeper, duration: 0.85, overshoot: 0.035, focusBand: 0.15 },
        { at: 2.3, to: lighthouse, duration: 0.95, focusBand: 0.20, depthScale: 3.3 },
      ],
    },
    {
      id: 'vertigo', duration: 2.4, preset: 'lowHero', target: [0, 5.8, -10.5],
      move: { kind: 'dollyZoom', fovFrom: 19, fovTo: 32, anchorDist: 17.5 },
      focus: lighthouse,
    },
    {
      id: 'finale', duration: 2.5, preset: 'wide',
      transition: { type: 'glide', duration: 0.9 }, // smooth one-take bridge instead of a hard cut
      from: { target: [0, 4.2, -7], azimDeg: -10, pitchDeg: 18, dist: 24 },
      to:   { target: [0, 2.4, -3], azimDeg: 10,  pitchDeg: 38, dist: 39 },
    },
  ],
});

// Pre-render verification: checks pos/yaw/pitch/dist + intra-shot FOV and optical focusDist jumps, plus raycast occlusion
const cont = cinema.checkContinuity({ fps: 60 });
const sight = cinema.checkSightlines({ samplesPerShot: 5 });
```

- **Declarative `move` kinds:** `'orbit'` (`deltaDeg`), `'push'` / `'dolly'` (`by` or `factor`), `'truck'` (`right`, `up`), `'crane'` / `'boom'` (`deltaPitchDeg`, `deltaDist`, `deltaY`), `'dollyZoom'` (`fovFrom`, `fovTo`, `anchorDist`), or `from` / `to` endpoint dicts.
- **What the checks see.** `checkContinuity` samples targets that are points or functions of time; a target that is a
  scene object is read where it stands when the check runs, so give a moving subject as `(t) => [x, y, z]`. A glide
  shorter than about 1.5 s between two distant poses fails it (the bundled demo uses 1.8 s). `checkSightlines` ignores
  the shot's own subjects (its target, every stop of a focus track, both ends of a pull), so racking between two
  props no longer reports them as blocking each other.
- **A film of several sets, with words:** `film.md`. `plan.shots(act, [{ bars, ...shot }])` puts each act's shots on
  the film's clock (cuts on bar lines) for `createCinema({ duration: plan.duration, shots })`.
- **Intentional foreground bokeh props:** set `handle.group.userData.allowOcclusion = true` on dirty-frame / OTS foreground cards so `cinema.checkSightlines()` ignores them while catching accidental tree/roof blockers.
