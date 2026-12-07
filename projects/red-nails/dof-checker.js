// projects/red-nails/dof-checker.js
// On-Page Visual Optical DoF & Blur Inspector for 《红指甲》 (Red Nails).
// Overlays real-time Circle-of-Confusion (`cocPx`) bounding boxes, focus crosshair, sharp-depth slab readout,
// GPU CoC heatmap toggle (`post.view = 1`), and a one-click full-sheet shot scanner directly on the web page.

export function installPageDofChecker(film, { autoOpen = false } = {}) {
  const pc = window.__papercraft;
  if (!film || !pc || typeof document === 'undefined' || !document.body) return null;

  let active = !!autoOpen;
  let heatmap = false;
  let showHealthyBoxes = true;
  let rafId = 0;

  // 1. Transparent 2D overlay canvas aligned 1:1 with the WebGL canvas
  const overlay = document.createElement('canvas');
  overlay.id = 'dof-checker-overlay';
  overlay.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;z-index:7;display:none';
  document.body.appendChild(overlay);
  const ctx = overlay.getContext('2d');

  // 2. Floating DoF Inspector Panel (top-right)
  const panel = document.createElement('div');
  panel.id = 'dof-checker-panel';
  panel.style.cssText = [
    'position:fixed;right:14px;top:12px;z-index:9;width:356px;max-height:84vh;overflow-y:auto',
    'display:none;flex-direction:column;gap:8px;padding:10px 12px;border-radius:10px',
    'font:500 12px/1.45 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;color:#ece6d8',
    'background:rgba(14,15,22,0.88);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,0.14)',
    'box-shadow:0 10px 30px rgba(0,0,0,0.45)',
  ].join(';');

  const header = document.createElement('div');
  header.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:6px';
  const title = document.createElement('strong');
  title.textContent = '🔍 页面景深虚化实时检查器 (DoF Checker)';
  title.style.color = '#ffd59a';
  header.appendChild(title);
  panel.appendChild(header);

  const controls = document.createElement('div');
  controls.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px';
  const mkBtn = (label, onClick) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.style.cssText = 'cursor:pointer;border:1px solid rgba(255,255,255,0.18);border-radius:5px;padding:3px 8px;font:500 11.5px/1.3 inherit;color:#f3ede0;background:rgba(255,255,255,0.09)';
    b.addEventListener('click', onClick);
    return b;
  };

  let paused = false;
  const pauseBtn = mkBtn('⏸ 暂停冻结', () => {
    paused = !paused;
    if (paused) {
      pc.step(0, 60);
      pauseBtn.textContent = '▶ 继续播放';
      pauseBtn.style.background = 'rgba(214,128,42,0.65)';
    } else {
      pc.resume();
      pauseBtn.textContent = '⏸ 暂停冻结';
      pauseBtn.style.background = 'rgba(255,255,255,0.09)';
    }
  });

  const heatBtn = mkBtn('🌡️ GPU虚化热力图: 关', () => {
    heatmap = !heatmap;
    if (pc.post) {
      pc.post.view = heatmap ? 1 : 0;
      if (paused) pc.step(0, 60);
    }
    heatBtn.textContent = heatmap ? '🌡️ GPU虚化热力图: 开' : '🌡️ GPU虚化热力图: 关';
    heatBtn.style.background = heatmap ? 'rgba(196,30,36,0.72)' : 'rgba(255,255,255,0.09)';
  });

  const boxFilterBtn = mkBtn('🟩 显示正常框: 开', () => {
    showHealthyBoxes = !showHealthyBoxes;
    boxFilterBtn.textContent = showHealthyBoxes ? '🟩 显示正常框: 开' : '🟥 仅显示异常框';
  });

  const scanBtn = mkBtn('⚡ 扫描本幕全部镜头', () => runFullSheetScan());
  scanBtn.style.background = 'rgba(54,116,184,0.65)';

  controls.append(pauseBtn, heatBtn, boxFilterBtn, scanBtn);
  panel.appendChild(controls);

  const liveStats = document.createElement('div');
  liveStats.style.cssText = 'font-family:ui-monospace,SFMono-Regular,monospace;font-size:11.5px;padding:6px 8px;border-radius:6px;background:rgba(255,255,255,0.06)';
  panel.appendChild(liveStats);

  const liveIssuesBox = document.createElement('div');
  liveIssuesBox.style.cssText = 'display:flex;flex-direction:column;gap:4px';
  panel.appendChild(liveIssuesBox);

  const scanResultsBox = document.createElement('div');
  scanResultsBox.style.cssText = 'display:flex;flex-direction:column;gap:4px;border-top:1px solid rgba(255,255,255,0.1);padding-top:6px';
  panel.appendChild(scanResultsBox);

  document.body.appendChild(panel);

  function jumpToTime(targetT) {
    paused = true;
    pauseBtn.textContent = '▶ 继续播放';
    pauseBtn.style.background = 'rgba(214,128,42,0.65)';
    pc.restart();
    if (targetT > 0) pc.step(targetT, 24);
    drawOverlayFrame();
  }

  function runFullSheetScan() {
    scanResultsBox.textContent = '正在逐镜头扫描本幕全部景深与虚化……';
    setTimeout(() => {
      const wasPaused = paused;
      const res = film.checkDof({ samplesPerShot: 4 });
      if (!wasPaused) pc.resume();
      scanResultsBox.innerHTML = '';
      const summary = document.createElement('div');
      const passCount = res.shotReports.filter((s) => s.ok).length;
      summary.style.cssText = `font-weight:700;color:${res.ok ? '#6ee7a0' : '#ff8a8a'}`;
      summary.textContent = res.ok
        ? `✓ 本幕 ${passCount}/${res.shotReports.length} 个镜头虚化全部正常 (0 异常)`
        : `⚠ 检出 ${res.issues.length} 处虚化问题 (${passCount}/${res.shotReports.length} 个镜头通过)，点击直达：`;
      scanResultsBox.appendChild(summary);

      for (const sr of res.shotReports) {
        const row = document.createElement('div');
        row.style.cssText = [
          'padding:4px 7px;border-radius:5px;cursor:pointer;font-size:11.5px',
          sr.ok
            ? 'background:rgba(46,160,92,0.14);color:#b7f0cc'
            : 'background:rgba(214,48,49,0.22);color:#ffd2d2;border:1px solid rgba(255,110,110,0.35)',
        ].join(';');
        const jumpT = sr.issues[0]?.t ?? +(sr.start + (sr.end - sr.start) * 0.5).toFixed(2);
        row.textContent = sr.ok
          ? `✓ ${sr.shotId} (${sr.start.toFixed(1)}-${sr.end.toFixed(1)}s) · 峰值 ${sr.worstSubjectCocPx}px`
          : `✗ ${sr.shotId} @ ${jumpT}s · ${sr.issues.length} 处异常 (${sr.issues[0].label} ${sr.issues[0].cocPx}px)`;
        row.addEventListener('click', () => jumpToTime(jumpT));
        scanResultsBox.appendChild(row);
      }
    }, 16);
  }

  function syncCanvasLayout() {
    const glCanvas = pc.scene ? document.querySelector('canvas') : null;
    if (!glCanvas) return { w: innerWidth, h: innerHeight };
    const r = glCanvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = Math.max(2, Math.round(r.width));
    const ch = Math.max(2, Math.round(r.height));
    overlay.style.left = `${r.left}px`;
    overlay.style.top = `${r.top}px`;
    overlay.style.width = `${cw}px`;
    overlay.style.height = `${ch}px`;
    if (overlay.width !== Math.round(cw * dpr) || overlay.height !== Math.round(ch * dpr)) {
      overlay.width = Math.round(cw * dpr);
      overlay.height = Math.round(ch * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w: cw, h: ch };
  }

  function drawOverlayFrame() {
    if (!active) return;
    const { w, h } = syncCanvasLayout();
    ctx.clearRect(0, 0, w, h);

    const t = pc.time ?? 0;
    const rep = film.camera?.auditFrameDof
      ? film.camera.auditFrameDof(t, { frameW: w, frameH: h, shortSide: 1080 })
      : null;

    if (rep && rep.slab) {
      const sl = rep.slab;
      liveStats.innerHTML = [
        `镜头: <b>${rep.shotId}</b> · t=${rep.time.toFixed(2)}s`,
        `焦距: <b>${sl.focusZ}m</b> · 清晰带: <b>[${sl.nearSharpZ} .. ${sl.farSharpZ}]m</b>`,
        `uKD: ${sl.uKD} · depthWeight: ${sl.depthWeight} · maxBlur: ${sl.maxBlurPx}px`,
      ].join('<br>');

      // Draw entities back-to-front, defective red boxes last so they always stand out
      const list = [...rep.entities].reverse();
      ctx.font = '600 11px -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif';
      for (const ent of list) {
        if (!ent.hasIssue && !showHealthyBoxes) continue;
        if (!ent.hasIssue && ent.role === 'backdrop' && ent.centralNearMaxCocPx <= 1.2) continue;
        const [x, y, bw, bh] = ent.rectPx;
        const color = ent.hasIssue
          ? '#ff4545'
          : (ent.maxCocPx <= 1.0 ? '#4ade80' : '#fbbf24');

        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = ent.hasIssue ? 2.2 : 1.2;
        if (!ent.hasIssue) ctx.setLineDash([4, 3]);
        ctx.strokeRect(x, y, bw, bh);
        if (ent.hasIssue) {
          ctx.fillStyle = 'rgba(235, 38, 38, 0.16)';
          ctx.fillRect(x, y, bw, bh);
        }

        const tag = ent.hasIssue
          ? `⚠ ${ent.label} ${ent.maxCocPx}px (ΔZ=${ent.deltaZ >= 0 ? '+' : ''}${ent.deltaZ})`
          : `${ent.label} ${ent.medianCocPx}px`;
        const tw = ctx.measureText(tag).width + 10;
        const ty = Math.max(16, y - 3);
        ctx.fillStyle = ent.hasIssue ? 'rgba(185, 22, 22, 0.92)' : 'rgba(16, 20, 28, 0.78)';
        ctx.fillRect(x, ty - 14, tw, 16);
        ctx.fillStyle = color;
        ctx.fillText(tag, x + 5, ty - 2);
        ctx.restore();
      }

      // Draw optical focus point crosshair (`⊕ 焦点`)
      const [fx, fy] = rep.focusPx;
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(fx, fy, 11, 0, Math.PI * 2);
      ctx.moveTo(fx - 17, fy); ctx.lineTo(fx + 17, fy);
      ctx.moveTo(fx, fy - 17); ctx.lineTo(fx, fy + 17);
      ctx.stroke();
      ctx.fillStyle = 'rgba(12,18,28,0.82)';
      ctx.fillRect(fx + 13, fy - 9, 54, 16);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillText('⊕ 焦点', fx + 17, fy + 3);
      ctx.restore();

      // Update live frame issues list
      liveIssuesBox.innerHTML = '';
      if (rep.issues.length === 0) {
        const okEl = document.createElement('div');
        okEl.style.cssText = 'color:#6ee7a0;font-weight:600;padding:3px 6px;background:rgba(46,160,92,0.15);border-radius:5px';
        okEl.textContent = '✓ 当前画面所有主体与前景景深清晰正常';
        liveIssuesBox.appendChild(okEl);
      } else {
        for (const iss of rep.issues.slice(0, 6)) {
          const item = document.createElement('div');
          item.style.cssText = 'color:#ffb8b8;font-size:11px;padding:4px 6px;background:rgba(205,36,36,0.22);border-left:3px solid #ff4d4d;border-radius:4px';
          item.textContent = iss.msg;
          liveIssuesBox.appendChild(item);
        }
      }
    }
  }

  function loop() {
    if (!active) return;
    drawOverlayFrame();
    rafId = requestAnimationFrame(loop);
  }

  function setActive(next) {
    active = !!next;
    overlay.style.display = active ? 'block' : 'none';
    panel.style.display = active ? 'flex' : 'none';
    cancelAnimationFrame(rafId);
    if (active) {
      loop();
    } else if (heatmap && pc.post) {
      heatmap = false;
      pc.post.view = 0;
      heatBtn.textContent = '🌡️ GPU虚化热力图: 关';
      heatBtn.style.background = 'rgba(255,255,255,0.09)';
    }
    return active;
  }

  if (active) setActive(true);

  const api = {
    get active() { return active; },
    toggle: () => setActive(!active),
    open: () => setActive(true),
    close: () => setActive(false),
    scan: runFullSheetScan,
    jumpToTime,
  };
  window.__dofChecker = api;
  return api;
}
