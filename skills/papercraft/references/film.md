# The long form: a narrated paper film of one to five minutes

Read this when the film is longer than about 40 seconds, plays on more than one set, or has words (narration,
dialogue, titles). A short clip of one set is `motion.md` section 11 plus `cinema.md`; everything there still holds
here. This file adds what a clip never needs: one clock for several sets, words, transitions between places, a render
path that survives nine thousand frames, and the checks that find what nobody will sit and watch for.

Kit: `lib/paper-film.js`, `scripts/film_server.mjs`, `scripts/film_encode.py`. Worked example:
`assets/templates/popup-3d/film.html` + `film-scene.js` ("The Lamplighter": 30 s, three acts on two sets, six cards,
one flat, one match cut, a 12-bar score). It is the whole wiring of a five-minute film at a size you can read in one
sitting: copy its structure, replace everything in it.

## 1. What changes when a clip becomes a film

| A clip | A film |
|---|---|
| One set, one page | Several sets. Each is its own page (a **sheet**); the film's clock runs across them |
| The world folds up in the first seconds | Sets **stand at frame one**. A fold is a story beat you spend once or twice, never the habit of every scene |
| Time since the page loaded | **Film time**: every pose, light and camera is a pure function of it, so any frame renders without playing up to it |
| The camera drifts | Shots, in bars of the score; every cut on a bar line |
| No words | Cards of paper for narration, dialogue and titles, timed to be read |
| One look | Light that changes across an act; transitions that carry the story from place to place |
| Watch it once | Nobody watches five minutes forty times: the checks and contact sheets do |

## 2. Write the storyboard first

A film that is not planned on paper is replanned in code, set by set, at ten times the cost. Before any piece exists,
write one table (keep it in the project as `storyboard.md` and keep it true):

| Act | Sheet | Bars | Shot (size, angle, move) | What happens | Card | Out |
|---|---|---|---|---|---|---|
| dusk | road | 2 | establishing, slow orbit | the street, he is small on the road | title | cut |
| dusk | road | 3 | medium, eye level, tracks him | he walks to the first lamp and lights it | narration | leaf flat |
| ... | | | | | | |

Budget, at 96 bpm in 4/4 (one bar = 2.5 s; pick a tempo whose bar is a whole number of frames):

- **Five minutes = 120 bars.** Three to five sheets, eight to fourteen acts of 20 to 60 seconds.
- **A shot is 2 to 4 bars.** Under 2 bars (5 s) only for a reaction or an insert; over 4 only when something keeps
  changing in it (a walk, a slow light change, a pull back that reveals). Five minutes is 40 to 60 shots.
- **A card every 6 to 10 seconds at most**, each standing as long as `readingTime(text)` says, with air between.
  Words carry what paper cannot act: thought, time passing, a name. If the picture already says it, cut the card.
- **One idea per act**, and one thing in every act that only paper can do: a piece whose back is another picture, a
  flat crossing the lens, a set that folds, a shadow thrown by a card.
- **Each sheet earns its build.** A set costs as much as a whole clip. Come back to a sheet (acts 1 and 9 in the same
  study) rather than build a place for ten seconds.

Then count: acts add up to the duration, shots add up to their act, cards fit their sheet. `filmPlan` and
`__film.check()` verify exactly this, so write the plan in code as soon as the table holds.

## 3. One clock, several sheets

```js
import { filmPlan, createFilm, gainTrack, matchCutDist, jointPart } from 'papercraft/lib/paper-film.js';

const PLAN = filmPlan({ fps: 30, bpm: 96, duration: 300, acts: [
  { id: 'study',  sheet: 'study', at: 0 },      // an act runs to the next act's start
  { id: 'road',   sheet: 'plain', at: 40 },
  { id: 'mills',  sheet: 'plain', at: 85 },     // two acts in a row on one sheet: no page change
  { id: 'night',  sheet: 'study', at: 250 },    // back on the first sheet: it has two ranges
] });
const A = PLAN.A;                               // A.mills = 85, A.end = 300: write every time as A.act + seconds
```

- One module holds the plan, the cards, the flats, the score and one function per sheet; the page picks the sheet from
  `?sheet=` (the example does exactly this). Every sheet imports the same plan.
- A sheet is one harness, one set, one build. Why not one page: a five-minute world in one scene is thousands of
  pieces, minutes of build, every light of every set compiled into every material.
