'use strict';
/* =====================================================================
   光譜博物館 main.js（three.js r128）
   結構：設定 → 工具 → CSV 題庫 → 角色/寵物 → 準備廳 → 博物館 → 問答 → 結算 → 主迴圈
   ===================================================================== */

/* ---------------------------- 設定 ---------------------------- */
const CONFIG = {
  triggerRadius: 4.2,   // 策展人觸發半徑
  moveSpeed: 6.5,
  playerR: 0.45,        // 玩家碰撞半徑
  perZoneMin: 2,        // 每區抽題下限
  perZoneMax: 3,        // 每區抽題上限（一局共 12～18 題）
  hintFactor: 0.5,      // 使用提示後答對，只得一半分
};

const ZONES = [
  { name: '史前陶藝廳', color: 0xffb86c, css: '#ffb86c', curator: '陶土策展人', robe: 0xb5651d, topic: '彩陶紋飾與聚落生活' },
  { name: '青銅禮器廳', color: 0xd99b26, css: '#d99b26', curator: '禮儀策展人', robe: 0x6b4f1d, topic: '祭祀制度與銘文演變' },
  { name: '絲路貿易廳', color: 0xff8c42, css: '#ff8c42', curator: '商隊策展人', robe: 0xa6481b, topic: '路線節點與物產交換' },
  { name: '航海羅盤廳', color: 0x4ea8de, css: '#4ea8de', curator: '航海策展人', robe: 0x1d4e7a, topic: '季風與天文導航' },
  { name: '印刷書法廳', color: 0xf4f1de, css: '#f4f1de', curator: '典籍策展人', robe: 0x7a6e4e, topic: '活字演進與文獻保存' },
  { name: '現代設計廳', color: 0x9b5de5, css: '#9b5de5', curator: '數位策展人', robe: 0x4b2a86, topic: '工業設計與文化轉譯' },
];


const LOOKS = {
  director: { skin: 0xf0cfae, hair: 0xeeeeee, style: 'short', hat: 'none', beard: 'stache', glasses: 1, w: 1.05, h: 1.02 },
  clerk: { skin: 0xe8b48a, hair: 0xc0392b, style: 'bun', hat: 'none', beard: 'none', glasses: 0, w: 1, h: 0.98 },
};
const EXTRA = [
  { look: { skin: 0xe0a77a, hair: 0x3b2a1a, style: 'short', hat: 'band', beard: 'none', glasses: 0, w: 1.14, h: 0.96 },
    bye: ['哇，全部答對！{n}，你對陶器的瞭解真是讓我「陶」醉。這一區就交給你了，下次見！', '不錯喔，{n}！已經掌握大半了。回頭看看錯題的解析，陶土越捏越好看。再見啦！', '別灰心，{n}。我剛學陶的時候，捏出來的杯子還會漏水呢！多看幾次就會了，加油，下次見！'] },
  { look: { skin: 0xf3d3b0, hair: 0xdddddd, style: 'bun', hat: 'crown', beard: 'full', glasses: 0, w: 1.0, h: 1.06 },
    bye: ['禮數周全、對答如流，{n}，老夫佩服！願你一路順遂，後會有期。', '大致不差，{n}。把銘文與禮制再看兩遍，必能更上層樓。慢走！', '失敗為成功之鼎……呃，之母。{n}，慢慢來，下一關一定更好，老夫等你再來！'] },
  { look: { skin: 0xc68642, hair: 0x222222, style: 'short', hat: 'turban', beard: 'stache', glasses: 0, w: 1.05, h: 1.0 },
    bye: ['一路平安，{n}！你是我見過最聰明的旅人，願駱駝與好運與你同行！', '路走得不錯呢，{n}！偶爾繞點遠路也沒關係，看看解析，下一段旅程會更順。再會！', '沙漠裡迷路是常有的事，{n}。商隊的新手也是這樣一步步走出來的，繼續出發吧！'] },
  { look: { skin: 0xd9a066, hair: 0x777777, style: 'short', hat: 'cap', beard: 'full', glasses: 0, w: 1.1, h: 1.04 },
    bye: ['滿分的水手！{n}，順風順水，期待在下一片海域與你重逢，揚帆出發吧！', '航向正確，只是偶爾偏了一點點。{n}，看看解析校正羅盤，一路順風！', '風浪大了點，但每位船長都翻過船。{n}，收好羅盤，下次一定能靠岸！'] },
  { look: { skin: 0xfbe3cf, hair: 0x8a8a99, style: 'long', hat: 'none', beard: 'none', glasses: 1, w: 0.9, h: 0.98 },
    bye: ['字字珠璣，全部答對！{n}，書香滿身的你一定是出色的導覽員。後會有期。', '已經很不錯了，{n}。翻翻錯題的解析，知識會更牢固。我們下次見。', '不要氣餒，{n}。讀書貴在持之以恆，把解析當書籤夾起來，下次一定更好。'] },
  { look: { skin: 0x8d5524, hair: 0x9b5de5, style: 'spiky', hat: 'phones', beard: 'none', glasses: 0, w: 0.95, h: 1.0 },
    bye: ['滿分通關！{n}，你的設計腦袋根本是外掛，保持連線，下次見！', '載入成功 80%！{n}，再檢查一下錯題的 bug 就能升級完整版。登出前記得揮揮手～', '系統出現幾個錯誤，不過除錯就是進步的開始。{n}，重新整理一下心情，我相信你！'] },
];
ZONES.forEach((z, i) => Object.assign(z, EXTRA[i]));

const SOUV = [
  { id: 's1', icon: '🔖', name: '彩陶紋書籤', price: 10, zone: 1, desc: '燙印仰韶彩陶的旋渦紋飾' },
  { id: 's2', icon: '🏺', name: '迷你彩陶罐', price: 30, zone: 1, desc: '掌心大小，可以插一支筆' },
  { id: 's3', icon: '☕', name: '蛋殼黑陶馬克杯', price: 50, zone: 1, desc: '黑亮薄胎，向龍山文化致敬' },
  { id: 's4', icon: '🔑', name: '青銅小鼎鑰匙圈', price: 20, zone: 2, desc: '三足兩耳，問鼎中原隨身帶' },
  { id: 's5', icon: '🔏', name: '金文印章', price: 40, zone: 2, desc: '刻上鐘鼎文的你的名字' },
  { id: 's6', icon: '🐪', name: '駱駝商隊公仔', price: 35, zone: 3, desc: '載滿絲綢與香料的小駱駝' },
  { id: 's7', icon: '🧣', name: '絲路絲綢圍巾', price: 60, zone: 3, desc: '柔滑亮澤，來自東方的奢華' },
  { id: 's8', icon: '🗺️', name: '大航海貼紙組', price: 10, zone: 4, desc: '航線、風玫瑰與海怪' },
  { id: 's9', icon: '🧭', name: '黃銅小羅盤', price: 45, zone: 4, desc: '指針永遠找得到北方' },
  { id: 's10', icon: '⛵', name: '鄭和寶船模型', price: 70, zone: 4, desc: '附帆布與迷你旗幟' },
  { id: 's11', icon: '📖', name: '古籍線裝筆記本', price: 25, zone: 5, desc: '線裝書風格，適合寫筆記' },
  { id: 's12', icon: '🔤', name: '活字印刷印章組', price: 40, zone: 5, desc: '自己排版，蓋出專屬字句' },
  { id: 's13', icon: '🖌️', name: '毛筆書法禮盒', price: 55, zone: 5, desc: '含毛筆、墨條與小硯台' },
  { id: 's14', icon: '🧱', name: '包浩斯積木組', price: 45, zone: 6, desc: '圓、方、三角，基本形的遊戲' },
  { id: 's15', icon: '👜', name: '文創帆布袋', price: 25, zone: 6, desc: '傳統紋樣轉譯成現代圖案' },
];

/* 平面圖（參考花瓣形博物館）：中央圓形大廳 HUB，六間花瓣形展廳環繞，
   西側是入口大廳（館長），東側是結算廳（Forum），全部在同一層、同一個平台。
   座標：x 向東、z 向南（地圖上方＝北）。
   動線：入口大廳 → HUB → 花瓣展廳 → HUB → 結算廳 */
const LAYOUT = {
  hubR: 10, doorHalf: 1.7, wallH: 5,
  petalAngles: [150, 90, 30, -30, -90, -150],      // 展區 1～6：第1區在入口進來的左手邊（西北），順時針繞一圈
  petalProfile: [[9.85, 1.7], [12, 3.0], [15, 5.3], [18.5, 6.9], [22, 8.0], [25.5, 8.3], [28.5, 7.2], [30.6, 4.9], [31.6, 2.4], [32, 0]],
  curatorU: 21.5,
  corridorHalf: 1.7,
  lobby: { x0: -45, x1: -31, z0: -8, z1: 8 },
  forum: { x0: 31, x1: 45, z0: -8, z1: 8, cx: 38 },
  spawn: { x: -36.5, z: 0 },
  director: { x: -40.5, z: 0 },
};
const SHOP = { x0: 31, x1: 45, z0: 8, z1: 24, cx: 38, clerk: { x: 38, z: 23.2 } };
const rad = (d) => d * Math.PI / 180;
const petalDir = (i) => { const a = rad(LAYOUT.petalAngles[i]); return { dx: Math.cos(a), dz: -Math.sin(a) }; };
const petalPt = (i, u, v) => { const d = petalDir(i); return [u * d.dx - v * d.dz, u * d.dz + v * d.dx]; };
ZONES.forEach((z, i) => { const p = petalPt(i, LAYOUT.curatorU, 0); z.cx = p[0]; z.cz = p[1]; });

/* 館長獨白（換裝前） */
const TALK = [
  '歡迎來到光譜博物館！我是這裡的館長。',
  '博物館就要開幕了，可是六個展廳的「小知識卡」全部被弄亂了。我需要一位見習導覽員，幫我把它們整理好。',
  '每個展廳都有一位策展人。從入口大廳走進中央大廳，左手邊第一間就是第 1 區。依序回答他們的問題，就等於幫我把小知識放回正確的位置。',
  '遇到沒把握的題目，可以呼叫「導覽提示牌」。它會跑出來給你線索，不過用了提示，那題只能算一半分，金幣也只有一半喔。',
  '答對題目可以賺到金幣，到結算廳南側的「紀念品商店」就能買到紀念品。全部完成後，到東側結算廳找我領獎！',
  '先說好規則：成績 80 分以上，我會發「聘用書」正式聘用你；60～79 分，先發「待聘用通知書」；沒有達到 60 分的話，我可是會解僱你的……開玩笑的，大概啦。',
  '出發前，先替自己取個名字、調整身高與體型，再換上喜歡的造型吧。之後想改，隨時按小地圖下方的按鈕。',
];

const TIERS = [
  { min: 90, medal: '🥇', badge: '黃金勳章', title: '傳奇文物大師', treasure: 'compass', treasureName: '黃金羅盤', light: 0xffd166 },
  { min: 75, medal: '🥈', badge: '白銀勳章', title: '博物學家', treasure: 'ding', treasureName: '青銅小鼎', light: 0xdfe6ee },
  { min: 60, medal: '🥉', badge: '青銅勳章', title: '專業導覽員', treasure: 'sherd', treasureName: '彩陶碎片', light: 0xffb86c },
  { min: 0, medal: '📄', badge: '資遣證明', title: '被解僱的見習生', treasure: 'ticket', treasureName: '殘破票根（館長塞給你的資遣紀念）', light: 0xbfc8ff },
];

const BODY_TYPES = { neutral: { tw: 0.60, th: 0.71, lh: 0.72 } };

const OPTIONS = {
  hair:        [['messy', '亂翹短髮'], ['short', '短髮'], ['long', '長髮'], ['bun', '丸子頭'], ['twin', '雙馬尾']],
  skin:        [0x1e1e24, 0xf3c9a5, 0xe0a77a, 0xc68642, 0x8d5524, 0x5a3a2a],
  hairColor:   [0xe8b15a, 0x2b2118, 0x6b4226, 0xd9b44a, 0xc0392b, 0x5b6ee1],
  outfit:      [['tunic', '白色長衫'], ['tee', 'T恤'], ['hoodie', '連帽衫'], ['uniform', '導覽外套'], ['robe', '長袍'], ['cape', '披風']],
  outfitColor: [0xf4efe2, 0x3a86ff, 0xef476f, 0x06d6a0, 0xffd166, 0x9b5de5, 0xf8f9fa],
  acc:         [['none', '無'], ['glasses', '眼鏡'], ['cap', '棒球帽'], ['scarf', '圍巾'], ['phones', '耳機']],
  pet:         [['cat', '小貓'], ['dog', '小狗'], ['rabbit', '兔子'], ['slime', '史萊姆']],
};
const OPTION_TITLES = [
  ['skin', '膚色'], ['hair', '髮型'], ['hairColor', '髮色'], ['outfit', '衣著'],
  ['outfitColor', '衣服顏色'], ['acc', '飾品'], ['pet', '隨行小寵物'],
];

/* ---------------------------- 工具 ---------------------------- */
const $ = (s) => document.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
function shuffle(arr) {
  const r = arr.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}
function lerpAngle(a, b, t) {
  const d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
  return a + d * t;
}
function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
const std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.9, metalness: 0 }, o || {}));
const basic = (c, o) => new THREE.MeshBasicMaterial(Object.assign({ color: c }, o || {}));
function mesh(geo, mat, x, y, z) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x || 0, y || 0, z || 0);
  m.castShadow = !(mat.transparent || mat.isMeshBasicMaterial);
  m.receiveShadow = !mat.isMeshBasicMaterial;
  return m;
}

let toastTimer = 0;
function toast(msg, ms) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), Math.min(7000, Math.max((ms || 2200) * 1.8, 3800 + msg.length * 140)));
}

/* ---------------------------- 音效與語音 ---------------------------- */
let actx = null;
let soundOn = true;
function ensureAudio() {
  if (!actx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) actx = new AC();
  }
  if (actx && actx.state === 'suspended') actx.resume();
}
function tone(freq, start, dur, type, vol) {
  if (!actx) return;
  const o = actx.createOscillator();
  const g = actx.createGain();
  o.type = type || 'sine';
  o.frequency.value = freq;
  const t0 = actx.currentTime + start;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol || 0.15, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(actx.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}
function sfx(kind) {
  if (!soundOn) return;
  ensureAudio();
  if (kind === 'ok') { tone(784, 0, 0.18); tone(1047, 0.1, 0.3); }
  else if (kind === 'bad') { tone(190, 0, 0.28, 'sawtooth', 0.1); tone(140, 0.12, 0.3, 'sawtooth', 0.1); }
  else if (kind === 'click') tone(620, 0, 0.06, 'triangle', 0.08);
  else if (kind === 'hint') { tone(523, 0, 0.12); tone(659, 0.1, 0.12); tone(523, 0.2, 0.16); }
  else if (kind === 'coin') { tone(988, 0, 0.08, 'square', 0.08); tone(1319, 0.07, 0.2, 'square', 0.08); }
  else if (kind === 'stamp') { tone(95, 0, 0.25, 'square', 0.28); tone(55, 0.02, 0.35, 'sawtooth', 0.22); }
  else if (kind === 'fanfare') { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.14, 0.4, 'triangle', 0.14)); }
}
function speak(text) {
  if (!soundOn || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-TW';
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  } catch (e) { /* 部分瀏覽器不支援，忽略 */ }
}

/* ---------------------------- CSV 題庫 ---------------------------- */
function parseCSV(text) {
  const rows = [];
  let row = [], cur = '', inQ = false;
  if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"') {
        if (text[i + 1] === '"') { cur += '"'; i++; } else inQ = false;
      } else cur += c;
    } else if (c === '"') inQ = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cur); cur = '';
      if (row.some((x) => x.trim() !== '')) rows.push(row);
      row = [];
    } else cur += c;
  }
  row.push(cur);
  if (row.some((x) => x.trim() !== '')) rows.push(row);
  return rows;
}

async function loadQuestions() {
  let text;
  try {
    const res = await fetch('data/questions.csv', { cache: 'no-cache' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    text = await res.text();
  } catch (err) {
    // 單頁預覽版：題庫內嵌在 <script id="csvData"> 裡
    const emb = document.getElementById('csvData');
    if (emb) text = emb.textContent; else throw err;
  }
  const rows = parseCSV(text);
  const head = rows.shift().map((s) => s.trim());
  const bank = [];
  rows.forEach((r) => {
    if (r.length < head.length) return;
    const o = {};
    head.forEach((h, i) => { o[h] = (r[i] || '').trim(); });
    const q = {
      id: o.id, zone: parseInt(o.zone, 10), difficulty: o.difficulty, question: o.question,
      options: [o.option1, o.option2, o.option3, o.option4], answer: parseInt(o.answer, 10),
      hint: o.hint, explanation: o.explanation,
    };
    if (q.zone >= 1 && q.zone <= ZONES.length && q.question && q.options.every(Boolean) && q.answer >= 1 && q.answer <= 4) bank.push(q);
  });
  for (let z = 1; z <= ZONES.length; z++) {
    if (bank.filter((q) => q.zone === z).length < CONFIG.perZoneMax) {
      throw new Error('第 ' + z + ' 區題目不足 ' + CONFIG.perZoneMax + ' 題，請檢查 questions.csv');
    }
  }
  return bank;
}

/* ---------------------------- 遊戲狀態 ---------------------------- */
const cfg = { name: '小小導覽員', height: 1, build: 1, skin: 0x1e1e24, hair: 'messy', hairColor: 0xe8b15a, outfit: 'tunic', outfitColor: 0xf4efe2, acc: 'none', pet: 'cat' };
const state = {
  phase: 'talk',      // talk | intro | explore | quiz | result
  bank: [], plan: [], zoneIdx: 0, qi: 0, log: [],
  hintUsed: false, answered: false, bankReady: false, loadError: '', coins: 0, owned: [], score: 0,
};
const joy = { x: 0, y: 0, id: null };
const keys = { up: false, down: false, left: false, right: false, rotL: false, rotR: false };
let time = 0;

/* ---------------------------- 角色與寵物 ---------------------------- */
/* ---------------------------- 角色（低多邊形 Q 版：深色臉、白色小眼睛、一塊塊的髮型） ---------------------------- */
const lp = (col, o) => std(col, Object.assign({ flatShading: true, roughness: 0.85, metalness: 0 }, o || {}));
const FACE = 0x1e1e24;
function qHair(hd, st, m, R, cy) {
  if (st === 'bald') return;
  const put = (geo, x, y, z, rx, ry, rz) => { const o = mesh(geo, m, x * R, cy + y * R, z * R); o.rotation.set(rx || 0, ry || 0, rz || 0); hd.add(o); return o; };
  hd.add(mesh(new THREE.SphereGeometry(R * 1.13, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.42), m, 0, cy, 0));
  hd.add(mesh(new THREE.SphereGeometry(R * 1.13, 8, 6, Math.PI, Math.PI, 0, Math.PI * 0.62), m, 0, cy, 0));
  for (let i = -2; i <= 2; i++) {                                   // 斜斜掃過額頭的瀏海
    const x = i * 0.21, y = 0.52 - Math.abs(i) * 0.05, z = Math.sqrt(Math.max(0.05, 1.2 - x * x - y * y)) * 0.93;
    const b = put(new THREE.BoxGeometry(0.24 * R, 0.13 * R, 0.2 * R), x, y, z, -0.5, -x * 0.5, i * -0.12);
    if (i === -2) b.scale.set(1.2, 1.5, 1.2);
  }
  [-1, 1].forEach((s) => put(new THREE.BoxGeometry(0.2 * R, 0.7 * R, 0.62 * R), s * 1.06, -0.02, -0.05));
  if (st === 'messy' || st === 'spiky') {
    [[-0.5, 1.12, 0.1, 0.5], [-0.15, 1.28, 0.2, 0.15], [0.25, 1.22, 0.1, -0.25], [0.55, 1.05, -0.05, -0.6], [0.05, 1.2, -0.45, 0]].forEach((q) => put(new THREE.ConeGeometry(0.26 * R, 0.7 * R, 5), q[0], q[1], q[2], 0, 0, q[3]));
  }
  if (st === 'long') put(new THREE.BoxGeometry(2.0 * R, 2.1 * R, 0.5 * R), 0, -0.55, -0.95);
  if (st === 'bun') put(new THREE.IcosahedronGeometry(0.5 * R, 0), 0, 1.25, -0.2);
  if (st === 'twin') [-1, 1].forEach((s) => { put(new THREE.IcosahedronGeometry(0.42 * R, 0), s * 1.18, 0.35, -0.2); put(new THREE.ConeGeometry(0.3 * R, 1.3 * R, 5), s * 1.2, -0.5, -0.2, 0, 0, Math.PI); });
}
function addFace(hd, R, cy, skin, browMat) {
  const lum = skin && skin.color ? 0.3 * skin.color.r + 0.59 * skin.color.g + 0.11 * skin.color.b : 0, ink = lum > 0.22;     // 淺膚色用深色眼睛，深色臉用白色眼睛
  const white = ink ? std(0x14141a, { roughness: 0.5 }) : std(0xffffff, { roughness: 0.4, emissive: 0xffffff, emissiveIntensity: 0.4 });
  [-1, 1].forEach((s) => {
    const ex = s * 0.36 * R, ez = Math.sqrt(Math.max(0.01, R * R - ex * ex)) * 0.99;
    const eye = mesh(new THREE.BoxGeometry(0.11 * R, 0.3 * R, 0.06 * R), white, ex, cy, ez); eye.rotation.y = s * 0.37; hd.add(eye);
    const bz = Math.sqrt(Math.max(0.01, R * R - ex * ex - 0.09 * R * R)) * 0.99;
    const brow = mesh(new THREE.BoxGeometry(0.3 * R, 0.07 * R, 0.06 * R), white, ex, cy + 0.3 * R, bz); brow.rotation.z = s * 0.2; brow.rotation.y = s * 0.37; hd.add(brow);
  });
  const sm = mesh(new THREE.BoxGeometry(0.26 * R, 0.045 * R, 0.05 * R), std(ink ? 0x7a3b30 : 0xe8e2d6), 0, cy - 0.36 * R, Math.sqrt(Math.max(0.01, R * R - 0.13 * R * R)) * 0.98);
  hd.add(sm);
  return sm;
}

function buildAvatar(c) {
  const B = BODY_TYPES.neutral, g = new THREE.Group(), tun = c.outfit === 'tunic';
  const skin = lp(c.skin == null ? FACE : c.skin), cloth = lp(c.outfitColor), pants = lp(tun ? 0x5b3a26 : 0x3a3a44), boot = lp(tun ? 0x4a2f1c : 0x2b2b30), hairM = lp(c.hairColor);
  const trim = lp(0x4a3320), gold = lp(0xf2b632, { metalness: 0.5 }), white = lp(0xf4f1ea);
  const lh = B.lh, th = B.th, tw = B.tw, top = lh + th, legs = [], arms = [];

  [-1, 1].forEach((s) => {                                          // 腿與靴子
    const p = new THREE.Group();
    p.position.set(s * tw * 0.26, lh, 0);
    p.add(mesh(new THREE.CylinderGeometry(0.11, 0.095, lh, 6), c.outfit === 'robe' ? cloth : pants, 0, -lh / 2, 0));
    p.add(mesh(new THREE.BoxGeometry(0.23, 0.17, 0.31), boot, 0, -lh + 0.085, 0.04));
    p.add(mesh(new THREE.BoxGeometry(0.21, 0.07, 0.15), boot, 0, -lh + 0.05, 0.2));
    g.add(p); legs.push(p);
  });
  if (c.outfit === 'robe') g.add(mesh(new THREE.CylinderGeometry(tw * 0.5, tw * 0.95, lh, 7), cloth, 0, lh / 2, 0));
  if (tun) g.add(mesh(new THREE.CylinderGeometry(tw * 0.6, tw * 0.98, 0.5, 7), cloth, 0, lh + 0.02, 0));

  g.add(mesh(new THREE.BoxGeometry(tw, th, 0.34), cloth, 0, lh + th / 2, 0));     // 軀幹
  [-1, 1].forEach((s) => { const sh = mesh(new THREE.BoxGeometry(0.22, 0.12, 0.3), cloth, s * (tw / 2 - 0.02), top - 0.03, 0); sh.rotation.z = -s * 0.25; g.add(sh); });
  if (c.outfit === 'tee') g.add(mesh(new THREE.BoxGeometry(0.2, 0.2, 0.02), white, 0, lh + th * 0.62, 0.175));
  else if (c.outfit === 'hoodie') {
    const hood = mesh(new THREE.IcosahedronGeometry(0.22, 0), cloth, 0, top + 0.0, -0.16); hood.scale.set(1.3, 0.8, 0.9); g.add(hood);
    g.add(mesh(new THREE.BoxGeometry(0.34, 0.16, 0.02), lp(0x000000, { transparent: true, opacity: 0.25 }), 0, lh + 0.2, 0.175));
    [-1, 1].forEach((s) => g.add(mesh(new THREE.BoxGeometry(0.025, 0.2, 0.02), white, s * 0.07, top - 0.17, 0.18)));
  } else if (c.outfit === 'uniform') {
    g.add(mesh(new THREE.BoxGeometry(0.16, th, 0.02), white, 0, lh + th / 2, 0.175));
    g.add(mesh(new THREE.BoxGeometry(0.06, 0.34, 0.025), lp(0x2a2a33), 0, lh + th * 0.58, 0.19));
    g.add(mesh(new THREE.BoxGeometry(0.09, 0.07, 0.03), lp(0x2a2a33), 0, top - 0.12, 0.19));
    [-1, 1].forEach((s) => { const lap = mesh(new THREE.BoxGeometry(0.07, th * 0.8, 0.025), cloth, s * 0.1, lh + th * 0.55, 0.19); lap.rotation.z = s * 0.14; g.add(lap); });
  } else if (c.outfit === 'robe') g.add(mesh(new THREE.BoxGeometry(tw + 0.02, 0.07, 0.36), gold, 0, lh + 0.03, 0));
  else if (c.outfit === 'cape') {
    g.add(mesh(new THREE.CylinderGeometry(0.4, 0.55, 1.0, 8, 1, true, Math.PI / 2, Math.PI), lp(0x6b3f23, { side: THREE.DoubleSide }), 0, top - 0.5, -0.02));
    g.add(mesh(new THREE.IcosahedronGeometry(0.045, 0), gold, 0, top - 0.04, 0.2));
  }
  if (c.outfit === 'uniform' || c.outfit === 'tee' || c.outfit === 'hoodie' || tun) {
    g.add(mesh(new THREE.BoxGeometry(tw + 0.03, 0.08, 0.37), trim, 0, lh + 0.05, 0));
    g.add(mesh(new THREE.BoxGeometry(0.09, 0.07, 0.02), gold, 0, lh + 0.05, 0.19));
  }
  const bag = new THREE.Group();                                                 // 小背包
  bag.add(mesh(new THREE.BoxGeometry(0.26, 0.24, 0.1), lp(0x8a5a2b), 0, 0, 0)); bag.add(mesh(new THREE.BoxGeometry(0.28, 0.08, 0.12), lp(0x6b4220), 0, 0.09, 0));
  bag.position.set(0, lh + th * 0.35, -0.24); g.add(bag);

  [-1, 1].forEach((s) => {                                                       // 手臂與深色小手
    const p = new THREE.Group();
    p.position.set(s * (tw / 2 + 0.1), top - 0.08, 0);
    const sl = c.outfit === 'tee' ? 0.26 : 0.52;
    p.add(mesh(new THREE.BoxGeometry(0.17, sl, 0.19), tun ? lp(0x6a4630) : cloth, 0, -sl / 2, 0));
    if (c.outfit === 'tee') p.add(mesh(new THREE.BoxGeometry(0.14, 0.28, 0.16), skin, 0, -sl - 0.13, 0));
    else p.add(mesh(new THREE.BoxGeometry(0.19, 0.06, 0.21), trim, 0, -sl + 0.03, 0));
    const hnd = mesh(new THREE.IcosahedronGeometry(0.1, 0), skin, 0, -0.6, 0); hnd.scale.set(1, 1.1, 0.85); p.add(hnd);
    g.add(p); arms.push(p);
  });

  const hd = new THREE.Group();                                                  // 頭
  hd.position.set(0, top + 0.05, 0);
  g.add(mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.12, 6), skin, 0, top + 0.02, 0));
  hd.add(mesh(new THREE.IcosahedronGeometry(0.31, 1), skin, 0, 0.3, 0));
  addFace(hd, 0.31, 0.3, skin, hairM);
  qHair(hd, c.hair, hairM, 0.31, 0.3);

  if (c.acc === 'glasses') {
    [-1, 1].forEach((s) => hd.add(mesh(new THREE.TorusGeometry(0.095, 0.016, 5, 8), white, s * 0.11, 0.3, 0.3)));
    hd.add(mesh(new THREE.BoxGeometry(0.06, 0.014, 0.014), white, 0, 0.31, 0.31));
  } else if (c.acc === 'cap') {                                                  // 黃色安全帽風格
    hd.add(mesh(new THREE.SphereGeometry(0.37, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.45), lp(0xffd23f), 0, 0.31, 0));
    hd.add(mesh(new THREE.BoxGeometry(0.5, 0.035, 0.3), lp(0xe6b800), 0, 0.37, 0.36));
  } else if (c.acc === 'scarf') {
    const sc = mesh(new THREE.TorusGeometry(0.22, 0.075, 5, 8), lp(0xf4a261), 0, -0.04, 0); sc.rotation.x = Math.PI / 2; hd.add(sc);
    hd.add(mesh(new THREE.BoxGeometry(0.12, 0.34, 0.05), lp(0xf4a261), 0.1, -0.2, 0.2));
  } else if (c.acc === 'phones') {
    hd.add(mesh(new THREE.TorusGeometry(0.34, 0.03, 5, 10, Math.PI), lp(0x555560), 0, 0.3, 0));
    [-1, 1].forEach((s) => { const cup = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.09, 6), lp(0xef476f), s * 0.34, 0.3, 0); cup.rotation.z = Math.PI / 2; hd.add(cup); });
  }
  g.add(hd);
  g.userData = { legs, arms, head: hd };
  return g;
}

