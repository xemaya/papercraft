// projects/red-nails/plan.js
// Engine-free single clock, palette, Chinese paper caption cards, paper flats and light transitions
// for 《红指甲》 (Red Nails) v2 Director's Cut — 300s (5 minutes), 30 fps, 96 bpm (4/4, 1 bar = 2.5s, 120 bars = 9,000 frames).

import { filmPlan, gainTrack } from './papercraft/lib/paper-film.js';

export const PALETTE = {
  // Paper stocks & ground tones
  stockCold: '#e7e4dc',
  stockHouse: '#eae2d3',
  asphalt: '#4a515c',
  asphaltDark: '#363c46',
  sidewalk: '#8e8b82',
  courtyard: '#6e7267',
  moss: '#5c6654',
  reedMud: '#464a42',
  floorWood: '#8c7258',
  tatami: '#b5a688',
  wallExt: '#c6bfb2',
  wallInt: '#d8ceb9',
  roofDark: '#383d47',
  timber: '#4f3c2e',
  ink: '#221a16',

  // Character lead colours & caption index-tab colours
  manSuit: '#4a5568',
  manTab: '#4a5568',
  wifeDress: '#6b4c5b',
  wifeTab: '#6b4c5b',
  sonHoodie: '#2c5282',
  sonScreen: '#4fd1ff',
  sonTab: '#2b6cb0',
  motherRobe: '#7d6b5d',
  motherHair: '#c4bdb2',
  motherTab: '#7c6958',
  boyShirt: '#d99b52',
  policeCoat: '#1a365d',
  policeLightB: '#3182ce',
  policeTab: '#1a365d',
  girlDress: '#efeae0',
  skinPale: '#e8d2b8',
  skinOld: '#d8bfa3',

  // Signature dramatic accents
  crimson: '#c41e24',
  crimsonDark: '#8b151a',
  brazierGlow: '#ff7b29',
  streetLamp: '#f6c168',
  warmSun: '#ffcf87',
};

// 96 bpm, 4/4 -> 1 bar = 2.5 s. 120 bars = 300.0 s.
export const PLAN = filmPlan({
  fps: 30,
  bpm: 96,
  duration: 300,
  acts: [
    { id: 'act1_commute',   sheet: 'street_night',    at: 0 },   // 16 bars: 0.0   -> 40.0 s
    { id: 'act2_courtyard', sheet: 'house_courtyard', at: 40 },  // 18 bars: 40.0  -> 85.0 s
    { id: 'act3_disposal',  sheet: 'house_courtyard', at: 85 },  // 12 bars: 85.0  -> 115.0 s
    { id: 'act4_split',     sheet: 'split_panic',     at: 115 }, // 16 bars: 115.0 -> 155.0 s (Cross-cut & lateral track)
    { id: 'act5_red_nails', sheet: 'split_panic',     at: 155 }, // 16 bars: 155.0 -> 195.0 s (Rebuilt upright nail painting)
    { id: 'act6_plaque',    sheet: 'house_ending',    at: 195 }, // 20 bars: 195.0 -> 245.0 s (Plaque + warm childhood flashback + arrest)
    { id: 'act7_truth',     sheet: 'house_ending',    at: 245 }, // 22 bars: 245.0 -> 300.0 s (5s false-ending silence -> face flip -> truth)
  ],
});

export const A = PLAN.A;

const SP = {
  man:    { who: '男人',     tab: PALETTE.manTab },
  boy:    { who: '儿时的他', tab: PALETTE.boyShirt },
  wife:   { who: '妻子',     tab: PALETTE.wifeTab },
  son:    { who: '儿子',     tab: PALETTE.sonTab },
  mother: { who: '老母亲',   tab: PALETTE.motherTab },
  police: { who: '警察',     tab: PALETTE.policeTab },
  notice: { who: '寻人启事', tab: PALETTE.crimsonDark },
};

