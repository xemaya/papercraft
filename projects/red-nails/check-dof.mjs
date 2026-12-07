#!/usr/bin/env node
// projects/red-nails/check-dof.mjs
// Standalone Page-Equivalent Optical DoF / Blur Checker for 《红指甲》 (Red Nails).
// Usage:
//   node projects/red-nails/check-dof.mjs [--sheet=street_night|house_courtyard|split_panic|house_ending] [--samples=5] [--verbose] [--strict]
//
// Evaluates the EXACT `PaperPost` GPU Circle-of-Confusion (`cocPx`) formula across every visible character, tilted hero
// prop, foreground element, and interior set piece in real 3D world space across all 48 shots (0..300s).

import { installNodeThreeEnvironment } from './node-three-shim.mjs';
installNodeThreeEnvironment();

const { PLAN } = await import('./plan.js');
const { buildStreetNight } = await import('./sheets/street_night.js');
const { buildHouseCourtyard } = await import('./sheets/house_courtyard.js');
const { buildSplitPanic } = await import('./sheets/split_panic.js');
const { buildHouseEnding } = await import('./sheets/house_ending.js');

const args = process.argv.slice(2);
const getArg = (prefix, fallback = null) => {
  const hit = args.find((a) => a.startsWith(prefix + '='));
  return hit ? hit.slice(prefix.length + 1) : fallback;
};
const onlySheet = getArg('--sheet', null);
const samplesPerShot = Math.max(1, Number(getArg('--samples', '4')) || 4);
const verbose = args.includes('--verbose');
const strict = args.includes('--strict');

const builders = {
  street_night: buildStreetNight,
  house_courtyard: buildHouseCourtyard,
  split_panic: buildSplitPanic,
  house_ending: buildHouseEnding,
};

const targetSheets = onlySheet ? [onlySheet] : PLAN.sheets;

console.log('=== 《红指甲》 页面级光学景深虚化检查器 (Optical DoF & Blur Checker @ 1920x1080) ===');

let totalShots = 0;
let passedShots = 0;
const allIssues = [];

for (const sheet of targetSheets) {
  if (!builders[sheet]) {
    console.error(`Unknown sheet: "${sheet}"`);
    process.exit(2);
  }
  globalThis.location = new URL(`http://localhost:5220/index.html?sheet=${sheet}&capture&size=1920x1080`);
  const film = builders[sheet]();
  const res = film.checkDof({ samplesPerShot });

  const [[t0, t1]] = PLAN.rangesOf(sheet);
  const badShots = res.shotReports.filter((r) => !r.ok);
  console.log(
    `\n▶ 幕卷 "${sheet}" [${t0}s - ${t1}s]: ${res.shotReports.length - badShots.length}/${res.shotReports.length} 个镜头通过, 检出 ${res.issues.length} 处虚化异常`,
  );

  for (const sr of res.shotReports) {
    totalShots++;
    if (sr.ok) {
      passedShots++;
      if (verbose) {
        const sl = sr.slab;
        console.log(
          `  [PASS] ${sr.shotId.padEnd(18)} (${sr.start.toFixed(1)}-${sr.end.toFixed(1)}s) | 主体峰值虚化=${sr.worstSubjectCocPx.toFixed(2)}px | 焦距=${sl?.focusZ} 清晰带=[${sl?.nearSharpZ}..${sl?.farSharpZ}] uKD=${sl?.uKD}`,
        );
      }
    } else {
      const sl = sr.slab;
      console.log(
        `  [FAIL] ${sr.shotId.padEnd(18)} (${sr.start.toFixed(1)}-${sr.end.toFixed(1)}s) | 主体峰值虚化=${sr.worstSubjectCocPx.toFixed(2)}px | 焦距=${sl?.focusZ} 清晰带=[${sl?.nearSharpZ}..${sl?.farSharpZ}] uKD=${sl?.uKD} maxBlur=${sl?.maxBlurPx}px`,
      );
      for (const iss of sr.issues) {
        console.log(`         ↳ [${iss.kind}] ${iss.msg}`);
      }
    }
  }
  allIssues.push(...res.issues.map((i) => ({ sheet, ...i })));
}

const byKind = {};
for (const i of allIssues) byKind[i.kind] = (byKind[i.kind] || 0) + 1;

console.log('\n=== 汇总报告 ===');
console.log(`通过镜头: ${passedShots} / ${totalShots} | 虚化异常总数: ${allIssues.length}`);
if (allIssues.length > 0) {
  console.log(
    '异常分类统计: ' + Object.entries(byKind).map(([k, n]) => `${k}: ${n} 处`).join(' | '),
  );
  if (strict) process.exit(1);
} else {
  console.log('✓ 全片所有镜头焦点准确、无前景硬边糊斑、无倾斜卡片首尾失焦、无移轴切头虚化！');
}