function buildPetRaw(type) {
  const g = new THREE.Group();
  const col = { cat: 0xf4a261, dog: 0xc69c6d, rabbit: 0xf7f7f7, slime: 0x5eead4 }[type];
  const m = std(col, type === 'slime' ? { transparent: true, opacity: 0.85, roughness: 0.2 } : {});
  const dark = std(0x1d1d1d);
  const addEyes = (y, z, dx) => [-1, 1].forEach((s) => g.add(mesh(new THREE.SphereGeometry(0.035, 8, 8), dark, s * dx, y, z)));
  if (type === 'slime') {
    const b = mesh(new THREE.SphereGeometry(0.34, 20, 16), m, 0, 0.26, 0);
    b.scale.set(1, 0.8, 1);
    g.add(b);
    addEyes(0.34, 0.3, 0.11);
  } else {
    const body = mesh(new THREE.SphereGeometry(0.28, 16, 12), m, 0, 0.3, 0);
    body.scale.set(0.9, 0.8, 1.2);
    g.add(body);
    g.add(mesh(new THREE.SphereGeometry(0.2, 16, 12), m, 0, 0.52, 0.3));
    addEyes(0.56, 0.47, 0.08);
    [-1, 1].forEach((s) => g.add(mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.18, 8), m, s * 0.12, 0.09, 0.18)));      // 前肢
    [-1, 1].forEach((s) => g.add(mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.18, 8), m, s * 0.13, 0.09, -0.2)));     // 後肢
    if (type === 'cat') {
      [-1, 1].forEach((s) => g.add(mesh(new THREE.ConeGeometry(0.07, 0.15, 8), m, s * 0.12, 0.72, 0.3)));
      const tail = mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.4, 8), m, 0, 0.45, -0.38);
      tail.rotation.x = -0.9;
      g.add(tail);
      g.add(mesh(new THREE.SphereGeometry(0.03, 8, 8), std(0xff7b8a), 0, 0.5, 0.49));
    } else if (type === 'dog') {
      [-1, 1].forEach((s) => {
        const ear = mesh(new THREE.BoxGeometry(0.07, 0.2, 0.1), std(0x7a5230), s * 0.2, 0.55, 0.3);
        ear.rotation.z = s * 0.3;
        g.add(ear);
      });
      g.add(mesh(new THREE.SphereGeometry(0.05, 8, 8), dark, 0, 0.5, 0.5));
      const tail = mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.3, 8), m, 0, 0.5, -0.36);
      tail.rotation.x = -0.6;
      g.add(tail);
    } else if (type === 'rabbit') {
      [-1, 1].forEach((s) => g.add(mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.34, 8), m, s * 0.08, 0.84, 0.28)));
      [-1, 1].forEach((s) => g.add(mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.28, 8), std(0xffb3c1), s * 0.08, 0.84, 0.31)));
      g.add(mesh(new THREE.SphereGeometry(0.08, 10, 8), std(0xffffff), 0, 0.35, -0.34));
      g.add(mesh(new THREE.SphereGeometry(0.03, 8, 8), std(0xff7b8a), 0, 0.5, 0.49));
    }
  }
  g.userData = { jumpT: -1 };
  return g;
}

const LABELS = [];
function makeLabel(text, opt) {
  opt = opt || {};
  const w = opt.w || 512, h = opt.h || 128;
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthTest: true, depthWrite: false }));
  sp.userData = { cv, opt, base: { x: opt.sx || 3, y: opt.sy || 0.75 } };
  sp.scale.set(opt.sx || 3, opt.sy || 0.75, 1);
  sp.renderOrder = 10;
  LABELS.push(sp);
  drawLabel(sp, text, opt.color || '#fff', opt.bg || 'rgba(20,18,28,.75)');
  return sp;
}
function drawLabel(sp, text, color, bg) {
  const cv = sp.userData.cv, ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);
  if (bg) {
    ctx.fillStyle = bg;
    const r = 28;
    ctx.beginPath();
    ctx.moveTo(r, 4); ctx.lineTo(cv.width - r, 4); ctx.quadraticCurveTo(cv.width - 4, 4, cv.width - 4, r);
    ctx.lineTo(cv.width - 4, cv.height - r); ctx.quadraticCurveTo(cv.width - 4, cv.height - 4, cv.width - r, cv.height - 4);
    ctx.lineTo(r, cv.height - 4); ctx.quadraticCurveTo(4, cv.height - 4, 4, cv.height - r);
    ctx.lineTo(4, r); ctx.quadraticCurveTo(4, 4, r, 4); ctx.fill();
  }
  ctx.fillStyle = color;
  ctx.font = sp.userData.opt.font || 'bold 56px "LXGW WenKai TC","PingFang TC","Microsoft JhengHei",sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cv.width / 2, cv.height / 2 + 3);
  sp.material.map.needsUpdate = true;
}

function lowPoly(root) {          // 把寵物改成與人物相同的低多邊形、平面著色風格
  root.traverse((m) => {
    if (!m.isMesh) return;
    const g = m.geometry, p = g.parameters || {};
    if (g.type === 'SphereGeometry') m.geometry = new THREE.SphereGeometry(p.radius, 7, 5, p.phiStart, p.phiLength, p.thetaStart, p.thetaLength);
    else if (g.type === 'CylinderGeometry') m.geometry = new THREE.CylinderGeometry(p.radiusTop, p.radiusBottom, p.height, 6, 1, p.openEnded, p.thetaStart, p.thetaLength);
    else if (g.type === 'ConeGeometry') m.geometry = new THREE.ConeGeometry(p.radius, p.height, 5, 1, p.openEnded, p.thetaStart, p.thetaLength);
    else if (g.type === 'TorusGeometry') m.geometry = new THREE.TorusGeometry(p.radius, p.tube, 5, 8, p.arc);
    else if (g.type === 'TorusKnotGeometry') m.geometry = new THREE.TorusKnotGeometry(p.radius, p.tube, 28, 5, p.p, p.q);
    if (m.material && m.material.isMeshStandardMaterial) { m.material = m.material.clone(); m.material.flatShading = true; m.material.needsUpdate = true; }
  });
  return root;
}
function buildPet(type) { return lowPoly(buildPetRaw(type)); }
function makeSign(lines, color, w, h) {
  const cv = document.createElement('canvas');
  cv.width = 1024; cv.height = Math.round(1024 * h / w);
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#5a4128';
  ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.fillStyle = 'rgba(0,0,0,.2)'; for (let y = cv.height / 4; y < cv.height; y += cv.height / 4) ctx.fillRect(0, y, cv.width, 6);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, cv.width, 18);
  ctx.fillRect(0, cv.height - 18, cv.width, 18);
  ctx.fillStyle = '#e3b84a'; [[30, 44], [cv.width - 30, 44], [30, cv.height - 44], [cv.width - 30, cv.height - 44]].forEach((q) => { ctx.beginPath(); ctx.arc(q[0], q[1], 9, 0, 7); ctx.fill(); });
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '500 44px "LXGW WenKai TC",sans-serif';
  ctx.fillText(lines[0], cv.width / 2, cv.height * 0.27);
  ctx.fillStyle = '#fff4d6';
  ctx.font = '900 96px "Chiron GoRound TC",serif';
  ctx.fillText(lines[1], cv.width / 2, cv.height * 0.55);
  ctx.fillStyle = '#ead9b0';
  ctx.font = '400 38px "LXGW WenKai TC",sans-serif';
  ctx.fillText(lines[2] || '', cv.width / 2, cv.height * 0.82);
  return mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) }));
}

/* 寶物（展櫃文物 / 結算獎品共用） */
function buildTreasure(kind) {
  const g = new THREE.Group();
  if (kind === 'compass') {
    const gold = std(0xf2b632, { metalness: 0.9, roughness: 0.25, emissive: 0x4a3200 });
    g.add(mesh(new THREE.TorusGeometry(0.7, 0.09, 14, 40), gold));
    const face = mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.06, 40), std(0xfff3d6), 0, 0, 0);
    face.rotation.x = Math.PI / 2;
    g.add(face);
    const n = mesh(new THREE.ConeGeometry(0.1, 0.6, 3), std(0xe63946, { emissive: 0x440000 }), 0, 0.28, 0.06);
    const s2 = mesh(new THREE.ConeGeometry(0.1, 0.6, 3), std(0x2a2a2a), 0, -0.28, 0.06);
    s2.rotation.z = Math.PI;
    g.add(n, s2);
    g.add(mesh(new THREE.SphereGeometry(0.07, 12, 10), gold, 0, 0, 0.09));
    g.add(mesh(new THREE.TorusGeometry(0.12, 0.03, 8, 16), gold, 0, 0.82, 0));
  } else if (kind === 'ding') {
    const bronze = std(0xb07a3a, { metalness: 0.7, roughness: 0.4, emissive: 0x2a1500 });
    g.add(mesh(new THREE.CylinderGeometry(0.55, 0.45, 0.55, 28), bronze, 0, 0.6, 0));
    [0, 1, 2].forEach((i) => {
      const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
      g.add(mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.5, 10), bronze, Math.cos(a) * 0.35, 0.25, Math.sin(a) * 0.35));
    });
    [-1, 1].forEach((s) => {
      const ear = mesh(new THREE.TorusGeometry(0.12, 0.035, 8, 14), bronze, s * 0.5, 0.95, 0);
      g.add(ear);
    });
    g.add(mesh(new THREE.TorusGeometry(0.55, 0.04, 8, 30), bronze, 0, 0.88, 0).rotateX(Math.PI / 2));
  } else if (kind === 'sherd') {
    const clay = mesh(new THREE.DodecahedronGeometry(0.6), std(0xd08a4e, { roughness: 0.9 }), 0, 0.5, 0);
    clay.scale.set(1.3, 0.55, 0.95);
    g.add(clay);
    for (let i = 0; i < 3; i++) {
      const stripe = mesh(new THREE.BoxGeometry(0.9, 0.04, 0.05), std(0x3b1f0f), 0, 0.42 + i * 0.1, 0.52);
      stripe.rotation.z = 0.15 * (i - 1);
      g.add(stripe);
    }
  } else {
    const t = mesh(new THREE.BoxGeometry(1.5, 0.04, 0.75), std(0xfff3d6, { emissive: 0x1a1608 }), 0, 0.5, 0);
    g.add(t);
    g.add(mesh(new THREE.BoxGeometry(0.2, 0.05, 0.75), std(0xef476f), 0.55, 0.5, 0));
    g.add(mesh(new THREE.BoxGeometry(0.85, 0.05, 0.08), std(0x3a86ff), -0.18, 0.5, 0.15));
    g.add(mesh(new THREE.BoxGeometry(0.65, 0.05, 0.08), std(0x3a86ff), -0.28, 0.5, -0.05));
    g.rotation.z = 0.2;
  }
  return g;
}

const CY = (a, b, h, c, x, y, z, o) => mesh(new THREE.CylinderGeometry(a, b, h, 16), std(c, o), x, y, z);
const BX = (w, h, d, c, x, y, z, o) => mesh(new THREE.BoxGeometry(w, h, d), std(c, o), x, y, z);
const SP = (r, c, x, y, z, o) => mesh(new THREE.SphereGeometry(r, 14, 10), std(c, o), x, y, z);
const TR = (r, t, c, x, y, z, o) => mesh(new THREE.TorusGeometry(r, t, 8, 24), std(c, o), x, y, z);
const LA = (pts, c, o) => mesh(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), 24), std(c, Object.assign({ side: THREE.DoubleSide, roughness: 0.85 }, o || {})));
const ART = [
  [ // 史前陶藝：彩陶壺、蛋殼黑陶杯、磨製石斧、尖底瓶
    () => { const g = new THREE.Group(); g.add(LA([[0, 0], [.3, 0], [.42, .18], [.46, .42], [.36, .62], [.24, .72], [.3, .84]], 0xd98b4a)); [[.45, .42], [.38, .58]].forEach((p) => { const b = TR(p[0], .025, 0x3b1f0f, 0, p[1], 0); b.rotation.x = Math.PI / 2; g.add(b); }); return g; },
    () => { const g = new THREE.Group(); g.add(LA([[0, 0], [.26, 0], [.2, .05], [.06, .16], [.05, .5], [.2, .62], [.32, .8], [.3, .98], [.27, .98], [.26, .8]], 0x1b1b22, { roughness: .25, metalness: .35 })); return g; },
    () => { const g = new THREE.Group(); g.add(CY(.04, .04, .95, 0x8d5a2b, 0, .475, 0)); g.add(BX(.5, .3, .09, 0x8a8f94, -.2, .8, 0)); g.add(BX(.05, .3, .1, 0xdfe3e6, -.45, .8, 0)); g.add(TR(.05, .015, 0x5a3a1a, 0, .7, 0)); return g; },
    () => { const g = new THREE.Group(); g.add(LA([[0, 0], [.05, .02], [.22, .28], [.33, .52], [.25, .75], [.12, .86], [.16, .98]], 0xc77b46)); [-1, 1].forEach((s) => g.add(TR(.07, .02, 0x7a4020, s * .3, .55, 0))); return g; },
  ],
  [ // 青銅禮器：鼎、爵、戈、甲骨
    () => { const d = buildTreasure('ding'); d.scale.setScalar(.8); const g = new THREE.Group(); g.add(d); return g; },
    () => { const g = new THREE.Group(), br = 0x9a6b2e, o = { metalness: .7, roughness: .4 }; g.add(LA([[0, .35], [.18, .35], [.3, .5], [.36, .7], [.3, .72], [.1, .5]], br, o)); [0, 1, 2].forEach((k) => { const a = k * 2.094 + .5; g.add(CY(.035, .02, .38, br, Math.cos(a) * .14, .18, Math.sin(a) * .14, o)); }); const sp = mesh(new THREE.ConeGeometry(.08, .3, 8), std(br, o), .42, .72, 0); sp.rotation.z = -1.2; g.add(sp); g.add(TR(.12, .025, br, -.3, .55, 0, o)); return g; },
    () => { const g = new THREE.Group(), br = 0x8a6a2a, o = { metalness: .7, roughness: .4 }; g.add(CY(.03, .03, 1.0, 0x6b3f1d, 0, .5, 0)); g.add(BX(.62, .12, .03, br, .3, .9, 0, o)); const tip = mesh(new THREE.ConeGeometry(.07, .2, 4), std(br, o), .7, .9, 0); tip.rotation.z = -Math.PI / 2; g.add(tip); g.add(BX(.1, .3, .03, br, .1, .78, 0, o)); return g; },
    () => { const g = new THREE.Group(); const s = SP(.5, 0xcdb98a, 0, .3, 0); s.scale.set(1, .3, .78); g.add(s); [[-.2, .2], [.1, .25], [.25, -.1], [-.1, -.15]].forEach((p, k) => { const m = BX(.3, .012, .04, 0x3a2a14, p[0], .46, p[1]); m.rotation.y = k * .9; g.add(m); }); return g; },
  ],
  [ // 絲路貿易：絲綢、駱駝、葡萄、琉璃瓶
    () => { const g = new THREE.Group(); [[0xc0392b, -.2, .17], [0xf4a261, .2, .17], [0x2a9d8f, 0, .5]].forEach((r) => { const c = CY(.17, .17, .9, r[0], 0, r[2], r[1]); c.rotation.z = Math.PI / 2; g.add(c); }); return g; },
    () => { const g = new THREE.Group(), c = 0xc9a063; const b = SP(.3, c, 0, .62, 0); b.scale.set(1.5, .8, .8); g.add(b); [[-.3, .2], [-.3, -.2], [.3, .2], [.3, -.2]].forEach((p) => g.add(CY(.045, .04, .45, c, p[0], .25, p[1]))); const nk = CY(.07, .09, .5, c, .5, .85, 0); nk.rotation.z = -.5; g.add(nk); g.add(SP(.12, c, .62, 1.08, 0)); [-.18, .14].forEach((x) => g.add(SP(.12, 0xb88a4e, x, .95, 0))); g.add(SP(.02, 0x111111, .7, 1.12, .07)); return g; },
    () => { const g = new THREE.Group(); [[0, .8, 0], [.12, .68, .04], [-.12, .68, -.04], [.04, .68, .13], [-.04, .68, -.13], [.1, .54, -.05], [-.1, .54, .05], [0, .54, .1], [0, .54, -.1], [0, .4, 0]].forEach((p) => g.add(SP(.1, 0x6a2c91, p[0], p[1], p[2], { roughness: .3 }))); g.add(CY(.015, .015, .2, 0x5a3a1a, 0, .92, 0)); g.add(BX(.3, .015, .2, 0x3a9d4f, .12, .96, 0)); return g; },
    () => { const g = new THREE.Group(); g.add(LA([[0, 0], [.22, 0], [.3, .2], [.2, .5], [.08, .62], [.1, .95], [.16, 1.0]], 0x3ec6c0, { transparent: true, opacity: .75, roughness: .1 })); return g; },
  ],
  [ // 航海羅盤：羅盤、帆船、船舵、地球儀
    () => { const c = buildTreasure('compass'); c.scale.setScalar(.6); c.position.y = .5; const g = new THREE.Group(); g.add(c); return g; },
    () => { const g = new THREE.Group(); g.add(BX(.9, .18, .32, 0x7a4b2a, 0, .2, 0)); const bow = BX(.3, .18, .28, 0x7a4b2a, .55, .27, 0); bow.rotation.z = -.3; g.add(bow); g.add(CY(.025, .025, .95, 0x5a3a1a, 0, .65, 0)); g.add(BX(.03, .5, .5, 0xf5f0e0, .05, .55, 0)); g.add(BX(.03, .3, .35, 0xf5f0e0, .05, .98, 0)); g.add(BX(.01, .08, .18, 0xe63946, .0, 1.12, .1)); return g; },
    () => { const g = new THREE.Group(), w = 0x8d5a2b; g.add(TR(.4, .04, w, 0, .8, 0)); for (let k = 0; k < 4; k++) { const sp = CY(.025, .025, 1.0, w, 0, .8, 0); sp.rotation.z = k * Math.PI / 4; g.add(sp); } g.add(SP(.09, 0xd9a441, 0, .8, 0, { metalness: .8 })); g.add(CY(.05, .07, .5, w, 0, .25, 0)); return g; },
    () => { const g = new THREE.Group(); g.add(SP(.38, 0x2a6fb0, 0, .62, 0, { roughness: .4 })); [[.3, .5, .8], [-.8, .2, .5], [.6, -.4, -.7], [-.4, .6, -.7]].forEach((d) => { const L = Math.hypot(d[0], d[1], d[2]) / .38; const l = SP(.13, 0x3a9d4f, d[0] / L, .62 + d[1] / L, d[2] / L); l.scale.set(1, 1, .45); l.lookAt(d[0], .62 + d[1], d[2]); g.add(l); }); const r = TR(.46, .02, 0xd9a441, 0, .62, 0, { metalness: .8 }); r.rotation.y = Math.PI / 2; g.add(r); g.add(CY(.03, .03, .2, 0x444444, 0, .13, 0)); g.add(CY(.2, .25, .05, 0x222222, 0, .03, 0)); return g; },
  ],
  [ // 印刷書法：古籍、筆硯、活字、掛軸
    () => { const g = new THREE.Group(); [[0xf4f1de, .9], [0x8d6e63, .75], [0xe9c46a, .6]].forEach((b, k) => g.add(BX(b[1], .16, .6, b[0], 0, .1 + k * .17, 0))); return g; },
    () => { const g = new THREE.Group(); g.add(BX(.8, .12, .5, 0x222226, 0, .06, 0, { roughness: .3 })); g.add(BX(.62, .02, .34, 0x0a0a0c, 0, .125, 0)); const h = CY(.025, .025, .9, 0xc9a86a, .1, .6, -.05); h.rotation.z = .35; g.add(h); const t = mesh(new THREE.ConeGeometry(.05, .2, 8), std(0x111111), .29, .1, -.05); t.rotation.z = Math.PI + .35; g.add(t); return g; },
    () => { const g = new THREE.Group(); g.add(BX(.9, .06, .7, 0x5a3a1a, 0, .03, 0)); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const h = .18 + ((i * 3 + j) % 3) * .06; g.add(BX(.2, h, .2, 0xd8b26a, -.28 + i * .28, .06 + h / 2, -.22 + j * .22)); } return g; },
    () => { const g = new THREE.Group(); g.add(BX(.8, .5, .012, 0xf2e8c9, 0, .5, 0)); [.78, .24].forEach((y) => { const r = CY(.05, .05, .95, 0x7a4b2a, 0, y, 0); r.rotation.z = Math.PI / 2; g.add(r); }); [[.1, .62, .5], [-.1, .5, .4], [.05, .38, .55]].forEach((p) => g.add(BX(p[2], .035, .014, 0x222222, p[0] * .3, p[1], .01))); return g; },
  ],
  [ // 現代設計：抽象雕塑、鋼管椅、檯燈、基本形積木
    () => { const g = new THREE.Group(); g.add(mesh(new THREE.TorusKnotGeometry(.32, .1, 80, 12), std(ZONES[5].color, { emissive: ZONES[5].color, emissiveIntensity: .18, roughness: .5 }), 0, .5, 0)); return g; },
    () => { const g = new THREE.Group(), ch = 0xcfd4da, o = { metalness: .9, roughness: .2 }; g.add(BX(.5, .05, .5, 0x1d1d1d, 0, .5, 0)); const bk = BX(.5, .42, .05, 0x1d1d1d, 0, .78, -.25); bk.rotation.x = -.15; g.add(bk); [[-.22, .22], [.22, .22], [-.22, -.22], [.22, -.22]].forEach((p) => g.add(CY(.018, .018, .5, ch, p[0], .25, p[1], o))); [-.22, .22].forEach((x) => { const r = CY(.018, .018, .5, ch, x, .22, 0, o); r.rotation.x = Math.PI / 2; g.add(r); }); return g; },
    () => { const g = new THREE.Group(); g.add(CY(.22, .25, .05, 0x222222, 0, .03, 0)); g.add(CY(.02, .02, .7, 0xcfd4da, 0, .4, 0, { metalness: .9 })); g.add(mesh(new THREE.SphereGeometry(.26, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), std(0xf4f1de, { emissive: 0xffe9a8, emissiveIntensity: .6, side: THREE.DoubleSide }), 0, .75, 0)); return g; },
    () => { const g = new THREE.Group(); g.add(BX(.4, .4, .4, 0xe63946, -.3, .2, 0)); g.add(SP(.22, 0x3a86ff, .15, .22, .1)); g.add(mesh(new THREE.ConeGeometry(.22, .5, 3), std(0xffd166), .1, .25, -.3)); return g; },
  ],
];
const ARTINFO = [
  [['彩陶壺', '仰韶文化的代表，表面用紅、黑顏料畫出花紋。這些紋飾也讓它被稱為彩陶文化。'], ['蛋殼黑陶高柄杯', '龍山文化的名品，杯壁薄如蛋殼。表面磨得黑亮，要靠快輪製陶技術才做得出來。'], ['磨製石斧', '新石器時代把石頭磨得更鋒利，裝上木柄後用來砍樹、開墾。磨製石器是這個時代的特徵。'], ['尖底瓶', '仰韶文化常見的汲水器，尖底在水中會自動傾倒裝水。裝滿後瓶子又會自己立正。']],
  [['青銅鼎', '商周最重要的禮器，用來煮肉祭祀，也象徵權力。鼎的數量代表貴族的身分高低。'], ['青銅爵', '用來溫酒、飲酒的三足酒器，常在祭祀典禮上使用。它和鼎一樣是商周禮制的一部分。'], ['青銅戈', '長柄的青銅兵器，用橫向的刃鉤啄敵人。商周的戰車兵常帶著它上戰場。'], ['甲骨', '商人把問題刻在龜甲獸骨上，再用火灼燒看裂紋占卜。這些文字就是甲骨文。']],
  [['絲綢', '由蠶絲織成，是中國輸往西方最著名的商品。絲路也因此得名。'], ['駱駝', '沙漠商隊的主力，耐渴又能負重。它們把貨物與文化一起帶過沙漠。'], ['葡萄', '葡萄是經由西域傳入中國的作物，苜蓿與胡桃也是。張騫出使西域後，這類物產漸漸增多。'], ['玻璃瓶', '西方的玻璃器皿隨商隊來到中國，在當時十分稀有。絲路上流通的不只絲綢，也有各式珍寶。']],
  [['羅盤', '磁針受地球磁場影響，會指向南北。宋代已有把它用在航海的記載，大大幫助了遠洋航行。'], ['帆船', '季風推動帆船往返海上。明代鄭和就率領大艦隊七次下西洋。'], ['船舵', '舵輪用來控制船的方向，是掌舵者的象徵。迷霧大海中，好舵手要看羅盤與星象。'], ['地球儀', '新航路開闢後，歐洲人發現世界比想像中大。哥倫布抵達美洲、達伽馬繞過好望角都在這個時期。']],
  [['線裝古籍', '紙張普及後，書籍以手抄或印刷流傳。線裝是明清常見的裝訂方式。'], ['筆墨紙硯', '毛筆、墨、紙、硯合稱文房四寶。王羲之的《蘭亭序》就是用這樣的工具寫成。'], ['活字印刷', '北宋畢昇用膠泥刻出可重複排列的活字。後來古騰堡也在歐洲發展出金屬活字。'], ['書法掛軸', '書法是用毛筆寫字的藝術，講究筆畫與氣韻。敦煌出土的《金剛經》是現存最早有明確日期的印刷品。']],
  [['扭結雕塑', '現代設計愛用簡潔、流動的曲線。它提醒我們：好設計也能同時是藝術。'], ['鋼管椅', '包浩斯設計師用彎曲的鋼管做椅子，講求簡單又能量產。這也是「形隨機能」的好例子。'], ['檯燈', '工業革命之後，生活用品能大量製造。好的燈具兼顧好用、好看與安全。'], ['基本形積木', '圓形、方形、三角形是包浩斯的基本語彙。他們主張把藝術與工業生產結合。']],
];
let artCur = -1;
function buildArtifact(i, k) { return lowPoly(ART[i][k % 4]()); }

