// papercraft / templates / popup-3d / cinema-scene.js
// Showcase short film ("Harbour Beacon at Dusk", 14.5 s) demonstrating paper-cinema.js + micro-craft granularity:
// 1. 3-tier Harbour Paper Cyclorama + Wing Flats closing low-angle horizons (with glowing stars, moon & town lights)
// 2. Multi-shot camera grammar: Establishing -> OTS 3-stop Optical Rack Focus -> Macro Telephoto Close-Up Truck ->
//    Low-Angle Hero Dolly-Zoom -> Night Harbour Crane Pull-Back.
// 3. Close-up micro-craft showcase (Shots 2 & 3):
//    - Handmade deckle / torn fibrous edges + pulled pulp whiskers (`deckle`, `P.deckleRim`)
//    - 3D tangent-space relief normal maps (`P.emboss` brass anchor badge & rivets, `P.deboss` oilskin seam stitching & stone mortar)
//    - Risograph 2-plate halftone dot screening & spot overprinting (`P.risoLayer`, `risograph`)
//    - Multi-layer cutout + translucent fibrous vellum paper sculptures (`H.vellumBox` / `vellumShadowBox`)

import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { boxFold, platform, prismFold, clusterLayout } from 'papercraft/lib/paperkit-3d.js';
import { smootherstep } from 'papercraft/lib/paper-motion.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { renderScoreOffline } from 'papercraft/lib/paper-music.js';
import { createCinema, createCyclorama } from 'papercraft/lib/paper-cinema.js';
import { createHarness } from './harness.js';

const Q = new URLSearchParams(location.search);
if (Q.has('capture')) document.getElementById('hint')?.remove();

const H = createHarness({
  bounds: { x0: -48, x1: 48, z0: -48, z1: 42 },
  ground: '#466c78',
  stock: '#f5efe2',
  autoOpen: false,
  roam: true,
  crossTurn: 38,
  view: { yaw: 12, pitch: 44, dist: 46, target: [0, 2.2, -2] },
});

// ---- 1. Printed Harbour Ground: headland, cobbled quay path, tidal lagoon & foam --------------------------------
const road = P2.pathLine([[-16, 16], [-6, 10], [-1, 4], [0, -5]]);
H.printGround(({ washes, torn, bandOf, water, drifts, g, X, Z, ppu, rnd }) => {
  washes(['#547f8c', '#3c616e', '#69929c']);
  const land = [[-36, 26], [34, 26], [28, 4], [14, -4], [7, -14], [-8, -15], [-20, -4], [-34, 8]];
  water([[-44, -44], [44, -44], [44, -2], [16, -5], [8, -15], [-9, -16], [-21, -5], [-44, 4]], {
    colors: ['#4d7987', '#355866'],
    rim: '#efe4cc',
    foam: 'rgba(252,247,235,0.72)',
    flow: 0.15,
    density: 0.9,
  });
  torn(land, '#cbb792');
  torn([[-28, 22], [24, 22], [18, 6], [-18, 5]], '#839964');
  torn(bandOf(road.pts, 1.55), '#dfd2b7');
  drifts((px, py) => {
    g.fillStyle = rnd() < 0.5 ? 'rgba(92,115,66,0.35)' : 'rgba(245,236,216,0.4)';
    g.beginPath(); g.arc(px, py, (0.09 + rnd() * 0.14) * ppu, 0, Math.PI * 2); g.fill();
  }, { n: 5500 });
  for (let i = 0; i < 9; i++) {
    const [sx, sz] = road.pts[Math.min(road.pts.length - 1, Math.floor((i / 8) * (road.pts.length - 1)))];
    g.fillStyle = '#b5a386';
    g.beginPath(); g.ellipse(X(sx + (rnd() - 0.5) * 0.4), Z(sz), 0.48 * ppu, 0.32 * ppu, rnd(), 0, Math.PI * 2); g.fill();
  }
});

