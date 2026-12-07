#!/usr/bin/env node
// Static server for a papercraft film project that also RECEIVES what the page renders. No build step, no dependencies,
// no headless browser: open the project in any browser (your own, an agent's browser pane), and the page's film hook
// (window.__film, lib/paper-film.js) posts its stills, frames and audio stems here.
//
//   node scripts/film_server.mjs <project folder> [--port 5220] [--out .film]
//
//   POST /__shot?name=x          body: a data URL or base64   -> <out>/shots/x.jpg     review stills
//   POST /__frame?name=f00042    body: a data URL or base64   -> <out>/frames/f00042.jpg   one film frame
//   POST /__file?name=music.wav  body: base64                 -> <out>/audio/music.wav     audio stems
//   POST /__clear?what=frames|shots|audio                     empties that folder (a new render)
//   GET  /__status                                            { frames, shots, audio: [...] } what has arrived so far
//
// Then: python scripts/film_encode.py <project folder>  (frames + stems -> MP4, checked).
// capture.py (Playwright, WebCodecs) remains the faster path for a single page; this one needs nothing installed and
// renders a film that spans several pages (lib/paper-film.js names every frame by its place in the whole film).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const flag = (name, dflt) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : dflt; };
const positional = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
const root = path.resolve(positional[0] || '.');
const port = Number(flag('--port', 5220));
const out = path.resolve(root, flag('--out', '.film'));
const DIRS = { '/__shot': 'shots', '/__frame': 'frames', '/__file': 'audio' };

const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.mp4': 'video/mp4', '.wav': 'audio/wav', '.woff2': 'font/woff2',
};
const body = (req) => new Promise((resolve) => { const chunks = []; req.on('data', (c) => chunks.push(c)); req.on('end', () => resolve(Buffer.concat(chunks).toString())); });
const clean = (s, keepDot) => String(s).replace(keepDot ? /[^\w.-]/g : /[^\w-]/g, '_').slice(0, 120) || 'x';
const list = (d) => { try { return fs.readdirSync(path.join(out, d)).filter((f) => !f.startsWith('.')); } catch { return []; } };

http
  .createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x');
    try {
      if (req.method === 'POST' && DIRS[url.pathname]) {
        const dir = path.join(out, DIRS[url.pathname]);
        const raw = url.searchParams.get('name') || 'shot';
        const b64 = (await body(req)).replace(/^data:[\w/+.-]+;base64,/, '');
        const name = url.pathname === '/__file' ? clean(raw, true) : clean(raw, false) + '.jpg';
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, name), Buffer.from(b64, 'base64'));
        return res.writeHead(200).end('ok');
      }
      if (req.method === 'POST' && url.pathname === '/__clear') {
        const what = url.searchParams.get('what');
        if (!['frames', 'shots', 'audio'].includes(what)) return res.writeHead(400).end('what=frames|shots|audio');
        for (const f of list(what)) fs.unlinkSync(path.join(out, what, f));
        return res.writeHead(200).end('ok');
      }
      if (url.pathname === '/__status') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ out, frames: list('frames').length, shots: list('shots').length, audio: list('audio') }));
      }
    } catch (e) {
      return res.writeHead(500).end(String(e && e.message));
    }
    let p = decodeURIComponent(url.pathname);
    if (p.endsWith('/')) p += 'index.html';
    const file = path.join(root, p);
    if (file !== root && !file.startsWith(root + path.sep)) return res.writeHead(403).end();
    fs.readFile(file, (err, data) => {
      if (err) return res.writeHead(404).end('not found');
      res.writeHead(200, { 'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      res.end(data);
    });
  })
  .listen(port, () => console.log(`papercraft film: http://localhost:${port}  (project ${root}, renders into ${out})`));