function buildCurator(zone, L) {
  L = L || zone.look;
  const g = new THREE.Group(), w = L.w || 1;
  const skin = lp(L.skin != null ? L.skin : 0xe0a77a), robe = lp(zone.robe), acc = lp(zone.color, { emissive: zone.color, emissiveIntensity: 0.22 });
  const hairM = lp(L.hair), white = lp(0xf4f1ea);
  g.add(mesh(new THREE.CylinderGeometry(0.28 * w, 0.5 * w, 1.2, 7), robe, 0, 0.6, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.31 * w, 0.31 * w, 0.12, 7), acc, 0, 1.05, 0));
  const stole = mesh(new THREE.TorusGeometry(0.27 * w, 0.065, 5, 8), acc, 0, 1.22, 0); stole.rotation.x = Math.PI / 2; g.add(stole);
  [-1, 1].forEach((s) => { const sh = mesh(new THREE.BoxGeometry(0.2, 0.12, 0.3), robe, s * 0.26 * w, 1.2, 0); sh.rotation.z = -s * 0.3; g.add(sh); });
  const hd = new THREE.Group(); hd.position.set(0, 1.45, 0); g.add(hd);
  hd.add(mesh(new THREE.IcosahedronGeometry(0.27, 1), skin));
  const sm = addFace(hd, 0.27, 0, skin, hairM);
  qHair(hd, L.style, hairM, 0.27, 0);
  if (L.hat === 'band') { const t = mesh(new THREE.TorusGeometry(0.28, 0.035, 5, 8), lp(0xc0392b), 0, 0.12, 0); t.rotation.x = Math.PI / 2; hd.add(t); hd.add(mesh(new THREE.BoxGeometry(0.09, 0.14, 0.04), lp(0xc0392b), 0.3, 0.1, -0.02)); }
  if (L.hat === 'turban') { const t = mesh(new THREE.IcosahedronGeometry(0.3, 1), lp(zone.color), 0, 0.14, 0); t.scale.set(1.05, 0.75, 1.05); hd.add(t); hd.add(mesh(new THREE.IcosahedronGeometry(0.05, 0), lp(0xe63946), 0, 0.16, 0.3)); }
  if (L.hat === 'cap') { hd.add(mesh(new THREE.CylinderGeometry(0.29, 0.31, 0.14, 8), lp(0x1d4e7a), 0, 0.2, 0)); hd.add(mesh(new THREE.BoxGeometry(0.44, 0.03, 0.2), lp(0x111111), 0, 0.15, 0.29)); hd.add(mesh(new THREE.IcosahedronGeometry(0.04, 0), gold0(), 0, 0.28, 0.1)); }
  if (L.hat === 'crown') { hd.add(mesh(new THREE.CylinderGeometry(0.2, 0.27, 0.2, 8), acc, 0, 0.31, 0)); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; hd.add(mesh(new THREE.ConeGeometry(0.05, 0.14, 4), acc, Math.cos(a) * 0.2, 0.48, Math.sin(a) * 0.2)); } }
  if (L.hat === 'phones') { hd.add(mesh(new THREE.TorusGeometry(0.3, 0.03, 5, 10, Math.PI), lp(0x555560), 0, 0.02, 0)); [-1, 1].forEach((s) => { const cp = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 6), lp(0x9b5de5, { emissive: 0x9b5de5, emissiveIntensity: 0.3 }), s * 0.3, 0.02, 0); cp.rotation.z = Math.PI / 2; hd.add(cp); }); }
  if (L.beard === 'full') { const b = mesh(new THREE.IcosahedronGeometry(0.2, 0), hairM, 0, -0.2, 0.1); b.scale.set(1.1, 1.2, 0.75); hd.add(b); }
  if (L.beard === 'stache') { const m = mesh(new THREE.BoxGeometry(0.24, 0.06, 0.06), hairM, 0, -0.1, 0.25); hd.add(m); }
  if (L.glasses) { [-1, 1].forEach((s) => hd.add(mesh(new THREE.TorusGeometry(0.08, 0.014, 5, 8), white, s * 0.1, 0, 0.26))); hd.add(mesh(new THREE.BoxGeometry(0.06, 0.012, 0.012), white, 0, 0.01, 0.27)); }
  const arms = [-1, 1].map((s) => {
    const p = new THREE.Group(); p.position.set(s * 0.36 * w, 1.15, 0);
    p.add(mesh(new THREE.BoxGeometry(0.13, 0.5, 0.15), robe, 0, -0.25, 0));
    const hn = mesh(new THREE.IcosahedronGeometry(0.08, 0), skin, 0, -0.56, 0); hn.scale.set(1, 1.1, 0.85); p.add(hn);
    p.add(mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.06, 6), acc, 0, -0.48, 0));
    p.rotation.x = -0.3; g.add(p); return p;
  });
  g.userData = { armR: arms[1], armL: arms[0], smile: sm };
  g.scale.y = L.h || 1;
  return g;
}
const gold0 = () => lp(0xffd166, { metalness: 0.5 });
function curatorAnim(g, wv, dt) {
  const u = g.userData, k = Math.min(1, dt * 10);
  u.armR.rotation.z += ((wv ? 2.5 + Math.sin(time * 9) * 0.4 : 0.1) - u.armR.rotation.z) * k;
  u.armR.rotation.x += ((wv ? 0 : -0.3) - u.armR.rotation.x) * k;
  const sc = wv ? 1.5 : 1;
  u.smile.scale.x += (sc - u.smile.scale.x) * k; u.smile.scale.y = u.smile.scale.x;
}

/* 牆上的博物館告示 */
const PL = [['請勿觸摸', '✋', 1], ['請勿飲食', '🍔', 1], ['請保持安靜', '🤫', 1], ['禁止閃光燈', '📷', 1], ['請勿奔跑', '🏃', 1], ['請勿攀爬展櫃', '🧗', 1], ['禁止吸菸', '🚬', 1], ['請愛護文物', '💛', 0], ['請依序參觀', '🚶', 0], ['兒童請由大人陪同', '👨‍👧', 0]];
function plaque(p, x, z, nx, nz, y) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256;
  const c = cv.getContext('2d'), col = p[2] ? '#c0392b' : '#1f6fb2';
  c.fillStyle = '#8d5a2b'; c.fillRect(0, 0, 512, 256);
  c.fillStyle = '#7a4c22'; for (let y = 20; y < 256; y += 34) c.fillRect(0, y, 512, 3);
  c.fillStyle = '#f4e6c4'; c.fillRect(22, 22, 468, 212);
  c.strokeStyle = col; c.lineWidth = 8; c.strokeRect(34, 34, 444, 188);
  [[12, 12], [500, 12], [12, 244], [500, 244]].forEach((q) => { c.fillStyle = '#e3b84a'; c.beginPath(); c.arc(q[0], q[1], 6, 0, 7); c.fill(); });
  c.font = '84px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p[1], 256, 92);
  if (p[2]) { c.lineWidth = 12; c.beginPath(); c.arc(256, 92, 62, 0, Math.PI * 2); c.moveTo(212, 48); c.lineTo(300, 136); c.stroke(); }
  c.fillStyle = col; c.font = 'bold ' + (p[0].length > 6 ? 50 : 68) + 'px "LXGW WenKai TC",sans-serif'; c.fillText(p[0], 256, 201);
  const m = mesh(new THREE.PlaneGeometry(1.6, 0.8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) }), x, y || 2.3, z);
  m.rotation.y = Math.atan2(nx, nz);
  museum.scene.add(m);
}
function profV(u) { const P = LAYOUT.petalProfile; for (let k = 0; k < P.length - 1; k++) if (u >= P[k][0] && u <= P[k + 1][0]) return P[k][1] + (P[k + 1][1] - P[k][1]) * (u - P[k][0]) / (P[k + 1][0] - P[k][0]); return 5; }
function inPoly(x, z, pts) { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
function nearBuilding(x, z, m) {
  if (Math.hypot(x, z) < LAYOUT.hubR + m) return true;
  if (Math.abs(z) < 1.7 + m && Math.abs(x) < 46 + m) return true;
  const rs = [LAYOUT.lobby, LAYOUT.forum, SHOP];
  if (rs.some((r) => x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m)) return true;
  return shapes.petals.some((p) => { if (inPoly(x, z, p)) return true; return p.some((q) => Math.hypot(q[0] - x, q[1] - z) < m + 3); });
}
function makeTree(x, z, sc) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  g.add(mesh(new THREE.CylinderGeometry(0.25 * sc, 0.4 * sc, 2.4 * sc, 7), std(0x6b4a2f, { flatShading: true }), 0, 1.2 * sc, 0));
  const cols = [0x3f7a35, 0x4f9142, 0x6aa84f, 0x2f6a2f];
  for (let k = 0; k < 6; k++) g.add(mesh(new THREE.IcosahedronGeometry(rnd(1.4, 2.4) * sc, 1), std(cols[k % 4], { flatShading: true, roughness: 1 }), rnd(-1.4, 1.4) * sc, (2.6 + rnd(0, 2.2)) * sc, rnd(-1.4, 1.4) * sc));
  museum.scene.add(g); museum.trees.push(g);
}
function buildNature() {
  const s = museum.scene, stoneT = stoneTex();
  const placed = (n, m, rx, z0, z1, fn) => { let k = 0, tries = 0; while (k < n && tries++ < n * 30) { const x = rnd(-rx, rx), z = rnd(z0, z1); if (nearBuilding(x, z, m)) continue; fn(x, z, k++); } return k; };
  const ground = mesh(new THREE.PlaneGeometry(500, 230), std(0xffffff, { map: grassTex(), roughness: 1 }), 0, -0.03, 71); ground.rotation.x = -Math.PI / 2; ground.castShadow = false; s.add(ground);
  const seaT = cvTex(512, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#46b9ad'); g.addColorStop(1, '#7fdcc0'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { c.strokeStyle = 'rgba(255,255,255,' + rnd(0.15, 0.5) + ')'; c.lineWidth = rnd(2, 5); c.beginPath(); const x = rnd(0, w), y = rnd(0, h); c.moveTo(x, y); c.quadraticCurveTo(x + rnd(10, 30), y + rnd(-6, 6), x + rnd(40, 90), y + rnd(-4, 4)); c.stroke(); } }, [45, 13]);
  const sea = mesh(new THREE.PlaneGeometry(900, 260), std(0xffffff, { map: seaT, roughness: 0.25, metalness: 0.1 }), 0, -0.12, -174); sea.rotation.x = -Math.PI / 2; sea.castShadow = false; s.add(sea); museum.water = seaT;
  const sand = mesh(new THREE.PlaneGeometry(900, 5), std(0xe6d6a2, { roughness: 1 }), 0, 0.01, -45.5); sand.rotation.x = -Math.PI / 2; sand.castShadow = false; s.add(sand);
  const foam = mesh(new THREE.PlaneGeometry(900, 0.8), basic(0xffffff, { transparent: true, opacity: 0.6 }), 0, 0.02, -48.4); foam.rotation.x = -Math.PI / 2; s.add(foam);
  const d = new THREE.Object3D(), col = new THREE.Color();
  const tufts = new THREE.InstancedMesh(new THREE.ConeGeometry(0.16, 0.6, 4), std(0xffffff, { flatShading: true, roughness: 1 }), 2200);
  tufts.count = placed(2200, 1.2, 110, -43, 120, (x, z, k) => { d.position.set(x, 0.25, z); d.rotation.set(rnd(-0.2, 0.2), rnd(0, 6), rnd(-0.2, 0.2)); const sc = rnd(0.7, 1.6); d.scale.set(sc, sc * rnd(0.8, 1.5), sc); d.updateMatrix(); tufts.setMatrixAt(k, d.matrix); col.setHSL(rnd(0.22, 0.3), rnd(0.5, 0.7), rnd(0.25, 0.42)); tufts.setColorAt(k, col); });
  tufts.instanceColor.needsUpdate = true; s.add(tufts);
  const pal = [0xffffff, 0xffffff, 0xe6efff, 0xf3e8ff];
  const dp = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 9), std(0xffffff, { roughness: 1 }), 1400), dc = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 7, 6), std(0xf2c230, { roughness: 1 }), 1400);
  const nd = placed(1400, 1.2, 110, -43, 120, (x, z, k) => { const sc = rnd(0.7, 1.7); d.position.set(x, 0.3 * sc, z); d.rotation.set(rnd(-0.5, 0.5), rnd(0, 6), rnd(-0.5, 0.5)); d.scale.set(sc, sc, sc); d.updateMatrix(); dp.setMatrixAt(k, d.matrix); dp.setColorAt(k, col.set(pal[k % 4])); dc.setMatrixAt(k, d.matrix); });
  dp.count = dc.count = nd; dp.instanceColor.needsUpdate = true; s.add(dp); s.add(dc);
  placed(40, 3, 100, -42, 110, (x, z) => { const g = new THREE.Group(); g.position.set(x, 0, z); [0x4c8a3c, 0x3a7335, 0x5f9b45].forEach((c, k) => g.add(mesh(new THREE.IcosahedronGeometry(rnd(0.8, 1.4), 1), std(c, { flatShading: true }), rnd(-1, 1), 0.6, rnd(-1, 1)))); s.add(g); });
  const hc = [0xa9c24a, 0x93b544, 0x6fa14a, 0xb8c95a];
  for (let k = 0; k < 18; k++) { const back = k < 10, x = back ? rnd(-220, 220) : (k % 2 ? 1 : -1) * rnd(150, 230), z = back ? rnd(110, 200) : rnd(-20, 100); const h = mesh(new THREE.SphereGeometry(1, 24, 12), std(hc[k % 4], { roughness: 1 }), x, -8, z); h.scale.set(rnd(50, 95), rnd(16, 32), rnd(35, 55)); h.castShadow = false; s.add(h); }
  const skyT = cvTex(1024, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3f6fc8'); g.addColorStop(0.35, '#79a8e6'); g.addColorStop(0.5, '#d8ecf2'); g.addColorStop(0.56, '#e8f2e0'); g.addColorStop(1, '#cfe0c8'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) { const x = rnd(0, w), y = rnd(h * 0.12, h * 0.48), rx = rnd(50, 150), ry = rnd(12, 34); c.fillStyle = 'rgba(108,118,170,.30)'; c.beginPath(); c.ellipse(x, y + ry * 0.5, rx, ry, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.88)'; c.beginPath(); c.ellipse(x, y, rx * 0.9, ry * 0.8, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + rx * 0.3, y - ry * 0.5, rx * 0.5, ry * 0.7, 0, 0, 7); c.fill(); }
  });
  skyT.wrapS = THREE.ClampToEdgeWrapping; skyT.repeat.set(1, 1);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(450, 32, 16), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.renderOrder = -1; s.add(dome); museum.dome = dome;
  placed(44, 5, 90, -42, 72, (x, z) => makeTree(x, z, rnd(0.8, 1.4)));
  placed(18, 3, 80, -42, 70, (x, z) => { const r = mesh(new THREE.DodecahedronGeometry(rnd(0.4, 1.1), 0), std(0x8e8b83, { flatShading: true }), x, 0.3, z); r.scale.y = 0.7; r.rotation.y = rnd(0, 6); s.add(r); });
  for (let r = 33; r <= 47; r += 1.5) { const a = rad(62) + Math.sin(r * 0.5) * 0.03, p = mesh(new THREE.CircleGeometry(1.5, 12), basic(0xb9a06e), r * Math.cos(a), 0.012, -r * Math.sin(a)); p.rotation.x = -Math.PI / 2; p.scale.set(1.1, rnd(0.9, 1.3), 1); s.add(p); }
  const wood = std(0x9a6b3c, { roughness: 1, flatShading: true }), post = std(0x6b4a2f, { flatShading: true });
  s.add(mesh(new THREE.BoxGeometry(3.2, 0.22, 17), wood, 22, 0.5, -52));
  for (let k = 0; k < 6; k++) [-1, 1].forEach((sd) => s.add(mesh(new THREE.CylinderGeometry(0.16, 0.2, 1.4, 8), post, 22 + sd * 1.7, 0.4, -45 - k * 3)));
  for (let k = 0; k < 12; k++) s.add(mesh(new THREE.BoxGeometry(3.2, 0.03, 0.08), post, 22, 0.62, -44.5 - k * 1.3));
  s.add(mesh(new THREE.BoxGeometry(1.3, 0.45, 3.2), std(0xb5651d, { flatShading: true }), 25.2, 0.1, -53));
  s.add(mesh(new THREE.BoxGeometry(0.9, 0.7, 0.9), std(0x8d5a2b), 22.4, 0.96, -58.5));
  s.add(mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.8, 12), std(0x7a4b2a), 21.2, 0.99, -58.2));
  [0, 1, 2].forEach((k) => s.add(mesh(new THREE.BoxGeometry(12 - k * 2.4, 0.45, 7 - k * 1.2), std(0xcdbf9f, { flatShading: true }), -62, 0.22 + k * 0.45, -14)));
}

function buildPlaques() {
  ZONES.forEach((z, i) => {
    const d = petalDir(i);
    [[19.5, 1], [19.5, -1], [25, 1], [25, -1]].forEach((q, j) => {
      const u = q[0], sd = q[1], sl = (profV(u + 0.5) - profV(u - 0.5)), nu = sl, nv = -sd;
      let nx = nu * d.dx - nv * d.dz, nz = nu * d.dz + nv * d.dx; const L = Math.hypot(nx, nz); nx /= L; nz /= L;
      const p = petalPt(i, u, profV(u) * sd);
      plaque(PL[(i * 4 + j) % PL.length], p[0] + nx * 0.36, p[1] + nz * 0.36, nx, nz);
    });
  });
  [48, 72, 108, 132, 228, 252, 288, 312].forEach((a, k) => { const r = rad(a), R = LAYOUT.hubR - 0.36; plaque(PL[(k * 3 + 1) % PL.length], R * Math.cos(r), -R * Math.sin(r), -Math.cos(r), Math.sin(r)); });
  [-41, -35].forEach((x, k) => { plaque(PL[(k + 2) % PL.length], x, -7.64, 0, 1); plaque(PL[(k + 7) % PL.length], x, 7.64, 0, -1); });
  [34.5, 41.5].forEach((x, k) => plaque(PL[(k + 4) % PL.length], x, -7.64, 0, 1));
  const SH = [['請排隊結帳', '🛒', 0], ['商品售出恕不退換', '🧾', 0], ['請勿試吃', '🍪', 1], ['小心地滑', '⚠️', 0]];
  [14.5, 19].forEach((z, k) => { plaque(SH[k], SHOP.x0 + 0.36, z, 1, 0); plaque(SH[k + 2], SHOP.x1 - 0.36, z, -1, 0); });
}

/* 紀念品商店 */
function buildShop() {
  const s = museum.scene, S = SHOP;
  addFloorRect(S.x0, S.x1, S.z0, S.z1, std(0xffffff, { map: woodTex(), roughness: 0.8 }));
  const rug = mesh(new THREE.PlaneGeometry(5, 11), basic(0xb04a6e, { transparent: true, opacity: 0.5 }), S.cx, 0.02, 15); rug.rotation.x = -Math.PI / 2; s.add(rug);
  addWall(S.x0, S.z0, S.x0, S.z1); addWall(S.x1, S.z0, S.x1, S.z1); addWall(S.x0, S.z1, S.x1, S.z1);
  const l = new THREE.PointLight(0xffe0c0, 1.5, 30, 1.2); l.position.set(S.cx, 5, 16); s.add(l);
  const lin = mesh(new THREE.BoxGeometry(LAYOUT.doorHalf * 2, 1.6, WALL_T), std(0x8a7457), S.cx, 4.2, S.z0); s.add(lin); wallMeshes.push(lin);
  const a = makeSign(['東南側', '紀念品商店', '答題賺金幣・換紀念品'], '#ff9ecb', LAYOUT.doorHalf * 2, 1.6); a.rotation.y = Math.PI; a.position.set(S.cx, 4.2, S.z0 - 0.35); s.add(a);
  const b = makeSign(['歡迎光臨', '光譜紀念品商店', '店員在櫃台等你'], '#ff9ecb', LAYOUT.doorHalf * 2, 1.6); b.position.set(S.cx, 4.2, S.z0 + 0.35); s.add(b);
  s.add(mesh(new THREE.BoxGeometry(6.4, 1.0, 1.1), std(0x7a4b2a), S.cx, 0.5, 21.4));
  addCapsule(S.cx - 3.2, 21.4, S.cx + 3.2, 21.4, 0.8);
  const ck = buildCurator({ robe: 0x2a9d8f, color: 0xffd166 }, LOOKS.clerk);
  ck.position.set(S.clerk.x, 0, S.clerk.z); s.add(ck);
  const nm = makeLabel('紀念品店員', { sx: 2.6, sy: 0.65, color: '#ff9ecb' }); nm.position.set(S.clerk.x, 2.45, S.clerk.z); s.add(nm);
  museum.clerk = { group: ck, x: S.clerk.x, z: S.clerk.z };
  SOUV.forEach((it, k) => {
    let x, z, y;
    if (k < 5) { x = 33.8; z = 11 + k * 2.3; y = 1.55; } else if (k < 10) { x = 42.2; z = 11 + (k - 5) * 2.3; y = 1.55; } else { x = 35.4 + (k - 10) * 1.3; z = 21.4; y = 1.7; }
    if (k < 10) { s.add(mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), std(0x5a4a52, { roughness: 0.5 }), x, 0.45, z)); addCapsule(x, z, x, z, 0.6); }
    const sp = makeLabel(it.icon, { w: 128, h: 128, sx: 0.9, sy: 0.9, bg: null, font: '90px sans-serif' });
    sp.material.depthTest = true; sp.position.set(x, y, z); s.add(sp);
    museum.bobbers.push({ sp, y });
  });
}

/* ---------------------------- 渲染器與場景 ---------------------------- */
const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const museum = {
  scene: new THREE.Scene(), cam: new THREE.PerspectiveCamera(55, 1, 0.1, 700),
  player: null, pet: null, curators: [], spinners: [], director: null, bobbers: [], nameTag: null, clerk: null, trees: [], cases: [], water: null, sun: null, dome: null,
  halo: null, haloT: -1, treasure: null, honor: null, honorLight: null, lock: null, hint: null,
};

/* 碰撞：牆（線段）、展櫃、策展人、展台（圓）都登記成「膠囊」：線段 + 半徑。
   玩家是一個圓，只要碰到就不能前進；x、z 分開判斷，所以可以沿著牆滑動。 */
const colliders = [];
const wallMeshes = [];      // 相機被牆擋住時用
const wallLines = [];       // 小地圖畫牆用
const caseRects = [];       // 小地圖畫展櫃用
const shapes = { petals: [] };
const WALL_T = 0.6;
function rnd(a, b) { return a + Math.random() * (b - a); }
function cvTex(w, h, draw, rep) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (rep) t.repeat.set(rep[0], rep[1]); return t; }
function grassTex() { return cvTex(512, 512, (c, w, h) => { c.fillStyle = '#9ab83f'; c.fillRect(0, 0, w, h); for (let i = 0; i < 14; i++) { c.fillStyle = 'rgba(105,140,150,.16)'; c.beginPath(); c.ellipse(rnd(0, w), rnd(0, h), rnd(40, 110), rnd(20, 60), rnd(0, 3), 0, 7); c.fill(); } for (let i = 0; i < 900; i++) { const g = Math.floor(rnd(110, 175)); c.fillStyle = 'rgba(' + Math.floor(g * 0.55) + ',' + g + ',' + Math.floor(g * 0.28) + ',' + rnd(0.1, 0.3) + ')'; c.beginPath(); c.ellipse(rnd(0, w), rnd(0, h), rnd(6, 26), rnd(4, 18), rnd(0, 3), 0, 7); c.fill(); } for (let i = 0; i < 40; i++) { c.fillStyle = ['#b8a8e8', '#e8dc7a', '#ffffff'][i % 3]; c.fillRect(rnd(0, w), rnd(0, h), 3, 3); } }, [50, 23]); }
function stoneTex() { return cvTex(256, 256, (c, w, h) => { c.fillStyle = '#c9bd9d'; c.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const o = (j % 2) * 32, v = Math.floor(rnd(-12, 12)); c.fillStyle = 'rgb(' + (205 + v) + ',' + (192 + v) + ',' + (160 + v) + ')'; c.fillRect(i * 64 + o + 2, j * 64 + 2, 60, 60); } c.strokeStyle = 'rgba(80,64,40,.35)'; c.lineWidth = 3; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); } for (let j = 0; j < 4; j++) for (let i = 0; i <= 4; i++) { const o = (j % 2) * 32; c.beginPath(); c.moveTo(i * 64 + o, j * 64); c.lineTo(i * 64 + o, j * 64 + 64); c.stroke(); } c.lineWidth = 1; c.strokeStyle = 'rgba(90,70,45,.25)'; for (let i = 0; i < 30; i++) { const x = rnd(0, w), y = rnd(0, h); c.beginPath(); c.moveTo(x, y); c.lineTo(x + rnd(-20, 20), y + rnd(-20, 20)); c.stroke(); } }, [0.25, 0.25]); }
function woodTex() { return cvTex(256, 256, (c, w, h) => { for (let j = 0; j < 8; j++) { const v = Math.floor(rnd(-14, 14)); c.fillStyle = 'rgb(' + (150 + v) + ',' + (104 + v) + ',' + (62 + v) + ')'; c.fillRect(0, j * 32, w, 31); c.strokeStyle = 'rgba(60,36,16,.3)'; c.lineWidth = 1; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(0, j * 32 + rnd(3, 28)); c.lineTo(w, j * 32 + rnd(3, 28)); c.stroke(); } } c.strokeStyle = 'rgba(40,22,8,.6)'; c.lineWidth = 2; for (let j = 0; j <= 8; j++) { c.beginPath(); c.moveTo(0, j * 32); c.lineTo(w, j * 32); c.stroke(); } }, [0.25, 0.25]); }
function wallTex() { return cvTex(256, 256, (c, w, h) => { c.fillStyle = '#d9cba6'; c.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { const o = (j % 2) * 64, v = Math.floor(rnd(-10, 10)); c.fillStyle = 'rgb(' + (222 + v) + ',' + (204 + v) + ',' + (168 + v) + ')'; c.fillRect(i * 128 + o - 128 + 3, j * 64 + 3, 122, 58); } c.strokeStyle = 'rgba(90,70,40,.4)'; c.lineWidth = 3; for (let j = 0; j <= 4; j++) { c.beginPath(); c.moveTo(0, j * 64); c.lineTo(w, j * 64); c.stroke(); } for (let j = 0; j < 4; j++) for (let i = 0; i <= 3; i++) { const o = (j % 2) * 64; c.beginPath(); c.moveTo(i * 128 + o, j * 64); c.lineTo(i * 128 + o, j * 64 + 64); c.stroke(); } }); }
function rmat(m, rx, ry) { const c = m.clone(); c.map = m.map.clone(); c.map.needsUpdate = true; c.map.repeat.set(rx, ry); return c; }
const wallMat = std(0xffffff, { map: wallTex(), roughness: 0.95 });
const mossMat = std(0x6f9a3c, { roughness: 1 });

function addCapsule(x1, z1, x2, z2, r) { colliders.push({ x1, z1, x2, z2, r }); }
function segDist2(px, pz, c) {
  const vx = c.x2 - c.x1, vz = c.z2 - c.z1, wx = px - c.x1, wz = pz - c.z1;
  const L = vx * vx + vz * vz;
  const t = L ? clamp((wx * vx + wz * vz) / L, 0, 1) : 0;
  const dx = wx - t * vx, dz = wz - t * vz;
  return dx * dx + dz * dz;
}
function blocked(x, z, r) {
  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i], rr = r + c.r;
    if (segDist2(x, z, c) < rr * rr) return true;
  }
  return false;
}
function moveWithCollision(obj, dx, dz, r) {
  if (!blocked(obj.position.x + dx, obj.position.z, r)) obj.position.x += dx;
  if (!blocked(obj.position.x, obj.position.z + dz, r)) obj.position.z += dz;
}