// ---- 2. Curved 3-Tier Paper Cyclorama & Theatrical Wing Flats ----------------------------------------------------
const cyc = createCyclorama(H, {
  preset: 'harbour',
  mode: Q.get('cyc') || 'accordion',
  center: [0, -4],
  radius: 39,
  arcDeg: 196,
  segments: 9,
  height: 29,
  wings: { pairs: 2, spreadX: 23, zStart: -11, zStep: 11, width: 12, height: 17 },
});

// ---- 3. Hero Landmarks & Micro-Craft Close-Up Showcase Assets ----------------------------------------------------
const archHole = (w, y0, y1) => {
  const hw = w * 0.5, rad = hw, yArch = Math.max(y0 + 0.1, y1 - rad);
  const pts = [[-hw, y0], [hw, y0], [hw, yArch]];
  for (let i = 1; i <= 10; i++) {
    const a = (i / 10) * Math.PI;
    pts.push([Math.cos(a) * rad, yArch + Math.sin(a) * rad]);
  }
  pts.push([-hw, yArch]);
  return pts;
};

// 3a. Lighthouse with debossed ashlar masonry courses & embossed iron gallery brackets (Shot 4 lowHero focal star)
const towerFoot = P2.shape.ngon(8, 2.15);
const towerNode = prismFold(towerFoot, {
  h: 7.4,
  roof: 'pyramid',
  roofH: 2.1,
  paper: H.paper,
  center: true,
  print: H.cardOpts(0, -10, 1, null, 1.35),
  paints: {
    wall: (P) => {
      P.gradient('#f7ead2', '#dec69f');
      // Blind-debossed stone masonry courses that catch low-angle key & beacon light in 3D
      P.deboss((rg) => {
        rg.lineWidth = 0.045;
        for (let y = 0.7; y < 7.1; y += 0.68) {
          rg.beginPath(); rg.moveTo(P.box.x0 - 0.2, y); rg.lineTo(P.box.x1 + 0.2, y); rg.stroke();
        }
      }, { depth: 0.72, bevelPx: 2.8, groove: 0.24 });
      P.layer((g) => {
        g.fillStyle = '#bd4736';
        g.fillRect(P.box.x0 - 0.5, 1.8, P.box.w + 1, 1.35);
        g.fillRect(P.box.x0 - 0.5, 4.5, P.box.w + 1, 1.25);
      }, '#bd4736', { lip: 0.7, shadow: 0.6 });
      // Embossed iron lantern-gallery cornice & vertical mullions
      P.emboss((rg) => {
        rg.fillRect(P.box.x0 - 0.2, 5.95, P.box.w + 0.4, 0.16);
        rg.fillRect(P.box.x0 + P.box.w * 0.5 - 0.44, 6.12, 0.88, 0.98);
      }, { color: '#324a58', depth: 0.9, bevelPx: 3.6 });
      P.layer((g) => {
        g.fillStyle = '#ffe6a3';
        g.fillRect(P.box.x0 + P.box.w * 0.5 - 0.34, 6.18, 0.68, 0.84);
      }, '#ffe6a3', { depth: 0.5 });
      P.glow((gc) => { gc.fillRect(P.box.x0 + P.box.w * 0.5 - 0.32, 6.2, 0.64, 0.8); });
      P.felt(0.45);
    },
    roof: (P) => { P.fill('#a63a2b'); P2.scallopTiles(P, P.box, { color: '#b54232', rows: 4 }); },
  },
});
const lighthouse = H.popup(null, null, { node: towerNode, height: 9.5, x: 0, z: -10.5, level: true, order: 4 });
lighthouse.focusY = 6.5;
H.glowing(lighthouse.group);
H.lamp(0, 7.2, -9.2, 1.8, 18);

