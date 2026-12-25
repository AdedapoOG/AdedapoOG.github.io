(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const small = matchMedia('(max-width:820px)');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = v => v * v * (3 - 2 * v), mix = (a, b, t) => a + (b - a) * t;
/* Runs a step every frame, but only while it has something to do */
const engine = step => { let on = false; const f = t => { if (step(t)) requestAnimationFrame(f); else on = false; }; return () => { if (!on) { on = true; requestAnimationFrame(f); } }; };
const buzz = p => { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(p); };

/* The 93 controls fill in as you scroll past them */
const holes = $('#holes');
holes.innerHTML = CONTROLS.map(c => `<svg viewBox="-46 -46 92 200" class="${c[2] ? '' : 'na'}"><use href="#kh"/></svg>`).join('');
const hs = [...holes.children]; let filled = 0;
function fill() {
  const r = holes.getBoundingClientRect(), n = calm ? 93 : Math.round(clamp((innerHeight * .92 - r.top) / (innerHeight * .2 + r.height * .6)) * 93);
  if (n === filled) return;
  const up = n > filled;
  for (let i = Math.min(n, filled); i < Math.max(n, filled); i++) hs[i].classList.toggle('on', up);
  filled = n;
}
/* Slide across them and each one says what it is */
const read = $('#read'), hint = 'Slide across to read each one.'; let at = -1, near = [];
read.textContent = hint;
function name(i) {
  if (i === at) return; hs[at]?.classList.remove('at'); at = i; holes.classList.toggle('reading', i >= 0);
  if (i < 0) { read.textContent = hint; hs.forEach(h => { h.style.transform = h.style.opacity = ''; }); return; }
  const [n, t, ok] = CONTROLS[i]; hs[i].classList.add('at');
  read.innerHTML = `<b>${n}</b> ${t}${ok ? '' : '<i>. Doesn’t apply.</i>'}`;
  holes.setAttribute('aria-valuenow', i + 1); holes.setAttribute('aria-valuetext', `${n} ${t}${ok ? '' : ', doesn’t apply'}`);
}
const nearest = e => near.reduce((b, c, i) => { const d = Math.hypot(c[0] - e.clientX, (c[1] - e.clientY) * .7); return d < b[0] ? [d, i] : b; }, [1e9, -1])[1];
/* They swell under you like a wave */
let seat = [];
function survey0() { hs.forEach(h => { h.style.transform = ''; h.style.transition = 'none'; }); const b = holes.getBoundingClientRect(); seat = hs.map(h => { const r = h.getBoundingClientRect(); return [r.left + r.width / 2 - b.left, r.top + r.height / 2 - b.top]; }); hs.forEach(h => { h.style.transition = ''; }); }
const survey = () => { const b = holes.getBoundingClientRect(); near = seat.map(s => [s[0] + b.left, s[1] + b.top]); };
const wave = (x, y) => { const c = seat[1][0] - seat[0][0]; hs.forEach((h, i) => { const d = Math.hypot(near[i][0] - x, near[i][1] - y) / c, f = Math.exp(-d * d / 3.4); h.style.transform = `translateY(${(-f * 5).toFixed(1)}px) scale(${(1 + f * .42).toFixed(3)})`; h.style.opacity = (.34 + f * .66).toFixed(2); }); };
const slide = e => { const was = at; survey(); name(nearest(e)); wave(e.clientX, e.clientY); if (at !== was && e.pointerType !== 'mouse') buzz(4); };
holes.addEventListener('pointerdown', slide);
holes.addEventListener('pointermove', slide);
holes.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') name(-1); });
holes.addEventListener('focus', () => { if (holes.matches(':focus-visible')) name(Math.max(at, 0)); });
holes.addEventListener('blur', () => name(-1));
holes.addEventListener('keydown', e => {
  const to = { ArrowRight: at + 1, ArrowUp: at + 1, ArrowLeft: at - 1, ArrowDown: at - 1, Home: 0, End: 92 }[e.key];
  if (to === undefined) return; e.preventDefault(); name(clamp(to, 0, 92)); survey(); wave(...near[at]);
});

/* The keyhole: you go in through it, and at the end you come back out of it */
let W, H, target = null, look = { x: 0, y: 0 }, blink = 1;
/* First sight: the eye opens, then its light comes on */
const dawn = calm || scrollY > 40 ? { eye: 1, beam: 1, from: 0 } : { eye: 0, beam: 0, from: null };
class Scene {
  constructor(el, back) {
    Object.assign(this, { el, back, pin: $('.pin', el), hole: $('.hole', el), eye: $('.eye', el), pupil: $('.pupil', el), beam: $('.beam', el), copy: $('.scene-copy', el), lines: $$('.through span', el), turn: 0, shut: 0, wide: 0, on: true, p: 0, goal: 0, x: 0, y: 0, s: 1, open: 1, full: 0 });
  }
  home() { return small.matches ? (this.back ? { x: W * .74, y: H * .19, s: Math.min(W * .0027, H * .0013) } : { x: W * .8, y: H * .15, s: Math.min(W * .0019, H * .00095) }) : { x: W * .81, y: H * .3, s: H * .0032 }; }
  /* Scrolling sets where the scene should be; it glides there */
  draw(snap) {
    const r = this.el.getBoundingClientRect(); this.on = r.bottom > 0 && r.top < H; this.near = r.top < H * .3;
    this.goal = this.back && calm ? 1 : clamp(-r.top / (r.height - H));
    if (snap || calm || !this.on) this.p = this.goal;
    if (this.on) this.render();
  }
  render() {
    const p = this.p, h = this.home();
    const z = this.back ? 1 - clamp((p - .3) / .55) : clamp(p / .62), e = z * z * (3 - 2 * z), end = Math.hypot(W, H) / 2 / 38;
    this.s = h.s * Math.pow(end / h.s, e); this.x = h.x + (W / 2 - h.x) * e; this.y = h.y + (H / 2 - h.y) * e; this.full = z;
    this.hole.setAttribute('transform', `translate(${this.x} ${this.y}) rotate(${this.turn}) scale(${this.s})`);
    this.open = this.back ? clamp((p - .84) / .1) : dawn.eye * (1 - clamp(p / .16));
    this.beam.style.opacity = this.back ? clamp((p - .86) / .12) : dawn.beam * (1 - clamp(p / .14));
    /* Hero copy leaves before the through-lines arrive: two text layers never share the screen */
    if (!this.back && this.copy) {
      const o = 1 - clamp((p - .4) / .13);
      this.copy.style.opacity = o;
      this.copy.style.visibility = o <= 0 ? 'hidden' : 'visible';
      this.copy.style.pointerEvents = o < .5 ? 'none' : '';
    }
    this.lines.forEach((l, i) => l.classList.toggle('in', this.back ? this.near && p < .42 : p > .56 + i * .07));
    this.watch();
  }
  watch() {
    const wide = 1 + this.wide * .05; this.eye.style.transform = `scale(${wide}, ${Math.max(0, blink * this.open * (1 - this.shut)) * wide})`;
    const dx = look.x - this.x, dy = look.y - this.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, reach = Math.min(1, d / (H * .5)) * 15;
    this.pupil.setAttribute('transform', `translate(${(ux * reach).toFixed(2)} ${(uy * reach).toFixed(2)})`);
    if (+this.beam.style.opacity === 0) return;
    const r = 34 * this.s, L = Math.hypot(W, H) * 1.3, w = r + L * .2, px = -uy, py = ux, X = this.x, Y = this.y;
    this.ray = { X, Y, ux, uy, r };
    this.beam.setAttribute('points', [[X + px * r, Y + py * r], [X + ux * L + px * w, Y + uy * L + py * w], [X + ux * L - px * w, Y + uy * L - py * w], [X - px * r, Y - py * r]].map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' '));
  }
}
const scenes = [new Scene($('#hero')), new Scene($('#contact'), true)];
const rest = () => ({ x: W * .2, y: H * (small.matches ? .72 : .66) });