function addWall(x1, z1, x2, z2) {
  const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
  const wg = new THREE.BoxGeometry(len + 0.3, LAYOUT.wallH, WALL_T), wuv = wg.attributes.uv;
  for (let q = 0; q < wuv.count; q++) wuv.setX(q, wuv.getX(q) * (len + 0.3) / 4);
  const m = mesh(wg, wallMat, (x1 + x2) / 2, LAYOUT.wallH / 2, (z1 + z2) / 2);
  const cap = mesh(new THREE.BoxGeometry(len + 0.3, 0.3, WALL_T + 0.2), mossMat, (x1 + x2) / 2, LAYOUT.wallH + 0.1, (z1 + z2) / 2);
  cap.rotation.y = -Math.atan2(dz, dx); museum.scene.add(cap);
  m.rotation.y = -Math.atan2(dz, dx);
  museum.scene.add(m);
  wallMeshes.push(m);
  addCapsule(x1, z1, x2, z2, WALL_T / 2);
  wallLines.push([x1, z1, x2, z2]);
}
function floorShape(pts, mat, y) {
  const sh = new THREE.Shape();
  pts.forEach((p, k) => { if (k) sh.lineTo(p[0], -p[1]); else sh.moveTo(p[0], -p[1]); });
  const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat);
  m.rotation.x = -Math.PI / 2;
  m.receiveShadow = true;
  m.position.y = y;
  return m;
}
function addFloorRect(x0, x1, z0, z1, mat) {
  const f = mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat.map ? rmat(mat, (x1 - x0) / 4, (z1 - z0) / 4) : mat, (x0 + x1) / 2, 0, (z0 + z1) / 2);
  f.castShadow = false;
  f.rotation.x = -Math.PI / 2;
  museum.scene.add(f);
}
/* 掛在大廳牆上、門的上方的告示（朝向大廳中心） */
function addDoorSign(angle, lines, color) {
  const a = rad(angle), dx = Math.cos(a), dz = -Math.sin(a), px = -dz, pz = dx, R = LAYOUT.hubR;
  const lin = mesh(new THREE.BoxGeometry(LAYOUT.doorHalf * 2, 1.6, WALL_T), std(0x8a7457), dx * R, 4.2, dz * R);
  lin.rotation.y = -Math.atan2(pz, px);
  museum.scene.add(lin);
  wallMeshes.push(lin);
  const sg = makeSign(lines, color, LAYOUT.doorHalf * 2, 1.6);
  sg.rotation.y = Math.atan2(-dx, -dz);
  sg.position.set(dx * (R - 0.35), 4.2, dz * (R - 0.35));
  museum.scene.add(sg);
}

function buildMuseum() {
  const s = museum.scene, R = LAYOUT.hubR, F = LAYOUT.forum, Lb = LAYOUT.lobby;
  s.background = new THREE.Color(0xbfdccd);
  s.fog = new THREE.Fog(0xd5e8dd, 90, 330);
  const hemi = new THREE.HemisphereLight(0xb8d4ff, 0x7a9a50, 0.46); s.add(hemi); museum.hemi = hemi;
  const sun = new THREE.DirectionalLight(0xfff2c0, 0.68);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006;
  Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 150 });
  s.add(sun); s.add(sun.target); museum.sun = sun;
  const stoneT = stoneTex();
  const floorMat = std(0xffffff, { map: stoneT, roughness: 0.9 });
  const floorMat2 = std(0xffffff, { map: stoneT, roughness: 0.9, side: THREE.DoubleSide });

  /* ---- 中央圓形大廳 HUB ---- */
  const hubFloor = mesh(new THREE.CircleGeometry(R, 64), rmat(floorMat, R * 2 / 4, R * 2 / 4), 0, 0, 0);
  hubFloor.castShadow = false;
  hubFloor.rotation.x = -Math.PI / 2;
  s.add(hubFloor);
  const hubLight = new THREE.PointLight(0xfff0dc, 1.2, 40, 1.2);
  hubLight.position.set(0, 6, 0);
  s.add(hubLight);
  // 圓牆：留 8 個門（6 間展廳 + 東西兩條通道）
  const doors = [0, 30, 90, 150, 180, 210, 270, 330];
  const alpha = Math.asin(LAYOUT.doorHalf / R) * 180 / Math.PI;
  const hp = (deg) => [R * Math.cos(rad(deg)), -R * Math.sin(rad(deg))];
  doors.forEach((d0, k) => {
    const a0 = d0 + alpha, a1 = (k === doors.length - 1 ? doors[0] + 360 : doors[k + 1]) - alpha;
    const n = Math.max(1, Math.ceil((a1 - a0) / 6));
    for (let j = 0; j < n; j++) {
      const p = hp(a0 + (a1 - a0) * j / n), q = hp(a0 + (a1 - a0) * (j + 1) / n);
      addWall(p[0], p[1], q[0], q[1]);
    }
  });
  // 中央的光譜稜鏡（會擋路）
  s.add(mesh(new THREE.CylinderGeometry(1.3, 1.6, 0.8, 24), std(0xf0ece2, { roughness: 0.4 }), 0, 0.4, 0));
  const prism = mesh(new THREE.OctahedronGeometry(0.85), std(0xffffff, { emissive: 0x9aa4ff, emissiveIntensity: 0.5, metalness: 0.3, roughness: 0.2 }), 0, 1.9, 0);
  s.add(prism);
  museum.spinners.push(prism);
  museum.prism = prism; museum.rings = []; museum.gems = [];
  ZONES.forEach((z, i) => {                                   // 每完成一區，就多一圈該區顏色的光環與一顆環繞的寶石
    const ring = mesh(new THREE.TorusGeometry(1.05, 0.07, 5, 10), basic(z.color), 0, 1.0 + i * 0.16, 0); ring.rotation.x = Math.PI / 2; ring.castShadow = false; ring.visible = false; s.add(ring); museum.rings.push(ring);
    const gem = mesh(new THREE.OctahedronGeometry(0.2), std(z.color, { emissive: z.color, emissiveIntensity: 0.9, flatShading: true }), 0, 2, 0); gem.visible = false; s.add(gem); museum.gems.push(gem);
  });
  ZONES.forEach((z, i) => {
    const arc = mesh(new THREE.RingGeometry(2.3, 2.9, 12, 1, rad(LAYOUT.petalAngles[i] - 27), rad(54)), basic(z.color, { side: THREE.DoubleSide }), 0, 0.03, 0);
    arc.rotation.x = -Math.PI / 2;
    s.add(arc);
  });
  addCapsule(0, 0, 0, 0, 1.7);
  // 從中心通往每個展廳的色帶
  ZONES.forEach((z, i) => {
    const d = petalDir(i);
    const st = mesh(new THREE.PlaneGeometry(6, 0.45), basic(z.color, { transparent: true, opacity: 0.75 }), d.dx * 6.8, 0.025, d.dz * 6.8);
    st.rotation.x = -Math.PI / 2;
    st.rotation.z = Math.atan2(d.dz, d.dx);
    s.add(st);
  });

  /* ---- 東西兩條通道、入口大廳、結算廳 ---- */
  [-1, 1].forEach((sg) => {
    const cx0 = sg * 9.85, cx1 = sg * 31, ch = LAYOUT.corridorHalf;
    addWall(cx0, ch, cx1, ch);
    addWall(cx0, -ch, cx1, -ch);
    addFloorRect(Math.min(cx0, cx1), Math.max(cx0, cx1), -ch, ch, floorMat);
    const rm = sg < 0 ? Lb : F;
    const far = sg < 0 ? rm.x0 : rm.x1, near = sg < 0 ? rm.x1 : rm.x0;
    addFloorRect(rm.x0, rm.x1, rm.z0, rm.z1, floorMat);
    addWall(rm.x0, rm.z0, rm.x1, rm.z0);
    if (sg > 0) { addWall(rm.x0, rm.z1, SHOP.cx - LAYOUT.doorHalf, rm.z1); addWall(SHOP.cx + LAYOUT.doorHalf, rm.z1, rm.x1, rm.z1); } else addWall(rm.x0, rm.z1, rm.x1, rm.z1);
    addWall(far, rm.z0, far, rm.z1);
    addWall(near, rm.z0, near, -ch);
    addWall(near, ch, near, rm.z1);
  });
  addDoorSign(0, ['東側', '分級結算廳', '完成六區後開放'], '#ffd166');
  addDoorSign(180, ['西側', '入口大廳', '館長在這裡'], '#bfc8ff');

  /* ---- 六間花瓣形展廳 ---- */
  ZONES.forEach((z, i) => {
    const d = petalDir(i);
    const right = LAYOUT.petalProfile;
    const pts = right.map((p) => petalPt(i, p[0], p[1]))
      .concat(right.slice(0, -1).reverse().map((p) => petalPt(i, p[0], -p[1])));
    shapes.petals.push(pts);
    for (let k = 0; k < pts.length - 1; k++) addWall(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1]);
    s.add(floorShape(pts, floorMat2, 0.005));
    s.add(floorShape(pts, basic(z.color, { transparent: true, opacity: 0.16, side: THREE.DoubleSide }), 0.02));
    const lp = petalPt(i, 21, 0);
    const light = new THREE.PointLight(z.color, 1.5, 26, 1.4); light.userData.hall = true;
    light.position.set(lp[0], 4.5, lp[1]);
    s.add(light);
    addDoorSign(LAYOUT.petalAngles[i], ['第 ' + (i + 1) + ' 區', z.name, z.topic], z.css);
    const bp = petalPt(i, 30.2, 0);
    const big = makeSign(['第 ' + (i + 1) + ' 區', z.name, z.topic], z.css, 5.4, 1.6);
    big.rotation.y = Math.atan2(-d.dx, -d.dz);
    big.position.set(bp[0], 3.6, bp[1]);
    s.add(big);

    // 四個玻璃展櫃（會擋路）
    [[16, -3.6], [16, 3.6], [27, -4.0], [27, 4.0]].forEach((uv, k) => {
      const p = petalPt(i, uv[0], uv[1]);
      s.add(mesh(new THREE.BoxGeometry(1.5, 1.0, 1.5), std(0x7d6a4c, { roughness: 0.8 }), p[0], 0.5, p[1]));
      s.add(mesh(new THREE.BoxGeometry(1.4, 1.5, 1.4), std(0xcfe8ff, { transparent: true, opacity: 0.14, roughness: 0.05 }), p[0], 1.75, p[1]));
      const art = buildArtifact(i, k);
      art.position.set(p[0], 1.2, p[1]);
      s.add(art);
      museum.spinners.push(art);
      addCapsule(p[0], p[1], p[0], p[1], 0.95);
      caseRects.push([p[0], p[1]]);
      museum.cases.push({ x: p[0], z: p[1], i, k });
    });

    // 策展人
    const cur = buildCurator(z);
    cur.position.set(z.cx, 0, z.cz);
    s.add(cur);
    addCapsule(z.cx, z.cz, z.cx, z.cz, 0.55);
    const name = makeLabel(z.curator, { sx: 2.6, sy: 0.65, color: z.css });
    name.position.set(z.cx, 2.45, z.cz);
    s.add(name);
    const mark = makeLabel('❗', { w: 128, h: 128, sx: 0.8, sy: 0.8, bg: null, font: '88px sans-serif' });
    mark.position.set(z.cx, 3.1, z.cz);
    s.add(mark);
    const ring = mesh(new THREE.RingGeometry(CONFIG.triggerRadius - 0.12, CONFIG.triggerRadius, 64), basic(z.color, { transparent: true, opacity: 0.35, side: THREE.DoubleSide }), z.cx, 0.03, z.cz);
    ring.rotation.x = -Math.PI / 2;
    s.add(ring);
    museum.curators.push({ group: cur, name, mark, ring, x: z.cx, z: z.cz, done: false });
  });

  museum.halo = mesh(new THREE.RingGeometry(0.7, 0.95, 40), basic(0x2ec4a0, { transparent: true, opacity: 0, side: THREE.DoubleSide }));
  museum.halo.rotation.x = -Math.PI / 2;
  s.add(museum.halo);

  buildLobby();
  buildForum();
  buildShop();
  buildPlaques();
  buildNature();
  buildHintBoard();
  s.traverse((o) => { if (o.isPointLight) o.intensity *= 0.4; });
}

function buildLobby() {
  const s = museum.scene, Lb = LAYOUT.lobby, D = LAYOUT.director;
  const warm = new THREE.PointLight(0xffe2b0, 1.3, 26, 1.2);
  warm.position.set((Lb.x0 + Lb.x1) / 2, 5, 0);
  s.add(warm);
  const rug = mesh(new THREE.PlaneGeometry(9, 6), basic(0x7a3b3b, { transparent: true, opacity: 0.55 }), -37.5, 0.02, 0);
  rug.rotation.x = -Math.PI / 2;
  s.add(rug);
  // 服務台（會擋路）
  s.add(mesh(new THREE.BoxGeometry(1.1, 1.1, 5.6), std(0x6b4f3a), Lb.x0 + 1.6, 0.55, 0));
  addCapsule(Lb.x0 + 1.6, -2.4, Lb.x0 + 1.6, 2.4, 0.7);
  // 長椅
  [-5, 5].forEach((bz) => {
    s.add(mesh(new THREE.BoxGeometry(0.8, 0.5, 2.6), std(0x6b4f3a), -33, 0.25, bz));
    addCapsule(-33, bz - 1, -33, bz + 1, 0.55);
  });
  const sign = makeSign(['歡迎光臨', '光譜博物館', '探索六道光譜的文物故事'], '#ffd166', 7, 1.9);
  sign.rotation.y = Math.PI / 2;
  sign.position.set(Lb.x0 + 0.36, 3.6, 0);
  s.add(sign);
  // 館長
  const dir = buildCurator({ robe: 0x2d2a4a, color: 0xffd166 }, LOOKS.director);
  dir.position.set(D.x, 0, D.z);
  s.add(dir);
  addCapsule(D.x, D.z, D.x, D.z, 0.55);
  const name = makeLabel('博物館館長', { sx: 2.6, sy: 0.65, color: '#ffd166' });
  name.position.set(D.x, 2.45, D.z);
  s.add(name);
  const mark = makeLabel('💬', { w: 128, h: 128, sx: 0.8, sy: 0.8, bg: null, font: '88px sans-serif' });
  mark.position.set(D.x, 3.1, D.z);
  s.add(mark);
  museum.director = { group: dir, name, mark, x: D.x, z: D.z };
}

function buildForum() {
  const s = museum.scene, F = LAYOUT.forum;
  const g = new THREE.Group();
  g.position.set(F.cx, 0, 0);
  g.add(mesh(new THREE.CylinderGeometry(5, 5, 0.1, 48), std(0x9a8460, { roughness: 0.8 }), 0, 0.05, 0));
  g.add(mesh(new THREE.CylinderGeometry(1.5, 1.7, 1.1, 32), std(0xf0ece2, { roughness: 0.4 }), 0, 0.55, 0));
  const ring = mesh(new THREE.TorusGeometry(5, 0.06, 8, 80), basic(0xffd166), 0, 0.12, 0);
  ring.rotation.x = Math.PI / 2;
  g.add(ring);
  ZONES.forEach((z, i) => g.add(mesh(new THREE.BoxGeometry(0.2, 4.4, 0.2), basic(z.color), 6.4, 2.2, -5 + i * 2)));
  const l = new THREE.PointLight(0xffffff, 1.6, 28, 1.2);
  l.position.set(0, 5.5, 2);
  g.add(l);
  s.add(g);
  museum.honor = g;
  museum.honorLight = l;
  addCapsule(F.cx, 0, F.cx, 0, 1.7);
  const sign = makeSign(['完成六區的導覽員', '分級結算廳', '領取勳章與寶物'], '#ffd166', 7, 1.9);
  sign.rotation.y = -Math.PI / 2;
  sign.position.set(F.x1 - 0.36, 3.4, 0);
  s.add(sign);
  museum.lock = makeLabel('？', { w: 128, h: 128, sx: 1.2, sy: 1.2, bg: null, color: '#ffd166', font: 'bold 100px sans-serif' });
  museum.lock.position.set(F.cx, 2.4, 0);
  s.add(museum.lock);
}

/* ---------------------------- 導覽提示牌（會跑出來講話的角色） ---------------------------- */
function wrapText(text, perLine) {
  const lines = [];
  for (let i = 0; i < text.length; i += perLine) lines.push(text.slice(i, i + perLine));
  return lines;
}
function drawBubble(sp, text) {
  const cv = sp.userData.cv, ctx = cv.getContext('2d'), w = cv.width, h = cv.height;
  ctx.clearRect(0, 0, w, h);
  const bh = h - 50, r = 34;
  ctx.fillStyle = 'rgba(255,255,255,.97)';
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(r, 4); ctx.lineTo(w - r, 4); ctx.quadraticCurveTo(w - 4, 4, w - 4, r);
  ctx.lineTo(w - 4, bh - r); ctx.quadraticCurveTo(w - 4, bh, w - r, bh);
  ctx.lineTo(w / 2 + 28, bh); ctx.lineTo(w / 2, h - 6); ctx.lineTo(w / 2 - 28, bh);
  ctx.lineTo(r, bh); ctx.quadraticCurveTo(4, bh, 4, bh - r);
  ctx.lineTo(4, r); ctx.quadraticCurveTo(4, 4, r, 4);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#8d5a2b';
  ctx.font = 'bold 30px "LXGW WenKai TC","PingFang TC","Microsoft JhengHei",sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('📢 導覽提示牌', 32, 40);
  ctx.fillStyle = '#241c05';
  ctx.font = 'bold 36px "LXGW WenKai TC","PingFang TC","Microsoft JhengHei",sans-serif';
  const lines = wrapText(text, 15).slice(0, 6);
  lines.forEach((ln, i) => ctx.fillText(ln, 32, 100 + i * 46));
  sp.material.map.needsUpdate = true;
}
function buildHintBoard() {
  const g = new THREE.Group();
  const wood = std(0x8d5a2b, { roughness: 0.8 });
  g.add(mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.2, 10), wood, 0, 0.6, 0));
  [-1, 1].forEach((sd) => g.add(mesh(new THREE.BoxGeometry(0.2, 0.08, 0.32), wood, sd * 0.18, 0.04, 0.06)));
  g.add(mesh(new THREE.BoxGeometry(1.5, 1.1, 0.14), wood, 0, 1.65, 0));
  // 臉（用畫布畫：標題帶、眼睛、腮紅、微笑）
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 188;
  const c = cv.getContext('2d');
  c.fillStyle = '#fff3d6'; c.fillRect(0, 0, 256, 188);
  c.fillStyle = '#ffd166'; c.fillRect(0, 0, 256, 46);
  c.fillStyle = '#5a3a14'; c.font = 'bold 28px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('導覽提示牌', 128, 25);
  c.fillStyle = '#1e1e24'; c.fillRect(8, 54, 240, 126);
  c.fillStyle = '#fff';
  [[80, 0.12], [176, -0.12]].forEach((q) => { c.save(); c.translate(q[0], 112); c.rotate(q[1]); c.fillRect(-8, -22, 16, 44); c.restore(); });
  [[80, 0.22], [176, -0.22]].forEach((q) => { c.save(); c.translate(q[0], 78); c.rotate(q[1]); c.fillRect(-26, -4, 52, 8); c.restore(); });
  c.fillStyle = '#e8e2d6'; c.fillRect(104, 150, 48, 7);
  g.add(mesh(new THREE.PlaneGeometry(1.36, 0.96), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) }), 0, 1.65, 0.075));
  // 會揮動的小手
  const arms = [-1, 1].map((sd) => {
    const p = new THREE.Group();
    p.position.set(sd * 0.82, 1.6, 0);
    const a = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8), wood, sd * 0.2, -0.05, 0);
    a.rotation.z = sd * 1.1;
    p.add(a);
    g.add(p);
    return p;
  });
  // 說話泡泡
  const bcv = document.createElement('canvas');
  bcv.width = 640; bcv.height = 380;
  const bub = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(bcv), transparent: true, depthTest: true, depthWrite: false }));
  bub.userData = { cv: bcv };
  bub.scale.set(4.6, 2.73, 1);
  bub.position.set(0, 3.6, 0);
  bub.renderOrder = 10;
  g.add(bub);
  g.visible = false;
  g.scale.setScalar(0.001);
  museum.scene.add(g);
  museum.hint = { group: g, arms, bubble: bub, show: false, t: 0 };
}
const easeOutBack = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

function showHintBoard(text) {
  const h = museum.hint, P = museum.player;
  const rx = Math.cos(orbit.yaw), rz = -Math.sin(orbit.yaw);        // 相機的右邊
  h.group.position.set(P.position.x + rx * 1.7, 0, P.position.z + rz * 1.7);
  drawBubble(h.bubble, text);
  h.group.visible = true;
  h.show = true;
  h.t = 0;
}
function hideHintBoard() { if (museum.hint) museum.hint.show = false; }
function updateHintBoard(dt) {
  const h = museum.hint;
  if (!h.group.visible) return;
  h.t = clamp(h.t + (h.show ? dt / 0.5 : -dt / 0.25), 0, 1);
  const sc = h.show ? easeOutBack(h.t) : h.t;
  h.group.scale.setScalar(Math.max(0.001, sc));
  if (!h.show && h.t <= 0) { h.group.visible = false; return; }
  h.group.rotation.y = lerpAngle(h.group.rotation.y, orbit.yaw, 1 - Math.exp(-10 * dt));
  h.group.children.forEach((ch) => { if (ch.userData && ch.userData.cv) return; });
  h.arms[1].rotation.z = Math.sin(time * 8) * 0.5;
  h.arms[0].rotation.z = Math.sin(time * 8 + 1.5) * 0.2;
  h.group.position.y = Math.sin(time * 3) * 0.05;
}

/* ---------------------------- 角色與寵物的建立／更換 ---------------------------- */
function rebuildPlayer() {
  const s = museum.scene;
  let px = LAYOUT.spawn.x, pz = LAYOUT.spawn.z, rot = -Math.PI / 2;
  if (museum.player) {
    px = museum.player.position.x; pz = museum.player.position.z; rot = museum.player.rotation.y;
    s.remove(museum.player);
  }
  museum.player = buildAvatar(cfg);
  museum.player.position.set(px, 0, pz);
  museum.player.rotation.y = rot;
  s.add(museum.player);
  applyBody();
  if (!museum.nameTag) { museum.nameTag = makeLabel(cfg.name, { sx: 2.2, sy: 0.55, color: '#ffd166' }); s.add(museum.nameTag); }
}
function rebuildPet() {
  const s = museum.scene;
  let px = LAYOUT.spawn.x + 1.2, pz = LAYOUT.spawn.z + 1.6, rot = 0;
  if (museum.pet) {
    px = museum.pet.position.x; pz = museum.pet.position.z; rot = museum.pet.rotation.y;
    s.remove(museum.pet);
  }
  museum.pet = buildPet(cfg.pet);
  museum.pet.position.set(px, 0, pz);
  museum.pet.rotation.y = rot;
  museum.pet.userData.jumpT = 0;
  s.add(museum.pet);
}

/* ---------------------------- 視角（滑鼠控制） ---------------------------- */
const orbit = { yaw: Math.PI / 2, pitch: 0.42, dist: 7, tx: LAYOUT.spawn.x, ty: 1.4, tz: LAYOUT.spawn.z, drag: false };
const view = { x: 0, y: 0 };
const raycaster = new THREE.Raycaster();
const _dir = new THREE.Vector3(), _org = new THREE.Vector3();

function updateCamera(dt) {
  const cam = museum.cam, P = museum.player;
  if (state.phase === 'ending') { cam.clearViewOffset(); endingCam(dt); return; }
  if (state.phase === 'finale') { cam.clearViewOffset(); finaleCam(); return; }
  if (state.phase === 'title') {
    const u = (1 - Math.cos(time * 0.12)) / 2;
    cam.clearViewOffset();
    cam.position.set(-62 + 22 * u, 7 + 2 * u, 60 - 10 * u);
    cam.lookAt(0, 9, -10);
    storyLook.x = -10; storyLook.z = 10;
    return;
  }
  if (state.phase === 'story') {
    const sh = SHOTS[Math.min(story.i, SHOTS.length - 1)], u = clamp(story.t / sh.dur, 0, 1), e = u * u * (3 - 2 * u);
    cam.clearViewOffset();
    cam.position.set(sh.a[0] + (sh.b[0] - sh.a[0]) * e, sh.a[1] + (sh.b[1] - sh.a[1]) * e, sh.a[2] + (sh.b[2] - sh.a[2]) * e);
    cam.lookAt(sh.look[0], sh.look[1], sh.look[2]);
    storyLook.x = sh.look[0]; storyLook.z = sh.look[2];
    return;
  }
  if (state.phase === 'result') {
    cam.position.set(LAYOUT.forum.cx, 3.6, 7.2);
    cam.lookAt(LAYOUT.forum.cx, 1.7, 0);
  } else {
    const k = 1 - Math.exp(-14 * dt);
    orbit.tx += (P.position.x - orbit.tx) * k;
    orbit.tz += (P.position.z - orbit.tz) * k;
    if (state.phase === 'intro' && !orbit.drag) orbit.yaw += dt * 0.25;
    const cp = Math.cos(orbit.pitch);
    _dir.set(Math.sin(orbit.yaw) * cp, Math.sin(orbit.pitch), Math.cos(orbit.yaw) * cp);
    let dist = orbit.dist;
    _org.set(orbit.tx, orbit.ty, orbit.tz);
    raycaster.set(_org, _dir);
    raycaster.far = dist;
    const hit = raycaster.intersectObjects(wallMeshes, false);
    if (hit.length) dist = Math.max(1.5, hit[0].distance - 0.5);
    cam.position.set(orbit.tx + _dir.x * dist, orbit.ty + _dir.y * dist, orbit.tz + _dir.z * dist);
    cam.lookAt(orbit.tx, orbit.ty, orbit.tz);
  }
  // 面板蓋住的部分，把角色往空的那一邊推
  const w = window.innerWidth, h = window.innerHeight;
  let tx = 0, ty = 0;
  if (state.phase === 'result') {
    const r = $('#result');
    if (r.offsetWidth >= w * 0.95) ty = r.offsetHeight / 2; else tx = r.offsetWidth / 2;
  } else {
    if (wardrobeOpen && (state.phase === 'intro' || state.phase === 'explore' || state.phase === 'quiz')) tx = $('#wardrobe').offsetWidth / 2;
    if (state.phase === 'quiz') ty = $('#qCard').offsetHeight / 2;
    if (state.phase === 'talk') ty = $('#talkCard').offsetHeight / 2;
    if (state.phase === 'shop') { const r = $('#shop'); if (r.offsetWidth >= w * 0.95) ty = r.offsetHeight / 2; else tx = r.offsetWidth / 2; }
  }
  const kk = 1 - Math.exp(-8 * dt);
  view.x += (tx - view.x) * kk;
  view.y += (ty - view.y) * kk;
  if (Math.abs(view.x) < 0.5 && Math.abs(view.y) < 0.5) cam.clearViewOffset();
  else cam.setViewOffset(w, h, view.x, view.y, w, h);
}

const pointers = new Map();
let pinchD = 0;
canvas.addEventListener('pointerdown', (e) => {
  if (state.phase === 'result') return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  canvas.setPointerCapture(e.pointerId);
  orbit.drag = true;
  if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    pinchD = Math.hypot(a.x - b.x, a.y - b.y);
  }
});
canvas.addEventListener('pointermove', (e) => {
  const p = pointers.get(e.pointerId);
  if (!p) return;
  const dx = e.clientX - p.x, dy = e.clientY - p.y;
  p.x = e.clientX; p.y = e.clientY;
  if (pointers.size === 1) {
    orbit.yaw -= dx * 0.006;
    orbit.pitch = clamp(orbit.pitch + dy * 0.005, 0.08, 1.3);
  } else if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    const nd = Math.hypot(a.x - b.x, a.y - b.y);
    orbit.dist = clamp(orbit.dist - (nd - pinchD) * 0.02, 3.5, 12);
    pinchD = nd;
  }
});
['pointerup', 'pointercancel'].forEach((t) => canvas.addEventListener(t, (e) => {
  pointers.delete(e.pointerId);
  if (!pointers.size) orbit.drag = false;
}));
canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  orbit.dist = clamp(orbit.dist + e.deltaY * 0.01, 3.5, 12);
}, { passive: false });