// Timber Quay Platform & Pier
const pierNode = platform({
  w: 7.5, d: 4.4, h: 1.5, paper: H.paper, print: H.cardOpts(7, -6),
  paints: {
    face: (P) => { P.fill('#7c5a3e'); P.marks('stripe', { color: '#5c3f28', size: 0.14 }); },
    deck: (P) => { P.fill('#b08963'); P.marks('panel', { color: '#7a583b', size: 0.16 }); },
    support: (P) => { P.fill('#6b4c34'); },
  },
});
const pier = H.popup(null, null, { node: pierNode, height: 2.2, x: 7.5, z: -5.5, yaw: -0.22, level: true, order: 3.2 });

// Harbour Cottages (boxFold with glowing windows)
function makeCottage(x, z, yaw, wallCol, roofCol, w = 3.8, wallH = 2.8) {
  const node = boxFold({
    w, d: 2.9, wallH, roofH: 1.65, paper: H.paper, print: H.cardOpts(x, z),
    paints: {
      front: (P) => {
        P.gradient(wallCol, P2.shade(wallCol, -0.08));
        P.layer((g) => {
          g.fillStyle = '#5c3d28'; g.fillRect(-0.45, 0, 0.9, 1.45);
          g.fillStyle = '#f5d284';
          g.fillRect(-w * 0.34, 1.15, 0.72, 0.78);
          g.fillRect(w * 0.34 - 0.72, 1.15, 0.72, 0.78);
        }, '#5c3d28', { depth: 0.8 });
        P.glow((gc) => {
          gc.fillRect(-w * 0.34 + 0.05, 1.2, 0.62, 0.68);
          gc.fillRect(w * 0.34 - 0.67, 1.2, 0.62, 0.68);
        });
        P.felt(0.45);
      },
      gable: (P) => {
        P.fill(P2.shade(wallCol, -0.06));
        P.marks('brick', { color: P2.shade(wallCol, -0.22), alpha: 0.25, size: 0.11 });
      },
      roof: (P) => { P.fill(roofCol); P2.scallopTiles(P, P.box, { color: roofCol, rows: 4 }); },
    },
  });
  const h = H.popup(null, null, { node, height: wallH + 1.65, x, z, yaw, level: true });
  H.glowing(h.group);
  H.lamp(x + Math.sin(yaw) * 1.9, 1.6, z + Math.cos(yaw) * 1.9, 1.0, 11);
  return h;
}
const cottages = [
  makeCottage(-8.5, -1.5, 0.32, '#f0dec0', '#b84b39', 4.0, 2.9),
  makeCottage(-13.2, 4.2, 0.48, '#e3ceb0', '#54736e', 3.5, 2.6),
  makeCottage(11.4, 2.4, -0.38, '#edd5b4', '#c26b3d', 3.7, 2.7),
];

// 3b. The Lighthouse Keeper — Close-Up Micro-Craft Hero (deckle + emboss/deboss normals + 2-plate Risograph)
const [keeperPts, keeperBasePaint] = P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#2c3e4c'); // sea boots
  P2.draw2.rect(g, -0.44, 0, 0.36, 0.85, 0.1);
  P2.draw2.rect(g, 0.08, 0, 0.36, 0.85, 0.1);
  g.fillStyle = ink('#d99b38'); // ochre oilskin storm coat
  P2.draw2.poly(g, [[-0.82, 0.72], [0.82, 0.72], [0.56, 2.45], [-0.56, 2.45]]);
  g.fillStyle = ink('#c24634'); // handmade wool scarf
  P2.draw2.rect(g, -0.54, 2.2, 1.08, 0.36, 0.14);
  g.fillStyle = ink('#f2d6b8'); // head
  P2.draw2.ell(g, 0, 2.86, 0.42, 0.44);
  g.fillStyle = ink('#263846'); // sou'wester storm hat
  P2.draw2.poly(g, [[-0.68, 3.05], [0.68, 3.05], [0.38, 3.52], [-0.42, 3.48]]);
  g.fillStyle = ink('#231812', 'print');
  P2.draw2.ell(g, -0.14, 2.88, 0.05, 0.06);
  P2.draw2.ell(g, 0.15, 2.88, 0.05, 0.06);
}, { w: 2.0, h: 3.7, name: 'keeper' });