// Every Chinese caption card across the 300s clock.
// Strictly satisfies readingTime(text), zero overlap, and sheet boundaries.
export const LINES = [
  // ---- Act 1: 下班路与亮起的电视黑影窗 (0.0 - 40.0s, Sheet 1: street_night) ----
  { t0: 0.9,  t1: 4.4,  sub: '一 出 暗 黑 折 纸 寓 言', text: '红 指 甲', size: 70, tilt: -0.008 },
  { t0: 5.0,  t1: 8.8,  ...SP.man, text: '天黑透了，我却一点也不想推开家门。', x: -0.22, tilt: 0.008 },
  { t0: 9.3,  t1: 12.9, ...SP.man, text: '那间屋子里，没有一处让人喘气的地方。', x: 0.18, tilt: -0.007 },
  { t0: 13.4, t1: 16.8, ...SP.man, text: '妻子眼里只有钱，嘴里全是怨气。', x: -0.25, tilt: 0.009 },
  { t0: 17.3, t1: 21.3, ...SP.man, text: '儿子二十岁了，整天缩在电视前打游戏混日子。', x: 0.24, tilt: -0.008 },
  { t0: 21.8, t1: 25.6, ...SP.man, text: '还有那个痴呆的老母亲，像块甩不掉的烂泥。', x: -0.2, tilt: 0.007 },
  { t0: 26.1, t1: 29.6, ...SP.man, text: '妻子总骂她老不死，我也装作没看见。', x: 0.16, tilt: -0.006 },
  { t0: 30.2, t1: 35.2, ...SP.notice, text: '寻人：七岁女童，扎红头绳，傍晚于本街区走失。', x: 0.0, tilt: 0.005 },

  // ---- Act 2: 草丛后面 (40.0 - 85.0s, Sheet 2: house_courtyard) ----
  { t0: A.act2_courtyard + 7.5,  t1: A.act2_courtyard + 10.9, ...SP.wife, text: '啊——！草丛里……草丛里躺着个孩子！', x: 0.24, tilt: -0.014 },
  { t0: A.act2_courtyard + 13.0, t1: A.act2_courtyard + 16.2, ...SP.man,  text: '红头绳……是寻人启事上那个孩子。', x: -0.2, tilt: 0.008 },
  { t0: A.act2_courtyard + 17.8, t1: A.act2_courtyard + 21.2, ...SP.man,  text: '外面那个小女孩……是怎么回事？！', x: -0.22, tilt: 0.009 },
  { t0: A.act2_courtyard + 21.5, t1: A.act2_courtyard + 24.9, ...SP.son,  text: '她自己跑进院子的，非哭着吵着要回家。', x: 0.24, tilt: -0.008 },
  { t0: A.act2_courtyard + 25.3, t1: A.act2_courtyard + 29.0, ...SP.son,  text: '她不想和我玩，我嫌她太吵，就堵住她的嘴。', x: 0.22, tilt: -0.009 },
  { t0: A.act2_courtyard + 29.3, t1: A.act2_courtyard + 32.4, ...SP.son,  text: '谁知道她那么不经捂，一下就不动了。', x: 0.24, tilt: -0.007 },
  { t0: A.act2_courtyard + 32.8, t1: A.act2_courtyard + 36.8, ...SP.wife, text: '不能报警……报警咱儿子这辈子就全完了！', x: -0.2, tilt: 0.01 },
  { t0: A.act2_courtyard + 38.6, t1: A.act2_courtyard + 42.4, ...SP.mother, text: '嘿嘿……风车转转……好玩呀……', x: 0.14, tilt: -0.01 },

  // ---- Act 3: 雨夜 (85.0 - 115.0s, Sheet 2: house_courtyard) ----
  { t0: A.act3_disposal + 2.2,   t1: A.act3_disposal + 6.4,   ...SP.man,  text: '我就这么一个儿子……绝不能让他去坐牢。', x: -0.18, tilt: 0.008 },
  { t0: A.act3_disposal + 20.4,  t1: A.act3_disposal + 24.3,  ...SP.man,  text: '别怪我。要怪，就怪你自己跑错了院子。', x: 0.2, tilt: -0.01 },

  // ---- Act 4: 挨户排查 (115.0 - 155.0s, Sheet 3: split_panic): every card sits inside the shot of the one who speaks ----
  { t0: A.act4_split + 0.6,      t1: A.act4_split + 4.6,      ...SP.police, text: '河滩发现走失女童遗体，整条街挨家排查！', x: -0.2, tilt: -0.008 },
  { t0: A.act4_split + 6.9,      t1: A.act4_split + 9.75,     ...SP.wife,   text: '警灯过来了！他们在挨家挨户地查！', x: 0.22, tilt: 0.01 },
  { t0: A.act4_split + 9.95,     t1: A.act4_split + 12.45,    ...SP.man,    text: '小声点！天那么黑，没人看见我。', x: -0.2, tilt: -0.007 },
  { t0: A.act4_split + 12.9,     t1: A.act4_split + 16.9,     ...SP.son,    text: '吵死了，把窗帘拉上，别耽误我打通关。', x: 0.24, tilt: 0.009 },
  { t0: A.act4_split + 18.6,     t1: A.act4_split + 22.3,     ...SP.police, text: '这家查完了。下一户，街角那栋旧宅。', x: -0.22, tilt: -0.009 },
  { t0: A.act4_split + 23.0,     t1: A.act4_split + 26.6,     ...SP.wife,   text: '他们往这边来了……下一家就是我们！', x: 0.2, tilt: 0.01 },
  { t0: A.act4_split + 28.3,     t1: A.act4_split + 31.9,     ...SP.mother, text: '嘿嘿……亮晶晶……红的，蓝的……', x: 0.14, tilt: -0.01 },
  { t0: A.act4_split + 33.6,     t1: A.act4_split + 37.4,     ...SP.police, text: '这家灯还亮着，门也没关。先去后院看一圈。', x: -0.2, tilt: -0.008 },

  // ---- Act 5: 红指甲 (155.0 - 195.0s, Sheet 3: split_panic) ----
  { t0: A.act5_red_nails + 0.6,  t1: A.act5_red_nails + 3.9,  ...SP.wife,   text: '衣领上有抓痕……得有人替儿子顶罪。', x: 0.2, tilt: 0.009 },
  { t0: A.act5_red_nails + 4.3,  t1: A.act5_red_nails + 7.3,  ...SP.wife,   text: '妈反正傻了。疯子杀人，不用坐牢。', x: 0.24, tilt: -0.008 },
  { t0: A.act5_red_nails + 10.8, t1: A.act5_red_nails + 14.8, ...SP.man,    text: '……妈，别乱动，儿子给你涂好看的红指甲。', x: -0.18, tilt: 0.008 },
  { t0: A.act5_red_nails + 28.0, t1: A.act5_red_nails + 32.2, ...SP.mother, text: '嘿嘿……红指甲，像花一样……真好看呀……', x: 0.14, tilt: -0.01 },
  { t0: A.act5_red_nails + 35.2, t1: A.act5_red_nails + 38.8, ...SP.police, text: '警察办案！屋里的人，谁都不许动！', x: -0.2, tilt: -0.01 },

  // ---- Act 6: 木牌 (195.0 - 245.0s, Sheet 4: house_ending) ----
  { t0: A.act6_plaque + 0.8,     t1: A.act6_plaque + 4.4,     ...SP.police, text: '老人家，跟我们回局里走一趟吧。', x: -0.22, tilt: -0.007 },
  { t0: A.act6_plaque + 10.6,    t1: A.act6_plaque + 14.6,    ...SP.man,    text: '这块木牌……是我八岁那年，亲手刻给她的。', x: 0.0, tilt: 0.006 },
  { t0: A.act6_plaque + 15.8,    t1: A.act6_plaque + 19.6,    ...SP.boy,    text: '娘，这是我刻的！等我长大了，天天护着你！', x: -0.18, tilt: -0.007 },
  { t0: A.act6_plaque + 20.4,    t1: A.act6_plaque + 25.5,    ...SP.man,    text: '那时候她的手那么暖……她什么都不记得了，还带着这块木头在身上。', x: 0.12, tilt: 0.008 },
  { t0: A.act6_plaque + 28.0,    t1: A.act6_plaque + 31.4,    ...SP.man,    text: '停下！别抓我妈！人根本不是她杀的！', x: -0.22, tilt: -0.011 },
  { t0: A.act6_plaque + 32.0,    t1: A.act6_plaque + 36.2,    ...SP.man,    text: '是我儿子害的人，尸是我抛的，红指甲也是我涂的！', x: -0.18, tilt: 0.01 },
  { t0: A.act6_plaque + 37.3,    t1: A.act6_plaque + 40.6,    ...SP.wife,   text: '你疯了吗？！你想害死我们全家吗！！', x: 0.24, tilt: -0.012 },
  { t0: A.act6_plaque + 41.2,    t1: A.act6_plaque + 45.2,    ...SP.police, text: '涉嫌杀人、抛尸、伪造证据——三个人全部带走！', x: -0.14, tilt: -0.008 },

  // ---- Act 7: 她 (245.0 - 300.0s). 245.0 - 250.8: no card, no music. ----
  { t0: A.act7_truth + 6.2,      t1: A.act7_truth + 8.6,      ...SP.mother, text: '摇啊摇……摇到奈何桥……', x: 0.0, tilt: 0.008 },
  { t0: A.act7_truth + 9.9,      t1: A.act7_truth + 12.3,     ...SP.mother, text: '好了。都走干净了。', x: 0.0, tilt: -0.004 },
  { t0: A.act7_truth + 12.9,     t1: A.act7_truth + 17.2,     ...SP.mother, text: '装了七年傻。七年，没有一个人认真看过我的眼睛。', x: 0.16, tilt: -0.006 },
  { t0: A.act7_truth + 17.9,     t1: A.act7_truth + 21.1,     ...SP.mother, text: '儿媳的巴掌，孙子的唾沫，我都不记。', x: -0.16, tilt: 0.006 },
  { t0: A.act7_truth + 21.4,     t1: A.act7_truth + 24.9,     ...SP.mother, text: '我只记我儿子——每一回，他都把脸转开。', x: -0.14, tilt: -0.005 },
  { t0: A.act7_truth + 25.5,     t1: A.act7_truth + 28.9,     ...SP.mother, text: '那天，那孩子被捂晕了，孙子吓得先跑了。', x: -0.18, tilt: 0.007 },
  { t0: A.act7_truth + 29.2,     t1: A.act7_truth + 32.4,     ...SP.mother, text: '她还有一口气。是我蹲下去，替他收了尾。', x: 0.18, tilt: -0.007 },
  { t0: A.act7_truth + 32.8,     t1: A.act7_truth + 35.4,     ...SP.mother, text: '幸好那个木牌，我还没扔掉。', x: 0.0, tilt: 0.005 },
  { t0: A.act7_truth + 36.2,     t1: A.act7_truth + 38.6,     ...SP.mother, text: '我太了解我儿子了。', x: 0.1, tilt: -0.005 },
  { t0: A.act7_truth + 40.6,     t1: A.act7_truth + 44.6,     ...SP.mother, text: '他总以为自己是个好人，其实就是个窝囊废。', x: -0.12, tilt: 0.005 },
  { t0: A.act7_truth + 45.6,     t1: A.act7_truth + 48.4,     ...SP.mother, text: '长命百岁……好孩子，娘会的。', x: 0.1, tilt: -0.005 },
  { t0: A.act7_truth + 50.0,     t1: A.act7_truth + 53.2,     ...SP.mother, text: '那孩子叫什么来着？……算了，不要紧。', x: 0.0, tilt: 0.004 },
  { t0: A.act7_truth + 53.3,     t1: A.act7_truth + 54.9,     sub: '全 剧 终', text: '红 指 甲', size: 62, tilt: 0.0 },
];

