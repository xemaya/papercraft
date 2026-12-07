# Micro-Craft Granularity (Close-Up Paper Physics & Printmaking)

When a papercraft film or interactive scene moves from a 47° tabletop overview (`dist ~ 66`) into **medium, OTS, close-up (`closeup`) or extreme close-up (`ecu`) shots** (`dist ~ 6–16`, `fov ~ 16–22°`), standard 40 px/unit cards with smooth vector contours and shared flat normal maps can look slightly clean at 100 % zoom.

`paperkit-2d.js`, `paperkit-3d.js` and `harness.js` ship four opt-in physical craft techniques designed specifically for focal hero pieces, foreground framing anchors and backlit paper sculptures. Use them selectively on pieces the camera inspects closely (`res: 1.5–2.0`), while keeping background crowds light.

---

## 1. Handmade Deckle & Water-Torn Fibrous Edges (`deckleOutline`, `P.deckleRim`, `deckle`)

Real handmade cotton-rag or water-torn paper splits along cellulose fibres rather than razor-straight vector segments:
- **Two-octave geometric tear (`P2.deckleOutline` / `P2.shape.deckle`)**: combines a low-frequency undulating tear wave (`amp`, default `1.4 %` of smaller side) with high-frequency fibrous tooth (`fine`, default `0.45 %`) and occasional pulled cotton tufts (`tufts`).
- **Hinge fold preservation**: score lines on `y = y0` (`keepBase: true`) or any `skip(x0, y0, x1, y1)` predicate from `foldSkip(folds, box)` remain **strictly straight**, so hinged cards never lift off the page or scissor at box/prism creases.
- **Corner bisector clamping**: normal displacements taper smoothly near vertices and are bounded by each vertex's half-angle sine (`d0 * sin(theta/2) * 0.48`), guaranteeing zero self-intersecting loops (`P2.validateOutline(pts).ok === true`).
- **Feathered raw-pulp rim (`P.deckleRim`)**: replaces the crisp die-cut ink line with a two-step feathered pale raw-cotton bevel, fine pulled radial fibre whiskers (`hairs`) and an organic broken umber under-edge.

```js
// Automatic geometry + feathered pulp rim on any 3D card or popup:
const keeper = H.popup(keeperPts, keeperPaint, {
  x: -0.65, z: 2.4, res: 2.0,
  deckle: { amp: 0.014, fine: 0.005, hairs: 1.15 },
});

// Or standalone polygon perturbation in 2D / custom constructions:
const tornArch = P2.shape.deckle(archPts, 42, { amp: 0.018, fine: 0.006, keepBase: true });
```

---

## 2. 3D Blind Emboss & Letterpress Deboss Normals (`P.emboss`, `P.deboss`, `heightToNormalRGBA`)

Painted 2D drop shadows (`P.layer`) stay static when lights move. `P.emboss` and `P.deboss` stamp a rounded-shoulder heightfield into a lazy per-card relief buffer (`P.reliefCanvas`, neutral `#808080`, white = `+1` raised die, black = `-1` pressed groove) and bake a **per-card tangent-space normal map** (`print.normal`) via `P2.heightToNormalRGBA`:

- **Whiteout fibre blending + calendering**: because `MeshLambertMaterial` binds a single `normalMap`, `heightToNormalRGBA` combines the card's relief Sobel gradients with the tiled `paper.sheet` fibre gradients at matching texel scale—and slightly **calenders (flattens)** raw pulp grain (`calender: 0.38`) inside deeply pressed areas just like a real brass letterpress die.
- **Dynamic 3D light catch**: `makeCard` automatically aligns `nrmMap.repeat` and `nrmMap.offset` to the card's shape-unit UVs (`reliefScale: 1.15–1.4`), so moving directional keys (`H.mixMood('golden', 'dusk', k)`) and warm `H.lamp()` point lights dynamically catch stitched seams, stone mortar grooves, brass buttons and blind-pressed seals.

```js
const coatPaint = (P) => {
  basePaint(P);
  // Blind-debossed seam stitching & fold creases (color: null leaves underlying ink untouched)
  P.deboss((rg) => {
    rg.lineWidth = 0.035;
    rg.setLineDash([0.055, 0.05]);
    rg.beginPath(); rg.moveTo(-0.04, 0.8); rg.lineTo(-0.04, 2.2); rg.stroke();
    rg.setLineDash([]);
  }, { depth: 0.9, bevelPx: 3.2, groove: 0.3, lip: 0.25 });

  // Raised tinted-foil / brass medallion emboss
  P.emboss((rg) => {
    rg.beginPath(); rg.arc(-0.25, 1.78, 0.13, 0, Math.PI * 2); rg.fill();
  }, { color: '#e5b74e', depth: 0.98, bevelPx: 3.8 });
};
```