const keeperPaint = (P) => {
  keeperBasePaint(P);
  // Spot Risograph overprint plates on wool scarf & oilskin hem band (coral 20 deg + sea-teal 72 deg)
  P.risoLayer((rg) => {
    P2.draw2.rect(rg, -0.52, 2.22, 1.04, 0.32, 0.1);
    rg.fillRect(-0.78, 0.76, 1.56, 0.22);
  }, '#d84530', { dotPx: 3.0, angleDeg: 20, misregPx: [1.8, -1.2], density: 0.78, grain: 0.18 });
  P.risoLayer((rg) => {
    for (let x = -0.44; x <= 0.44; x += 0.22) rg.fillRect(x - 0.05, 2.22, 0.1, 0.32);
    rg.fillRect(-0.76, 0.84, 1.52, 0.1);
  }, '#235e6e', { dotPx: 3.1, angleDeg: 72, misregPx: [-1.5, 1.1], density: 0.72, grain: 0.16 });
  // Blind-debossed oilskin seam grooves, stitched storm-flap & pocket creases (real 3D normal map grooves!)
  P.deboss((rg) => {
    rg.lineWidth = 0.036;
    rg.beginPath();
    rg.moveTo(0.03, 0.78); rg.lineTo(0.03, 2.18); // storm-flap vertical crease
    rg.moveTo(-0.56, 1.18); rg.lineTo(-0.22, 1.18); rg.lineTo(-0.22, 0.9); // left pocket crease
    rg.moveTo(0.56, 1.18); rg.lineTo(0.22, 1.18); rg.lineTo(0.22, 0.9);   // right pocket crease
    rg.moveTo(-0.52, 3.14); rg.lineTo(0.52, 3.14); // hat brim score crease
    rg.stroke();
    rg.setLineDash([0.055, 0.05]);
    rg.lineWidth = 0.024;
    rg.beginPath();
    rg.moveTo(-0.04, 0.82); rg.lineTo(-0.04, 2.16); // saddle-stitch seam beside flap
    rg.stroke();
    rg.setLineDash([]);
  }, { depth: 0.92, bevelPx: 3.2, groove: 0.32, lip: 0.26 });
  // Raised die-embossed brass harbour-master medallion & storm buttons (real 3D normal map reliefs!)
  P.emboss((rg) => {
    rg.beginPath(); rg.arc(-0.25, 1.78, 0.13, 0, Math.PI * 2); rg.fill();
    for (const by of [1.96, 1.62, 1.28, 0.96]) {
      rg.beginPath(); rg.arc(0.12, by, 0.042, 0, Math.PI * 2); rg.fill();
    }
  }, { color: '#e5b74e', depth: 0.98, bevelPx: 3.8, highlight: 0.34, shadow: 0.3 });
};

const keeper = H.popup(keeperPts, keeperPaint, {
  x: -0.65, z: 2.4, yaw: 0.14, order: 2.0, res: 2.0, reliefScale: 1.35,
  deckle: { amp: 0.014, fine: 0.005, hairs: 1.15 },
  risograph: { dotPx: 2.9, angleDeg: 18, misregPx: [1.4, -0.95], strength: 0.46, grain: 0.14 },
});
keeper.focusY = 2.35;

