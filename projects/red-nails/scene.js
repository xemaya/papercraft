// projects/red-nails/scene.js
// Main browser entry for 《红指甲》 (Red Nails) v2 Director's Cut — 5-minute (300s / 120-bar / 4-sheet) dark papercraft film.
// Dispatches to the active `?sheet=` stage and installs live preview chapter controls when not capturing/rendering.

import { PLAN } from './plan.js';
import { SCORE } from './score.js';
import { FeltPianoPlayer } from './papercraft/lib/paper-music.js';
import { buildStreetNight } from './sheets/street_night.js';
import { buildHouseCourtyard } from './sheets/house_courtyard.js';
import { buildSplitPanic } from './sheets/split_panic.js';
import { buildHouseEnding } from './sheets/house_ending.js';

const Q = new URLSearchParams(location.search);
const SHEET = PLAN.sheets.includes(Q.get('sheet')) ? Q.get('sheet') : PLAN.sheets[0];

const BUILDERS = {
  street_night: buildStreetNight,
  house_courtyard: buildHouseCourtyard,
  split_panic: buildSplitPanic,
  house_ending: buildHouseEnding,
};

window.__sheet = SHEET;
const film = BUILDERS[SHEET]();

// Live interactive preview HUD (hidden automatically during ?capture or ?render)
if (!Q.has('capture') && !Q.has('render')) {
  const player = new FeltPianoPlayer(SCORE);
  const startLiveAudio = async () => {
    await player.start();
    const startBar = Math.floor((window.__papercraft?.time || 0) / 2.5);
    player.barIdx = Math.max(0, startBar);
  };
  addEventListener('pointerdown', startLiveAudio, { once: true });
  addEventListener('keydown', startLiveAudio, { once: true });

  const labels = [
    ['一·夜路电视影', 'street_night', 0],
    ['二·庭院与痴母', 'house_courtyard', 40],
    ['三·雨夜抛尸', 'house_courtyard', 85],
    ['四·排查移轴入屋', 'split_panic', 115],
    ['五·涂红指甲特写', 'split_panic', 155],
    ['六·木牌与儿时闪回', 'house_ending', 195],
    ['七·死寂假结局与变脸', 'house_ending', 245],
  ];

  const bar = document.createElement('div');
  bar.id = 'hint';
  bar.style.cssText = 'position:fixed;left:14px;top:12px;z-index:8;display:flex;gap:6px;flex-wrap:wrap;align-items:center;font:500 12px/1.4 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;color:#e8e2d5;background:rgba(16,16,22,0.72);padding:6px 10px;border-radius:8px;backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,0.1)';
  const clockEl = document.createElement('span');
  clockEl.style.cssText = 'font-family:ui-monospace,monospace;color:#ff8f8f;margin-right:6px;min-width:92px';
  bar.appendChild(clockEl);

  for (const [label, sh, at] of labels) {
    const btn = document.createElement('a');
    const u = new URL(location.href);
    u.searchParams.set('sheet', sh);
    u.searchParams.set('at', String(at));
    btn.href = u.href;
    const active = sh === SHEET;
    btn.textContent = label;
    btn.style.cssText = `text-decoration:none;padding:3px 8px;border-radius:5px;color:${active ? '#fff' : '#bfb8aa'};background:${active ? 'rgba(196,30,36,0.68)' : 'rgba(255,255,255,0.07)'}`;
    bar.appendChild(btn);
  }
  document.body.appendChild(bar);

  setInterval(() => {
    const t = window.__papercraft?.time ?? 0;
    const mm = String(Math.floor(t / 60)).padStart(2, '0');
    const ss = (t % 60).toFixed(1).padStart(4, '0');
    clockEl.textContent = `${mm}:${ss} / 05:00`;
  }, 150);
}

export default film;