- **Everything is a function of film time `t`.** `H.onStep((t) => ...)` receives it. A sheet renders its ranges and
  skips the time between them, and a still at `t = 212` must not need 212 seconds of simulation. So: positions from
  `lerp(a, b, smooth(t0, t1, t))`, gait from distance walked (`phase = x / stride`), flicker from `sin(t * k)`,
  windows of activity from `pulse(t0, t1, t)`. No counters, no `+= dt`, no `Math.random()` per frame.
- `createFilm(H, { plan, sheet, lines, flats, gain, camera, score })` after `H.start()` puts the sheet on the clock:
  cards, flats, their sounds, the light of transitions, live play with hand-over to the next sheet's page, and
  `window.__film` for stills, frames, stems and checks.

## 4. Sets that stand

```js
const H = createHarness({ standing: true, autoOpen: false, roam: true, ... });
H.popup(pts, paint, { x, z });                       // up at frame one
const gate = H.popup(pts, paint, { x, z, startFlat: true });
H.cue(A.siege + 4, () => H.fold(gate, true));        // this one rises when the story says so
```

The pop-up rise is the signature of a clip and the wrong opening for a scene of a story: it restarts the film at
every set. Open a film on a standing set (out of paper white, or on a detail and pull back). Keep the fold for the
moment it means something: a castle that rises as it is named, a set that folds shut at the end.

## 5. Shots on the bar

```js
const cinema = createCinema(H, { duration: PLAN.duration, shots: [
  ...PLAN.shots('road', [
    { bars: 2, preset: 'establishing', target: [-14, 2, -1], move: { kind: 'orbit', fromDeg: 6, deltaDeg: 8 } },
    { bars: 3, preset: 'medium', target: (t) => [manAt(t).x + 1.5, 2.6, 0.6], azimDeg: -8, pitchDeg: 17, dist: 22 },
  ]),
  ...PLAN.shots('mills', [ ... ]),
] });
```

`plan.shots(act, list)` turns bars into start and end on the film's clock (`dur: seconds` when a shot is not on the
grid); the lengths must fill the act or the plan says so. All of `cinema.md` applies. What a film adds:

- **Change the size at every cut.** Establishing to medium, medium to close: two shots of the same size and angle side
  by side read as a jump. The cut review sheet (section 10) shows every cut as before | after.
- **Follow with a function**, `target: (t) => [...]`: the subject stays put in the frame while the world passes.
- **Paper puppets are profiles.** Keep the camera within about 35 degrees of a puppet's face (60 at most), and never
  look straight down on standing cards: at 90 degrees every card is its own edge and the set disappears. Top-down is
  for things printed on the ground or lying on it; cap the pitch near 60.