// 3c. Multi-Layer Cutout + Vellum Wayfinder Shrine beside Keeper (Shot 2 & Shot 3 Close-Up Parallax Sculpture)
const shrineOuter = P2.shape.roundedRect(1.86, 2.76, 0.18, 8);
const wayfinderShrine = H.vellumBox({
  x: 1.32, z: 2.15, yaw: -0.18, order: 2.15, res: 1.6,
  w: 1.86, h: 2.76, depth: 0.88, pts: shrineOuter,
  casing: true, hood: true, casingColor: '#c9b38f',
  lampPower: 1.35, lampDist: 8.5,
  layers: [
    {
      // Back plate: deep indigo Risograph starry sky + embossed golden crescent
      kind: 'cutout',
      risograph: { dotPx: 3.0, misregPx: [1.5, -1.0], strength: 0.52 },
      paint: (P) => {
        P.gradient('#1b3346', '#2b4f63');
        P.risoLayer((rg) => {
          for (const [sx, sy, sr] of [[-0.45, 2.1, 0.07], [0.38, 2.25, 0.06], [-0.15, 2.38, 0.055], [0.48, 1.75, 0.05]]) {
            rg.beginPath(); rg.arc(sx, sy, sr, 0, Math.PI * 2); rg.fill();
          }
        }, '#ffd87a', { dotPx: 2.6, multiply: false, alpha: 0.9 });
        P.emboss((rg) => {
          rg.beginPath(); rg.arc(0.05, 1.92, 0.28, 0, Math.PI * 2); rg.fill();
        }, { color: '#f6cd6e', depth: 0.95, bevelPx: 4.0 });
      },
    },
    {
      // Mid-back layer: warm translucent fibrous vellum diffuser sheet with subtle wave print
      kind: 'vellum',
      color: '#fff4dc',
      opacity: 0.84,
      translucency: 1.0,
      glow: 0.52,
      glowColor: '#ffcb70',
      paint: (P) => {
        P.marks('wave', { color: '#6b94a3', alpha: 0.28, size: 0.09 });
      },
    },
    {
      // Mid-front hybrid layer: inner Gothic arch cutout + sailing boat silhouette backed by glowing vellum
      kind: 'hybrid',
      holes: [archHole(1.06, 0.58, 2.22)],
      vellumColor: '#fdf2da',
      opacity: 0.82,
      glow: 0.44,
      glowColor: '#ffd484',
      paint: (P) => {
        P.gradient('#496e7a', '#314f5c');
        P.emboss((rg) => {
          rg.lineWidth = 0.05;
          P2.tracePath(rg, archHole(1.16, 0.54, 2.28));
          rg.stroke();
        }, { color: '#dfbe84', depth: 0.85 });
      },
    },
    {
      // Front portal: handmade deckled cotton-rag arch frame with blind-debossed compass filigree & embossed keystone
      kind: 'cutout',
      deckle: { amp: 0.015, fine: 0.005, hairs: 1.1 },
      holes: [archHole(1.28, 0.42, 2.38)],
      paint: (P) => {
        P.gradient('#efe1c6', '#d5be98');
        P.deboss((rg) => {
          rg.lineWidth = 0.04;
          rg.strokeRect(-0.78, 0.14, 1.56, 0.2);
          P2.tracePath(rg, archHole(1.42, 0.38, 2.46));
          rg.stroke();
        }, { depth: 0.9, bevelPx: 3.4, groove: 0.3 });
        P.emboss((rg) => {
          P2.draw2.poly(rg, [[-0.12, 2.4], [0.12, 2.4], [0.16, 2.64], [-0.16, 2.64]]);
        }, { color: '#d99e40', depth: 0.95, bevelPx: 3.8 });
        P.felt(0.45);
      },
    },
  ],
});
wayfinderShrine.focusY = 1.65;