/* The hero's light is a torch. There are locks out there in the dark, and each one it finds turns over */
const dark = $('.locks'); let locks = [];
function plant() {
  let seed = 23; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, h = scenes[0].home(), top = scenes[0].pin.getBoundingClientRect().top;
  const keep = [...$$('#hero h1 .line'), $('#hero .lead')].map(n => { const r = n.getBoundingClientRect(); return [r.left - 16, r.top - top - 6, r.right + 16, r.bottom - top + 6]; });
  keep.push([0, 0, W, 80], [h.x - 52 * h.s, h.y - 52 * h.s, h.x + 52 * h.s, h.y + 160 * h.s]);
  locks = []; const want = small.matches ? 6 : 15, big = small.matches ? .8 : Math.min(1.5, W / 1300);
  for (let k = 0; k < 1500 && locks.length < want; k++) {
    const s = (.15 + rnd() * .2) * big, x = rnd() * W, y = rnd() * H, box = [x - 92 * s, y - 44 * s, x + 44 * s, y + 150 * s];
    if (box[0] < 14 || box[2] > W - 14 || box[3] > H - 14 || keep.some(b => box[2] > b[0] && box[0] < b[2] && box[3] > b[1] && box[1] < b[3])) continue;
    if (locks.some(l => Math.hypot(l.x - x, l.y - y) < 96 * big)) continue;
    locks.push({ x, y, s, a: 0, v: 0, lit: false });
  }
  dark.innerHTML = locks.map(l => `<use href="#kh" transform="translate(${l.x.toFixed(1)} ${l.y.toFixed(1)}) scale(${l.s.toFixed(3)})"/>`).join('');
  locks.forEach((l, i) => { l.el = dark.children[i]; });
}
function sweep() {
  const b = scenes[0].ray, on = +scenes[0].beam.style.opacity > .5; if (!b) return;
  locks.forEach(l => {
    const dx = l.x - b.X, dy = l.y + 40 * l.s - b.Y, far = dx * b.ux + dy * b.uy, lit = on && far > 0 && Math.abs(dy * b.ux - dx * b.uy) < (b.r + far * .2) * .92;
    if (lit !== l.lit) { l.lit = lit; l.el.classList.toggle('lit', lit); }
    const goal = lit ? 90 : 0; if (Math.abs(goal - l.a) + Math.abs(l.v) < .05) return;
    l.v = (l.v + (goal - l.a) * .06) * .8; l.a += l.v; l.el.setAttribute('transform', `translate(${l.x.toFixed(1)} ${l.y.toFixed(1)}) rotate(${l.a.toFixed(1)}) scale(${l.s.toFixed(3)})`);
  });
}