/* ---------------------------- 對話（館長、策展人道別共用） ---------------------------- */
const talk = { i: 0, chars: 0, lines: [], onEnd: null, endLabel: '下一句 ▶' };
function startTalk(lines, name, onEnd, endLabel) {
  talk.lines = lines; talk.i = 0; talk.onEnd = onEnd; talk.endLabel = endLabel || '下一句 ▶';
  $('#talkName').textContent = name;
  setPhase('talk');
  setTalkLine();
}
function setTalkLine() {
  talk.chars = 0;
  $('#talkText').textContent = '';
  $('#talkNext').textContent = talk.i >= talk.lines.length - 1 ? talk.endLabel : '下一句 ▶';
}
function advanceTalk() {
  const line = talk.lines[talk.i];
  if (talk.chars < line.length) { talk.chars = line.length; $('#talkText').textContent = line; return; }
  sfx('click');
  if (talk.i >= talk.lines.length - 1) { endTalkNow(); return; }
  talk.i++;
  setTalkLine();
}
function endTalkNow() { const f = talk.onEnd; talk.onEnd = null; if (f) f(); }
function endTalk() {
  museum.director.mark.visible = false;
  wardrobeOpen = true;
  setPhase('intro');
}
function updateTalk(dt) {
  if (state.phase !== 'talk') return;
  const line = talk.lines[talk.i];
  if (talk.chars < line.length) {
    talk.chars = Math.min(line.length, talk.chars + dt * 26);
    $('#talkText').textContent = line.slice(0, Math.floor(talk.chars));
  }
}

/* ---------------------------- 身高體型與名字 ---------------------------- */
function applyBody() { if (museum.player) museum.player.scale.set(cfg.build, cfg.height, cfg.build); }
function updateNameTag() { if (museum.nameTag) drawLabel(museum.nameTag, cfg.name, '#ffd166', 'rgba(20,18,28,.75)'); }
function bodyLabels() {
  $('#hLbl').textContent = '身高　約 ' + Math.round(150 * cfg.height) + ' cm';
  const b = cfg.build;
  $('#bLbl').textContent = '體型　' + (b < 0.9 ? '纖瘦' : b < 1.1 ? '標準' : b < 1.25 ? '微胖' : '圓滾滾');
}
function initBodyUI() {
  const n = $('#nameIn');
  n.value = cfg.name;
  n.addEventListener('input', () => { cfg.name = n.value.trim().slice(0, 8) || '小小導覽員'; updateNameTag(); });
  $('#hRange').addEventListener('input', (e) => { cfg.height = e.target.value / 100; applyBody(); bodyLabels(); });
  $('#bRange').addEventListener('input', (e) => { cfg.build = e.target.value / 100; applyBody(); bodyLabels(); });
  bodyLabels();
}

/* ---------------------------- 金幣與商店 ---------------------------- */
let shopLock = false;
const storyLook = { x: 0, z: 0 };
const SHOTS = [
  { dur: 7.5, a: [34, 30, -78], b: [24, 17, -56], look: [22, 1, -46], cap: '很久很久以前，海邊的山丘上，住著六種顏色的故事。', title: true },
  { dur: 7, a: [-78, 46, 52], b: [-22, 34, 36], look: [0, 0, 0], cap: '陶、銅、絲、舟、墨、光，六位策展人各守著一座花瓣形的展廳。' },
  { dur: 6.5, a: [6, 5.2, 6.5], b: [-5, 4.4, 5.5], look: [0, 1.8, 0], cap: '一場暴風雨過後，所有的「小知識卡」被吹得七零八落……' },
  { dur: 7, a: [-54, 9, -15], b: [-41, 3.4, -7], look: [-40.5, 1.4, 0], cap: '博物館明天就要開幕，館長正在尋找一位見習導覽員。就是你！' },
];
const story = { i: 0, t: 0, fading: false };
function setCaption() {
  const c = $('#stCap'), sh = SHOTS[story.i];
  c.classList.remove('show'); c.textContent = sh.cap;
  setTimeout(() => { if (state.phase === 'story') c.classList.add('show'); }, 700);
  $('#stTitle').classList.toggle('show', !!sh.title);
  if (sh.title) setTimeout(() => $('#stTitle').classList.remove('show'), 4200);
}
function startStory() { story.i = 0; story.t = 0; story.fading = false; setPhase('story'); setCaption(); }
function endStory() {
  $('#stCap').classList.remove('show'); $('#stTitle').classList.remove('show');
  startTalk(TALK, '🏛️ 博物館館長', endTalk, '去設定角色 ▶');
  setTimeout(() => { $('#fade').style.opacity = 0; }, 150);
}
function updateStory(dt) {
  if (state.phase !== 'story') return;
  const sh = SHOTS[story.i];
  story.t += dt;
  if (story.t > sh.dur - 1.2) $('#stCap').classList.remove('show');
  if (story.t > sh.dur - 0.9 && !story.fading) { story.fading = true; $('#fade').style.opacity = 1; }
  if (story.t >= sh.dur) {
    story.i++; story.t = 0; story.fading = false;
    if (story.i >= SHOTS.length) { endStory(); return; }
    $('#fade').style.opacity = 0; setCaption();
  }
}
function updateCoins(bump) {
  $('#coinN').textContent = state.coins;
  $('#ownN').textContent = state.owned.length;
  if (bump) { const p = $('#coinPill'); p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); }
}
function renderShop() {
  $('#shopCoins').innerHTML = '你的金幣：<b>🪙 ' + state.coins + '</b>　已收藏：<b>' + state.owned.length + ' / ' + SOUV.length + '</b>';
  $('#shopGrid').innerHTML = SOUV.map((it, k) => {
    const own = state.owned.includes(it.id), can = state.coins >= it.price;
    return '<div class="sitem' + (own ? ' own' : '') + '"><div class="si">' + it.icon + '</div><div class="sn">' + esc(it.name) + '</div><div class="sd">' + esc(it.desc) + '</div><div class="sz">第 ' + it.zone + ' 區主題</div><button class="buy" data-k="' + k + '"' + (own || !can ? ' disabled' : '') + '>' + (own ? '✓ 已擁有' : '🪙 ' + it.price + (can ? '　購買' : '　金幣不足')) + '</button></div>';
  }).join('');
  $('#shopGrid').querySelectorAll('.buy').forEach((b) => b.addEventListener('click', () => buy(+b.dataset.k)));
}
function buy(k) {
  const it = SOUV[k];
  if (state.owned.includes(it.id) || state.coins < it.price) return;
  state.coins -= it.price; state.owned.push(it.id);
  sfx('coin'); updateCoins(true); renderShop();
  toast('買到了：' + it.icon + ' ' + it.name, 1800);
}
function openShop() { Object.keys(keys).forEach((k) => { keys[k] = false; }); setPhase('shop'); renderShop(); sfx('click'); }
function closeShop() { shopLock = true; setPhase('explore'); sfx('click'); updateHud(true); }

/* ---------------------------- 解僱書 ---------------------------- */
const HIRE_MIN = 80, PASS_MIN = 60;
function letterKind(score) { return score >= HIRE_MIN ? 'hire' : (score >= PASS_MIN ? 'pending' : 'fire'); }
const LETTERS = {
  fire: { title: '解 僱 書', stamp: 'FIRE', btn: '收下解僱書', again: '📄 再看一次解僱書' },
  pending: { title: '待聘用通知書', stamp: 'PENDING', btn: '收下通知書', again: '📄 再看一次待聘用通知書' },
  hire: { title: '聘 用 書', stamp: 'HIRED', btn: '收下聘用書', again: '📄 再看一次聘用書' },
};
function letterBody(kind) {
  const n = esc(cfg.name), cnt = state.log.length, sc = state.score;
  const note = (t) => '<p style="font-size:.88em;font-weight:400">' + t + '</p>';
  if (kind === 'hire') {
    return '<p>' + n + ' 同學：</p>'
      + '<p>您於「光譜博物館」見習導覽員考核中，共作答 ' + cnt + ' 題，成績為 <u>' + sc + ' 分</u>，達到正式聘用標準（' + HIRE_MIN + ' 分以上）。</p>'
      + '<p>經館長審慎評估，即日起<u>正式聘用您為本館導覽員</u>，請於上班日攜帶您的好奇心前來報到。</p>'
      + note('※ 館長補充：薪水是滿滿的文物故事，福利是整座博物館隨你逛！歡迎加入！');
  }
  if (kind === 'pending') {
    return '<p>' + n + ' 同學：</p>'
      + '<p>您於「光譜博物館」見習導覽員考核中，共作答 ' + cnt + ' 題，成績為 <u>' + sc + ' 分</u>，已達及格標準（' + PASS_MIN + ' 分），但尚未達正式聘用標準（' + HIRE_MIN + ' 分）。</p>'
      + '<p>經館長評估，您已列入<u>「待聘用」名單</u>，再努力 <u>' + (HIRE_MIN - sc) + ' 分</u>即可轉為正式聘用。</p>'
      + note('※ 館長補充：離聘用書只差一步了，回去把錯題解析再讀一遍，我很看好你！');
  }
  return '<p>' + n + ' 同學：</p>'
    + '<p>您於「光譜博物館」見習導覽員考核中，共作答 ' + cnt + ' 題，成績為 <u>' + sc + ' 分</u>，未達及格標準（' + PASS_MIN + ' 分）。</p>'
    + '<p>經館長審慎評估，即日起<u>解除您見習導覽員之職務</u>，請於今日歸還導覽員證。</p>'
    + note('※ 館長補充：回去把錯題解析多讀幾遍，歡迎隨時再來應徵！');
}
function showLetter(kind) {
  kind = kind || letterKind(state.score);
  const L = $('#letter'), info = LETTERS[kind];
  L.classList.remove('stamped', 'thud', 'k-fire', 'k-pending', 'k-hire');
  L.classList.add('k-' + kind);
  $('#letterTitle').textContent = info.title;
  $('#stamp').textContent = info.stamp;
  $('#fireClose').textContent = info.btn;
  $('#fireBody').innerHTML = letterBody(kind);
  $('#fire').classList.remove('hidden');
  sfx('click');
  setTimeout(() => L.classList.add('stamped'), 1100);
  setTimeout(() => { L.classList.add('thud'); sfx('stamp'); }, 1430);
}

/* ---------------------------- 更換造型面板 ---------------------------- */
let wardrobeOpen = false;
const optButtons = [];
function buildOptionsUI() {
  const root = $('#opts');
  OPTION_TITLES.forEach(([key, title]) => {
    const grp = document.createElement('div');
    grp.className = 'grp';
    grp.innerHTML = '<h3>' + title + '</h3>';
    const row = document.createElement('div');
    row.className = 'row';
    OPTIONS[key].forEach((opt) => {
      const b = document.createElement('button');
      const isArr = Array.isArray(opt);
      const val = isArr ? opt[0] : opt;
      if (isArr) b.textContent = opt[1];
      else { b.className = 'sw'; b.style.background = hex(opt); b.setAttribute('aria-label', title + ' ' + hex(opt)); }
      b.addEventListener('click', () => {
        cfg[key] = val;
        refreshOptionUI();
        if (key === 'pet') rebuildPet(); else rebuildPlayer();   // 立刻在場景中換上新造型
        sfx('click');
      });
      row.appendChild(b);
      optButtons.push({ b, key, val });
    });
    grp.appendChild(row);
    root.appendChild(grp);
  });
  refreshOptionUI();
}
function refreshOptionUI() {
  optButtons.forEach((o) => o.b.classList.toggle('on', cfg[o.key] === o.val));
}
function openWardrobe() { wardrobeOpen = true; syncUi(); sfx('click'); }
function closeWardrobe() { wardrobeOpen = false; syncUi(); sfx('click'); }

function syncUi() {
  const p = state.phase;
  setTextHidden(p === 'story' || p === 'title');
  const playing = p === 'explore' || p === 'quiz';
  $('#hudInfo').classList.toggle('hidden', !(playing || p === 'shop'));
  $('#coinPill').classList.toggle('hidden', !(playing || p === 'shop' || p === 'result'));
  $('#wardBtn').classList.toggle('hidden', !playing);
  $('#joy').style.visibility = (p === 'explore' || p === 'island') ? 'visible' : 'hidden';
  $('#islandHud').classList.toggle('hidden', p !== 'island');
  $('#hudLeft').style.visibility = p === 'island' ? 'hidden' : 'visible';
  if (p !== 'explore' && p !== 'island') { joy.x = joy.y = 0; joy.id = null; $('#joyKnob').style.transform = ''; }
  $('#quiz').classList.toggle('hidden', p !== 'quiz');
  $('#talk').classList.toggle('hidden', p !== 'talk');
  $('#result').classList.toggle('hidden', p !== 'result');
  $('#shop').classList.toggle('hidden', p !== 'shop');
  $('#endFx').classList.toggle('hidden', p !== 'ending' && p !== 'finale');
  $('#story').classList.toggle('hidden', p !== 'story');
  $('#title').classList.toggle('hidden', p !== 'title');
  $('#hud').style.visibility = (p === 'story' || p === 'title') ? 'hidden' : 'visible';
  if (p !== 'explore') { artCur = -2; $('#artCard').classList.add('hidden'); }
  $('#dragHint').classList.toggle('hidden', p === 'result' || p === 'talk' || p === 'shop' || p === 'story' || p === 'title' || p === 'ending');
  $('#wardrobe').classList.toggle('hidden', !(wardrobeOpen && (p === 'intro' || playing)));
  const intro = p === 'intro';
  $('#wClose').classList.toggle('hidden', intro);
  $('#wTitle').textContent = intro ? '設定你的導覽員' : '更換造型';
  $('#wSub').textContent = intro ? '取個名字、調整身高與體型、選好外觀和小寵物，就可以出發了。' : '改名、身高、體型與造型都會立刻生效，不影響闖關進度。';
  const btn = $('#wMain');
  if (intro) {
    if (state.bankReady) { btn.disabled = false; btn.textContent = '開始導覽（題庫 ' + state.bank.length + ' 題）'; }
    else if (state.loadError) { btn.disabled = true; btn.textContent = '題庫載入失敗'; }
    else { btn.disabled = true; btn.textContent = '題庫載入中…'; }
  } else { btn.disabled = false; btn.textContent = '完成'; }
}
function setPhase(p) { state.phase = p; syncUi(); }

/* ---------------------------- 問答流程 ---------------------------- */
function buildPlan() {
  const order = { '易': 0, '中': 1, '難': 2 };
  state.plan = ZONES.map((z, i) => {
    const pool = state.bank.filter((q) => q.zone === i + 1);
    const n = Math.min(pool.length, rand(CONFIG.perZoneMin, CONFIG.perZoneMax));
    return shuffle(pool).slice(0, n)
      .sort((a, b) => (order[a.difficulty] || 0) - (order[b.difficulty] || 0))
      .map((q) => Object.assign({}, q, { opts: shuffle(q.options.map((t, k) => ({ text: t, correct: k === q.answer - 1 }))) }));
  });
}

function refreshCuratorMarks() {
  museum.curators.forEach((c, i) => {
    c.done = i < state.zoneIdx;
    const cur = i === state.zoneIdx;
    drawLabel(c.mark, c.done ? '✅' : (cur ? '❗' : '🔒'), '#fff', null);
    c.ring.visible = cur;
  });
}

function startGame() {
  if (!state.bankReady) return;
  ensureAudio();
  sfx('click');
  state.log = [];
  state.zoneIdx = 0;
  state.qi = 0;
  buildPlan();
  state.coins = 0; state.owned = []; shopLock = false; updateCoins();
  refreshCuratorMarks();
  wardrobeOpen = false;
  museum.player.rotation.y = Math.PI / 2;     // 面向東（往中央大廳）
  orbit.yaw = -Math.PI / 2;
  orbit.dist = 7;
  setPhase('explore');
  updateHud(true);
  toast('往東走進中央大廳，第 1 區就在你的左手邊（西北方）。用左下角搖桿移動', 4600);
}

function currentZone() { return ZONES[Math.min(state.zoneIdx, ZONES.length - 1)]; }

function startZoneQuiz() {
  const cur = museum.curators[state.zoneIdx];
  cur.waving = false;
  const P = museum.player;
  P.rotation.y = Math.atan2(cur.x - P.position.x, cur.z - P.position.z);
  state.qi = 0;
  Object.keys(keys).forEach((k) => { keys[k] = false; });
  setPhase('quiz');
  sfx('click');
  showQuestion();
}

const HINT_SVG = '<svg class="hintchar" viewBox="0 0 64 72" aria-hidden="true"><rect x="29" y="40" width="6" height="26" rx="2" fill="#8d5a2b"/><rect x="6" y="6" width="52" height="38" rx="6" fill="#8d5a2b"/><rect x="10" y="10" width="44" height="30" rx="4" fill="#fff3d6"/><rect x="10" y="10" width="44" height="9" rx="4" fill="#ffd166"/><ellipse cx="23" cy="28" rx="3.2" ry="4" fill="#222"/><ellipse cx="41" cy="28" rx="3.2" ry="4" fill="#222"/><path d="M24 34 Q32 41 40 34" stroke="#222" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="17" cy="33" r="3" fill="#ff9aa2" opacity=".7"/><circle cx="47" cy="33" r="3" fill="#ff9aa2" opacity=".7"/></svg>';

function showQuestion() {
  const z = currentZone();
  const list = state.plan[state.zoneIdx];
  const q = list[state.qi];
  state.hintUsed = false;
  state.answered = false;
  hideHintBoard();
  const card = $('#qCard');
  card.classList.remove('shake', 'glow');
  card.style.setProperty('--zc', z.css);
  $('#quiz').style.setProperty('--zc', z.css);
  $('#qZone').innerHTML = '<b>' + esc(z.name) + '</b>｜' + esc(z.curator) + '：第 ' + (state.qi + 1) + ' / ' + list.length + ' 題';
  $('#qDiff').textContent = '難度：' + q.difficulty;
  $('#qText').textContent = q.question;
  const wrap = $('#qOpts');
  wrap.innerHTML = '';
  q.opts.forEach((o, idx) => {
    const b = document.createElement('button');
    b.className = 'opt';
    b.innerHTML = '<span class="n">' + (idx + 1) + '</span><span></span>';
    b.lastChild.textContent = o.text;
    b.addEventListener('click', () => answer(idx));
    wrap.appendChild(b);
  });
  const hb = $('#qHint');
  hb.disabled = false;
  hb.textContent = '🪧 呼叫導覽提示牌（H）：答對只得一半分';
  $('#qHintBox').classList.add('hidden');
  $('#qFb').classList.add('hidden');
  card.scrollTop = 0;
}

function showHint() {
  if (state.phase === 'explore') { toast('靠近策展人、開始答題後，才能呼叫導覽提示牌'); return; }
  if (state.phase !== 'quiz' || state.answered || state.hintUsed) return;
  const q = state.plan[state.zoneIdx][state.qi];
  state.hintUsed = true;
  const box = $('#qHintBox');
  box.innerHTML = HINT_SVG + '<div class="ht"></div>';
  box.lastChild.textContent = '導覽提示牌說：' + q.hint;
  box.classList.remove('hidden');
  const hb = $('#qHint');
  hb.disabled = true;
  hb.textContent = '🪧 提示牌已出動（本題答對得 ' + Math.round(CONFIG.hintFactor * 100) + '% 分數）';
  showHintBoard(q.hint);              // 3D 場景裡跑出一個會揮手、會講話的提示牌
  sfx('hint');
  setTimeout(() => speak(q.hint), 350);
  museum.pet.userData.jumpT = 0;
}

function answer(idx) {
  if (state.answered || state.phase !== 'quiz') return;
  state.answered = true;
  const q = state.plan[state.zoneIdx][state.qi];
  const correct = q.opts[idx].correct;
  const points = correct ? (state.hintUsed ? CONFIG.hintFactor : 1) : 0;
  const coin = correct ? (state.hintUsed ? 5 : 10) : 0;
  state.coins += coin;
  state.log.push({
    zone: state.zoneIdx, id: q.id, question: q.question, chosen: q.opts[idx].text,
    correctText: q.opts.find((o) => o.correct).text, correct, hint: state.hintUsed, points, coin, explanation: q.explanation,
  });
  document.querySelectorAll('#qOpts .opt').forEach((b, i) => {
    b.disabled = true;
    if (q.opts[i].correct) b.classList.add('correct');
    else if (i === idx) b.classList.add('wrong');
  });
  $('#qHint').disabled = true;
  const card = $('#qCard');
  const title = $('#qFbTitle');
  if (correct) {
    title.textContent = (state.hintUsed ? '✅ 答對了！（有用提示，得一半分）' : '✅ 答對了！') + '　+' + coin + ' 🪙';
    updateCoins(true);
    title.style.color = 'var(--ok)';
    card.classList.add('glow');
    sfx('ok');
    museum.haloT = 0;
    museum.pet.userData.jumpT = 0;
  } else {
    title.textContent = '❌ 答錯了，正確答案是「' + q.opts.find((o) => o.correct).text + '」';
    title.style.color = 'var(--bad)';
    void card.offsetWidth;
    card.classList.add('shake');
    sfx('bad');
  }
  $('#qFbExp').textContent = '解析：' + q.explanation;
  const isLast = state.qi >= state.plan[state.zoneIdx].length - 1;
  $('#qNext').textContent = isLast ? '完成本展區 ▶' : '下一題 ▶';
  $('#qFb').classList.remove('hidden');
  card.scrollTop = card.scrollHeight;
  $('#qNext').focus({ preventScroll: true });
}

function nextQuestion() {
  if (!state.answered) return;
  sfx('click');
  const list = state.plan[state.zoneIdx];
  if (state.qi < list.length - 1) { state.qi++; showQuestion(); return; }
  finishZone();
}

function finishZone() {
  hideHintBoard();
  const zi = state.zoneIdx, z = ZONES[zi], c = museum.curators[zi];
  const ls = state.log.filter((l) => l.zone === zi), n = ls.length, r = ls.filter((l) => l.correct).length;
  let earned = ls.reduce((a, l) => a + l.coin, 0), bonus = 0;
  if (r === n) { bonus = 10; state.coins += bonus; earned += bonus; updateCoins(true); }
  const tier = r === n ? 0 : (r / n >= 0.5 ? 1 : 2);
  const lines = [z.bye[tier].replace(/\{n\}/g, cfg.name), '這一區你答對 ' + r + ' / ' + n + ' 題，獲得 ' + earned + ' 枚金幣' + (bonus ? '（含全對獎勵 ' + bonus + '）' : '') + '。' + (zi === 0 ? '想買紀念品，可以到結算廳南側的商店逛逛。' : '')];
  c.waving = true;
  sfx(tier === 0 ? 'fanfare' : 'ok');
  startTalk(lines, '🎓 ' + z.curator, () => {
    setTimeout(() => { c.waving = false; }, 1200);
    state.zoneIdx++;
    lightLandmark(state.zoneIdx);
    refreshCuratorMarks();
    setPhase('explore');
    updateHud(true);
    if (state.zoneIdx >= ZONES.length) startFinale();
    else toast('展區完成！跟著地上的箭頭走，下一站：第 ' + (state.zoneIdx + 1) + ' 區「' + ZONES[state.zoneIdx].name + '」', 3600);
  }, '謝謝，再見！ ▶');
}

/* ---------------------------- 地面導引路線 ----------------------------
   在地板上畫出「從玩家現在的位置，走到下一個目標」的發光箭頭。
   目標：作答中的下一位策展人；六區完成後則是東側結算廳。
   做法：載入時依真實的牆與展櫃建立「可走區域」網格（與玩家碰撞用同一份資料，並留出安全距離），
   再用 A* 找最短路徑、拉直成幾段，最後沿路徑鋪上箭頭。因此不論玩家站在哪裡，箭頭都不會穿牆或撞展櫃。 */
const ROUTE = { spacing: 2.2, skip: 1.6, max: 90, every: 0.25 };
const route = { group: null, chevs: [], beam: null, pts: [], spots: [], css: '#ffd166', key: '', t: -9, px: 0, pz: 0 };
const NAV = { cs: 0.5, x0: -47, z0: -36, W: 188, H: 144, clear: 0.8, free: null };

function pointInPoly(x, z, pts) {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0], zi = pts[i][1], xj = pts[j][0], zj = pts[j][1];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c;
  }
  return c;
}
/* 建築物內部（中央大廳、入口大廳、結算廳＋商店、兩條通道、六間花瓣展廳） */
function navInside(x, z) {
  const R = LAYOUT.hubR, Lb = LAYOUT.lobby, F = LAYOUT.forum;
  if (Math.hypot(x, z) <= R) return true;
  if (x >= Lb.x0 && x <= Lb.x1 && z >= Lb.z0 && z <= Lb.z1) return true;
  if (x >= F.x0 && x <= F.x1 && z >= F.z0 && z <= SHOP.z1) return true;
  if (Math.abs(z) <= LAYOUT.corridorHalf && Math.abs(x) >= R - 0.2 && Math.abs(x) <= F.x0) return true;
  return shapes.petals.some((p) => pointInPoly(x, z, p));
}
function buildNav() {
  const N = NAV, free = new Uint8Array(N.W * N.H), m = N.clear;
  const cols = colliders.map((c) => ({
    c, rr: (c.r + m) * (c.r + m),
    x0: Math.min(c.x1, c.x2) - c.r - m, x1: Math.max(c.x1, c.x2) + c.r + m,
    z0: Math.min(c.z1, c.z2) - c.r - m, z1: Math.max(c.z1, c.z2) + c.r + m,
  }));
  const hit = (x, z) => {
    for (let k = 0; k < cols.length; k++) {
      const q = cols[k];
      if (x < q.x0 || x > q.x1 || z < q.z0 || z > q.z1) continue;
      if (segDist2(x, z, q.c) < q.rr) return true;
    }
    return false;
  };
  for (let j = 0; j < N.H; j++) {
    for (let i = 0; i < N.W; i++) {
      const x = N.x0 + (i + 0.5) * N.cs, z = N.z0 + (j + 0.5) * N.cs;
      if (navInside(x, z) && !hit(x, z)) free[j * N.W + i] = 1;
    }
  }
  N.free = free;
}

const NAV_DI = [1, -1, 0, 0, 1, 1, -1, -1], NAV_DJ = [0, 0, 1, -1, 1, -1, 1, -1];
/* 從 (sx,sz) 走到「離 (tx,tz) 不超過 goalR」的地方；找不到路或已經到了就回傳 null */
function navPath(sx, sz, tx, tz, goalR) {
  const N = NAV, W = N.W, H = N.H, cs = N.cs, free = N.free;
  if (!free) return null;
  const cx = (i) => N.x0 + (i + 0.5) * cs, cz = (j) => N.z0 + (j + 0.5) * cs;
  if (Math.hypot(sx - tx, sz - tz) <= goalR) return null;
  let si = clamp(Math.floor((sx - N.x0) / cs), 0, W - 1), sj = clamp(Math.floor((sz - N.z0) / cs), 0, H - 1);
  if (!free[sj * W + si]) {                       // 玩家貼著牆或展櫃：改從附近「直線走得過去」的最近可走格出發
    const cand = [];
    for (let dj = -8; dj <= 8; dj++) {
      for (let di = -8; di <= 8; di++) {
        const i = si + di, j = sj + dj;
        if (i < 0 || j < 0 || i >= W || j >= H || !free[j * W + i]) continue;
        cand.push([di * di + dj * dj, i, j]);
      }
    }
    cand.sort((a, b) => a[0] - b[0]);
    const reach = (x, z) => {
      const n = Math.max(1, Math.ceil(Math.hypot(x - sx, z - sz) / 0.2));
      for (let q = 1; q < n; q++) if (blocked(sx + (x - sx) * q / n, sz + (z - sz) * q / n, CONFIG.playerR * 0.9)) return false;
      return true;
    };
    let pick = null;
    for (let k = 0; k < cand.length && !pick; k++) if (reach(cx(cand[k][1]), cz(cand[k][2]))) pick = cand[k];
    if (!pick) return null;
    si = pick[1]; sj = pick[2];
  }
  const heur = (i, j) => Math.max(0, Math.hypot(cx(i) - tx, cz(j) - tz) - goalR) / cs;
  const g = new Float32Array(W * H).fill(1e9), from = new Int32Array(W * H).fill(-1), done = new Uint8Array(W * H);
  const hf = [], hi = [];
  const hpush = (f, id) => {
    let k = hf.length; hf.push(f); hi.push(id);
    while (k > 0) { const p = (k - 1) >> 1; if (hf[p] <= f) break; hf[k] = hf[p]; hi[k] = hi[p]; k = p; }
    hf[k] = f; hi[k] = id;
  };
  const hpop = () => {
    const id = hi[0], lf = hf.pop(), li = hi.pop(), n = hf.length;
    if (n) {
      let k = 0;
      for (;;) {
        let c = 2 * k + 1;
        if (c >= n) break;
        if (c + 1 < n && hf[c + 1] < hf[c]) c++;
        if (hf[c] >= lf) break;
        hf[k] = hf[c]; hi[k] = hi[c]; k = c;
      }
      hf[k] = lf; hi[k] = li;
    }
    return id;
  };
  const s0 = sj * W + si;
  g[s0] = 0; hpush(heur(si, sj), s0);
  let end = -1;
  while (hf.length) {
    const id = hpop();
    if (done[id]) continue;
    done[id] = 1;
    const i = id % W, j = (id / W) | 0;
    if (Math.hypot(cx(i) - tx, cz(j) - tz) <= goalR) { end = id; break; }
    for (let k = 0; k < 8; k++) {
      const di = NAV_DI[k], dj = NAV_DJ[k], ni = i + di, nj = j + dj;
      if (ni < 0 || nj < 0 || ni >= W || nj >= H) continue;
      const nid = nj * W + ni;
      if (!free[nid] || done[nid]) continue;
      if (di && dj && (!free[j * W + ni] || !free[nj * W + i])) continue;     // 不從牆角斜著切過去
      const ng = g[id] + (di && dj ? 1.414 : 1);
      if (ng < g[nid]) { g[nid] = ng; from[nid] = id; hpush(ng + heur(ni, nj), nid); }
    }
  }
  if (end < 0) return null;
  const cells = [];
  for (let id = end; id >= 0; id = from[id]) cells.push([cx(id % W), cz((id / W) | 0)]);
  cells.reverse();
  const pts = [[sx, sz]].concat(cells);

  // 拉直：能直接看見的點就不要繞（視線檢查也只允許走在可走格上）
  const los = (a, b, skipD) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 0.25));
    for (let q = 1; q <= n; q++) {
      const x = a[0] + (b[0] - a[0]) * q / n, z = a[1] + (b[1] - a[1]) * q / n;
      if (q * L / n < skipD) continue;
      const i = Math.floor((x - N.x0) / cs), j = Math.floor((z - N.z0) / cs);
      if (i < 0 || j < 0 || i >= W || j >= H || !free[j * W + i]) return false;
    }
    return true;
  };
  const out = [pts[0]];
  let a = 0;
  while (a < pts.length - 1) {
    let b = pts.length - 1;
    while (b > a + 1 && !los(pts[a], pts[b], a === 0 ? 1.0 : 0)) b--;
    out.push(pts[b]);
    a = b;
  }
  return out;
}