// Paper flats crossing the lens on exact cuts:
// 1. 85.0s (Act 2 -> Act 3): dark slate rain-shoji sliding flat
// 2. 110.0s (the grave -> the upstairs window): dark leaves, sliding
// 3. 115.0s (Sheet 2 -> Sheet 3): dark investigation shutter flip flat
export const FLATS = [
  {
    t: A.act3_disposal,
    kind: 'slide',
    style: 'plain',
    colors: ['#2b313c', '#3d4654', '#1d222b'],
    paint: (P, { w, h, S }) => {
      P.fill('#252b35');
      P.felt(0.75);
      P.draw((g) => {
        g.strokeStyle = 'rgba(210,220,235,0.22)';
        g.lineWidth = 0.03 * S;
        for (let i = -24; i <= 24; i++) {
          const x0 = (i / 24) * w * 0.6;
          g.beginPath(); g.moveTo(x0 - h * 0.18, 0); g.lineTo(x0 + h * 0.18, h); g.stroke();
        }
        g.strokeStyle = 'rgba(22,18,16,0.55)';
        g.lineWidth = 0.08 * S;
        for (const f of [-0.28, 0, 0.28]) {
          g.beginPath(); g.moveTo(w * f, 0); g.lineTo(w * f, h); g.stroke();
        }
      });
      P.innerShade('#0e1117', { alpha: 0.35, blurPx: 28 });
    },
  },
  {
    // 110.0s: he looks back at the house, and a dark flat of leaves crosses the lens on the way there
    t: A.act3_disposal + 25.0,
    kind: 'slide',
    style: 'leaves',
    colors: ['#1c232d', '#2a3440', '#12171e'],
    lead: 0.42,          // the last stamp of his heel is still seen
  },
  {
    t: A.act4_split,
    kind: 'flip',
    style: 'waves',
    colors: ['#1e2636', '#2a374e', '#151c28'],
  },
];