/* The menu takes the colour of what is under it, and leaves while you read down */
const nav = $('#nav'), toned = $$('.scene,[data-tone]'), bar = [$('.brand'), $('.nav nav')]; let lastY = scrollY;
/* It never sits on words: it steps out before they reach it, and comes back only where there is room */
const clash = $$('.letter,.door,.cut,.piano,.holes,.count,.time,.tabs,.ask,main section:not(.scene) :is(h2,h3,p,li,.big,.text)').filter(n => !n.parentElement.closest('.letter,.ask,li')), span = document.createRange();
function covered() {
  const away = nav.classList.contains('gone'), top = away ? -72 : 6, foot = nav.offsetHeight - (away ? 0 : 10), bits = bar.map(b => b.getBoundingClientRect());
  return clash.some(n => {
    let r = n.getBoundingClientRect(); if (r.top >= foot || r.bottom <= top || !r.width) return false;
    if (/^(H2|H3|P)$/.test(n.tagName)) { span.selectNodeContents(n); r = span.getBoundingClientRect(); }
    return bits.some(b => r.left < b.right + 12 && r.right > b.left - 12);
  });
}
function tone() {
  const at = toned.find(s => { const r = s.getBoundingClientRect(); return r.top <= 40 && r.bottom > 40; });
  const sc = scenes.find(s => s.el === at);
  nav.classList.toggle('on', !!at && (sc ? sc.el.classList.contains('let') : at.dataset.tone === 'light'));
  nav.classList.toggle('blue', !!at && (sc ? sc.full > .84 && !sc.el.classList.contains('let') : at.dataset.tone === 'blue'));
  nav.classList.toggle('gone', !nav.querySelector(':focus-visible') && covered());
}
/* 11:32 is settled in the markup: labelled, static, no scroll-linked counting */
/* The suppliers' door is the colour of the next room. It shuts as you leave, then widens into it */
const supply = $('.supply'), frameEl = $('.door-wrap'), room = $('.room'), lock = $('.leaf svg'); let rp = 0, rgoal = 0;
function enter(snap) {
  const r = supply.getBoundingClientRect(); const was = rgoal; rgoal = calm ? 0 : clamp(small.matches ? (H * .52 - r.bottom) / (H * .46) : (H * .66 - r.bottom) / (H * .56)); if (was !== rgoal && Math.min(was, rgoal) < .14) move();
  if (snap || calm) { rp = rgoal; pour(); }
}
function pour() {
  lock.style.opacity = 1 - clamp((rp - .06) / .1);
  if (rp < .141) { room.style.visibility = 'hidden'; return; }
  const d = frameEl.getBoundingClientRect(), q = clamp((rp - .36) / .64), e = 1 - q * q * (3 - 2 * q), up = 1 - clamp((rp - .14) / .22);
  room.style.visibility = 'visible'; room.style.height = d.height + 'px';
  room.style.clipPath = `inset(${(up * up * 100).toFixed(2)}% ${((W - d.right) * e).toFixed(1)}px 0 ${(d.left * e).toFixed(1)}px round ${(20 * e).toFixed(1)}px ${(20 * e).toFixed(1)}px 0 0)`;
}
/* The way here makes a key: Lagos is the handle, every stop after it adds a cut, and the last one is still being made */
const cut = $('.cut'), stops = $$('.path li'), tall = () => small.matches;
const bite = [[], [[.06, .3, .42], [.52, .24, .22]], [[.06, .22, .24], [.4, .34, .52]], [[.1, .3, .36]]];
let kL = 1, kT = 1, from = [], kp = 0, kgoal = 0;
function lay() {
  const w = cut.clientWidth, h = cut.clientHeight; cut.setAttribute('viewBox', `0 0 ${w} ${h}`);
  [kL, kT] = tall() ? [h, w] : [w, h]; from = stops.map(s => tall() ? s.offsetTop : s.offsetLeft); from[0] = 0;
  const c = $('circle', cut), r = kT / 2; ['cx', 'cy', 'r'].forEach(k => c.setAttribute(k, r));
  $('.eyelet', cut).setAttribute('transform', `translate(${r} ${r - kT * .1}) scale(${kT * .0021})`);
}
const draw = p => 'M' + p.map(([u, v]) => (tall() ? [v, u] : [u, v]).map(n => n.toFixed(1)).join(' ')).join('L');
function mill() {
  const R = kp * kL, B = kT * .46, a = (kT - B) / 2, b = a + B;
  /* The blade goes through first, then the cut drops in behind it */
  const teeth = i => bite[i].flatMap(([s, w, d]) => {
    const len = (from[i + 1] ?? kL - B * .5) - from[i], x = from[i] + s * len, y = x + w * len, q = clamp((R - y) / (kT * .5)), deep = d * B * q * (2 - q), run = Math.min(d * B * .8, w * len * .4);
    return [[x, b], [x + run, b - deep], [y - run, b - deep], [y, b]];
  });
  $('.collar', cut).setAttribute('d', draw([[kT * .85, a - B * .22], [kT * 1.12, a - B * .22], [kT * 1.12, b + B * .22], [kT * .85, b + B * .22]]) + 'Z');
  $('.blade', cut).setAttribute('d', draw([[kT * .8, a], [from[3], a], [from[3], b], ...[...teeth(1), ...teeth(2)].reverse(), [kT * .8, b]]) + 'Z');
  $('.tip', cut).setAttribute('d', draw([[from[3], a], [kL - B * .6, a], [kL - 2, a + B * .52], [kL - B * .42, b], ...teeth(3).reverse(), [from[3], b]]));
  const rest = (kL - R).toFixed(1) + 'px'; cut.style.clipPath = kp > .999 ? 'none' : tall() ? `inset(-9px -9px ${rest} -9px)` : `inset(-9px ${rest} -9px -9px)`;
  stops.forEach((s, i) => { if (R > from[i] + (i ? kT * .1 : 1) && !s.classList.contains('in')) { s.classList.add('in'); if (i) buzz(8); } });
}
function forge(snap) {
  const t = cut.getBoundingClientRect().top; kgoal = calm ? 1 : clamp(tall() ? (H * .76 - t) / kL : (H * .9 - t) / (H * .44));
  if (snap || calm) { kp = kgoal; mill(); }
}
function frame(snap) { scenes.forEach(s => s.draw(snap)); enter(snap); fill(); forge(snap); tone(); if (scenes[1].on) offer(); }
function size() { W = document.documentElement.clientWidth; H = scenes[0].pin.clientHeight; if (!target) look = rest(); lay(); survey0(); plant(); perch(); frame(true); }
addEventListener('scroll', () => {
  frame();
  if (Math.abs(scrollY - lastY) > 6) { nav.classList.toggle('hide', scrollY > lastY && scrollY > innerHeight * .4); lastY = scrollY; }
}, { passive: true });
nav.addEventListener('focusin', () => nav.classList.remove('hide'));
addEventListener('resize', size);
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') target = { x: e.clientX, y: e.clientY }; }, { passive: true });
/* On a phone, touch anywhere and the light goes there */
let lamp; addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { clearTimeout(lamp); target = { x: e.clientX, y: e.clientY }; lamp = setTimeout(() => { target = null; }, 1700); } }, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { target = null; });
if (!calm) {
  let next = 2600;
  const touch = !matchMedia('(hover:hover)').matches;
  requestAnimationFrame(function loop(t) {
    let moved = false;
    scenes.forEach(s => { if (s.on && Math.abs(s.goal - s.p) > .0003) { s.p += (s.goal - s.p) * .17; s.render(); moved = true; } });
    if (dawn.beam < 1 && document.fonts.status === 'loaded') {
      dawn.from ??= t; const w = t - dawn.from;
      dawn.eye = ease(clamp((w - 500) / 420)); dawn.beam = ease(clamp((w - 860) / 620)); if (scenes[0].on) scenes[0].render(); next = t + 2600;
    }
    if (Math.abs(rgoal - rp) > .0003) { rp += (rgoal - rp) * .17; pour(); }
    if (Math.abs(kgoal - kp) > .0003) { kp += (kgoal - kp) * .13; mill(); }
    if (moved) tone();
    if (scenes.some(s => s.on)) {
      const r = rest(), to = target || { x: r.x + Math.sin(t / 2600) * W * (touch ? .3 : .06), y: r.y + Math.cos(t / 3400) * H * .05 };
      look.x += (to.x - look.x) * .07; look.y += (to.y - look.y) * .07;
      const d = t - next; blink = d > 0 && d < 180 ? Math.abs(d - 90) / 90 : 1; if (d > 180) next = t + 2400 + Math.random() * 3200;
      scenes.forEach(s => s.on && s.watch()); if (scenes[0].on && scenes[0].p < .2) sweep();
    }
    requestAnimationFrame(loop);
  });
}
/* Contact is the end of the last scene, not its start */
$('#contact').addEventListener('focusin', () => requestAnimationFrame(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })));
$$('a[href="#contact"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: document.documentElement.scrollHeight }); }));

/* The email */
/* On a phone the answer opens inside the letter, right under what you tapped */
$$('.spot').forEach(b => { const w = document.createElement('p'); w.className = 'why'; w.setAttribute('aria-live', 'polite'); b.after(w); });
const found = new Set(), clue = c => {
  found.add(c); buzz(8); setTimeout(() => { if (lens.on) expose(); if (found.size === 3 && !small.matches) { lens.full = true; expose(); lens.on = true; look2(); } }, found.size === 3 ? 900 : 0); $(`.spot[data-c="${c}"] + .why`).textContent = $(`.clues [data-c="${c}"] span`).textContent;
  $$(`#email [data-c="${c}"]`).forEach(n => n.classList.add('got'));
  if (found.size === 3) $('#showClues').hidden = true;
};
$$('.spot').forEach(b => b.addEventListener('click', () => clue(b.dataset.c)));
$('#showClues').addEventListener('click', () => ['subject', 'from', 'link'].forEach((c, i) => setTimeout(clue, i * 160, c)));

/* Under the letter is what it really says. A keyhole follows you over it and lets you see through */
const letter = $('.letter'), under = document.createElement('div'); under.className = 'under'; under.setAttribute('aria-hidden', 'true'); letter.append(under);
const truth = [['.subject', 'It’s rushing you. “Urgent” and “now”.', ''], ['.from strong', 'Not IT Support', ''], ['.from .spot', '185.220.101.12, SPF failed', 'm'], ['.letter>p:not(.why)', 'No name. Just “user”.', ''], ['.letter>p:not(.why):not(.dim)~p:not(.why):not(.dim)', 'It wants your password, on a page that isn’t the company’s.', ''], ['.link', 'zenith-it-reset[.]support', 'm'], ['.dim', 'Not Zenith Solutions', '']];
const lens = { x: 0, y: 0, s: 0, gx: 0, gy: 0, gs: 0, on: false, full: false };
function expose() {
  const b = letter.getBoundingClientRect();
  under.innerHTML = truth.map(([, t, c]) => `<span class="${c}">${t}</span>`).join('') + '<b class="spy">?</b>' + $$('.key', letter).map(() => '<em><svg viewBox="-46 -46 92 200"><use href="#kh"/></svg></em>').join('');
  const put = (n, r) => { n.style.left = r.left - b.left + 'px'; n.style.top = r.top - b.top + 'px'; };
  $$('span', under).forEach((n, i) => {
    const o = $(truth[i][0]), r = o.getBoundingClientRect(), c = getComputedStyle(o); put(n, { left: r.left + parseFloat(c.paddingLeft), top: r.top + parseFloat(c.paddingTop) });
    n.style.fontSize = c.fontSize; n.style.lineHeight = c.lineHeight; n.style.fontWeight = c.fontWeight; n.style.letterSpacing = c.letterSpacing; if (i === 0 || i === 4) n.style.width = b.width - (r.left - b.left) * 2 - (i ? 0 : 44) + 'px'; else n.style.whiteSpace = 'nowrap'; n.style.minHeight = r.height - parseFloat(c.paddingTop) * 2 + 'px';
  });
  const spy = $('.spy', under), who = $('.from>i').getBoundingClientRect(); put(spy, who); spy.style.width = spy.style.height = who.width + 'px';
  $$('em', under).forEach((n, i) => { const k = $$('.key', letter)[i], r = k.getBoundingClientRect(); put(n, { left: r.left + r.width / 2 - 16, top: r.top + r.height / 2 - 16 }); n.classList.toggle('got', !!k.closest('.got')); });
  /* Keep each icon clear of the longer, truer line */
  [[1, 2], [2, 5]].forEach(([i, j]) => { const n = $$('em', under)[i], t = $$('span', under)[j], r = document.createRange(); r.selectNodeContents(t); n.style.left = Math.max(parseFloat(n.style.left), r.getBoundingClientRect().right - b.left + 10) + 'px'; });
}
const hole = (x, y, s) => { const p = (a, b) => `${(x + a * s).toFixed(1)} ${(y + b * s).toFixed(1)}`; return `path("M${p(-20, 34)}L${p(-37, 134)}Q${p(-39, 148)} ${p(-25, 148)}L${p(25, 148)}Q${p(39, 148)} ${p(37, 134)}L${p(20, 34)}A${(40 * s).toFixed(1)} ${(40 * s).toFixed(1)} 0 1 0 ${p(-20, 34)}Z")`; };
const look2 = engine(() => {
  const L = lens, k = calm ? 1 : .22;
  if (L.full) { L.gx = letter.clientWidth / 2; L.gy = letter.clientHeight / 2; L.gs = Math.hypot(letter.clientWidth, letter.clientHeight) / 60; }
  L.x += (L.gx - L.x) * k; L.y += (L.gy - L.y) * k; L.s += ((L.on ? L.gs : 0) - L.s) * (calm ? 1 : L.full ? .07 : .16);
  under.style.visibility = L.s > .03 ? 'visible' : 'hidden'; under.style.clipPath = L.full && L.s > L.gs * .97 ? 'none' : hole(L.x, L.y, Math.max(L.s, .001));
  return Math.abs(L.gx - L.x) + Math.abs(L.gy - L.y) > .3 || Math.abs((L.on ? L.gs : 0) - L.s) > .004;
});
function aim(x, y, s) { if (lens.full) return; const b = letter.getBoundingClientRect(); lens.gx = x - b.left; lens.gy = y - b.top; lens.gs = s; if (!lens.on) { expose(); if (lens.s < .05) { lens.x = lens.gx; lens.y = lens.gy; } lens.on = true; } look2(); }
const shutLens = () => { if (!lens.full) { lens.on = false; look2(); } };
letter.addEventListener('pointermove', e => { const m = e.pointerType === 'mouse'; if (m || e.pressure > 0) aim(e.clientX, e.clientY - (m ? 0 : 84), (e.target.closest('.spot') ? 2.2 : 1.8) * (small.matches ? .7 : 1)); });
letter.addEventListener('pointerleave', shutLens); ['pointerup', 'pointercancel'].forEach(t => letter.addEventListener(t, e => { if (e.pointerType !== 'mouse') shutLens(); }));
$$('.spot').forEach(b => { b.addEventListener('focus', () => { if (b.matches(':focus-visible')) { const r = $('.key', b).getBoundingClientRect(); aim(r.left - 60, r.top + 16, 1.9); } }); b.addEventListener('blur', shutLens); });
addEventListener('resize', () => { if (lens.on) { expose(); if (small.matches && lens.full) lens.full = lens.on = false; look2(); } });

/* The login: his rule really does fire at five */
const login = $('#login'), num = $('#num'), caught = $('#caught'), guessForm = $('#guessForm'), guessInput = $('#guessInput'), guessReset = $('#guessReset'), first = caught.textContent; let tries = 0;
const togo = ['', 'One more', 'Two more', 'Three more', 'Four more'];
const roll = () => { num.style.transform = `translateY(${-tries * 100 / 6}%)`; num.style.setProperty('--n', tries); };
guessForm.addEventListener('submit', e => {
  e.preventDefault();
  const guess = guessInput.value.trim();
  if (!guess || tries >= 5) return;
  tries++; roll(); buzz(tries === 5 ? [20, 40, 30] : 10);
  guessInput.value = '';
  if (tries < 5) { caught.textContent = `You tried “${guess}”. Wrong. ${togo[5 - tries]} and my rule notices.`; guessInput.focus(); }
  else {
    login.classList.add('done'); login.dataset.tone = 'blue'; tone();
    const b = document.createElement('b');
    b.textContent = `You tried “${guess}”. Caught.`;
    caught.replaceChildren(b, document.createTextNode(' Next I check whether any guess worked. If not, I keep watching. If one did, I escalate, reset the account and block the address.'));
    guessForm.hidden = true; guessReset.hidden = false; guessReset.focus();
  }
});
guessReset.addEventListener('click', () => {
  tries = 0; roll(); login.classList.remove('done'); login.dataset.tone = 'dark'; tone();
  caught.textContent = first; guessInput.value = '';
  guessReset.hidden = true; guessForm.hidden = false; guessInput.focus();
});

/* The suppliers */
const words = ['Not yet', 'On conditions', 'Let them in'];
const S = [
  { n: 'NorthCloud Hosting', b: 'Every customer’s data', w: 'Wants to host the live product and every customer’s data. Certified, and the certificate covers the right service. One security test finding is still open.', o: 1, t: 'Approved, with two dated conditions', r: 'Prove the open finding is closed, and renew the audit report before its cover letter runs out. Even a strong supplier gets challenged.', k: 'Critical, 14 of 15' },
  { n: 'SwiftDesk Managed IT', b: 'Administrator rights', w: 'Wants administrator rights across the company’s systems to run IT support. Certified, but its engineers share admin accounts.', o: 1, t: 'Yes, but five things come first', r: 'Named accounts, two-step sign-in everywhere, recorded sessions, access that expires, and leavers removed the same day. Until then, no admin rights.', k: 'Critical, 13 of 15' },
  { n: 'ClientBase CRM', b: 'Every customer record', w: 'Wants every customer record. The technology is sound. The contract lets it keep the data with no end date.', o: 0, t: 'Not as it stands. Escalated', r: 'The risk is in the contract, and it’s too big for me to accept on the business’s behalf. I set out the options and sent it to the people who own the decision.', k: 'High, 12 of 15' },
  { n: 'OfficeMart Stationery', b: 'Pens and paper', w: 'Wants to sell the office pens and paper. No customer data, and no access to any system.', o: 2, t: 'Approved in six questions', r: 'There’s nothing here to breach. Putting it through the full assessment wouldn’t be thorough, just slow.', k: 'Low, 5 of 15' }
];
const ask = $('#ask'), door = $('#door'), row = $('#row'), said = {}; let turn;
row.innerHTML = S.map(s => `<button type="button" aria-pressed="false">${s.n.split(' ')[0]}</button>`).join('');
const tabs = $$('button', row);
/* The door has weight. Pull it by the edge: how far you leave it open is your answer */
const leaf = $('.leaf'), inside = $('#inside'), swing = { a: 0, v: 0, pull: null }; let current = -1, touched = false;
const rests = [0, 40, 74], peeks = [0, 13, 26];
const move = engine(() => {
  const w = swing, held = w.pull !== null, goal = held ? w.pull : door.dataset.peek ? peeks[door.dataset.peek] : rests[door.dataset.o || 0] * (1 - clamp(rgoal / .14));
  if (calm) { w.a = goal; w.v = 0; } else { w.v = (w.v + (goal - w.a) * (held ? .3 : .045)) * (held ? .52 : .84); w.a += w.v; if (w.a < 0) { w.a = 0; w.v *= -.35; } }
  leaf.style.transform = `rotateY(${(-w.a).toFixed(2)}deg)`;
  return held || (!calm && (Math.abs(goal - w.a) > .05 || Math.abs(w.v) > .02));
});
const leaning = () => swing.a < 11 ? 0 : swing.a < 57 ? 1 : 2;
let grip = null;
const lean = o => $$('.choose button', ask).forEach(b => b.classList.toggle('lean', +b.dataset.o === o));
door.addEventListener('pointerdown', e => {
  if (e.button) return; const w = door.clientWidth; touched = true; e.preventDefault(); door.setPointerCapture(e.pointerId);
  grip = { x: e.clientX, w, edge: w * Math.cos(swing.a * Math.PI / 180), far: 0, was: -1 }; door.classList.add('held');
});
door.addEventListener('pointermove', e => {
  if (!grip) return; const dx = e.clientX - grip.x; grip.far = Math.max(grip.far, Math.abs(dx)); if (grip.far < 5) return;
  swing.pull = clamp(Math.acos(clamp((grip.edge + dx) / grip.w, -.1, 1)) * 180 / Math.PI, 0, 82); move();
  if (!(current in said)) { const o = leaning(); if (o !== grip.was) { grip.was = o; lean(o); buzz(6); } }
});
const letGo = e => {
  if (!grip) return; const far = grip.far, o = leaning(); grip = null; swing.pull = null; door.classList.remove('held'); lean(-1);
  if (e.type === 'pointerup' && far > 14 && !(current in said)) $(`.choose [data-o="${o}"]`, ask)?.click();
  else if (far < 5 && !calm) swing.v = 2.6;
  move();
};
['pointerup', 'pointercancel'].forEach(t => door.addEventListener(t, letGo));
/* Until you try it, something on the other side tries it for you */
setInterval(() => { if (touched || calm || document.hidden || swing.a > 1 || Object.keys(said).length) return; const r = door.getBoundingClientRect(); if (r.top < H * .8 && r.bottom > H * .3) { swing.v = 3.1; move(); } }, 3600);
function show(i, focus) {
  if (current !== i) { current = i; inside.textContent = S[i].b.split(' ').join('\n'); }
  const s = S[i], done = i in said, was = door.dataset.o; clearTimeout(turn); delete door.dataset.peek;
  tabs.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
  door.classList.remove('no'); door.dataset.o = done ? s.o : 0;
  if (!done) {
    ask.innerHTML = `<h3 tabindex="-1">${s.n}</h3><p>${s.w}</p><div class="choose">${[2, 1, 0].map(o => `<button type="button" data-o="${o}">${words[o]}</button>`).join('')}</div>`;
    /* The door leans towards the answer you are pointing at, does what you say, then what he did */
    const peek = b => e => { if (!(i in said) && (e.type === 'focus' ? b.matches(':focus-visible') : e.pointerType === 'mouse')) door.dataset.peek = b.dataset.o; move(); }, back = () => { delete door.dataset.peek; move(); };
    $$('.choose button', ask).forEach(b => {
      b.addEventListener('pointerenter', peek(b)); b.addEventListener('focus', peek(b)); b.addEventListener('pointerleave', back); b.addEventListener('blur', back);
      b.addEventListener('click', () => {
        if (i in said) return;
        said[i] = +b.dataset.o; buzz(12); tabs[i].classList.add('said'); b.classList.add('mine'); b.parentNode.classList.add('chosen'); back(); touched = true; door.dataset.o = said[i]; move();
        const r = door.getBoundingClientRect(), seen = !calm && r.top < H * .75 && r.bottom > H * .25;
        if (seen) turn = setTimeout(show, said[i] === s.o ? 650 : 1150, i, true); else show(i, true);
      });
    });
  } else {
    if (s.o === 0 && +was === 0 && !calm) swing.v = 2.6;
    const left = S.findIndex((_, j) => !(j in said));
    ask.innerHTML = `<p class="you">${said[i] === s.o ? 'You said the same.' : `You said “${words[said[i]].toLowerCase()}”. I didn’t.`} Risk score: ${s.k}.</p><h3 tabindex="-1">${s.t}</h3><p>${s.r}</p>${left > -1 ? '<button type="button" class="big next">Next supplier</button>' : ''}`;
    $('.next', ask)?.addEventListener('click', () => show(left, true));
  }
  move(); if (focus) $('h3', ask).focus({ preventScroll: true });
}
tabs.forEach((b, i) => b.addEventListener('click', () => show(i)));
show(0);


/* The piano */
const piano = $('#piano'), whites = [0, 2, 4, 5, 7, 9, 11], notes = {};
for (let i = 0; i < 15; i++) {
  const w = document.createElement('div'), n = 60 + 12 * Math.floor(i / 7) + whites[i % 7]; w.className = 'w'; w.dataset.n = n; notes[n] = w;
  if (![2, 6].includes(i % 7) && i < 14) { const b = document.createElement('div'); b.className = 'b'; b.dataset.n = n + 1; notes[n + 1] = b; w.append(b); }
  piano.append(w);
}
let ac, out;
function wake() {
  if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); out = ac.createDynamicsCompressor(); const g = ac.createGain(); g.gain.value = .5; out.connect(g).connect(ac.destination); }
  if (ac.state === 'suspended') ac.resume();
}
function play(n, at = 0, len = 1.6, vol = .2, hide) {
  wake(); if (!ac) return; const t = ac.currentTime + at, f = 440 * 2 ** ((n - 69) / 12);
  [[1, 1], [2, .28], [3, .07]].forEach(([m, v]) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + .008); g.gain.exponentialRampToValueAtTime(.0004, t + len / Math.sqrt(m)); o.connect(g).connect(out); o.start(t); o.stop(t + len + .05); });
  const k = notes[n]; if (k && !hide) { setTimeout(() => k.classList.add('dn'), at * 1000); setTimeout(() => k.classList.remove('dn'), at * 1000 + Math.min(260, len * 500)); }
}
/* A lock turning over: two short, dry clicks */
function clack(at = 0, f = 1900, vol = .5) {
  wake(); if (!ac) return; const n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * .05, ac.sampleRate), d = b.getChannelData(0), q = ac.createBiquadFilter(), g = ac.createGain();
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / d.length * 9);
  n.buffer = b; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 1.6; g.gain.value = vol; n.connect(q).connect(g).connect(out); n.start(ac.currentTime + at);
}
/* He practises ear training. So can you: hear a note, then find it */
const heard = $('#heard'), ear = $('#ear'); let secret = null;
ear.addEventListener('click', () => {
  if (secret === null) { const pool = [60, 62, 64, 65, 67, 69, 71, 72].filter(n => n !== ear.last); secret = ear.last = pool[Math.floor(Math.random() * pool.length)]; heard.textContent = 'I practise ear training. Which key was that?'; ear.textContent = 'Hear it again'; }
  play(secret, .05, 2.2, .26, true);
});
function judge(n) {
  if (secret === null) return;
  if (n === secret) { heard.textContent = 'That’s the one. Good ear.'; ear.textContent = 'Another note'; secret = null; buzz([10, 40, 10]); }
  else heard.textContent = n < secret ? 'Not that one. Go higher.' : 'Not that one. Go lower.';
}
const held = new Map();
const press = e => { const n = document.elementFromPoint(e.clientX, e.clientY)?.closest('#piano [data-n]')?.dataset.n; if (n && held.get(e.pointerId) !== n) { held.set(e.pointerId, n); play(+n); buzz(6); judge(+n); } };
piano.addEventListener('pointerdown', e => { e.preventDefault(); if (e.target.hasPointerCapture?.(e.pointerId)) e.target.releasePointerCapture(e.pointerId); press(e); });
piano.addEventListener('pointermove', e => held.has(e.pointerId) && press(e));
['pointerup', 'pointercancel'].forEach(t => addEventListener(t, e => held.delete(e.pointerId)));
let busy = false;
$('#turn').addEventListener('click', () => {
  if (busy) return; busy = true; setTimeout(() => busy = false, 5600);
  [[45, 60, 64, 67, 71], [50, 60, 65, 69, 72], [43, 65, 69, 71, 76], [48, 64, 67, 71, 74]].forEach((c, i) => c.forEach((n, j) => play(n, i * 1.15 + j * .035, i === 3 ? 3 : 1.7, j ? .11 : .2)));
});