// 3d. Foreground OTS Harbour Post Lantern — 4-Layer Cutout Vellum Lantern (Shot 2 Stop 1 sharp macro focus!)
const lanternOuter = [
  [-0.22, 0], [0.22, 0], [0.22, 2.32], [0.54, 2.44], [0.48, 3.36],
  [0.6, 3.36], [0, 3.82], [-0.6, 3.36], [-0.48, 3.36], [-0.54, 2.44], [-0.22, 2.32],
];
const lanternWindow = archHole(0.56, 2.58, 3.24);
const fgLantern = H.vellumBox({
  x: -2.35, z: 8.8, yaw: 0.25, order: 0.8, res: 1.8,
  w: 1.2, h: 3.82, depth: 0.46, pts: lanternOuter,
  casing: false, hood: false, lampPower: 1.15, lampDist: 9,
  layers: [
    {
      // Back housing plate with embossed brass reflector star
      kind: 'cutout',
      paint: (P) => {
        P.fill('#2b3a46');
        P.emboss((rg) => { rg.beginPath(); rg.arc(0, 2.9, 0.16, 0, Math.PI * 2); rg.fill(); }, { color: '#f2c15a', depth: 0.9 });
      },
    },
    {
      // Translucent amber vellum core pane
      kind: 'vellum',
      pts: P2.shape.roundedRect(0.84, 0.92, 0.1).map(([x, y]) => [x, y + 2.46]),
      color: '#ffe9ad',
      opacity: 0.88,
      translucency: 1.0,
      glow: 0.62,
      glowColor: '#ffc864',
    },
    {
      // Front iron-and-timber lantern frame with cutout arch window, embossed rivets & deckle timber post
      kind: 'hybrid',
      holes: [lanternWindow],
      vellumPts: P2.shape.roundedRect(0.76, 0.84, 0.08).map(([x, y]) => [x, y + 2.5]),
      vellumColor: '#fff2cc',
      opacity: 0.82,
      glow: 0.55,
      deckle: { amp: 0.011, fine: 0.004, hairs: 0.85 },
      paint: (P) => {
        P.fill('#4a3525');
        P.layer((g) => {
          g.fillStyle = '#283844';
          P2.draw2.poly(g, [[-0.54, 2.44], [0.54, 2.44], [0.48, 3.38], [-0.48, 3.38]]);
          P2.draw2.poly(g, [[-0.6, 3.36], [0.6, 3.36], [0, 3.82]]);
        }, '#283844', { depth: 0.75 });
        P.deboss((rg) => {
          rg.lineWidth = 0.032;
          rg.beginPath(); rg.moveTo(0, 0.15); rg.lineTo(0, 2.28); rg.stroke();
        }, { depth: 0.8, groove: 0.28 });
        P.emboss((rg) => {
          for (const rx of [-0.36, 0.36]) for (const ry of [2.56, 3.24]) {
            rg.beginPath(); rg.arc(rx, ry, 0.035, 0, Math.PI * 2); rg.fill();
          }
        }, { color: '#dfa948', depth: 0.92, bevelPx: 3.4 });
      },
    },
  ],
});
fgLantern.focusY = 2.95;
fgLantern.group.userData.allowOcclusion = true;

// Paper Boats in the Lagoon & Coastal Pine / Bush Clusters for 120+ piece density
const [boatPts, boatPaint] = P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#8f4432');
  P2.draw2.poly(g, [[-1.1, 0], [1.1, 0], [1.45, 0.62], [-1.45, 0.62]]);
  g.fillStyle = ink('#f7ebd4');
  P2.draw2.poly(g, [[-0.18, 0.54], [1.05, 0.72], [-0.18, 2.45]]);   // the sails overlap the hull and each other: one cut piece
  g.fillStyle = ink('#d98a3c');
  P2.draw2.poly(g, [[-0.1, 0.54], [-1.0, 0.78], [-0.1, 2.05]]);
}, { w: 3.2, h: 2.6, name: 'boat' });
const boats = [
  H.popup(boatPts, boatPaint, { x: 11.5, z: -13.5, yaw: -0.35, sway: 0.9, deckle: true }),
  H.popup(boatPts, boatPaint, { x: -12.8, z: -16.5, yaw: 0.42, scale: 0.88, sway: 0.9, deckle: true }),
  H.popup(boatPts, boatPaint, { x: 17.5, z: -8.5, yaw: -0.55, scale: 0.78, sway: 0.9, deckle: true }),
];

const pinePts = P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#6b482e');
  P2.draw2.rect(g, -0.24, 0, 0.48, 1.1);
  g.fillStyle = ink('#3f6652');
  P2.draw2.poly(g, [[-1.55, 0.95], [1.55, 0.95], [0, 2.75]]);
  g.fillStyle = ink('#4c7860');
  P2.draw2.poly(g, [[-1.25, 2.0], [1.25, 2.0], [0, 3.65]]);
  g.fillStyle = ink('#5d8a6e');
  P2.draw2.poly(g, [[-0.92, 2.95], [0.92, 2.95], [0, 4.45]]);
}, { w: 3.4, h: 4.6, name: 'pine' });
const pineMat = H.printed(pinePts[0], pinePts[1], { cross: true });