/* 從終點往回、每隔固定距離放一個箭頭（箭頭位置固定在地板上，不會隨玩家移動而抖動） */
function layoutRoute(pts) {
  const seg = [];
  let total = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 1e-4) continue;
    seg.push({ a, b, L, s0: total });
    total += L;
  }
  const spots = [];
  if (!seg.length) return spots;
  for (let s = total, k = 0; s >= ROUTE.skip && spots.length < ROUTE.max; s -= ROUTE.spacing, k++) {
    let g = seg[seg.length - 1];
    for (let j = 0; j < seg.length; j++) if (s <= seg[j].s0 + seg[j].L + 1e-6) { g = seg[j]; break; }
    const t = clamp((s - g.s0) / g.L, 0, 1);
    spots.push({ x: g.a[0] + (g.b[0] - g.a[0]) * t, z: g.a[1] + (g.b[1] - g.a[1]) * t, dx: (g.b[0] - g.a[0]) / g.L, dz: (g.b[1] - g.a[1]) / g.L, k });
  }
  return spots;
}

function routeTarget() {
  if (state.zoneIdx < ZONES.length) {
    const c = museum.curators[state.zoneIdx], z = ZONES[state.zoneIdx];
    return { t: 'petal', key: 'z' + state.zoneIdx, x: c.x, z: c.z, goalR: CONFIG.triggerRadius + 0.3, color: z.color, css: z.css };
  }
  return { t: 'forum', key: 'forum', x: LAYOUT.forum.cx, z: 0, goalR: 4.6, color: 0xffd166, css: '#ffd166' };
}

function buildRoute() {
  setTimeout(buildNav, 60);      // 先讓畫面出現，再建立可走區域（開始遊戲前就會完成）
  const g = new THREE.Group();
  const sh = new THREE.Shape();
  sh.moveTo(-0.5, -0.55); sh.lineTo(0, -0.55); sh.lineTo(0.5, 0); sh.lineTo(0, 0.55); sh.lineTo(-0.5, 0.55); sh.lineTo(0, 0); sh.closePath();
  const geo = new THREE.ShapeGeometry(sh);
  for (let i = 0; i < ROUTE.max; i++) {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false }));
    m.rotation.order = 'YXZ';
    m.rotation.x = -Math.PI / 2;
    m.renderOrder = 5;
    m.visible = false;
    g.add(m);
    route.chevs.push(m);
  }
  // 結算廳的金色光柱（遠遠就看得到目的地）
  route.beam = new THREE.Mesh(
    new THREE.CylinderGeometry(2.1, 2.1, 7.5, 32, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  route.beam.position.set(LAYOUT.forum.cx, 3.75, 0);
  route.beam.visible = false;
  g.add(route.beam);
  g.visible = false;
  museum.scene.add(g);
  route.group = g;
}

function updateRoute() {
  if (!route.group) return;
  const on = state.phase === 'explore' && museum.player;
  route.group.visible = !!on;
  if (!on) { route.pts = []; route.key = ''; return; }
  const P = museum.player, T = routeTarget();
  // 目標換了、時間到、或玩家走遠了才重算路線（A* 很快，但不必每一幀都算）
  if (T.key !== route.key || time - route.t > ROUTE.every || Math.hypot(P.position.x - route.px, P.position.z - route.pz) > 0.8) {
    route.key = T.key; route.t = time; route.px = P.position.x; route.pz = P.position.z;
    route.pts = navPath(P.position.x, P.position.z, T.x, T.z, T.goalR) || [];
    route.spots = layoutRoute(route.pts);
    route.css = T.css;
    route.color = new THREE.Color(T.color).lerp(new THREE.Color(0xffffff), 0.3);
  }
  route.chevs.forEach((m, i) => {
    const sp = route.spots[i];
    if (!sp) { m.visible = false; return; }
    const w = Math.max(0, Math.sin(sp.k * 0.7 + time * 5));      // 亮度波浪由遠而近推向目的地
    m.visible = true;
    m.position.set(sp.x, 0.07, sp.z);
    m.rotation.y = Math.atan2(-sp.dz, sp.dx);
    m.material.color.copy(route.color);
    m.material.opacity = 0.35 + 0.6 * w;
    m.scale.setScalar(0.92 + 0.14 * w);
  });
  route.beam.visible = T.t === 'forum';
  if (route.beam.visible) route.beam.material.opacity = 0.12 + Math.sin(time * 2.4) * 0.05;
}

/* ---------------------------- HUD 與小地圖 ---------------------------- */
let hudTimer = 0;
function updateHud(force) {
  if (!force && time - hudTimer < 0.2) return;
  hudTimer = time;
  if (state.phase !== 'explore' && state.phase !== 'quiz') return;
  const P = museum.player;
  if (state.zoneIdx >= ZONES.length) {
    $('#hudInfo').style.setProperty('--zc', '#ffd166');
    $('#hudZone').textContent = '六區全部完成';
    const d = Math.hypot(P.position.x - LAYOUT.forum.cx, P.position.z);
    $('#hudGoal').textContent = '跟著金色箭頭前往東側「分級結算廳」（約 ' + Math.round(d) + ' 公尺）；南側有紀念品商店';
    $('#hudBar i').style.width = '100%';
    $('#hudBar i').style.background = '#ffd166';
    return;
  }
  const idx = state.zoneIdx, z = ZONES[idx];
  $('#hudInfo').style.setProperty('--zc', z.css);
  $('#hudZone').textContent = '第 ' + (idx + 1) + ' / ' + ZONES.length + ' 區｜' + z.name;
  if (state.phase === 'explore') {
    const c = museum.curators[idx];
    const d = Math.hypot(P.position.x - c.x, P.position.z - c.z);
    $('#hudGoal').textContent = '前往「' + z.curator + '」（約 ' + Math.max(0, Math.round(d - CONFIG.triggerRadius)) + ' 公尺）｜跟著地上的箭頭走';
  } else $('#hudGoal').textContent = '正在向「' + z.curator + '」作答';
  $('#hudBar i').style.width = (state.zoneIdx / ZONES.length * 100) + '%';
  $('#hudBar i').style.background = z.css;
}

const mm = { cv: null, ctx: null, S: 420 / 92, x0: -46, z0: -34 };
const mmx = (x) => (x - mm.x0) * mm.S;
const mmz = (z) => (z - mm.z0) * mm.S;
const rgba = (n, a) => 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';

function drawMinimap() {
  const ctx = mm.ctx, S = mm.S, W = mm.cv.width, Hh = mm.cv.height;
  ctx.clearRect(0, 0, W, Hh);
  ctx.fillStyle = '#4d7a3c';
  ctx.fillRect(0, 0, W, Hh);
  // 中央大廳、通道、入口大廳、結算廳
  ctx.fillStyle = '#d5c8a4';
  ctx.beginPath(); ctx.arc(mmx(0), mmz(0), LAYOUT.hubR * S, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(mmx(-31), mmz(-1.7), 62 * S, 3.4 * S);
  const Lb = LAYOUT.lobby, F = LAYOUT.forum;
  ctx.fillStyle = 'rgba(191,200,255,.22)';
  ctx.fillRect(mmx(Lb.x0), mmz(Lb.z0), (Lb.x1 - Lb.x0) * S, (Lb.z1 - Lb.z0) * S);
  ctx.fillStyle = 'rgba(255,209,102,.28)';
  ctx.fillRect(mmx(F.x0), mmz(F.z0), (F.x1 - F.x0) * S, (F.z1 - F.z0) * S);
  ctx.fillStyle = 'rgba(255,158,203,.28)';
  ctx.fillRect(mmx(SHOP.x0), mmz(SHOP.z0), (SHOP.x1 - SHOP.x0) * S, (SHOP.z1 - SHOP.z0) * S);
  // 花瓣展廳
  shapes.petals.forEach((pts, i) => {
    ctx.fillStyle = rgba(ZONES[i].color, 0.34);
    ctx.beginPath();
    pts.forEach((p, k) => { if (k) ctx.lineTo(mmx(p[0]), mmz(p[1])); else ctx.moveTo(mmx(p[0]), mmz(p[1])); });
    ctx.closePath();
    ctx.fill();
  });
  // 牆
  ctx.strokeStyle = '#5b4a33';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  wallLines.forEach((l) => { ctx.moveTo(mmx(l[0]), mmz(l[1])); ctx.lineTo(mmx(l[2]), mmz(l[3])); });
  ctx.stroke();
  // 展櫃
  ctx.fillStyle = 'rgba(207,232,255,.6)';
  caseRects.forEach((c) => ctx.fillRect(mmx(c[0]) - 3, mmz(c[1]) - 3, 6, 6));
  // 文字標示
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 22px sans-serif';
  ZONES.forEach((z, i) => {
    const p = petalPt(i, 28.5, 0);
    ctx.fillStyle = rgba(z.color, 0.95);
    ctx.fillText(String(i + 1), mmx(p[0]), mmz(p[1]));
  });
  ctx.font = 'bold 18px sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText('★', mmx(F.cx), mmz(0));
  ctx.fillStyle = '#bfc8ff';
  ctx.font = '14px sans-serif';
  ctx.fillText('入口', mmx(-38), mmz(-6));
  ctx.fillText('結算廳', mmx(38), mmz(-6));
  ctx.fillStyle = '#ff9ecb';
  ctx.fillText('🛍 商店', mmx(38), mmz(15));
  ctx.fillText('中央大廳', mmx(0), mmz(7));
  // 前進路線（虛線，往目的地流動）
  if (route.pts.length > 1 && state.phase === 'explore') {
    ctx.save(); ctx.setLineDash([12, 9]); ctx.lineDashOffset = -time * 40; ctx.strokeStyle = route.css; ctx.lineWidth = 4; ctx.lineJoin = 'round';
    ctx.beginPath(); route.pts.forEach((p, k) => { if (k) ctx.lineTo(mmx(p[0]), mmz(p[1])); else ctx.moveTo(mmx(p[0]), mmz(p[1])); });
    ctx.stroke(); ctx.restore();
  }
  // 館長
  const dd = museum.director;
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(mmx(dd.x), mmz(dd.z), 7, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#000'; ctx.stroke();
  // 策展人
  museum.curators.forEach((c, i) => {
    const x = mmx(c.x), y = mmz(c.z), cur = i === state.zoneIdx && (state.phase === 'explore' || state.phase === 'quiz');
    ctx.globalAlpha = c.done ? 0.55 : 1;
    ctx.fillStyle = ZONES[i].css;
    ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#000'; ctx.stroke();
    ctx.globalAlpha = 1;
    if (c.done) { ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.fillText('✓', x, y + 1); }
    if (cur) {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, 13 + Math.sin(time * 4) * 3, 0, Math.PI * 2); ctx.stroke();
    }
  });
  // 玩家：視野扇形 + 朝向箭頭
  const P = museum.player;
  if (P) {
    ctx.save();
    ctx.translate(mmx(P.position.x), mmz(P.position.z));
    ctx.save();
    ctx.rotate(-orbit.yaw);
    ctx.fillStyle = 'rgba(255,255,255,.2)';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 34, -Math.PI / 2 - 0.55, -Math.PI / 2 + 0.55); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.rotate(Math.PI - P.rotation.y);
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(8, 9); ctx.lineTo(0, 4); ctx.lineTo(-8, 9); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}

/* ---------------------------- 結算 ---------------------------- */
function showResult() {
  const total = state.log.length;
  const pts = state.log.reduce((a, l) => a + l.points, 0);
  const score = Math.round(pts / total * 100);
  const tier = TIERS.find((t) => score >= t.min);
  const kind = letterKind(score);
  const fired = kind === 'fire';
  state.score = score;
  const right = state.log.filter((l) => l.correct).length;
  const hints = state.log.filter((l) => l.hint).length;
  const per = ZONES.map((z, i) => {
    const ls = state.log.filter((l) => l.zone === i);
    const p = ls.reduce((a, l) => a + l.points, 0);
    return { z, n: ls.length, rate: ls.length ? p / ls.length : 1, right: ls.filter((l) => l.correct).length };
  });
  const worst = per.reduce((a, b) => (b.rate < a.rate ? b : a), per[0]);
  const weakText = worst.rate >= 1 ? '沒有！每一區都很穩，太厲害了' : worst.z.name + '（' + worst.z.topic + '）';

  if (museum.treasure) museum.honor.remove(museum.treasure);
  museum.treasure = buildTreasure(tier.treasure);
  museum.treasure.position.set(0, 1.35, 0);
  museum.honor.add(museum.treasure);
  museum.honorLight.color.setHex(tier.light);
  museum.lock.visible = false;
  museum.player.position.set(LAYOUT.forum.cx - 3.4, 0, 3.2);
  museum.player.rotation.y = 0.7;
  museum.pet.position.set(LAYOUT.forum.cx - 2.0, 0, 4.2);
  museum.pet.rotation.y = 0.4;
  wardrobeOpen = false;
  Object.keys(keys).forEach((k) => { keys[k] = false; });
  setPhase('result');
  sfx(kind === 'fire' ? 'bad' : (kind === 'pending' ? 'ok' : 'fanfare'));
  const chat = { fire: '館長：「' + esc(cfg.name) + '，我們得談一談……」', pending: '館長：「' + esc(cfg.name) + '，你已經列入待聘用名單了，再加把勁！」', hire: '館長：「恭喜你，' + esc(cfg.name) + '！小知識都整理好了，歡迎正式加入！」' };
  const status = { fire: ['#ff8a8a', '人事結果：解僱'], pending: ['#ffc65c', '人事結果：待聘用（再 ' + (HIRE_MIN - score) + ' 分即可聘用）'], hire: ['#6fe3a8', '人事結果：正式聘用'] }[kind];

  let html = '<h2>分級結算廳</h2>'
    + '<div style="font-size:13px;color:var(--muted);margin-bottom:6px">' + chat[kind] + '</div>'
    + '<div style="font-weight:700;font-size:15px;margin:2px 0 6px;color:' + status[0] + '">' + status[1] + '</div>'
    + '<div class="score">' + score + '<small>/ 100</small></div>'
    + '<div class="medal">' + tier.medal + ' ' + esc(tier.badge) + '｜' + esc(tier.title) + '</div>'
    + '<div style="color:var(--muted);font-size:14px">獲得寶物：' + esc(tier.treasureName) + '</div>'
    + '<div class="stats"><div>答對題數<b>' + right + ' / ' + total + '</b></div><div>使用提示<b>' + hints + ' 次</b></div><div>剩餘金幣<b>🪙 ' + state.coins + '</b></div><div>紀念品<b>🎁 ' + state.owned.length + ' / ' + SOUV.length + '</b></div></div>'
    + '<h3>最需要再複習</h3><div style="font-size:15px">' + esc(weakText) + '</div>'
    + '<h3>各展區答對率</h3>';
  per.forEach((p) => {
    html += '<div class="zrow"><span class="nm" style="color:' + p.z.css + '">' + esc(p.z.name) + '</span>'
      + '<span class="bar"><i style="width:' + Math.round(p.rate * 100) + '%;background:' + p.z.css + '"></i></span>'
      + '<span>' + p.right + '/' + p.n + '</span></div>';
  });
  const wrong = state.log.filter((l) => !l.correct);
  html += '<h3>錯題複習（' + wrong.length + ' 題）</h3>';
  if (!wrong.length) html += '<div style="font-size:14px;color:var(--muted)">沒有錯題，全部答對！</div>';
  wrong.forEach((l) => {
    html += '<div class="wrongitem"><div>' + esc(ZONES[l.zone].name) + '：' + esc(l.question) + '</div>'
      + '<div class="a">你的答案：' + esc(l.chosen) + '</div><div class="c">正確答案：' + esc(l.correctText) + '</div>'
      + '<div class="e">' + esc(l.explanation) + '</div></div>';
  });
  html += '<h3>我的紀念品</h3><div style="font-size:26px;letter-spacing:.2em">' + (state.owned.length ? SOUV.filter((x) => state.owned.includes(x.id)).map((x) => x.icon).join(' ') : '<span style="font-size:14px;color:var(--muted);letter-spacing:0">還沒買任何紀念品</span>') + '</div>';
  html += '<button id="fireAgain" class="ghost" style="margin-top:12px;width:100%">' + LETTERS[kind].again + '</button>';
  html += '<button id="islandBtn" class="ghost" style="margin-top:12px;width:100%">🏝️ 參觀小島（小火車、花冠、蝴蝶）</button>';
  html += '<button id="againBtn" class="primary" style="margin-top:14px">再來一次（回到入口大廳）</button>';
  const res = $('#result');
  res.innerHTML = html;
  res.scrollTop = 0;
  $('#againBtn').addEventListener('click', resetWorld);
  $('#islandBtn').addEventListener('click', startIsland);
  $('#fireAgain').addEventListener('click', () => showLetter(kind));
  setTimeout(() => showLetter(kind), 900);
}

function resetWorld() {
  sfx('click');
  hideHintBoard();
  resetIsland();
  $('#fire').classList.add('hidden');
  if (museum.treasure) { museum.honor.remove(museum.treasure); museum.treasure = null; }
  museum.lock.visible = true;
  museum.honorLight.color.setHex(0xffffff);
  state.zoneIdx = 0;
  lightLandmark(0);
  state.log = [];
  state.coins = 0; state.owned = []; shopLock = false; updateCoins();
  refreshCuratorMarks();
  museum.player.position.set(LAYOUT.spawn.x, 0, LAYOUT.spawn.z);
  museum.player.rotation.y = -Math.PI / 2;
  museum.pet.position.set(LAYOUT.spawn.x + 1.2, 0, LAYOUT.spawn.z + 1.6);
  orbit.yaw = -Math.PI / 2;
  wardrobeOpen = true;
  setPhase('intro');
}

/* ---------------------------- 輸入 ---------------------------- */
const KEYMAP = { w: 'up', arrowup: 'up', s: 'down', arrowdown: 'down', a: 'left', arrowleft: 'left', d: 'right', arrowright: 'right', q: 'rotL', e: 'rotR' };
window.addEventListener('keydown', (e) => {
  if (e.target && e.target.tagName === 'INPUT') return;
  const k = e.key.toLowerCase();
  if (k === 'escape' && state.phase === 'shop') { closeShop(); return; }
  if ((state.phase === 'explore' || state.phase === 'island') && KEYMAP[k]) { keys[KEYMAP[k]] = true; e.preventDefault(); return; }
  if (state.phase === 'island' && k === ' ') { e.preventDefault(); islandJump(); return; }
  if (state.phase === 'talk' && (k === 'enter' || k === ' ')) { e.preventDefault(); advanceTalk(); return; }
  if (k === 'h') { showHint(); return; }
  if (state.phase === 'quiz') {
    if (k >= '1' && k <= '4') answer(parseInt(k, 10) - 1);
    else if ((k === 'enter' || k === ' ') && state.answered) { e.preventDefault(); nextQuestion(); }
  }
});
window.addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  if (KEYMAP[k]) keys[KEYMAP[k]] = false;
});
window.addEventListener('blur', () => Object.keys(keys).forEach((k) => { keys[k] = false; }));

const jelm = $('#joy'), jknob = $('#joyKnob');
function joyMove(e) {
  const r = jelm.getBoundingClientRect(), R = r.width / 2 - 6;
  let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
  const l = Math.hypot(dx, dy);
  if (l > R) { dx *= R / l; dy *= R / l; }
  jknob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
  joy.x = dx / R; joy.y = -dy / R;
}
jelm.addEventListener('pointerdown', (e) => { e.preventDefault(); joy.id = e.pointerId; jelm.setPointerCapture(e.pointerId); joyMove(e); });
jelm.addEventListener('pointermove', (e) => { if (e.pointerId === joy.id) joyMove(e); });
['pointerup', 'pointercancel'].forEach((t) => jelm.addEventListener(t, (e) => {
  if (e.pointerId !== joy.id) return;
  joy.id = null; joy.x = joy.y = 0; jknob.style.transform = '';
}));
jelm.addEventListener('contextmenu', (e) => e.preventDefault());

$('#wMain').addEventListener('click', () => { if (state.phase === 'intro') startGame(); else closeWardrobe(); });
$('#wClose').addEventListener('click', closeWardrobe);
$('#wardBtn').addEventListener('click', openWardrobe);
$('#talkNext').addEventListener('click', advanceTalk);
$('#talkSkip').addEventListener('click', () => { sfx('click'); endTalkNow(); });
$('#shopClose').addEventListener('click', closeShop);
$('#mStart').addEventListener('click', () => { sfx('click'); startStory(); });
$('#mHow').addEventListener('click', () => { sfx('click'); toast('移動：左下角搖桿或 WASD／方向鍵　轉視角：拖曳畫面　靠近策展人開始答題', 4000); });
$('#mSnd').addEventListener('click', () => { $('#soundBtn').click(); $('#mSnd').textContent = '音效：' + ($('#soundBtn').textContent.indexOf('🔇') >= 0 ? '關' : '開'); });
$('#stSkip').addEventListener('click', () => { if (state.phase === 'story') { sfx('click'); endStory(); } });
$('#fireClose').addEventListener('click', () => {
  $('#fire').classList.add('hidden'); sfx('click');
  if (state.phase === 'result' && !ISL.asked) { ISL.asked = true; setTimeout(() => { if (state.phase === 'result') $('#islandAsk').classList.remove('hidden'); }, 500); }   // 看完聘書後，詢問要不要參觀小島
});
$('#qHint').addEventListener('click', showHint);
$('#qNext').addEventListener('click', nextQuestion);
$('#soundBtn').addEventListener('click', () => {
  soundOn = !soundOn;
  $('#soundBtn').textContent = soundOn ? '🔊' : '🔇';
  if (!soundOn && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  else sfx('click');
});

function onResize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  museum.cam.aspect = w / h;
  museum.cam.updateProjectionMatrix();
}
window.addEventListener('resize', onResize);

/* ---------------------------- 主迴圈 ---------------------------- */
function animateWalk(P, moving, dt) {
  const sw = moving ? Math.sin(time * 11) * 0.7 : 0;
  const k = Math.min(1, dt * 14);
  const u = P.userData;
  u.legs[0].rotation.x += (sw - u.legs[0].rotation.x) * k;
  u.legs[1].rotation.x += (-sw - u.legs[1].rotation.x) * k;
  u.arms[0].rotation.x += (-sw * 0.8 - u.arms[0].rotation.x) * k;
  u.arms[1].rotation.x += (sw * 0.8 - u.arms[1].rotation.x) * k;
}

function petJump(pet, dt, moving) {
  let y = 0;
  if (moving) y += Math.abs(Math.sin(time * 9)) * 0.08;
  if (pet.userData.jumpT >= 0) {
    pet.userData.jumpT += dt / 0.6;
    if (pet.userData.jumpT >= 1) pet.userData.jumpT = -1;
    else y += Math.sin(pet.userData.jumpT * Math.PI) * 0.8;
  }
  pet.position.y = y;
}