/* Tennis. A ball lands on or near the line and leaves; you call it, then the close-up shows the mark. Lengths are real: the line is 50 mm wide */
const court = $('#court'), turf = $('.turf'), ball = $('.ball'), shade = $('.shade'), loupe = $('.loupe'), mark = $('.mark'), ruling = $('#ruling'), again = $('#again'), calls = $$('[data-call]', court);
const B = { st: 'idle', gaps: [], gap: 0, at: null, from: null, bounced: false, loud: false, right: 0, n: 0 };
const flight = engine(t => {
  B.from ??= t; const w = t - B.from, f = clamp(w / 950), g = clamp((w - 950) / 760), { a, b, c, r } = B.at;
  const x = f < 1 ? mix(a.x, b.x, f) : mix(b.x, c.x, g), y = f < 1 ? mix(a.y, b.y, f) : mix(b.y, c.y, g), z = f < 1 ? 1 - f * f : .34 * Math.sin(Math.PI * g);
  ball.style.transform = `translate(${(x - r).toFixed(1)}px, ${(y - r - z * 46).toFixed(1)}px) scale(${(1 + z * 1.7).toFixed(3)})`; shade.style.transform = `translate(${(x - r + z * 34).toFixed(1)}px, ${(y - r + z * 22).toFixed(1)}px) scale(${(1 + z * .5).toFixed(3)})`;
  ball.style.opacity = 1 - clamp((g - .8) / .2); shade.style.opacity = (.5 - z * .28) * (1 - clamp((g - .8) / .2));
  if (f === 1 && !B.bounced) { B.bounced = true; B.st = 'asked'; calls.forEach(b => b.removeAttribute('aria-disabled')); if (B.loud) { clack(0, 620, .9); buzz(8); } }
  return g < 1;
});
function serve(loud) {
  if (!B.gaps.length) B.gaps = [3, -4, 24, -14, 8, -38, -2, 12].sort(() => Math.random() - .5);
  const k = court.getBoundingClientRect(), q = turf.getBoundingClientRect(), chalk = parseFloat(getComputedStyle(turf).borderBottomWidth), mm = chalk / 50, down = small.matches, gap = B.gaps.pop(), over = (gap + 30) * mm, r = 33 * mm, v = down && innerHeight < 500 ? .6 + Math.random() * .2 : .3 + Math.random() * .4;
  const b = down ? { x: k.width * v, y: q.bottom - k.top + over } : { x: q.right - k.left + over, y: (q.height) * (v - .06) };
  const a = down ? { x: -50, y: b.y - 260 } : { x: k.width * .56, y: k.height + 60 }, c = down ? { x: b.x + (b.x + 50) * .55, y: b.y + 130 } : { x: b.x + (b.x - a.x) * .8, y: b.y - (a.y - b.y) * .5 };
  ball.style.width = ball.style.height = shade.style.width = shade.style.height = 2 * r + 'px'; loupe.classList.remove('on');
  Object.assign(B, { st: 'flying', gap, at: { a, b, c, r }, from: null, bounced: false, loud }); calls.forEach(n => { n.hidden = false; n.setAttribute('aria-disabled', 'true'); }); again.hidden = true;
  if (calm) { B.bounced = true; B.st = 'asked'; calls.forEach(n => n.removeAttribute('aria-disabled')); ball.style.opacity = 1; ball.style.transform = `translate(${b.x - r}px, ${b.y - r}px)`; return; }
  flight();
}
function look3() {
  const k = court.getBoundingClientRect(), d = clamp(k.width * .27, 230, 420), { b } = B.at;
  loupe.style.width = loupe.style.height = d + 'px'; loupe.style.left = clamp(b.x - d / 2, 14, k.width - d - 14) + 'px'; loupe.style.top = clamp(b.y - d / 2, 14, k.height - d - 14) + 'px'; loupe.style.transformOrigin = '50% 50%';
  $('.close', loupe).setAttribute('transform', small.matches ? 'rotate(90)' : ''); mark.style.setProperty('--mx', B.gap + 30 + 'px'); mark.style.transform = `translate(${B.gap + 30}px, 0)`; loupe.classList.add('on');
}
calls.forEach(btn => btn.addEventListener('click', () => {
  if (B.st !== 'asked') return; const said = btn.dataset.call, truth = B.gap <= 0 ? 'in' : 'out', ok = said === truth; B.st = 'told'; B.n++; B.right += ok; buzz(10); look3();
  ruling.innerHTML = `<b>${truth === 'in' ? `In. It caught the line by ${-B.gap}&nbsp;mm.` : `Out, by ${B.gap}&nbsp;mm.`}</b> ${ok ? 'You called it.' : `You said ${said}.`}${B.n > 1 ? ` That’s ${B.right} of ${B.n}&nbsp;right.` : ''}`;
  const had = document.activeElement === btn; calls.forEach(n => { n.hidden = true; }); again.hidden = false; if (had) again.focus({ preventScroll: true });
}));
again.addEventListener('click', () => { const had = document.activeElement === again; ruling.textContent = 'Watch the line. In or out?'; serve(true); if (had) calls[0].focus({ preventScroll: true }); });
new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { o.disconnect(); setTimeout(serve, 700); } }), small.matches ? { rootMargin: '0px 0px -35% 0px' } : { threshold: .55 }).observe(small.matches ? $('.acts', court) : court);
let courtW = innerWidth; addEventListener('resize', () => { if (innerWidth === courtW || B.st === 'idle') return; courtW = innerWidth; loupe.classList.remove('on'); ruling.textContent = 'Watch the line. In or out?'; serve(false); });