const rDress = P2.rng(88);
const bushPts = P2.shape.mound(rDress, { w: 2.5, h: 1.25, lobes: 6 });
const bushMat = H.printed(bushPts, (P) => {
  P.gradient('#5b7c4e', '#799962');
  P.marks('leaf', { color: '#9ab87a', alpha: 0.45, size: 0.08 });
  P.felt(0.45);
});
const rockPts = P2.shape.mound(rDress, { w: 2.1, h: 1.05, lobes: 4, depth: 0.1 });
const rockMat = H.printed(rockPts, (P) => {
  P.gradient('#8a867c', '#aba598');
  P.marks('dab', { color: '#6b675e', alpha: 0.35, size: 0.09 });
});

const groveCenters = [[-16, -2], [-18, 8], [-11, 11], [14, 8], [17, 0], [8, 11], [-6, -9], [7, -12], [-14, -9], [16, -4]];
for (let gIdx = 0; gIdx < groveCenters.length; gIdx++) {
  const [gx, gz] = groveCenters[gIdx];
  const cl = clusterLayout(gx, gz, { n: 5, size: 2.8, seed: 30 + gIdx });
  cl.forEach((c, k) => {
    if (road.dist(c.x, c.z) < 2.2) return;
    if (k < 2) H.popup(pinePts[0], null, { materials: pineMat, cross: 'full', x: c.x, z: c.z, scale: 0.82 + c.scale * 0.35, sway: 0.85 });
    else if (k < 4) H.popup(bushPts, null, { materials: bushMat, x: c.x, z: c.z, scale: 0.75 + c.scale * 0.35, sway: 0.55 });
    else H.popup(rockPts, null, { materials: rockMat, cross: 'half', x: c.x, z: c.z, scale: 0.7 + c.scale * 0.3 });
  });
}

// ---- 4. Ambient Paper Life & Felt-Piano Harbour Score ------------------------------------------------------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 19, wind: [0.92, 0.38] });
life.flock({ every: 5.5, cross: 5.0, height: 3.1, colors: ['#faf3e6'] });
life.motes({ count: 48, rise: true, glow: true, colors: ['#ffd88a', '#ffb86c'], day: 0.15, night: 1.0 });
H.onStep((t, dt) => {
  const nightK = smootherstep(5.0, 10.5, t);
  life.setNight(nightK);
  life.update(dt, H.target);
});
H.onRestart(() => life.reset(H.target));

const SCORE = {
  bpm: 76,
  chords: [
    [0, [48, 55, 60, 64]], [4, [45, 52, 57, 60]], [8, [41, 48, 53, 57]], [12, [43, 50, 55, 59]],
  ],
  melody: [
    [0.5, 72, 0.30], [1.5, 71, 0.26], [2.5, 67, 0.28], [4.0, 69, 0.32],
    [5.5, 67, 0.25], [6.5, 64, 0.28], [8.0, 65, 0.32], [9.5, 69, 0.30],
    [11.0, 72, 0.34], [12.5, 74, 0.30], [14.0, 72, 0.28],
  ],
  harp: [[2.0, 60], [6.0, 57], [10.0, 65], [13.0, 67]],
};
H.setMusicRenderer((sec, sr, from) => renderScoreOffline(SCORE, sec, { sampleRate: sr, from }));