let lastWarn = -99;
function updateWorld(dt) {
  const P = museum.player, pet = museum.pet;
  let moving = false;

  if (keys.rotL) orbit.yaw += 1.8 * dt;
  if (keys.rotR) orbit.yaw -= 1.8 * dt;

  if (state.phase === 'explore') {
    // 移動方向依「相機看的方向」決定：W 永遠是畫面前方
    const fw = (keys.up ? 1 : 0) - (keys.down ? 1 : 0) + joy.y, st = (keys.right ? 1 : 0) - (keys.left ? 1 : 0) + joy.x;
    const mag = Math.min(1, Math.hypot(fw, st));
    if (mag > 0.12) {
      const fx = -Math.sin(orbit.yaw), fz = -Math.cos(orbit.yaw);
      let dx = fx * fw + (-fz) * st, dz = fz * fw + fx * st;
      const l = Math.hypot(dx, dz);
      dx /= l; dz /= l;
      moveWithCollision(P, dx * CONFIG.moveSpeed * mag * dt, dz * CONFIG.moveSpeed * mag * dt, CONFIG.playerR);
      P.rotation.y = lerpAngle(P.rotation.y, Math.atan2(dx, dz), 1 - Math.exp(-12 * dt));
      moving = true;
    }
    museum.curators.forEach((c, i) => {
      const d = Math.hypot(P.position.x - c.x, P.position.z - c.z);
      if (i === state.zoneIdx && d < CONFIG.triggerRadius) startZoneQuiz();
      else if (i > state.zoneIdx && d < CONFIG.triggerRadius && time - lastWarn > 4) {
        lastWarn = time;
        toast('請依序參觀！下一站是第 ' + (state.zoneIdx + 1) + ' 區「' + ZONES[state.zoneIdx].name + '」', 2600);
      }
    });
    if (state.zoneIdx >= ZONES.length && Math.hypot(P.position.x - LAYOUT.forum.cx, P.position.z) < 4.3) startEnding();
    let near = -1, nd = 3.2;
    museum.cases.forEach((c, k) => { const dd = Math.hypot(P.position.x - c.x, P.position.z - c.z); if (dd < nd) { nd = dd; near = k; } });
    if (near !== artCur) {
      artCur = near;
      if (near < 0) $('#artCard').classList.add('hidden');
      else { const c = museum.cases[near], inf = ARTINFO[c.i][c.k]; $('#artName').textContent = inf[0]; $('#artText').textContent = inf[1]; $('#artCard').classList.remove('hidden'); }
    }
    const sd = Math.hypot(P.position.x - SHOP.clerk.x, P.position.z - SHOP.clerk.z);
    if (sd > 7.5) shopLock = false; else if (!shopLock && sd < 5) openShop();
    updateHud(false);
  }
  if (state.phase === 'island') moving = updateIsland(dt, moving);
  animateWalk(P, moving, dt);

  // 小寵物跟在後面（一樣會被牆與展櫃擋住）
  if (state.phase !== 'result') {
    const r = P.rotation.y;
    const tx = P.position.x - Math.sin(r) * 1.4 + Math.cos(r) * 0.9;
    const tz = P.position.z - Math.cos(r) * 1.4 - Math.sin(r) * 0.9;
    const dxp = tx - pet.position.x, dzp = tz - pet.position.z;
    const dist = Math.hypot(dxp, dzp);
    const k = 1 - Math.exp(-4 * dt);
    moveWithCollision(pet, dxp * k, dzp * k, 0.3);
    if (dist > 0.25) pet.rotation.y = lerpAngle(pet.rotation.y, Math.atan2(dxp, dzp), 1 - Math.exp(-8 * dt));
    petJump(pet, dt, dist > 0.25);
  } else petJump(pet, dt, false);

  museum.curators.forEach((c, i) => {
    c.group.rotation.y = lerpAngle(c.group.rotation.y, Math.atan2(P.position.x - c.x, P.position.z - c.z), 1 - Math.exp(-3 * dt));
    c.mark.position.y = 3.1 + Math.sin(time * 3 + i) * 0.12;
    curatorAnim(c.group, c.waving, dt);
    if (c.ring.visible) c.ring.material.opacity = 0.28 + Math.sin(time * 3) * 0.12;
  });
  const dr = museum.director;
  dr.group.rotation.y = lerpAngle(dr.group.rotation.y, Math.atan2(P.position.x - dr.x, P.position.z - dr.z), 1 - Math.exp(-3 * dt));
  dr.mark.position.y = 3.1 + Math.sin(time * 3) * 0.12;
  const ck = museum.clerk;
  ck.group.rotation.y = lerpAngle(ck.group.rotation.y, Math.atan2(P.position.x - ck.x, P.position.z - ck.z), 1 - Math.exp(-3 * dt));
  curatorAnim(ck.group, state.phase === 'shop', dt);
  museum.nameTag.position.set(P.position.x, 2.2 * cfg.height + 0.45, P.position.z);
  museum.bobbers.forEach((b, k) => { b.sp.position.y = b.y + Math.sin(time * 2 + k) * 0.07; });
  museum.spinners.forEach((s, i) => { s.rotation.y += dt * (0.5 + (i % 3) * 0.15); });
  if (museum.lock.visible) museum.lock.position.y = 2.4 + Math.sin(time * 2) * 0.1;

  if (museum.haloT >= 0) {
    museum.haloT += dt / 0.9;
    const t = museum.haloT;
    if (t >= 1) { museum.haloT = -1; museum.halo.material.opacity = 0; }
    else {
      museum.halo.position.set(P.position.x, 0.05 + t * 1.8, P.position.z);
      museum.halo.scale.setScalar(1 + t * 1.2);
      museum.halo.material.opacity = 0.85 * (1 - t);
    }
  }
  if (state.phase === 'result' && museum.treasure) {
    museum.treasure.rotation.y += dt * 1.1;
    museum.treasure.position.y = 1.35 + Math.sin(time * 2) * 0.08;
  }
  updateEnv(dt);
  updateRoute();
  updateEnding(dt);
  updateFinale(dt);
  updateTalk(dt);
  updateStory(dt);
  const FP = (state.phase === 'story' || state.phase === 'title') ? { x: storyLook.x, z: storyLook.z } : { x: P.position.x, z: P.position.z };
  museum.sun.position.set(FP.x + 26, 48, FP.z - 18); museum.sun.target.position.set(FP.x, 0, FP.z); museum.sun.target.updateMatrixWorld();
  museum.dome.position.copy(museum.cam.position); museum.dome.rotation.y += dt * 0.004;
  museum.water.offset.x += dt * 0.01; museum.water.offset.y += dt * 0.004;
  museum.trees.forEach((t, k) => { t.rotation.z = Math.sin(time * 0.9 + k) * 0.012; t.rotation.x = Math.cos(time * 0.7 + k) * 0.01; });
  updateHintBoard(dt);
}

let last = performance.now(), mapT = 0;
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  time += dt;
  updateWorld(dt);
  updateCamera(dt);
  mapT += dt;
  if (mapT > 0.04) { mapT = 0; drawMinimap(); }
  renderer.render(museum.scene, museum.cam);
}

/* ---------------------------- 啟動 ---------------------------- */
/* ---------------------------- 白天／夜晚 ---------------------------- */
const DN = { night: false };
function buildSky2() {
  const pos = new Float32Array(900 * 3);
  for (let i = 0; i < 900; i++) { const a = Math.random() * Math.PI * 2, e = 0.12 + Math.random() * 1.2, r = 400; pos[i * 3] = Math.cos(a) * Math.cos(e) * r; pos[i * 3 + 1] = Math.sin(e) * r; pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  museum.stars = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false, fog: false, depthWrite: false }));
  museum.moon = new THREE.Mesh(new THREE.IcosahedronGeometry(16, 1), new THREE.MeshBasicMaterial({ color: 0xfff3d0, fog: false }));
  museum.moon.position.set(-170, 190, -260);
  museum.lantern = new THREE.PointLight(0xffd9a0, 1.3, 15, 1.6);
  [museum.stars, museum.moon, museum.lantern].forEach((o) => { o.visible = false; museum.scene.add(o); });
  let n = false; try { n = sessionStorage.getItem('sm_night') === '1'; } catch (e) { /* 無法讀取就用白天 */ }
  setDayNight(n);
}
function setDayNight(night) {
  DN.night = !!night;
  const s = museum.scene, N = DN.night;
  const P = N ? { bg: 0x0d1530, fog: 0x141d3a, hc: 0x6a7fc0, hg: 0x1b2433, hi: 0.42, sc: 0x9db4ff, si: 0.42, pl: 2.8, dome: 0x2a3a72 }
    : { bg: 0xbfdccd, fog: 0xd5e8dd, hc: 0xb8d4ff, hg: 0x7a9a50, hi: 0.46, sc: 0xfff2c0, si: 0.68, pl: 1, dome: 0xd0d4cf };
  if (s.background && s.background.setHex) s.background.setHex(P.bg);
  if (s.fog) s.fog.color.setHex(P.fog);
  museum.hemi.color.setHex(P.hc); museum.hemi.groundColor.setHex(P.hg); museum.hemi.intensity = P.hi;
  museum.sun.color.setHex(P.sc); museum.sun.intensity = P.si;
  s.traverse((o) => { if (o.isPointLight && o !== museum.lantern) { if (o.userData.base == null) o.userData.base = o.intensity; o.intensity = o.userData.base * (o.userData.hall ? (N ? 0.7 : 1) : P.pl); } });
  museum.dome.material.color.setHex(P.dome);
  museum.stars.visible = N; museum.moon.visible = N; museum.lantern.visible = N;
  $('#timeBtn').textContent = N ? '🌙' : '☀️';
  try { sessionStorage.setItem('sm_night', N ? '1' : '0'); } catch (e) { /* 忽略 */ }
}
$('#timeBtn').addEventListener('click', () => { setDayNight(!DN.night); sfx('click'); });

/* ---------------------------- 中央地標：完成的展區會加上該區顏色 ---------------------------- */
function lightLandmark(n) {
  if (!museum.rings) return;
  if (museum.finale && n < ZONES.length) museum.finale.g.visible = false;
  museum.rings.forEach((r, i) => { r.visible = i < n; });
  museum.gems.forEach((g, i) => { g.visible = i < n; });
  const m = museum.prism.material;
  if (n >= ZONES.length) { m.emissive.setHex(0xffffff); m.emissiveIntensity = 1.2; }
  else if (n > 0) { m.emissive.setHex(ZONES[n - 1].color); m.emissiveIntensity = 0.7; }
  else { m.emissive.setHex(0x9aa4ff); m.emissiveIntensity = 0.5; }
}
const _lp = new THREE.Vector3();
function updateLabels() {
  const cam = museum.cam;
  LABELS.forEach((sp) => {
    sp.getWorldPosition(_lp);
    const d = cam.position.distanceTo(_lp), b = sp.userData.base, k = clamp(d / 14, 0.5, 1.3);   // 離得近就縮小，避免遮住畫面
    sp.scale.set(b.x * k, b.y * k, 1);
    sp.material.opacity = d > 48 ? 0 : 1;                                                       // 太遠就淡出
  });
}
function updateEnv(dt) {
  updateLabels();
  if (museum.gems) museum.gems.forEach((g, i) => { if (!g.visible) return; const a = time * 0.9 + i * Math.PI / 3; g.position.set(Math.cos(a) * 1.9, 1.5 + Math.sin(time * 2 + i) * 0.15, Math.sin(a) * 1.9); g.rotation.y = time * 2; });
  if (museum.lantern && museum.lantern.visible && museum.player) museum.lantern.position.set(museum.player.position.x, 2.4, museum.player.position.z);
}

/* ---------------------------- 結尾動畫（成功／失敗） ---------------------------- */
const END = { on: false, t: 0, dur: 12, ok: false, caps: [], cap: -1, fx: null, dummy: null, parts: [] };
function endingScore() {
  const total = state.log.length, pts = state.log.reduce((a, l) => a + l.points, 0);
  return total ? Math.round(pts / total * 100) : 0;
}
function startEnding() {
  if (END.on) return;
  const sc = endingScore(), ok = sc >= 60, F = LAYOUT.forum;
  END.on = true; END.t = 0; END.ok = ok; END.cap = -1;
  END.caps = ok
    ? [[0.6, 4.2, '六道光譜的光芒，<br>在中央大廳匯聚成一道彩虹！'], [4.8, 8.4, '恭喜通過考核，' + esc(cfg.name) + '！<br>成績 ' + sc + ' 分'], [9, 12, sc >= HIRE_MIN ? '你，是光譜博物館的新導覽員。' : '你已列入待聘用名單，再加把勁就能被聘用！']]
    : [[0.6, 4.2, '展廳的燈光，一盞一盞暗了下來……'], [4.8, 8.4, '這次沒有通過考核（成績 ' + sc + ' 分）。<br>但每位館長，都曾經是見習生。'], [9, 12, '把錯題讀熟，再來一次吧！']];
  museum.player.position.set(F.cx - 3.4, 0, 3.2); museum.player.rotation.y = 0.7;
  museum.pet.position.set(F.cx - 2.0, 0, 4.2);
  wardrobeOpen = false; Object.keys(keys).forEach((k) => { keys[k] = false; });
  const N = ok ? 170 : 240;
  const geo = ok ? new THREE.PlaneGeometry(0.18, 0.28) : new THREE.BoxGeometry(0.03, 0.8, 0.03);
  const mat = ok ? new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }) : new THREE.MeshBasicMaterial({ color: 0x9fb4d8, transparent: true, opacity: 0.65 });
  const im = new THREE.InstancedMesh(geo, mat, N);
  END.parts = [];
  for (let i = 0; i < N; i++) {
    END.parts.push({ x: F.cx + (Math.random() - 0.5) * 12.5, y: Math.random() * 12, z: (Math.random() - 0.5) * 12, v: ok ? 1.2 + Math.random() * 1.4 : 13 + Math.random() * 5, s: Math.random() * 6 });
    if (ok) im.setColorAt(i, new THREE.Color(ZONES[i % ZONES.length].color));
  }
  im.frustumCulled = false; museum.scene.add(im); END.fx = im; END.dummy = new THREE.Object3D();
  $('#endFx').className = ok ? 'ok' : 'bad';
  $('#endText').innerHTML = '';
  if (ok) lightLandmark(ZONES.length);
  setPhase('ending');
  sfx(ok ? 'fanfare' : 'bad');
}
function endingCam(dt) {
  const F = LAYOUT.forum, cam = museum.cam, u = END.t / END.dur;
  if (END.ok) {                                    // 成功：鏡頭留在結算廳內（半徑 5.8 < 廳寬一半），繞著榮譽台旋轉並升高，不會被牆擋住
    const a = -0.5 + u * 2.4, y = 3.0 + u * 4.6;
    cam.position.set(F.cx + Math.sin(a) * 5.8, y, Math.cos(a) * 5.8);
  } else {                                         // 失敗：鏡頭在廳內慢慢拉遠、壓低
    cam.position.set(F.cx - 1 + u * 2, 2.8 + u * 1.2, 5.8);
  }
  cam.lookAt(F.cx, 1.7, 0);
}
function updateEnding(dt) {
  if (!END.on) return;
  END.t += dt;
  const t = END.t, im = END.fx, d = END.dummy;
  END.parts.forEach((p, i) => {
    p.y -= p.v * dt; if (p.y < 0) p.y = 11 + Math.random() * 2;
    if (END.ok) { d.position.set(p.x + Math.sin(time * 1.5 + p.s) * 0.6, p.y, p.z); d.rotation.set(time * 2 + p.s, time * 1.3 + p.s, 0); }
    else { d.position.set(p.x, p.y, p.z); d.rotation.set(0, 0, 0.12); }
    d.updateMatrix(); im.setMatrixAt(i, d.matrix);
  });
  im.instanceMatrix.needsUpdate = true;
  const ci = END.caps.findIndex((c) => t >= c[0] && t <= c[1]);
  if (ci !== END.cap) {
    END.cap = ci;
    const el = $('#endText'); el.classList.remove('on');
    if (ci >= 0) setTimeout(() => { el.innerHTML = END.caps[ci][2]; el.classList.add('on'); }, 250);
  }
  if (t >= END.dur) finishEnding();
}
function finishEnding() {
  if (!END.on) return;
  END.on = false;
  if (END.fx) { museum.scene.remove(END.fx); END.fx = null; }
  showResult();
}
$('#endSkip').addEventListener('click', () => { if (state.phase === 'finale') endFinale(); else finishEnding(); });

/* ---------------------------- 開場時隱藏建築物內的文字 ---------------------------- */
function setTextHidden(h) {
  if (!museum.scene) return;
  if (!museum.textObjs) {
    museum.textObjs = [];
    museum.scene.traverse((o) => {
      const g = o.geometry;
      if (o.isSprite || (o.isMesh && g && g.type === 'PlaneGeometry' && g.parameters.width <= 8 && o.material && o.material.isMeshBasicMaterial && o.material.map && o.material.map.isCanvasTexture)) museum.textObjs.push(o);
    });
  }
  museum.textObjs.forEach((o) => {
    if (h) { if (o.userData._was === undefined) { o.userData._was = o.visible; o.visible = false; } }
    else if (o.userData._was !== undefined) { o.visible = o.userData._was; delete o.userData._was; }
  });
}

/* ---------------------------- 六區完成：中央地標射出光芒，指向結算廳 ---------------------------- */
const FIN = { on: false, t: 0, dur: 7.2, cap: -1, caps: [[0.3, 2.7, '六道光譜已經到齊！<br>中央的光芒衝上了天空。'], [3.0, 7.0, '跟著光芒，前往東側的結算廳 ▶']] };
function startFinale() {
  if (!museum.finale) {
    const g = new THREE.Group(), bg = new THREE.CylinderGeometry(0.9, 1.4, 70, 20, 1, true);
    bg.translate(0, 35, 0);
    const beam = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ color: 0xfff1b0, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    const rings = [0, 1, 2].map(() => {
      const r = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.1, 48), new THREE.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
      r.rotation.x = -Math.PI / 2; r.position.y = 0.12; g.add(r); return r;
    });
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe28a }));
    g.add(beam); g.add(orb); museum.scene.add(g);
    museum.finale = { g, beam, rings, orb };
  }
  const f = museum.finale;
  f.g.visible = true; f.orb.visible = false; f.beam.scale.set(1, 0.001, 1);
  f.orb.position.set(3, 1.2, 0);
  FIN.on = true; FIN.t = 0; FIN.cap = -1;
  $('#endFx').className = 'ok'; $('#endText').innerHTML = '';
  wardrobeOpen = false; Object.keys(keys).forEach((k) => { keys[k] = false; });
  setPhase('finale');
  sfx('fanfare');
}
function finaleCam() {                             // 鏡頭先在大廳外圍高處環繞，再升到走廊正上方跟著光球往東走（都在牆的上方，不會被擋住）
  const t = FIN.t, f = museum.finale, cam = museum.cam, a = 0.9 + t * 0.35;
  const k = clamp((t - 2.4) / 1.2, 0, 1), e = k * k * (3 - 2 * k), ox = f.orb.position.x;
  const px = 12 * Math.cos(a), pz = 12 * Math.sin(a);
  cam.position.set(px + (ox - 7 - px) * e, 8.5 + (7.5 - 8.5) * e, pz + (0.3 - pz) * e);
  cam.lookAt(ox * e, 2.6 - 1.4 * e, 0);
}
function updateFinale(dt) {
  if (!FIN.on) return;
  FIN.t += dt;
  const t = FIN.t, f = museum.finale;
  f.beam.scale.y = clamp((t - 0.4) / 1.4, 0.001, 1);
  f.beam.scale.x = f.beam.scale.z = 1 + Math.sin(time * 6) * 0.08;
  f.rings.forEach((r, i) => {
    const u = t - (0.2 + i * 0.55);
    r.visible = u > 0 && u < 2.4;
    if (r.visible) { r.scale.setScalar(1 + u * 8); r.material.opacity = Math.max(0, 0.75 - u * 0.31); }
  });
  museum.prism.material.emissiveIntensity = t < 2.4 ? 1.4 + Math.sin(time * 14) * 0.6 : 1.2;
  const k = clamp((t - 2.4) / 3.4, 0, 1), e = k * k * (3 - 2 * k);
  f.orb.visible = t >= 2.2;
  f.orb.position.set(3 + (LAYOUT.forum.cx - 2 - 3) * e, 1.2 + Math.sin(time * 6) * 0.1, 0);
  const ci = FIN.caps.findIndex((c) => t >= c[0] && t <= c[1]);
  if (ci !== FIN.cap) {
    FIN.cap = ci;
    const el = $('#endText'); el.classList.remove('on');
    if (ci >= 0) setTimeout(() => { el.innerHTML = FIN.caps[ci][2]; el.classList.add('on'); }, 250);
  }
  if (t >= FIN.dur) endFinale();
}
function endFinale() {
  if (!FIN.on) return;
  FIN.on = false;
  const f = museum.finale;
  f.orb.visible = false; f.rings.forEach((r) => { r.visible = false; }); f.beam.scale.set(0.35, 1, 0.35);   // 光柱留著，提醒玩家去結算廳
  setPhase('explore');
  updateHud(true);
  toast('跟著金色箭頭，前往東側的結算廳；想買紀念品，可先到南側商店', 6000);
}

/*ISLAND_START*/
/* ---------------------------- 小島參觀：小火車環島、跳躍、編織花冠、抓蝴蝶（結算之後） ---------------------------- */
const ISL = { blds: [], npcs: [], blades: null, on: false, built: false, asked: false, y: 0, vy: 0, riding: false, saved: null, picked: 0, cols: [], caught: 0, crown: null, crafting: 0, craftG: null, catchT: 0, catching: null, netG: null, sparks: [], flowers: [], flies: [], g: null, train: null, hudKey: '' };
const TRK = { X: 74, Z0: -38, Z1: 100, R: 16, ds: 0.6, pts: [], L: 0, st: [] };
const ISLB = { x0: -84, x1: 84, z0: -41, z1: 108 };
const FLOWER_COLORS = [0xff7aa8, 0xffd166, 0xb48cff, 0xffffff, 0xff9a52, 0x7ad7ff];
const STATION_NAMES = ['北岸站', '花田東站', '南草原站', '西岸站'];
const VMAX = 7, CAR_GAP = 3.6;

function buildTrackPts() {
  const { X, Z0, Z1, R } = TRK, pts = [];
  const seg = (x0, z0, x1, z1) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / TRK.ds)); for (let i = 0; i < n; i++) pts.push([x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n]); };
  const arc = (cx, cz, a0, a1) => { const n = Math.max(2, Math.round(Math.abs(a1 - a0) * R / TRK.ds)); for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push([cx + Math.cos(a) * R, cz + Math.sin(a) * R]); } };
  seg(0, Z0, X - R, Z0); arc(X - R, Z0 + R, -Math.PI / 2, 0);                    // 北邊 → 東北角
  seg(X, Z0 + R, X, Z1 - R); arc(X - R, Z1 - R, 0, Math.PI / 2);                 // 東邊 → 東南角
  seg(X - R, Z1, -(X - R), Z1); arc(-(X - R), Z1 - R, Math.PI / 2, Math.PI);     // 南邊 → 西南角
  seg(-X, Z1 - R, -X, Z0 + R); arc(-(X - R), Z0 + R, Math.PI, Math.PI * 1.5);    // 西邊 → 西北角
  seg(-(X - R), Z0, 0, Z0);
  let L = 0;
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; L += Math.hypot(b[0] - a[0], b[1] - a[1]); }
  TRK.pts = pts; TRK.L = L;
  const mids = [[0, Z0], [X, (Z0 + Z1) / 2], [0, Z1], [-X, (Z0 + Z1) / 2]];
  TRK.st = mids.map((m, k) => { let bi = 0, bd = 1e9; pts.forEach((p, i) => { const d = Math.hypot(p[0] - m[0], p[1] - m[1]); if (d < bd) { bd = d; bi = i; } }); return { i: bi, s: bi / pts.length * TRK.L, x: pts[bi][0], z: pts[bi][1], name: STATION_NAMES[k] }; });
}
function trackAt(s) {
  const n = TRK.pts.length, f = (((s / TRK.L) % 1) + 1) % 1 * n, i = Math.floor(f) % n, t = f - Math.floor(f), a = TRK.pts[i], b = TRK.pts[(i + 1) % n];
  return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, h: Math.atan2(b[0] - a[0], b[1] - a[1]) };
}
function trackDist(x, z) { let d = 1e9; for (let i = 0; i < TRK.pts.length; i += 2) d = Math.min(d, Math.hypot(TRK.pts[i][0] - x, TRK.pts[i][1] - z)); return d; }

function makeCar(color, loco) {
  const g = new THREE.Group(), body = lp(color), dark = lp(0x3a3a44), wood = lp(0x9a6b3c);
  g.add(mesh(new THREE.BoxGeometry(1.9, 0.25, 2.8), dark, 0, 0.38, 0));
  [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => { const w = mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.14, 8), lp(0x222228), sx * 0.95, 0.28, sz * 0.95); w.rotation.z = Math.PI / 2; g.add(w); }));
  if (loco) {
    g.add(mesh(new THREE.BoxGeometry(1.7, 1.5, 1.2), body, 0, 1.25, -0.8));                       // 駕駛室
    g.add(mesh(new THREE.BoxGeometry(2.0, 0.22, 1.5), lp(0x2c2c34), 0, 2.1, -0.8));
    const boiler = mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.6, 8), lp(0xd9534f), 0, 1.0, 0.75); boiler.rotation.x = Math.PI / 2; g.add(boiler);
    g.add(mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.7, 6), dark, 0, 1.85, 1.15));
    g.add(mesh(new THREE.IcosahedronGeometry(0.2, 0), basic(0xffe9a0), 0, 1.0, 1.58));
  } else {
    g.add(mesh(new THREE.BoxGeometry(1.8, 0.1, 2.6), wood, 0, 0.55, 0));
    [[-0.9, 0, 0.1, 2.6], [0.9, 0, 0.1, 2.6]].forEach((q) => g.add(mesh(new THREE.BoxGeometry(q[2], 0.6, q[3]), body, q[0], 0.9, 0)));
    [[0, -1.3], [0, 1.3]].forEach((q) => g.add(mesh(new THREE.BoxGeometry(1.8, 0.6, 0.1), body, q[0], 0.9, q[1])));
    g.add(mesh(new THREE.BoxGeometry(1.4, 0.3, 0.5), lp(0xe6d3a3), 0, 0.8, -0.8));                // 長椅
  }
  return g;
}

/* 島上的建築與居民 */
const ISL_BLDS = [
  { x: -46, z: 56, w: 7, d: 6, wall: 0xf4c2d0, roof: 0xd9534f, name: '🌼 花店',
    npc: { title: '🌼 花店老闆　小茉', robe: 0xf08fb0, look: { hair: 0x8a4b2a, style: 'bun', skin: 0xf3c9a5 },
      lines: ['歡迎來到小島！我是花店的小茉。', '草地上的小花採滿六朵，就能編成花冠。不同顏色的花，花冠也會不一樣喔！', '戴上花冠逛小島，心情都會變好。'] } },
  { x: -12, z: 88, w: 6, d: 4.6, wall: 0xe8d9a8, roof: 0x4a7a9a, name: '🚉 站長室',
    npc: { title: '🚉 站長　老陳', robe: 0x3b5b7a, look: { hair: 0x777777, style: 'short', hat: 'cap', beard: 'stache', skin: 0xe0a77a },
      lines: ['我是站長老陳。小火車環島一圈，會停靠四個車站。', '走到車廂旁邊就能上車，想下車隨時按「下車」。'] } },
  { x: 52, z: 62, w: 5, d: 5, wall: 0xefe6d0, roof: 0x8a5a3a, name: '🌬️ 風車', windmill: true,
    npc: { title: '🌬️ 磨坊主人　老風', robe: 0x8a6a3a, look: { hair: 0xcccccc, style: 'bald', beard: 'full', skin: 0xc68642 },
      lines: ['這座風車靠風力轉動，把麥子磨成麵粉。', '古人很早就懂得利用風和水的力量。', '你在博物館學到的航海，也是靠風帆前進呢！'] } },
  { x: 50, z: 84, w: 6.4, d: 5, wall: 0xf6d9a8, roof: 0xb5651d, name: '🥐 麵包店',
    npc: { title: '🥐 麵包師　阿福', robe: 0xe9b872, look: { hair: 0x3a2a20, style: 'short', glasses: true, skin: 0xe0a77a },
      lines: ['剛出爐的麵包，香不香？', '很久以前的人們，就用陶器和石磨來處理食物。你在陶藝廳看到了嗎？'] } },
  { x: -50, z: 84, w: 6.4, d: 5, wall: 0xcfd8c0, roof: 0x5f7f4a, name: '🏺 考古小屋',
    npc: { title: '🏺 考古研究員　林博士', robe: 0x6f8f6a, look: { hair: 0xdddddd, style: 'long', glasses: true, skin: 0xf3c9a5 },
      lines: ['我是考古研究員。每件文物，都是一把打開過去的鑰匙。', '下次參觀博物館時，可以多看看文物旁邊的解說牌。', '歡迎再來挑戰，拿到聘用書！'] } },
];
const ISL_KID = { x: 12, z: 62, title: '🧒 小朋友　小萌', robe: 0xffb347, look: { hair: 0x2a1a10, style: 'twin', skin: 0xe0a77a, h: 0.72 },
  lines: ['你好！我在觀察蝴蝶。', '蝴蝶飛得很快，要靠近一點再揮網子，才抓得到。', '還有，在草地上按「跳」，可以跳得好高！'] };