/* The rest of him: travel leaves and comes back, style changes its cut, gadgets switch on, planning reaches for the horizon */
$$('.likes button').forEach(btn => {
  const text = btn.textContent, kind = btn.dataset.w; btn.setAttribute('aria-label', text);
  btn.innerHTML = text.split(' ').map(w => `<s aria-hidden="true">${[...w].map(c => `<i>${c}</i>`).join('')}</s>`).join(' ');
  const ls = $$('i', btn), n = ls.length; let from = null, seats = [], want = 0, far = 0, vel = 0, hold;
  const sit = () => { ls.forEach(l => { l.style.transform = ''; }); const b = btn.getBoundingClientRect(); seats = ls.map(l => { const r = l.getBoundingClientRect(); return { x: r.left - b.left, y: Math.round(r.top), w: r.width, l: r.left }; }); };
  const trip = engine(t => {
    from ??= t; let busyNow = false;
    ls.forEach((l, i) => { const w = t - from - (n - 1 - i) * 70, out = clamp(w / 620), back = clamp((w - 620) / 900), s = seats[i]; if (back < 1) busyNow = true;
      const x = out < 1 ? out * out * out * (W - s.l + 20) : -(1 - (1 - (1 - back) ** 4)) * (s.l + s.w + 20); l.style.transform = back === 1 ? '' : `translateX(${x.toFixed(1)}px)`; });
    if (!busyNow) { from = null; btn.classList.remove('live'); } return busyNow;
  });
  const reach = engine(() => {
    vel = (vel + (want - far) * .05) * .8; far += vel; const rows = {}; seats.forEach((s, i) => (rows[s.y] ??= []).push(i));
    Object.values(rows).forEach(r => { const last = seats[r[r.length - 1]], room = btn.clientWidth - last.x - last.w; r.forEach((i, j) => { ls[i].style.transform = `translateX(${(far * room * (j / Math.max(1, r.length - 1)) ** 1.6).toFixed(1)}px)`; }); });
    const more = Math.abs(want - far) + Math.abs(vel) > .0008; if (!more && !want) { ls.forEach(l => { l.style.transform = ''; }); btn.classList.remove('live'); } return more;
  });
  const cut = x => ls.forEach(l => { const r = l.getBoundingClientRect(), d = (r.left + r.width / 2 - x) / (btn.clientWidth * .12); l.style.fontWeight = Math.round(300 + 500 * Math.exp(-d * d)); });
  const plain = () => ls.forEach(l => { l.style.fontWeight = ''; });
  const flip = l => { l.classList.toggle('on'); if (ac) clack(0, 2600, .16); };
  const act = {
    travel() { if (from !== null || calm) return; sit(); btn.classList.add('live'); trip(); },
    planning(stay) { if (calm) return; if (!want && Math.abs(far) < .001) sit(); btn.classList.add('live'); want = 1; reach(); clearTimeout(hold); if (!stay) hold = setTimeout(() => { want = 0; reach(); }, 1500); },
    style() { btn.classList.add('live'); const b = btn.getBoundingClientRect(); [...Array(16)].forEach((_, k) => setTimeout(() => cut(b.left + b.width * (k / 15) * (small.matches ? 1 : .7)), k * 75)); clearTimeout(hold); hold = setTimeout(() => { plain(); btn.classList.remove('live'); }, 1350); },
    gadgets() { btn.classList.add('live'); ls.forEach((l, i) => setTimeout(flip, i * 70, l)); setTimeout(() => btn.classList.remove('live'), n * 70 + 300); },
  }[kind];
  const mouse = f => e => e.pointerType === 'mouse' && f(e);
  btn.addEventListener('click', () => { buzz(6); act(); });
  if (kind === 'travel') btn.addEventListener('pointerenter', mouse(act));
  if (kind === 'planning') { btn.addEventListener('pointerenter', mouse(() => act(true))); btn.addEventListener('pointerleave', mouse(() => { clearTimeout(hold); want = 0; reach(); })); }
  if (kind === 'style') { btn.addEventListener('pointermove', mouse(e => { clearTimeout(hold); cut(e.clientX); })); btn.addEventListener('pointerleave', mouse(plain)); }
  if (kind === 'gadgets') ls.forEach(l => l.addEventListener('pointerenter', mouse(() => flip(l))));
  if (kind === 'travel' && !calm) new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { o.disconnect(); setTimeout(act, 900); } }), { rootMargin: '0px 0px -25% 0px' }).observe(btn);
});