- **Leave the lower fifth to the card.** While a card is up, frame the subject above it (lower the target's y); the
  card is opaque paper, not a subtitle.
- The near plane follows the camera in the harness (`fitNear`, after every camera controller: `H.autoNear = false`
  to keep your own), so a close-up no longer clips the card in front of the lens.
- `checkContinuity` sees cameras whose targets are points or functions of time. A target that is a moving object is
  sampled where it stands when the check runs: give the check a function.

## 6. Puppets

`jointPart(H, name, { w, h, pivot }, draw)` is one part of a jumping-jack: a printed card pinned at a joint, turning
only about that pin, printed on both faces so the figure can turn round. Build a figure from five to nine parts,
parents to children (body, head, arms, legs), a few card thicknesses apart in z, and write ONE `pose(state)` that
sets every joint from the state of that instant: `{ x, s (0..1 walking), reach, look, ... }`. The state comes from
`t`. Rules that held across two films:

- Legs swing with `sin(x / stride * PI)`, the body bobs with `abs(cos(...))`: tied to distance, the feet never slide,
  and stopping is just `s -> 0`.
- An action is a `pulse(t0, t1, t, ease)` blended into the joints (`lerp(rest, reach, k)`), held at least a bar.
- A puppet that must be read (a face, a gesture) is 1/4 to 1/2 of the frame's height in that shot: move the camera,
  never scale the puppet.
- A figure turns by flipping about y in 0.3 to 0.6 s, passing through its own edge: that is how a paper figure turns.

**The back of a piece is a second picture.** `makeCard(..., { back: paint })` prints something else on the reverse:
the windmill whose back is a giant, the calm face whose back is the furious one. Turn the card in view (0.6 s or
more, with a flap sound) and the audience watches a thing become what a character sees. It costs one print and is the
strongest device this medium has; plan one into every film.

## 7. Words: cards of paper

```js
const LINES = [
  { t0: 1.0, t1: 4.6, sub: 'A  P A P E R  F I L M', text: 'The Lamplighter', size: 72 },           // a title card
  { t0: 5.6, t1: 10.4, text: 'Every evening, when the light went amber, he came down the road.' },  // narration
  { t0: A.lamps + 1.1, t1: A.lamps + 4.4, who: 'Lamplighter', tab: '#5f7890', text: 'One for the baker.' },
];
```

A card flips up from the bottom edge, stands, and folds away; a speaker's name sits on an index tab in that
character's colour, narration has none. The cards are real paper in a second small scene drawn after the lens, so
they stay sharp while the set is blurred, and each makes its own soft flap. Rules:

- Times are on the film's clock, written from the act (`A.act + s`), so moving an act moves its words.
- `readingTime(text)`: about 6 CJK characters or 3.2 words a second after half a second to land, never under 1.5 s.
  `__film.check()` reports a card that is too brief, two cards up together, and a card still standing when its
  sheet leaves the screen (it would vanish with the page).
- One thought per card, two lines at most (three wrap, but read as a paragraph). Alternate `x` and `tilt` a little
  toward whoever speaks; identical cards in a row look typeset.
- The default font stack reads CJK and Latin; pass `captions: { font, stock, ink, safeBottom }` to `createFilm` for
  another, or to lift the cards clear of a platform's UI on a vertical film.

## 8. Transitions: how the film gets from one place to the next

| Transition | When | How |
|---|---|---|
| Cut on the bar | The default, inside a scene | Two shots in `plan.shots`; change size or angle |
| Glide | One continuous look at one place | `transition: { type: 'glide', duration: 1.5+ }` on the next shot (`cinema.md`); shorter fails the continuity check |
| Paper flat | Time passes, or the place changes | `FLATS = [{ t, kind: 'slide' or 'flip', style: 'leaves', 'waves', 'plain' }]`: paper covers the whole frame at `t`; put the cut (and the sheet change) exactly there |
| White | Into or out of a dream, a memory, the film itself | `gainTrack([{ kind: 'whiteOut', t, dur }, { kind: 'whiteIn', t, dur }])`: the frame burns to the white of the page on the cut |
| Dip | A threat, a cloud, a cut hidden in shadow | `{ kind: 'dip', t, dur, amount }` |
| Match cut | Two things that are one idea | End on a round thing, start on another the same size in the same place: `matchCutDist({ radius, frac, fov })` gives each shot its distance; use the same `frac`, `fov` and pitch on both sides |

A change of sheet is a new page: it needs a cover (a flat, a white, a match cut) or a hard cut on a strong bar, and
never happens in the middle of a move. Use each device once or twice in five minutes; a film that wipes at every cut
has no cuts left that mean anything.

## 9. Light, sound and score across an act

- **Light is a function of `t`**: `H.mixMood('golden', 'dusk', smooth(t0, t1, t))` over a whole act reads as an
  evening passing; a step reads as a mistake. Lamps: `card.userData.setGlow(v)` and `H.lampLights[i].intensity`
  (in the order of your `H.lamp()` calls), switched by `smooth(lit, lit + 0.5, t)` with a little flicker.
- **A glow mask lights everything under it.** At night a lit card shows its emissive paint and loses its print
  there. Mask the panes only (`P.glow(g => ...)` draws the windows, the globe), or the dark print over a lit face
  disappears.
- **One score for the whole film**, in bars that match the plan (`duration / bar` of them), rendered once by the
  first sheet; give each act its own register or density so the ear hears the acts. `sound.md` has the score format.
- **Paper sounds are per sheet**: every card, flat and `H.fold` speaks by itself; add `H.cue(t, () =>
  H.recordFlap({ size, up }))` for story sounds (a lamp catching, a lance breaking). The encode mixes all stems.

## 10. Render, encode, check

No headless browser is needed: any browser (yours, an agent's browser pane) renders, and the page posts what it
renders to a small server.

```
node scripts/film_server.mjs <project folder> --port 5220          # serves the project, receives into <project>/.film
open  http://localhost:5220/film.html?sheet=<first>&render=clear&size=1920x1080
      # this sheet's frames and stems, then the next sheet's page, to the end: one navigation renders the film
curl  http://localhost:5220/__status                               # { frames, shots, audio }: poll until frames = duration * fps
python scripts/film_encode.py <project folder> --out out/film-v1.mp4
```

Frames are named `f00000.jpg ...` by their place in the whole film whichever sheet made them, and frame `k` shows the
film at `(k + 0.5) / fps`, so no frame is ever sampled on a cut. Re-render one sheet after a fix by opening only its
page with `?render` (no `=clear`): its frames overwrite in place. `film_encode.py` refuses a film with missing frames
and never overwrites an encode (`--force`, or a new name per version: keep the cuts you showed someone).

Measured on the example (a laptop GPU, 1080p): about 50 frames a second, so five minutes renders in a few minutes
plus one build per sheet. Frames are about 0.35 MB each: five minutes needs 3 GB free. The encode is about 7 Mbit/s at
`--crf 20` (27 MB for 30 s; 250 to 400 MB for five minutes) because paper fibre is fine detail on every surface that
moves with the camera; `--crf 23` is about 40 % smaller and still clean. The lens grain is not the cause (removing it
changes the size by 1.4 %): leave it alone.

`capture.py` (Playwright) stays the tool for a clip of one page and for the look gates; use this path for anything
with more than one sheet, or where no headless browser can be installed.

**The checks.** `film_encode.py` prints the acts with their cuts, cards and audio level, and fails on: missing or
extra frames, a length that is not the plan's, a silent act or one far below the others (a stem that did not
render), a sheet that wrote no cue list, any stretch where the picture stands still for 1.5 s (a stalled clock:
something is not a function of `t`) or goes black. It writes `<film>/review/cuts.jpg`: the frame before and the frame
after every cut and act change. **Look at it.** A cut that changes nothing, a subject that jumps sides, a sheet
change with no cover, a flat that had not closed yet: all are plain there and invisible in the numbers.

## 11. The review loop

Per sheet, before any full render (`?sheet=NAME&capture&size=1920x1080`, then in the page):

1. `__film.check()` is `{ ok: true }`: plan, bar grid, cards, camera continuity, sightlines. Fix every issue or
   know why it stands (a focus that must snap, a prop meant to cross the lens: `allowOcclusion`).
2. `await __film.shots([[t, 'a01'], ...])` at the first frame of each act, half a second after every cut, the middle
   of every card and every story beat; then `python scripts/film_encode.py <project> sheet a` and read the contact
   sheet against the storyboard. Ask of each frame: who is the subject, can I find them in one second, is anything
   in front of them, does the card hide them, is the frame full without being flat.
3. `await __film.strip(t0, t1, 8, 'walk')` for anything that moves: a walk, a fall, a turn, a camera move. One
   frame cannot show a sliding foot or a pop; eight in a row do.
4. Fix, reload, repeat. Only then render, encode, read the check and the cut sheet, and watch the result once at
   full speed with sound for rhythm: are the cuts on the music, does any act sag.

| What you see | Cause | Fix |
|---|---|---|
| A frame stands still, or an act looks different each render | State kept in counters | Make it a function of `t` (section 3) |
| The set pops between two acts | A sheet change with no cover | A flat, a white or a match cut at that time (section 8) |
| A puppet thins to a line | The camera is past ~60 degrees off its face | Bring the azimuth round, or turn the puppet |
| A card hides the action | The subject sits in the lower fifth | Lower the shot's target; move the card's `x` |
| White or black specks that bloom into discs | A degenerate triangle's normal (fixed in the kit: `mendNormals`, and the lens discards non-finite pixels) | Update `lib/`; in old projects call `mendNormals(geometry)` on hand-made geometry |
| The piece nearest the lens is cut open | The near plane | The harness fits it after every camera controller; check `H.autoNear` was not turned off |
| A night card loses its drawing | The glow mask covers the print | Mask only the panes (section 9) |
| Words flash by | The card is shorter than `readingTime` | `__film.check()` names it: lengthen it or cut words |
| The cyclorama's edge or the sheet's end shows | The shot looks wider than the set | Raise `arcDeg`, pull the backdrop round, or tighten the shot |