function makeHouse(b) {
  const g = new THREE.Group(); g.position.set(b.x, 0, b.z);
  if (b.windmill) {
    g.add(mesh(new THREE.CylinderGeometry(1.6, 2.3, 5.4, 8), lp(b.wall), 0, 2.7, 0));
    g.add(mesh(new THREE.ConeGeometry(2.2, 2.2, 8), lp(b.roof), 0, 6.5, 0));
    const bl = new THREE.Group(); bl.position.set(0, 5.0, 2.0);
    for (let k = 0; k < 4; k++) { const a = mesh(new THREE.BoxGeometry(0.5, 4.2, 0.12), lp(0xf4f1ea), 0, 0, 0); a.geometry.translate(0, 2.2, 0); a.rotation.z = k * Math.PI / 2; bl.add(a); }
    bl.add(mesh(new THREE.IcosahedronGeometry(0.35, 0), lp(0x6b4a2f), 0, 0, 0.05)); g.add(bl); ISL.blades = bl;
    g.add(mesh(new THREE.BoxGeometry(0.9, 1.6, 0.1), lp(0x6b4a2f), 0, 0.8, 2.25));
  } else {
    g.add(mesh(new THREE.BoxGeometry(b.w, 2.8, b.d), lp(b.wall), 0, 1.4, 0));
    const roof = mesh(new THREE.ConeGeometry(Math.SQRT1_2, 2.2, 4), lp(b.roof), 0, 3.9, 0); roof.rotation.y = Math.PI / 4; roof.scale.set(b.w * 1.14, 1, b.d * 1.14); g.add(roof);
    g.add(mesh(new THREE.BoxGeometry(0.6, 1.2, 0.6), lp(0x8a6a5a), b.w * 0.25, 4.3, -b.d * 0.15));
    g.add(mesh(new THREE.BoxGeometry(1.0, 1.8, 0.12), lp(0x6b4a2f), 0, 0.9, b.d / 2 + 0.05));
    [-1, 1].forEach((sx) => g.add(mesh(new THREE.BoxGeometry(0.9, 0.8, 0.1), lp(0xffe9a8, { emissive: 0xffd27a, emissiveIntensity: 0.45 }), sx * b.w * 0.3, 1.7, b.d / 2 + 0.05)));
    g.add(mesh(new THREE.BoxGeometry(1.8, 0.12, 0.8), lp(b.roof), 0, 2.15, b.d / 2 + 0.4));
  }
  const lb = makeLabel(b.name, { sx: 3.0, sy: 0.75, color: '#fff3c4' }); lb.position.set(0, b.windmill ? 8.0 : 5.7, 0); g.add(lb);
  return g;
}
function nearNpc() {
  const P = museum.player; let bi = -1, bd = 3.6;
  ISL.npcs.forEach((n, i) => { const d = Math.hypot(P.position.x - n.x, P.position.z - n.z); if (d < bd) { bd = d; bi = i; } });
  return bi;
}
function inIslBld(x, z, m) {
  return ISL.blds.some((b) => Math.abs(x - b.x) < b.w / 2 + m && Math.abs(z - b.z) < b.d / 2 + m) || ISL.npcs.some((n) => Math.hypot(x - n.x, z - n.z) < m + 1);
}
function islandTalk() {
  if (!ISL.on || ISL.riding) return;
  const i = nearNpc(); if (i < 0) return;
  const n = ISL.npcs[i];
  sfx('click');
  startTalk(n.lines, n.title, () => { setPhase('island'); }, '好的 ▶');
}
const IM = { cv: null, ctx: null };
const hexCss = (h) => '#' + h.toString(16).padStart(6, '0');
function drawIslandMap() {
  if (!IM.cv) { IM.cv = $('#islMap'); IM.ctx = IM.cv.getContext('2d'); }
  const c = IM.ctx, W = IM.cv.width, H = IM.cv.height, bx = ISLB.x1 - ISLB.x0, bz = ISLB.z1 - ISLB.z0;
  const X = (x) => (x - ISLB.x0) / bx * W, Z = (z) => (z - ISLB.z0) / bz * H, sx = W / bx, sz = H / bz;
  c.clearRect(0, 0, W, H);
  c.fillStyle = '#6fae52'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#58b9c4'; c.fillRect(0, 0, W, 7);
  c.fillStyle = '#d8c9a0';                                                                   // 博物館的輪廓
  c.beginPath(); c.arc(X(0), Z(0), LAYOUT.hubR * sx, 0, 7); c.fill();
  [LAYOUT.lobby, LAYOUT.forum, SHOP].forEach((r) => c.fillRect(X(r.x0), Z(r.z0), (r.x1 - r.x0) * sx, (r.z1 - r.z0) * sz));
  c.fillRect(X(-31), Z(-1.7), 62 * sx, 3.4 * sz);
  shapes.petals.forEach((p) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(X(q[0]), Z(q[1])) : c.moveTo(X(q[0]), Z(q[1])))); c.closePath(); c.fill(); });
  c.strokeStyle = '#5a4128'; c.lineWidth = 2.5; c.beginPath();                                // 鐵軌
  TRK.pts.forEach((p, i) => { if (i % 4) return; if (i) c.lineTo(X(p[0]), Z(p[1])); else c.moveTo(X(p[0]), Z(p[1])); }); c.closePath(); c.stroke();
  c.fillStyle = '#ffd166'; TRK.st.forEach((q) => c.fillRect(X(q.x) - 3, Z(q.z) - 3, 6, 6));
  ISL.flowers.forEach((f) => { if (!f.picked) { c.fillStyle = hexCss(f.col); c.fillRect(X(f.x) - 1.2, Z(f.z) - 1.2, 2.6, 2.6); } });
  c.fillStyle = '#fff'; ISL.flies.forEach((b) => { if (b.until <= time) c.fillRect(X(b.x) - 1, Z(b.z) - 1, 2, 2); });
  ISL.blds.forEach((b) => { c.fillStyle = hexCss(b.roof); c.fillRect(X(b.x) - b.w * sx / 2, Z(b.z) - b.d * sz / 2, b.w * sx, b.d * sz); });
  const ni = ISL.on ? nearNpc() : -1;
  ISL.npcs.forEach((n, i) => { c.fillStyle = '#ff9a3c'; c.beginPath(); c.arc(X(n.x), Z(n.z), i === ni ? 4.5 + Math.sin(time * 8) : 3, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1; c.stroke(); });
  ISL.train.pos.forEach((q, i) => { c.fillStyle = '#e63946'; c.beginPath(); c.arc(X(q.x), Z(q.z), i ? 2.4 : 3.6, 0, 7); c.fill(); });
  const P = museum.player, px = X(P.position.x), pz = Z(P.position.z), r = P.rotation.y;
  c.save(); c.translate(px, pz); c.rotate(Math.PI - r); c.fillStyle = '#fff'; c.strokeStyle = '#222'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(0, -7); c.lineTo(5, 5); c.lineTo(-5, 5); c.closePath(); c.fill(); c.stroke(); c.restore();
}

function ensureIsland() {
  if (ISL.built) return;
  ISL.built = true;
  const s = museum.scene, g = new THREE.Group();
  buildTrackPts();
  // 鐵軌與枕木
  const n = TRK.pts.length;
  const sl = new THREE.InstancedMesh(new THREE.BoxGeometry(2.3, 0.1, 0.4), lp(0x7a5230), Math.ceil(n / 3)), rl = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 0.14, 0.75), lp(0x9aa0a8, { metalness: 0.5 }), n * 2);
  const d = new THREE.Object3D(); let ns = 0, nr = 0;
  TRK.pts.forEach((p, i) => {
    const q = TRK.pts[(i + 1) % n], h = Math.atan2(q[0] - p[0], q[1] - p[1]), cx = Math.cos(h), cz = -Math.sin(h);
    d.rotation.set(0, h, 0);
    if (i % 3 === 0) { d.position.set(p[0], 0.07, p[1]); d.rotation.y = h + Math.PI / 2; d.updateMatrix(); sl.setMatrixAt(ns++, d.matrix); d.rotation.y = h; }
    [-0.7, 0.7].forEach((o) => { d.position.set(p[0] + cx * o, 0.18, p[1] + cz * o); d.updateMatrix(); rl.setMatrixAt(nr++, d.matrix); });
  });
  sl.count = ns; rl.count = nr; sl.frustumCulled = rl.frustumCulled = false; g.add(sl); g.add(rl);
  museum.trees.forEach((t) => { if (trackDist(t.position.x, t.position.z) < 4.5) t.visible = false; });   // 鐵軌旁的樹移開
  // 車站
  TRK.st.forEach((q) => {
    const h = Math.atan2(0, 1), dx = q.x, dz = q.z - 32, l = Math.hypot(dx, dz) || 1, ox = q.x + dx / l * 3.4, oz = q.z + dz / l * 3.4;
    const pf = mesh(new THREE.BoxGeometry(4, 0.3, 9), lp(0xcdbf9d), ox, 0.15, oz);
    const flat = Math.abs(q.x) < Math.abs(q.z - 32) * 0.2 + 1; pf.rotation.y = flat ? Math.PI / 2 : 0; g.add(pf);
    const sign = makeLabel('🚉 ' + q.name, { sx: 3.2, sy: 0.8, color: '#fff3c4' }); sign.position.set(ox, 2.6, oz); g.add(sign);
    g.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.2, 5), lp(0x6b4a2f), ox, 1.2, oz));
  });
  // 火車
  const cols = [0xd9534f, ZONES[0].color, ZONES[2].color, ZONES[4].color];
  const cars = cols.map((c, i) => { const m = makeCar(c, i === 0); g.add(m); return m; });
  const tl = makeLabel('🚂 小火車', { sx: 2.8, sy: 0.7, color: '#ffe28a' }); g.add(tl);
  ISL.train = { s: TRK.st[2].s, v: 0, dwell: 14, leave: 99, cars, label: tl, pos: [] };
  // 建築與居民
  ISL_BLDS.forEach((b) => {
    ISL.blds.push(b);
    g.add(makeHouse(b));
    if (b.windmill) addCapsule(b.x, b.z, b.x, b.z, 2.1);
    else { const x0 = b.x - b.w / 2, x1 = b.x + b.w / 2, z0 = b.z - b.d / 2, z1 = b.z + b.d / 2; addCapsule(x0, z0, x1, z0, 0.3); addCapsule(x1, z0, x1, z1, 0.3); addCapsule(x1, z1, x0, z1, 0.3); addCapsule(x0, z1, x0, z0, 0.3); }
    ISL.npcs.push(Object.assign({ x: b.x + (b.windmill ? 0 : 1.6), z: b.z + b.d / 2 + 2.4 + (b.windmill ? 0.4 : 0) }, b.npc));
  });
  ISL.npcs.push(ISL_KID);
  ISL.npcs.forEach((n) => {
    n.g = buildCurator({ robe: n.robe, color: 0xffd166 }, Object.assign({ w: 1, h: 1 }, n.look));
    n.g.position.set(n.x, 0, n.z); g.add(n.g); addCapsule(n.x, n.z, n.x, n.z, 0.5);
    const nm = makeLabel(n.title, { sx: 3.4, sy: 0.7, color: '#ffd9a8' }); nm.position.set(n.x, 2.5 * (n.look.h || 1) + 0.15, n.z); g.add(nm);
  });
  // 花、蝴蝶、火花
  for (let i = 0; i < 40; i++) {
    let x, z, k = 0; do { x = rnd(-66, 66); z = rnd(40, 92); k++; } while ((nearBuilding(x, z, 3) || Math.hypot(x, z - 72) < 2.5 || inIslBld(x, z, 3)) && k < 40);
    const col = FLOWER_COLORS[i % FLOWER_COLORS.length], fg = new THREE.Group(); fg.position.set(x, 0, z);
    fg.add(mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.55, 5), lp(0x4f9142), 0, 0.27, 0));
    for (let p = 0; p < 5; p++) { const a = p / 5 * Math.PI * 2; fg.add(mesh(new THREE.IcosahedronGeometry(0.12, 0), lp(col), Math.cos(a) * 0.13, 0.6, Math.sin(a) * 0.13)); }
    fg.add(mesh(new THREE.IcosahedronGeometry(0.09, 0), lp(0xffe08a), 0, 0.62, 0));
    g.add(fg); ISL.flowers.push({ x, z, col, picked: false, g: fg });
  }
  const wc = [0xffa6c9, 0xffd166, 0x9bd7ff, 0xc3a6ff, 0xff9a52, 0xffffff];
  for (let i = 0; i < 16; i++) {
    const bg = new THREE.Group(), col = wc[i % wc.length];
    const gl = new THREE.PlaneGeometry(0.4, 0.32); gl.rotateX(-Math.PI / 2); const gr = gl.clone(); gl.translate(-0.2, 0, 0); gr.translate(0.2, 0, 0);
    const wl = mesh(gl, basic(col, { side: THREE.DoubleSide }), 0, 0, 0), wr = mesh(gr, basic(col, { side: THREE.DoubleSide }), 0, 0, 0);
    const body = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.26, 5), lp(0x3a2a20)); body.rotation.x = Math.PI / 2;
    bg.add(wl); bg.add(wr); bg.add(body); g.add(bg);
    ISL.flies.push({ hx: rnd(-62, 62), hz: rnd(42, 90), r: rnd(3, 7), fx: rnd(0.3, 0.7), fz: rnd(0.3, 0.7), ph: rnd(0, 6), x: 0, y: 1.4, z: 0, until: 0, g: bg, wl, wr });
  }
  for (let i = 0; i < 40; i++) { const m = mesh(new THREE.IcosahedronGeometry(0.07, 0), basic(0xffffff)); m.visible = false; m.castShadow = false; g.add(m); ISL.sparks.push({ m, life: 0, vx: 0, vy: 0, vz: 0 }); }
  g.visible = false; s.add(g); ISL.g = g;
}
function burst(x, y, z, color, n) {
  let k = 0;
  ISL.sparks.forEach((q) => {
    if (k >= n || q.life > 0) return;
    k++; q.life = 0.8; q.m.visible = true; q.m.position.set(x, y, z); q.vx = (Math.random() - 0.5) * 4; q.vy = 2 + Math.random() * 3; q.vz = (Math.random() - 0.5) * 4; q.m.material.color.setHex(color);
  });
}

function startIsland() {
  if (state.phase !== 'result') return;
  const P = museum.player;
  sfx('click');
  $('#islandAsk').classList.add('hidden'); $('#fire').classList.add('hidden');
  ensureIsland();
  ISL.saved = { x: P.position.x, z: P.position.z, ry: P.rotation.y };
  ISL.on = true; ISL.riding = false; ISL.y = 0; ISL.vy = 0; ISL.catchT = 0; ISL.crafting = 0;
  P.position.set(0, 0, 72); P.rotation.y = Math.PI;
  museum.pet.position.set(1.2, 0, 74);
  orbit.yaw = 0; orbit.tx = 0; orbit.tz = 72;
  if (ISL.netG && ISL.netG.parent) ISL.netG.parent.remove(ISL.netG);
  const net = new THREE.Group();
  net.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.1, 5), lp(0x8a5a2b), 0, 0.55, 0));
  net.add(mesh(new THREE.TorusGeometry(0.28, 0.025, 5, 10), lp(0xf4f1ea), 0, 1.4, 0));
  net.add(mesh(new THREE.CircleGeometry(0.28, 10), basic(0xffffff, { transparent: true, opacity: 0.35, side: THREE.DoubleSide }), 0, 1.4, 0));
  net.position.set(0.55, 0.7, 0.35); net.visible = false; P.add(net); ISL.netG = net;
  ISL.g.visible = true; ISL.hudKey = '';
  setPhase('island');
  toast('歡迎來到小島！左上角是島上地圖：橘色圓點是居民，走近就能對話；也可以採花、抓蝴蝶，或去車站搭小火車環島。', 8000);
}
function endIsland() {
  if (!ISL.on) return;
  const P = museum.player;
  sfx('click');
  ISL.on = false; ISL.riding = false; ISL.g.visible = false; ISL.y = 0; P.position.y = 0;
  if (ISL.netG && ISL.netG.parent) { ISL.netG.parent.remove(ISL.netG); ISL.netG = null; }
  P.position.set(ISL.saved.x, 0, ISL.saved.z); P.rotation.y = ISL.saved.ry;
  museum.pet.position.set(ISL.saved.x - 1.4, 0, ISL.saved.z + 1.2);
  setPhase('result');
}
function resetIsland() {
  $('#islandAsk').classList.add('hidden');
  if (ISL.on) { ISL.on = false; ISL.riding = false; if (ISL.g) ISL.g.visible = false; museum.player.position.y = 0; }
  if (ISL.crown && ISL.crown.parent) ISL.crown.parent.remove(ISL.crown);
  ISL.crown = null; ISL.picked = 0; ISL.cols = []; ISL.caught = 0; ISL.asked = false;
  ISL.flowers.forEach((f) => { f.picked = false; f.g.visible = true; });
  ISL.flies.forEach((b) => { b.until = 0; });
}
function islandJump() {
  if (!ISL.on || ISL.riding || ISL.crafting > 0 || ISL.y > 0.02) return;
  ISL.vy = 7.6; sfx('click');
}
function nearCar() {
  const P = museum.player, T = ISL.train; let bi = -1, bd = 4.2;
  T.pos.forEach((q, i) => { const d = Math.hypot(P.position.x - q.x, P.position.z - q.z); if (d < bd) { bd = d; bi = i; } });
  return bi;
}
function islandTrain() {
  if (!ISL.on || ISL.crafting > 0) return;
  const P = museum.player, T = ISL.train;
  if (ISL.riding) {
    const q = T.pos[ISL.seat], l = Math.hypot(q.x, q.z - 32) || 1;
    P.position.set(clamp(q.x + q.x / l * 3.6, ISLB.x0, ISLB.x1), 0, clamp(q.z + (q.z - 32) / l * 3.6, ISLB.z0, ISLB.z1));
    ISL.riding = false; ISL.y = 0; sfx('click'); toast('下車囉！', 1800);
  } else {
    const i = nearCar();
    if (i < 0) { toast('小火車還有點遠，走到車廂旁邊再上車吧！'); return; }
    ISL.riding = true; ISL.seat = Math.max(1, i); sfx('ok'); toast('上車囉！小火車會停靠四個車站，想下車隨時按「下車」。', 4200);
  }
}
function islandCatch() {
  if (!ISL.on || ISL.riding || ISL.crafting > 0 || ISL.catchT > 0) return;
  const P = museum.player; let best = null, bd = 2.8;
  ISL.flies.forEach((b) => { if (b.until > time) return; const d = Math.hypot(b.x - P.position.x, b.z - P.position.z); if (d < bd) { bd = d; best = b; } });
  ISL.catchT = 0.5; ISL.catching = best; sfx('click');
}
function makeCrown(cols) {
  const g = new THREE.Group(), ring = mesh(new THREE.TorusGeometry(0.34, 0.045, 5, 12), lp(0x4f9142), 0, 0, 0);
  ring.rotation.x = Math.PI / 2; g.add(ring);
  cols.forEach((c, i) => {
    const a = i / cols.length * Math.PI * 2, f = new THREE.Group();
    f.position.set(Math.cos(a) * 0.34, 0.02, Math.sin(a) * 0.34);
    for (let k = 0; k < 5; k++) { const b = k / 5 * Math.PI * 2; f.add(mesh(new THREE.IcosahedronGeometry(0.06, 0), lp(c), Math.cos(b) * 0.07, 0.01, Math.sin(b) * 0.07)); }
    f.add(mesh(new THREE.IcosahedronGeometry(0.045, 0), lp(0xffe08a), 0, 0.03, 0));
    g.add(f);
  });
  return g;
}
function islandCraft() {
  if (!ISL.on || ISL.riding || ISL.crafting > 0 || ISL.picked < 6) return;
  ISL.crafting = 2.2; sfx('click'); toast('編織花冠中……', 2000);
}
function finishCraft() {
  const P = museum.player, cols = ISL.cols.slice(0, 6);
  if (ISL.crown && ISL.crown.parent) ISL.crown.parent.remove(ISL.crown);
  ISL.crown = makeCrown(cols); ISL.crown.position.set(0, 0.47, 0); ISL.crown.rotation.x = -0.12;
  P.userData.head.add(ISL.crown);
  ISL.picked -= 6; ISL.cols = ISL.cols.slice(6);
  ISL.flowers.forEach((f) => { if (f.picked) { f.picked = false; f.g.visible = true; } });          // 花又長出來了
  burst(P.position.x, 2.3, P.position.z, 0xffe08a, 24); sfx('fanfare');
  toast('完成了！你有一頂美麗的花冠 👑　花田裡的花又開了，可以再編一頂喔。', 5200);
}
function trainStep(dt) {
  const T = ISL.train;
  if (T.dwell > 0) { T.dwell -= dt; T.v = 0; if (T.dwell <= 0) { T.leave = 0; T.s += 0.05; } }
  else {
    let da = 1e9; TRK.st.forEach((q) => { const dd = (((q.s - T.s) % TRK.L) + TRK.L) % TRK.L; if (dd < da) da = dd; });
    T.v = VMAX * Math.min(clamp(0.1 + da / 14, 0.1, 1), clamp(0.12 + T.leave / 10, 0.12, 1));
    T.leave += T.v * dt;
    if (da < 0.3 && T.leave > 3) { T.s += da; T.dwell = 7; T.v = 0; sfx('click'); }
  }
  T.s += T.v * dt;
  T.cars.forEach((m, i) => { const q = trackAt(T.s - i * CAR_GAP); T.pos[i] = q; m.position.set(q.x, 0, q.z); m.rotation.y = q.h; });
  T.label.position.set(T.pos[0].x, 3.4, T.pos[0].z);
}
function updateIsland(dt, moving) {
  if (!ISL.on) return moving;
  const P = museum.player, T = ISL.train;
  trainStep(dt);
  // 移動
  if (ISL.riding) {
    const q = T.pos[ISL.seat];
    P.position.set(q.x, 0.45, q.z); P.rotation.y = q.h; moving = false; ISL.y = 0; ISL.vy = 0;
  } else if (ISL.crafting <= 0) {
    const fw = (keys.up ? 1 : 0) - (keys.down ? 1 : 0) + joy.y, st = (keys.right ? 1 : 0) - (keys.left ? 1 : 0) + joy.x, mag = Math.min(1, Math.hypot(fw, st));
    if (mag > 0.12) {
      const fx = -Math.sin(orbit.yaw), fz = -Math.cos(orbit.yaw);
      let dx = fx * fw + (-fz) * st, dz = fz * fw + fx * st; const l = Math.hypot(dx, dz); dx /= l; dz /= l;
      moveWithCollision(P, dx * CONFIG.moveSpeed * mag * dt, dz * CONFIG.moveSpeed * mag * dt, CONFIG.playerR);
      P.position.x = clamp(P.position.x, ISLB.x0, ISLB.x1); P.position.z = clamp(P.position.z, ISLB.z0, ISLB.z1);
      P.rotation.y = lerpAngle(P.rotation.y, Math.atan2(dx, dz), 1 - Math.exp(-12 * dt));
      moving = true;
    }
    ISL.vy -= 22 * dt; ISL.y += ISL.vy * dt;
    if (ISL.y <= 0) { ISL.y = 0; ISL.vy = 0; }
    P.position.y = ISL.y;
  }
  // 採花
  ISL.flowers.forEach((f, k) => {
    if (f.picked) return;
    f.g.rotation.z = Math.sin(time * 1.5 + k) * 0.08;
    if (!ISL.riding && ISL.y < 0.9 && Math.hypot(f.x - P.position.x, f.z - P.position.z) < 1.2) {
      f.picked = true; f.g.visible = false; ISL.picked++; ISL.cols.push(f.col);
      burst(f.x, 0.7, f.z, f.col, 6); sfx('ok');
      if (ISL.picked === 6) toast('花夠了！點「編花冠」來編一頂花冠吧 🌼', 4200);
    }
  });
  // 編花冠動畫：花朵繞著頭頂旋轉
  if (ISL.crafting > 0) {
    ISL.crafting -= dt;
    if (ISL.crafting <= 0) finishCraft();
    else if (Math.random() < dt * 14) burst(P.position.x + Math.cos(time * 6) * 0.5, 2.2 + Math.random() * 0.3, P.position.z + Math.sin(time * 6) * 0.5, ISL.cols[(Math.random() * ISL.cols.length) | 0] || 0xffffff, 1);
  }
  // 蝴蝶
  ISL.flies.forEach((b) => {
    if (b.until > time) { b.g.visible = false; return; }
    if (b.until && b.until <= time) { b.until = 0; b.hx = rnd(-62, 62); b.hz = rnd(42, 90); b.g.visible = true; }
    const px = b.x, pz = b.z;
    b.x = b.hx + Math.sin(time * b.fx + b.ph) * b.r; b.z = b.hz + Math.cos(time * b.fz + b.ph * 1.3) * b.r; b.y = 1.5 + Math.sin(time * 1.7 + b.ph) * 0.5;
    b.g.visible = true; b.g.position.set(b.x, b.y, b.z);
    if (Math.hypot(b.x - px, b.z - pz) > 1e-4) b.g.rotation.y = Math.atan2(b.x - px, b.z - pz);
    const fl = 0.25 + Math.abs(Math.sin(time * 14 + b.ph)) * 0.9; b.wl.rotation.z = fl; b.wr.rotation.z = -fl;
  });
  // 揮網子
  if (ISL.catchT > 0) {
    ISL.catchT -= dt; ISL.netG.visible = true; ISL.netG.rotation.x = -0.5 + Math.sin((1 - ISL.catchT / 0.5) * Math.PI) * 1.7;
    if (ISL.catchT <= 0) {
      ISL.netG.visible = false;
      const b = ISL.catching; ISL.catching = null;
      if (b && b.until <= time) { b.until = time + 9; ISL.caught++; burst(b.x, b.y, b.z, 0xffffff, 12); sfx('fanfare'); toast('抓到一隻蝴蝶！🦋', 2200); }
      else toast('沒抓到，蝴蝶還有點遠，再靠近一點！', 2200);
    }
  }
  // 火花
  ISL.sparks.forEach((q) => {
    if (q.life <= 0) return;
    q.life -= dt; q.vy -= 8 * dt; q.m.position.x += q.vx * dt; q.m.position.y += q.vy * dt; q.m.position.z += q.vz * dt;
    q.m.scale.setScalar(Math.max(0.01, q.life / 0.8)); if (q.life <= 0) q.m.visible = false;
  });
  const ni = nearNpc();
  ISL.npcs.forEach((n, i) => { n.g.rotation.y = lerpAngle(n.g.rotation.y, Math.atan2(P.position.x - n.x, P.position.z - n.z), 1 - Math.exp(-4 * dt)); curatorAnim(n.g, i === ni, dt); });
  if (ISL.blades) ISL.blades.rotation.z += dt * 0.9;
  drawIslandMap();
  islandHud();
  return moving;
}
function islandHud() {
  const near = ISL.riding || nearCar() >= 0, T = ISL.train, P = museum.player;
  const d = Math.round(Math.hypot(T.pos[0].x - P.position.x, T.pos[0].z - P.position.z));
  const nn = ISL.riding ? -1 : nearNpc();
  const key = [nn, ISL.picked, ISL.caught, !!ISL.crown, ISL.riding, near, ISL.picked >= 6, ISL.riding ? 0 : Math.round(d / 5)].join('|');
  if (key === ISL.hudKey) return;
  ISL.hudKey = key;
  $('#islStat').innerHTML = '🌸 花 <b>' + ISL.picked + '</b>　🦋 蝴蝶 <b>' + ISL.caught + '</b>' + (ISL.crown ? '　👑 已有花冠' : '') + (ISL.riding ? '<br>🚂 乘車中' : '<br>🚂 小火車在約 ' + d + ' 公尺外');
  $('#bTrain').textContent = ISL.riding ? '🚉 下車' : '🚂 上車';
  $('#bTrain').classList.toggle('hidden', !near);
  $('#bCraft').classList.toggle('hidden', ISL.picked < 6);
  $('#bTalk').classList.toggle('hidden', nn < 0);
  if (nn >= 0) $('#bTalk').textContent = '💬 和' + ISL.npcs[nn].title.split('　').pop() + '說話';
}
$('#bJump').addEventListener('click', islandJump);
$('#bCatch').addEventListener('click', islandCatch);
$('#bCraft').addEventListener('click', islandCraft);
$('#bTrain').addEventListener('click', islandTrain);
$('#bTalk').addEventListener('click', islandTalk);
$('#islExit').addEventListener('click', endIsland);
$('#askYes').addEventListener('click', startIsland);
$('#askNo').addEventListener('click', () => { sfx('click'); $('#islandAsk').classList.add('hidden'); });
/*ISLAND_END*/

function init() {
  mm.cv = $('#minimap');
  mm.ctx = mm.cv.getContext('2d');
  buildMuseum();
  buildRoute();
  buildSky2();
  buildOptionsUI();
  initBodyUI();
  rebuildPlayer();
  rebuildPet();
  refreshCuratorMarks();
  onResize();
  orbit.yaw = Math.PI / 2;
  setPhase('title');   // 標題畫面 → 前情提要 → 館長獨白
  requestAnimationFrame(loop);

  loadQuestions().then((bank) => {
    state.bank = bank;
    state.bankReady = true;
    syncUi();
  }).catch((err) => {
    state.loadError = err.message;
    const msg = $('#loadMsg');
    msg.className = 'err';
    msg.textContent = '無法讀取 data/questions.csv（' + err.message + '）。請用 GitHub Pages 或本機伺服器（例如 python -m http.server）開啟，不要直接雙擊 index.html。';
    syncUi();
  });
}
const FONT_TEXT = ZONES.map((z) => z.name + z.topic + z.curator).join('') + PL.map((p) => p[0]).join('') + SOUV.map((i) => i.name).join('') + '歡迎光臨光譜博物館探索六道文物的故事東西側分級結算廳完成區開放入口大廳館長在這裡紀念品商店答題賺金幣換店員等你導覽提示牌第';
Promise.race([Promise.all([document.fonts.load('700 48px "LXGW WenKai TC"', FONT_TEXT), document.fonts.load('900 48px "Chiron GoRound TC"', FONT_TEXT)]), new Promise((r) => setTimeout(r, 4000))]).catch(() => {}).then(init);