---

## 3. Risograph & Silkscreen Halftone Texture (`P.risoLayer`, `P.risograph`, `applyRisographRGBA`)

Real screenprinted / Risograph soy ink on uncoated cotton stock has three signature micro-cues in close-up:
1. **Angled organic halftone dot lattice** (`dotPx ~ 2.8–3.6`, 52° dual-angle separation between warm and cool plates to avoid digital moiré).
2. **Slight plate misregistration (`misregPx`) & multiply ink-trapping**: spot plates shift by `1–2` print pixels, revealing a hairline cream sliver on one edge and darker overprint trapping on the opposite overlap.
3. **Pulp micro-voids (`grain`) & stencil edge ink-squash (`edgeSquash`)**: uncoated paper fibres reject tiny flecks inside heavy fills while ink pools slightly darker along stencil rims; blank paper (`ink === 0`) remains 100 % clean.

```js
// Spot-plate overprinting inside paint(P):
P.risoLayer((rg) => rg.fillRect(-0.5, 2.2, 1.0, 0.32), '#d84530', {
  dotPx: 3.0, angleDeg: 20, misregPx: [1.8, -1.2], density: 0.78, multiply: true,
});
P.risoLayer((rg) => rg.fillRect(-0.4, 2.2, 0.8, 0.12), '#235e6e', {
  dotPx: 3.1, angleDeg: 72, misregPx: [-1.5, 1.1], density: 0.72, multiply: true,
});

// Or whole-card 2-plate Riso screening via popup / makeCard / printCard:
H.popup(pts, paint, { x: 0, z: 2, res: 1.8, risograph: { dotPx: 2.9, misregPx: [1.4, -0.95], strength: 0.48 } });
```

---

## 4. Multi-Layer Cutout Translucent Vellum Sculptures (`vellumMaterial`, `vellumShadowBox`, `H.vellumBox`)

Traditional shadow-box paper sculptures (`多层镂空半透纸雕`) alternate opaque boolean-cutout cardstock frames (`holes`) with **translucent fibrous vellum / shoji washi diffuser sheets** (`硫酸纸 / 宣纸`) lit from within or behind:

- **`vellumMaterial`**: dedicated dead-matte Lambert shader (`customProgramCacheKey: 'papercraft-vellum'`, zero plastic specular) with wide front wrap (`wrap: 0.68`), high warm subsurface transmission (`translucency: 0.96`, `transTint: '#ffd088'`), grazing fiber scatter (`rimScatter: 0.28`), PCSS rear-shadow transmission (`mix(0.22, 1.0, gPaperShadowT)` so rear cutouts project soft silhouettes onto front vellum sheets), and **`depthWrite: true`** so `PaperPost` optical DoF and Rack Focus blur vellum panes accurately without depth-buffer punch-through.
- **`vellumShadowBox` / `H.vellumBox`**: builds an N-layer tunnel-book standing on `y = 0` (ordered back `i = 0` at `z = -depth` to front `i = N - 1` at `z = 0`):
  - `kind: 'cutout'`: opaque die-cut cardstock (`holes`, `deckle`, `risograph`, `P.emboss` / `P.deboss`).
  - `kind: 'vellum'`: standalone translucent fibrous vellum diffuser pane.
  - `kind: 'hybrid'`: opaque cutout lattice/arch backed immediately (`-0.76 * thickness`) by a laminated glowing vellum pane.
  - **Accordion fold-flat kinematics (`userData.follow(p)`)**: side casing cheeks (`casing: true`) and top hood (`hood: true`) fold flat behind the front portal at `p = 0` while all `N` layers telescope into a non-overlapping flat stack (`zFlat = -(N - 1 - i) * 1.45 * thickness`), expanding smoothly to full `depth` as the hinge opens (`p -> 1`).
  - **Unified dusk/night illumination**: `H.vellumBox` automatically registers `H.glowing(group)` (`userData.setGlow(v)`) and places an internal warm `H.lamp()` inside the tunnel chamber.

```js
const shrine = H.vellumBox({
  x: 1.32, z: 2.15, yaw: -0.18, res: 1.6,
  w: 1.86, h: 2.76, depth: 0.88,
  casing: true, hood: true, lampPower: 1.35,
  layers: [
    { kind: 'cutout', paint: starryBackPaint, risograph: true },
    { kind: 'vellum', color: '#fff4dc', opacity: 0.84, glow: 0.52 },
    { kind: 'hybrid', holes: [innerArch], paint: midArchPaint, opacity: 0.82 },
    { kind: 'cutout', holes: [outerArch], deckle: true, paint: frontPortalPaint },
  ],
});
```