/* The end: he is outside, and you have the key. Carry it to the lock, or press it and it goes by itself */
const yours = $('#yours'), holdOn = $('#hold'), endS = scenes[1], shaft = $('.shaft', yours), endH = $('h2', endS.el), endP = $('.lead', endS.el), asked = [endH.innerHTML, endP.innerHTML];
const K = { x: 0, y: 0, a: -.16, f: 1, push: 0, st: 'rest', t: 0, u: 1, home: { x: 0, y: 0, a: -.16 }, go: { x: 0, y: 0 }, skip: false, hit: 0 };
function perch() {
  K.u = (small.matches ? W * .35 : clamp(W * .2, 170, 380)) / 300; yours.style.width = 300 * K.u + 'px'; yours.style.transformOrigin = `${45 * K.u}px ${45 * K.u}px`;
  K.home = small.matches ? { x: W * .065 + 45 * K.u, y: H * .2, a: -.12 } : { x: W * .47, y: H * .86, a: -.16 };
  holdOn.style.left = K.home.x - 45 * K.u + 'px'; holdOn.style.top = K.home.y + 58 * K.u + 'px'; if (K.st === 'rest') { K.x = K.home.x; K.y = K.home.y; }
}
function paint(o) {
  yours.style.transform = `translate(${(K.x - 45 * K.u).toFixed(1)}px, ${(K.y - 45 * K.u).toFixed(1)}px) rotate(${K.a.toFixed(4)}rad) scale(${K.f.toFixed(3)})`;
  shaft.setAttribute('transform', `translate(45 0) scale(${(1 - K.push).toFixed(3)} 1) translate(-45 0)`); yours.style.opacity = o; yours.style.visibility = o > .02 ? 'visible' : 'hidden';
}
function letIn() {
  endS.el.style.setProperty('--x', endS.x + 'px'); endS.el.style.setProperty('--y', endS.y + 'px'); endS.el.classList.add('let'); K.st = 'done'; K.t = 0;
  endH.innerHTML = 'I’m&nbsp;in.'; endP.innerHTML = 'Thank you. Let’s&nbsp;talk.'; if (document.activeElement === yours) $('.acts .big').focus({ preventScroll: true }); tone();
}
function lockUp() {
  if (K.st === 'rest' && !endS.el.classList.contains('let')) return; endS.el.classList.remove('let'); [endH.innerHTML, endP.innerHTML] = asked;
  Object.assign(K, { st: 'rest', push: 0, f: 1, a: K.home.a, x: K.home.x, y: K.home.y, hit: 0 }); endS.turn = endS.shut = endS.wide = 0; tone();
}
function insert(slow) { if (K.st === 'in' || K.st === 'done') return; if (calm) { letIn(); paint(0); return; } Object.assign(K, { st: 'in', t: performance.now(), sx: K.x, sy: K.y, sa: K.a, slow: slow ? .85 : .34, hit: 0 }); buzz(14); offer(); }
const offer = engine(t => {
  if (!endS.on || endS.p < .9) { lockUp(); paint(0); holdOn.style.opacity = 0; return endS.on && Math.abs(endS.goal - endS.p) > .0003; }
  const show = clamp((endS.p - .93) / .05), R = 40 * endS.s; let o = show;
  if (K.st === 'rest') {
    const tug = Math.max(0, Math.sin(t / 640)) * (t % 4021 < 2010 ? 1 : 0);
    K.x += (K.home.x + tug * 9 - K.x) * .13; K.y += (K.home.y - tug * 5 - K.y) * .13; K.a += (K.home.a - tug * .07 - K.a) * .13; endS.wide += (0 - endS.wide) * .1;
  } else if (K.st === 'held') {
    const vx = K.go.x - K.x, vy = K.go.y - K.y; K.x += vx * .34; K.y += vy * .34;
    const d = Math.hypot(endS.x - K.x, endS.y - K.y), near = 1 - clamp((d - R) / (R * 5)); K.a += (clamp(vx * .009 + vy * .006, -.7, .7) + mix(K.home.a, 0, near) - K.a) * .16;
    const tx = K.x + 262 * K.u * Math.cos(K.a), ty = K.y + 262 * K.u * Math.sin(K.a); endS.wide += (near - endS.wide) * .12;
    if (d < R * 1.25 || Math.hypot(endS.x - tx, endS.y - ty) < R * 1.05) insert();
  } else if (K.st === 'in') {
    /* In, then round */
    const s = (t - K.t) / 1000, e = ease(clamp(s / K.slow)), late = s - K.slow, turn = clamp((late - .2) / .46), back = turn < 1 ? 1 - Math.pow(1 - turn, 3) * (1 + 1.2 * turn) : 1;
    K.x = mix(K.sx, endS.x, e); K.y = mix(K.sy, endS.y, e) - Math.sin(e * Math.PI) * (K.slow > .5 ? H * .06 : 0); K.push = ease(clamp((s - K.slow * .55) / (K.slow * .45 + .1))); K.f = mix(1, R * .82 / (45 * K.u), e);
    K.a = mix(K.sa, 0, e) + back * Math.PI / 2; endS.turn = back * 90; endS.shut = clamp((s - K.slow * .5) / .16);
    if (late > 0 && K.hit < 1) { K.hit = 1; clack(0, 1300, .35); buzz(10); } if (turn >= 1 && K.hit < 2) { K.hit = 2; clack(0, 2300, .7); clack(.07, 900, .6); buzz([18, 30, 40]); letIn(); }
  } else {
    K.t = Math.min(1, K.t + .035); o = 1 - clamp(K.t * 5); endS.turn = 90 * Math.pow(1 - K.t, 3); endS.shut = 1 - clamp((K.t - .45) / .25); endS.wide = K.t < .99 ? Math.sin(clamp((K.t - .5) * 2) * Math.PI) : 0; K.f *= .97;
  }
  endS.render(); paint(o); holdOn.style.opacity = K.st === 'rest' ? show : 0;
  return true;
});
yours.addEventListener('pointerdown', e => { if (e.button || K.st !== 'rest') return; yours.setPointerCapture(e.pointerId); const p = endS.pin.getBoundingClientRect(); K.grab = { dx: e.clientX - K.x, dy: e.clientY - K.y, x: e.clientX, y: e.clientY, far: 0, top: p.top }; });
yours.addEventListener('pointermove', e => {
  const g = K.grab; if (!g) return; g.far = Math.max(g.far, Math.hypot(e.clientX - g.x, e.clientY - g.y)); clearTimeout(lamp); target = { x: e.clientX, y: e.clientY };
  if (g.far > 6 && K.st === 'rest') { K.st = 'held'; yours.classList.add('held'); buzz(6); } K.go = { x: e.clientX - g.dx, y: e.clientY - g.dy };
});
['pointerup', 'pointercancel'].forEach(t => yours.addEventListener(t, e => { const g = K.grab; K.grab = null; yours.classList.remove('held'); if (!g) return; K.skip = g.far > 6; if (K.st === 'held') K.st = 'rest'; if (e.pointerType !== 'mouse') target = null; }));
yours.addEventListener('click', () => { if (K.skip) { K.skip = false; return; } insert(true); });

/* Arrivals: headings rise into place a word at a time, the rest follows */
$$('#hero h1,.case h2,.clock h2').forEach(h => {
  h.classList.add('split');
  const words = h.textContent.split(' '); h.textContent = '';
  words.forEach((w, i) => { const a = document.createElement('span'), b = document.createElement('span'); a.className = 'line'; b.style.setProperty('--i', i); b.textContent = w; a.append(b); h.append(a, i < words.length - 1 ? ' ' : ''); });
});
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
$$('.rise,#hero h1,.case h2,.clock h2').forEach(n => io.observe(n));
size(); document.fonts?.ready.then(size);
})();
