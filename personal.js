(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const small = matchMedia('(max-width:820px)');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const engine = step => { let on = false; const f = t => { if (step(t)) requestAnimationFrame(f); else on = false; }; return () => { if (!on) { on = true; requestAnimationFrame(f); } }; };
const buzz = p => { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(p); };
let W = document.documentElement.clientWidth, H = innerHeight;
addEventListener('resize', () => { W = document.documentElement.clientWidth; H = innerHeight; });
/* Menu takes the colour of the section under it */
const nav = $('#nav'), toned = $$('[data-tone]');
function tone() {
  const at = toned.find(s => { const r = s.getBoundingClientRect(); return r.top <= 40 && r.bottom > 40; });
  nav.classList.toggle('on', !!at && at.dataset.tone === 'light');
  nav.classList.toggle('blue', !!at && at.dataset.tone === 'blue');
}
let lastY = scrollY;
addEventListener('scroll', () => { tone(); if (Math.abs(scrollY - lastY) > 6) { nav.classList.toggle('hide', scrollY > lastY && scrollY > innerHeight * .4); lastY = scrollY; } }, { passive: true });
nav.addEventListener('focusin', () => nav.classList.remove('hide'));
tone();
/* Reveal on scroll, like the main page */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
$$('.rise').forEach(n => io.observe(n));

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

})();