// ---- 5. Multi-Shot Cinema Direction (5 Shots + 3-Stop Optical Rack Focus + Macro Close-Up + Dolly-Zoom) ---------
const DURATION = 14.5;
const cinema = createCinema(H, {
  duration: DURATION,
  shots: [
    {
      // Shot 1 (0.0 - 3.2s): Tabletop Establishing Overview while the cyclorama & harbour ripple open
      id: 'shot1_establishing',
      duration: 3.2,
      preset: 'establishing',
      target: [0, 2.3, -2.5],
      azimDeg: 14,
      move: { kind: 'orbit', fromDeg: 8, deltaDeg: 12 },
      onEnter: () => H.setOpen(true),
    },
    {
      // Shot 2 (3.2 - 7.0s): Eye-level (13 deg) Over-the-Shoulder behind 4-layer vellum lantern -> 3-stop Rack Focus!
      id: 'shot2_ots_rack_focus',
      duration: 3.8,
      preset: 'ots',
      target: keeper,
      azimDeg: -16,
      pitchDeg: 13,
      dist: 15.2,
      sideOffset: -1.1,
      focus: [
        { at: 0.0, target: fgLantern, focusBand: 0.12, maxBlur: 25, depthScale: 4.5 },
        { at: 0.95, to: keeper, duration: 0.85, overshoot: 0.035, focusBand: 0.15, maxBlur: 23, depthScale: 4.0 },
        { at: 2.35, to: lighthouse, duration: 0.95, focusBand: 0.20, maxBlur: 20, depthScale: 3.3 },
      ],
    },
    {
      // Shot 3 (7.0 - 9.6s): Macro Telephoto Close-Up Truck across Keeper's deckle/emboss/Riso coat to Vellum Shrine!
      id: 'shot3_closeup_microcraft_truck',
      duration: 2.6,
      preset: 'closeup',
      target: [-0.45, 2.05, 2.3],
      azimDeg: 18,
      pitchDeg: 10,
      dist: 10.2,
      fov: 18,
      move: { kind: 'truck', right: 2.15, up: 0.15 },
      focus: [
        { at: 0.0, target: keeper, focusBand: 0.14, maxBlur: 24, depthScale: 4.6 },
        { at: 1.25, to: wayfinderShrine, duration: 0.9, focusBand: 0.15, maxBlur: 23, depthScale: 4.5 },
      ],
    },
    {
      // Shot 4 (9.6 - 12.0s): Dramatic 5-deg Low-Angle Hero Shot + Hitchcock Dolly-Zoom on Debossed Lighthouse
      id: 'shot4_low_hero_dolly_zoom',
      duration: 2.4,
      preset: 'lowHero',
      target: [0, 5.8, -10.5],
      azimDeg: -12,
      pitchDeg: 5,
      dist: 17.5,
      move: { kind: 'dollyZoom', fovFrom: 19, fovTo: 32, anchorDist: 17.5 },
      focus: lighthouse,
    },
    {
      // Shot 5 (12.0 - 14.5s): Smooth glide transition into Crane Boom-Up over the glowing Night Harbour
      id: 'shot5_night_crane_wide',
      duration: 2.5,
      preset: 'wide',
      transition: { type: 'glide', duration: 1.8 },   // 0.9 s moved the camera faster than checkContinuity allows
      from: { target: [0, 4.2, -7], azimDeg: -10, pitchDeg: 18, dist: 24, fov: 26 },
      to: { target: [0, 2.4, -3], azimDeg: 10, pitchDeg: 38, dist: 39, fov: 28 },
      focus: [0, 3.4, -6],
    },
  ],
});

// Dusk-to-Night light arc across Shots 2 -> 5 (rotating key azimuth + igniting H.lamp point lights on embossed normals & vellum)
H.onStep((t) => {
  if (t < 3.5) H.mixMood('golden');
  else if (t < 7.2) H.mixMood('golden', 'dusk', smootherstep(3.5, 7.2, t));
  else H.mixMood('dusk', 'night', smootherstep(7.2, 10.6, t));
});

const check = cinema.checkContinuity({ fps: 60 });
if (!check.ok) console.warn('papercraft cinema continuity warning:', check.issues);

H.start();
window.__cinema = { cinema, cyc, keeper, wayfinderShrine, fgLantern };