// Light & exposure transitions:
// - Warm golden bloom at 210.0s -> 222.5s for the Childhood Warm Memory Flashback (Act 6 + 15.0s .. 27.5s)
// - Cold stark white-out at 270.0s -> 285.0s for the True Murder Flashback (Act 7 + 25.0s .. 40.0s)
export const GAIN = gainTrack([
  { kind: 'whiteIn',  t: 0,                    dur: 1.8, from: 3.2 },
  { kind: 'dip',      t: A.act2_courtyard,     dur: 1.1, amount: 0.56 },
  { kind: 'dip',      t: A.act6_plaque,        dur: 1.0, amount: 0.54 },
  { kind: 'whiteOut', t: A.act6_plaque + 15.0, dur: 0.9, to: 2.8 },   // 210.0s into warm childhood flashback
  { kind: 'whiteIn',  t: A.act6_plaque + 15.0, dur: 0.9, from: 2.8 },
  { kind: 'whiteOut', t: A.act6_plaque + 27.5, dur: 0.8, to: 2.8 },   // 222.5s back to cold police strobe
  { kind: 'whiteIn',  t: A.act6_plaque + 27.5, dur: 0.8, from: 2.8 },
  { kind: 'whiteOut', t: A.act7_truth + 25.0,  dur: 1.0, to: 3.3 },   // 270.0s into murder flashback theatre
  { kind: 'whiteIn',  t: A.act7_truth + 25.0,  dur: 1.0, from: 3.3 },
  { kind: 'whiteOut', t: A.act7_truth + 40.0,  dur: 1.0, to: 3.3 },   // 285.0s back to glowing brazier
  { kind: 'whiteIn',  t: A.act7_truth + 40.0,  dur: 1.0, from: 3.3 },
  { kind: 'dip',      t: 300.0,                dur: 1.4, amount: 0.58 },
]);
