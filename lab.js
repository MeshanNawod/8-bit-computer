// Interactive lab: every logic gate, potentiometer circuits, latches & flip-flops, adders.
// Each widget is a <div class="widget" data-w="lab-..."> produced by tools/build.py.
(() => {
const $ = (el, s) => el.querySelector(s);
const head = (tag, title, sub) => `<span class="wtag">${tag}</span><h4>${title}</h4><p class="sm">${sub}</p>`;
const led = (name, on, cls = '') => `<div class="led ${on ? 'on' : ''} ${cls}"><i></i>${name}</div>`;
const tog = (id, label, v) => `<button class="tog" data-k="${id}" aria-pressed="${!!v}">${label} = <b>${v ? 1 : 0}</b></button>`;
const fmtR = r => r >= 1e6 ? (r / 1e6).toFixed(2) + ' MΩ' : r >= 1e3 ? (r / 1e3).toFixed(r < 1e4 ? 2 : 1) + ' kΩ' : r.toFixed(0) + ' Ω';
const fmtF = f => f >= 1000 ? (f / 1000).toFixed(2) + ' kHz' : f.toFixed(f < 10 ? 2 : 1) + ' Hz';
const fmtI = i => i >= 1e-3 ? (i * 1e3).toFixed(2) + ' mA' : (i * 1e6).toFixed(1) + ' µA';
const W = {};

/* ---------- gate symbols ---------- */
function gateSVG(type, a, b, out) {
  const inv = /N(AND|OR)|NOT|XNOR/.test(type), one = type === 'NOT' || type === 'BUF';
  const c = v => v ? '#ef4e45' : '#9aa0ad';
  let body = '';
  if (one) body = `<path d="M40 12 L40 68 L92 40 Z" fill="#fff" stroke="#16171d" stroke-width="2.5"/>`;
  else if (/AND/.test(type)) body = `<path d="M40 10 H66 A30 30 0 0 1 66 70 H40 Z" fill="#fff" stroke="#16171d" stroke-width="2.5"/>`;
  else {
    body = `<path d="M36 10 Q58 10 96 40 Q58 70 36 70 Q50 40 36 10 Z" fill="#fff" stroke="#16171d" stroke-width="2.5"/>`;
    if (/X/.test(type)) body += `<path d="M28 10 Q42 40 28 70" fill="none" stroke="#16171d" stroke-width="2.5"/>`;
  }
  const xo = one ? 92 : 96, bx = inv ? xo + 6 : xo;
  const bubble = inv ? `<circle cx="${xo + 5}" cy="40" r="5" fill="#fff" stroke="#16171d" stroke-width="2.5"/>` : '';
  const ins = one ? `<line x1="4" y1="40" x2="40" y2="40" stroke="${c(a)}" stroke-width="3"/><text x="4" y="32" font-size="12" font-family="monospace">A</text>`
    : `<line x1="4" y1="24" x2="40" y2="24" stroke="${c(a)}" stroke-width="3"/><line x1="4" y1="56" x2="40" y2="56" stroke="${c(b)}" stroke-width="3"/><text x="4" y="18" font-size="12" font-family="monospace">A</text><text x="4" y="74" font-size="12" font-family="monospace">B</text>`;
  return `<svg viewBox="0 0 150 80" width="150" height="80" role="img" aria-label="${type} gate symbol">${ins}${body}${bubble}<line x1="${bx + 4}" y1="40" x2="146" y2="40" stroke="${c(out)}" stroke-width="3"/><text x="128" y="32" font-size="12" font-family="monospace">Y</text></svg>`;
}
const GATES = [
  ['NOT', a => !a, '74LS04', 'Output is the opposite of the input.', '<span class="ov">A</span>'],
  ['AND', (a, b) => a && b, '74LS08', '1 only when both inputs are 1.', 'A · B'],
  ['OR', (a, b) => a || b, '74LS32', '1 when either input is 1.', 'A + B'],
  ['NAND', (a, b) => !(a && b), '74LS00', '0 only when both inputs are 1. Universal gate.', '<span class="ov">A · B</span>'],
  ['NOR', (a, b) => !(a || b), '74LS02', '1 only when both inputs are 0. Universal gate.', '<span class="ov">A + B</span>'],
  ['XOR', (a, b) => a !== b, '74LS86', '1 when the inputs are different. The heart of an adder.', 'A ⊕ B'],
  ['XNOR', (a, b) => a === b, '74LS266', '1 when the inputs are the same. An equality checker.', '<span class="ov">A ⊕ B</span>'],
  ['BUF', a => a, '74LS07', 'Output copies the input; used to boost or isolate a signal.', 'A'],
];
W['lab-gates'] = el => {
  let a = 0, b = 0;
  el.innerHTML = head('Simulator', 'Every logic gate', 'Press A and B. Each gate shows its symbol, chip, Boolean expression and truth table, with the current row highlighted.') +
    `<div class="row">${tog('a', 'A', 0)}${tog('b', 'B', 0)}</div><div class="gategrid"></div>`;
  const draw = () => {
    el.querySelectorAll('[data-k]').forEach(t => { const v = t.dataset.k === 'a' ? a : b; t.setAttribute('aria-pressed', !!v); $(t, 'b').textContent = v; });
    $(el, '.gategrid').innerHTML = GATES.map(([n, f, chip, desc, expr]) => {
      const one = n === 'NOT' || n === 'BUF', y = +!!f(a, b);
      const rows = one ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
      const tbl = `<table class="tt"><tr>${one ? '<th>A</th>' : '<th>A</th><th>B</th>'}<th>Y</th></tr>${rows.map(r => {
        const cur = one ? r[0] === a : r[0] === a && r[1] === b;
        return `<tr class="${cur ? 'cur' : ''}">${r.map(v => `<td>${v}</td>`).join('')}<td>${+!!f(...r)}</td></tr>`;
      }).join('')}</table>`;
      return `<div class="gcard"><div class="gtop"><b>${n}</b><span>${chip}</span></div>${gateSVG(n, a, b, y)}<div class="gexpr">Y = ${expr}</div><p>${desc}</p>${tbl}${led('Y = ' + y, y)}</div>`;
    }).join('');
  };
  el.querySelectorAll('[data-k]').forEach(t => t.onclick = () => { t.dataset.k === 'a' ? a ^= 1 : b ^= 1; draw(); });
  draw();
};

/* ---------- potentiometer simulations ---------- */
function scope(canvas, f, duty, running) {
  const ctx = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#14151b'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#2a2d38'; ctx.lineWidth = 1;
  for (let i = 1; i < 10; i++) { ctx.beginPath(); ctx.moveTo(i * w / 10, 0); ctx.lineTo(i * w / 10, h); ctx.stroke(); }
  for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, i * h / 6); ctx.lineTo(w, i * h / 6); ctx.stroke(); }
  const Y = v => h - 10 - v / 5 * (h - 20), periods = 3, T = 1, th = duty * T, tl = T - th;
  const tauC = th / Math.LN2, tauD = tl / Math.LN2;
  ctx.lineWidth = 2;
  // capacitor voltage
  ctx.strokeStyle = '#5aa2ff'; ctx.beginPath();
  for (let x = 0; x <= w; x++) {
    const t = (x / w) * periods % T;
    const v = t < th ? 5 - (5 - 5 / 3) * Math.exp(-t / tauC) : (10 / 3) * Math.exp(-(t - th) / tauD);
    x ? ctx.lineTo(x, Y(v)) : ctx.moveTo(x, Y(v));
  }
  ctx.stroke();
  // output
  ctx.strokeStyle = '#ff8a3d'; ctx.beginPath();
  for (let x = 0; x <= w; x++) { const t = (x / w) * periods % T; const v = t < th ? 4.6 : 0.15; x ? ctx.lineTo(x, Y(v)) : ctx.moveTo(x, Y(v)); }
  ctx.stroke();
  ctx.setLineDash([4, 4]); ctx.strokeStyle = '#6b7080';
  [5 / 3, 10 / 3].forEach(v => { ctx.beginPath(); ctx.moveTo(0, Y(v)); ctx.lineTo(w, Y(v)); ctx.stroke(); });
  ctx.setLineDash([]); ctx.fillStyle = '#9aa0ad'; ctx.font = '11px monospace';
  ctx.fillText('⅔ Vcc', 6, Y(10 / 3) - 4); ctx.fillText('⅓ Vcc', 6, Y(5 / 3) - 4);
  ctx.font = '13px monospace'; ctx.fillStyle = '#5aa2ff'; ctx.fillText('— capacitor', w - 260, 18); ctx.fillStyle = '#ff8a3d'; ctx.fillText('— output (pin 3)', w - 140, 18);
  ctx.fillStyle = '#9aa0ad'; ctx.fillText('3 periods = ' + (3 / f >= 1 ? (3 / f).toFixed(2) + ' s' : (3000 / f).toFixed(1) + ' ms'), 6, h - 4);
}
W['lab-pot555'] = el => {
  el.innerHTML = head('Simulator', '555 clock with a speed knob', 'Turn the 1 MΩ potentiometer. R1 = 1 kΩ and a 1 kΩ safety resistor stay fixed (Step 25). The LED blinks at the real speed, and the scope shows the capacitor charging between ⅓ and ⅔ Vcc.') +
    `<div class="grid3"><div><label>Knob position: <b class="kv">50%</b><input type="range" class="kn" min="0" max="100" step="0.5" value="50"></label></div><div><label>Timing capacitor C1<select class="cc"><option value="0.1">0.1 µF</option><option value="1" selected>1 µF</option><option value="10">10 µF</option></select></label></div></div>
    <div class="potrow"><div class="knob"><div class="dial"><i></i></div><small>1 MΩ pot</small></div><div class="leds">${led('CLK LED', 0, 'big')}</div></div>
    <canvas class="scope" width="720" height="200" aria-label="Oscilloscope view of capacitor and output voltage"></canvas><div class="out"></div>`;
  const kn = $(el, '.kn'), cc = $(el, '.cc'), L = $(el, '.led'), dial = $(el, '.dial i');
  let f = 1, duty = .5, t0 = performance.now();
  const calc = () => {
    const pos = +kn.value / 100, R1 = 1e3, R2 = 1e3 + pos * 1e6, C = +cc.value * 1e-6;
    f = 1.44 / ((R1 + 2 * R2) * C); duty = (R1 + R2) / (R1 + 2 * R2);
    $(el, '.kv').textContent = kn.value + '%'; dial.style.transform = `rotate(${-135 + pos * 270}deg)`;
    $(el, '.out').innerHTML = `<div><b>${fmtR(R2)}</b><span>R2 = 1 kΩ + pot</span></div><div class="ok"><b>${fmtF(f)}</b><span>clock speed</span></div><div><b>${(100 * duty).toFixed(1)} %</b><span>duty cycle</span></div><div><b>${(1000 * duty / f).toFixed(f > 50 ? 2 : 0)} ms</b><span>HIGH time</span></div>`;
    scope($(el, '.scope'), f, duty);
  };
  const tick = now => {
    if (f > 25) { L.classList.add('on'); L.style.opacity = .55 + .45 * duty; }
    else { L.style.opacity = 1; const ph = ((now - t0) / 1000 * f) % 1; L.classList.toggle('on', ph < duty); }
    requestAnimationFrame(tick);
  };
  kn.oninput = calc; cc.onchange = calc; calc(); requestAnimationFrame(tick);
};
W['lab-potled'] = el => {
  el.innerHTML = head('Simulator', 'LED dimmer with a potentiometer', 'A 10 kΩ pot in series with a fixed 220 Ω resistor. The fixed resistor keeps the LED safe even with the knob turned to 0 Ω (Step 12).') +
    `<label>Pot resistance: <b class="kv"></b><input type="range" class="kn" min="0" max="10000" step="50" value="1000"></label><div class="potrow"><div class="ledbig"><i></i><small>Red LED</small></div></div><div class="out"></div>`;
  const kn = $(el, '.kn'), bulb = $(el, '.ledbig i');
  const calc = () => {
    const R = 220 + +kn.value, I = 3 / R, b = Math.min(1, I / 0.015);
    $(el, '.kv').textContent = fmtR(+kn.value);
    bulb.style.background = `rgba(255,${80 + 60 * (1 - b)},${70},${.25 + .75 * b})`;
    bulb.style.boxShadow = `0 0 ${6 + 34 * b}px ${2 + 10 * b}px rgba(255,90,70,${.15 + .6 * b})`;
    $(el, '.out').innerHTML = `<div><b>${fmtR(R)}</b><span>total series resistance</span></div><div class="${I > 0.02 ? 'warn' : 'ok'}"><b>${fmtI(I)}</b><span>LED current (limit 20 mA)</span></div><div><b>${(3 * I * 1000).toFixed(1)} mW</b><span>heat in the resistors</span></div>`;
  };
  kn.oninput = calc; calc();
};
W['lab-pottransistor'] = el => {
  el.innerHTML = head('Simulator', 'Transistor switch with a potentiometer on the base', 'Turn the pot to change the base current and watch the BC547 move from cut-off, through the active region, into saturation (Steps 13 and 34). A 1 kΩ fixed resistor protects the base.') +
    `<div class="grid3"><div><label>Base pot: <b class="kv"></b><input type="range" class="kn" min="0" max="100" step="0.5" value="70"></label></div><div><label>Transistor gain β: <b class="bv"></b><input type="range" class="bb" min="110" max="800" step="10" value="200"></label></div></div>
    <div class="potrow"><div class="ledbig"><i></i><small>LED on collector</small></div><div class="region"></div></div><div class="out"></div>`;
  const kn = $(el, '.kn'), bb = $(el, '.bb'), bulb = $(el, '.ledbig i');
  const calc = () => {
    // log taper so the whole range is usable: 0 Ω .. 10 MΩ
    const x = +kn.value / 100, Rp = x === 0 ? 0 : Math.pow(10, 2 + 5 * x), Rb = 1e3 + Rp, beta = +bb.value;
    const Ib = Math.max(0, (5 - 0.7) / Rb), Icsat = (5 - 2 - 0.2) / 220, Ic = Math.min(beta * Ib, Icsat);
    const region = Ib < 1e-7 ? ['Cut-off', 'OFF: almost no current'] : beta * Ib >= Icsat ? ['Saturation', 'Fully ON: works as a closed switch'] : ['Active', 'Partly on: amplifying, LED dim'];
    const b = Ic / Icsat;
    $(el, '.kv').textContent = fmtR(Rp); $(el, '.bv').textContent = beta;
    bulb.style.background = `rgba(255,90,70,${.2 + .8 * b})`; bulb.style.boxShadow = `0 0 ${4 + 34 * b}px ${1 + 10 * b}px rgba(255,90,70,${.1 + .6 * b})`;
    $(el, '.region').innerHTML = `<b>${region[0]}</b><span>${region[1]}</span><div class="rbar"><i style="width:${Math.min(100, 100 * beta * Ib / Icsat)}%"></i></div><small>β·I<sub>B</sub> vs. the current the LED needs</small>`;
    $(el, '.out').innerHTML = `<div><b>${fmtR(Rb)}</b><span>base resistance</span></div><div><b>${fmtI(Ib)}</b><span>base current I<sub>B</sub></span></div><div class="ok"><b>${fmtI(Ic)}</b><span>LED current I<sub>C</sub></span></div><div><b>${(beta * Ib / Icsat).toFixed(2)}×</b><span>overdrive (≥ 1 = saturated)</span></div>`;
  };
  kn.oninput = calc; bb.oninput = calc; calc();
};
W['lab-divider'] = el => {
  el.innerHTML = head('Simulator', 'Potentiometer as a voltage divider', 'Using all three legs: the wiper picks off any voltage between 0 and 5 V. This is how a pot sets a reference voltage.') +
    `<label>Wiper position: <b class="kv"></b><input type="range" class="kn" min="0" max="100" step="1" value="40"></label><div class="meter"><i></i><b></b></div><div class="out"></div>`;
  const kn = $(el, '.kn');
  const calc = () => {
    const x = +kn.value / 100, V = 5 * x; $(el, '.kv').textContent = kn.value + '%';
    $(el, '.meter i').style.width = x * 100 + '%'; $(el, '.meter b').textContent = V.toFixed(2) + ' V';
    const zone = V < 0.8 ? ['ok', 'TTL reads 0'] : V > 2 ? ['ok', 'TTL reads 1'] : ['warn', 'Forbidden zone for TTL'];
    $(el, '.out').innerHTML = `<div><b>${(10 * (1 - x)).toFixed(1)} kΩ / ${(10 * x).toFixed(1)} kΩ</b><span>top / bottom of a 10 kΩ pot</span></div><div class="${zone[0]}"><b>${V.toFixed(2)} V</b><span>${zone[1]} (Step 34)</span></div>`;
  };
  kn.oninput = calc; calc();
};

/* ---------- latches and flip-flops ---------- */
const LATCHES = [
  { id: 'srnor', name: 'SR latch (NOR)', chip: '74LS02', ins: [['S', 0], ['R', 0]],
    desc: 'Two NOR gates cross-coupled. S sets Q to 1, R resets it to 0, and with both at 0 it remembers. S = R = 1 is not allowed.',
    step: (i, s) => i.S && i.R ? { Q: 0, Qb: 0, bad: 1 } : i.S ? { Q: 1, Qb: 0 } : i.R ? { Q: 0, Qb: 1 } : { Q: s.Q, Qb: +!s.Q },
    tt: [['S', 'R', 'Q'], ['0', '0', 'Q (hold)'], ['0', '1', '0 (reset)'], ['1', '0', '1 (set)'], ['1', '1', 'invalid']] },
  { id: 'srnand', name: 'S̄R̄ latch (NAND)', chip: '74LS00', ins: [['S̄', 1], ['R̄', 1]],
    desc: 'The NAND version. Its inputs are active LOW: press S̄ to 0 to set, R̄ to 0 to reset. Both at 0 is not allowed. The 555 contains a latch like this.',
    step: (i, s) => !i['S̄'] && !i['R̄'] ? { Q: 1, Qb: 1, bad: 1 } : !i['S̄'] ? { Q: 1, Qb: 0 } : !i['R̄'] ? { Q: 0, Qb: 1 } : { Q: s.Q, Qb: +!s.Q },
    tt: [['S̄', 'R̄', 'Q'], ['1', '1', 'Q (hold)'], ['1', '0', '0 (reset)'], ['0', '1', '1 (set)'], ['0', '0', 'invalid']] },
  { id: 'gsr', name: 'Gated SR latch', chip: '74LS00 ×2', ins: [['S', 0], ['R', 0], ['EN', 0]],
    desc: 'An SR latch with an enable. S and R only work while EN = 1; with EN = 0 it holds whatever it had.',
    step: (i, s) => !i.EN ? { Q: s.Q, Qb: +!s.Q } : i.S && i.R ? { Q: 1, Qb: 1, bad: 1 } : i.S ? { Q: 1, Qb: 0 } : i.R ? { Q: 0, Qb: 1 } : { Q: s.Q, Qb: +!s.Q },
    tt: [['EN', 'S R', 'Q'], ['0', 'x x', 'Q (hold)'], ['1', '0 0', 'Q (hold)'], ['1', '0 1', '0'], ['1', '1 0', '1'], ['1', '1 1', 'invalid']] },
  { id: 'dlatch', name: 'Gated D latch', chip: '74LS75', ins: [['D', 0], ['EN', 0]],
    desc: 'Fixes the invalid state: one data input D. While EN = 1 the output follows D ("transparent"); when EN drops to 0 it keeps the last value.',
    step: (i, s) => i.EN ? { Q: i.D, Qb: +!i.D } : { Q: s.Q, Qb: +!s.Q },
    tt: [['EN', 'D', 'Q'], ['0', 'x', 'Q (hold)'], ['1', '0', '0'], ['1', '1', '1']] },
  { id: 'dff', name: 'D flip-flop (edge-triggered)', chip: '74LS74', ins: [['D', 0]], clk: 1,
    desc: 'Copies D to Q only at the instant the clock rises (↑), and ignores D the rest of the time. Eight of these side by side make a register.',
    step: (i, s, edge) => edge ? { Q: i.D, Qb: +!i.D } : { Q: s.Q, Qb: +!s.Q },
    tt: [['CLK', 'D', 'Q'], ['↑', '0', '0'], ['↑', '1', '1'], ['other', 'x', 'Q (hold)']] },
  { id: 'jk', name: 'JK flip-flop', chip: '74LS76 / 74LS107', ins: [['J', 0], ['K', 0]], clk: 1,
    desc: 'Like SR, but J = K = 1 is useful: the output toggles on every clock edge. Chains of these make counters.',
    step: (i, s, edge) => !edge ? { Q: s.Q, Qb: +!s.Q } : i.J && i.K ? { Q: +!s.Q, Qb: s.Q } : i.J ? { Q: 1, Qb: 0 } : i.K ? { Q: 0, Qb: 1 } : { Q: s.Q, Qb: +!s.Q },
    tt: [['CLK', 'J K', 'Q'], ['↑', '0 0', 'Q (hold)'], ['↑', '0 1', '0'], ['↑', '1 0', '1'], ['↑', '1 1', 'Q̄ (toggle)']] },
  { id: 'tff', name: 'T flip-flop', chip: 'JK with J = K = T', ins: [['T', 1]], clk: 1,
    desc: 'With T = 1 the output flips on every rising edge, so it runs at half the clock speed: a divide-by-2. The first stage of a binary counter.',
    step: (i, s, edge) => edge && i.T ? { Q: +!s.Q, Qb: s.Q } : { Q: s.Q, Qb: +!s.Q },
    tt: [['CLK', 'T', 'Q'], ['↑', '0', 'Q (hold)'], ['↑', '1', 'Q̄ (toggle)']] },
];
function wave(hist, keys) {
  const n = 24, w = 560, rowH = 26, h = keys.length * rowH + 6, step = w / n, data = hist.slice(-n);
  let s = `<svg viewBox="0 0 ${w + 60} ${h}" class="wave" role="img" aria-label="Timing diagram">`;
  keys.forEach((k, r) => {
    const y0 = r * rowH + 4, hi = y0 + 4, lo = y0 + rowH - 6;
    s += `<text x="0" y="${y0 + rowH / 2 + 4}" font-size="12" font-family="monospace" fill="#4a4c57">${k}</text>`;
    let d = '', prev = null;
    data.forEach((e, j) => { const y = e[k] ? hi : lo, x = 50 + j * step; d += prev === null ? `M${x} ${y}` : (prev !== y ? ` L${x} ${prev} L${x} ${y}` : ''); d += ` L${x + step} ${y}`; prev = y; });
    s += `<path d="${d}" fill="none" stroke="${k === 'Q' ? '#ef4e45' : k === 'CLK' ? '#2a78d6' : '#16171d'}" stroke-width="2"/>`;
  });
  return s + '</svg>';
}
W['lab-latches'] = el => {
  el.innerHTML = head('Simulator', 'Every latch and flip-flop', 'Pick a circuit, change its inputs and press the clock. The LEDs show Q and Q̄; the timing diagram records what happened, like a logic analyser.') +
    `<div class="row ltabs">${LATCHES.map((l, i) => `<button class="tog" data-l="${i}" aria-pressed="${i === 0}">${l.name}</button>`).join('')}</div><div class="lbody"></div>`;
  let cur = 0, st, inp, clk, hist;
  const load = i => {
    cur = i; const L = LATCHES[i]; inp = Object.fromEntries(L.ins); st = { Q: 0, Qb: 1 }; clk = 0; hist = [];
    el.querySelectorAll('[data-l]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.l === i));
    $(el, '.lbody').innerHTML = `<p class="sm" style="margin:14px 0 6px"><b style="color:var(--ink)">${L.name}</b> · chip: ${L.chip}</p><p class="sm">${L.desc}</p>
      <div class="lgrid"><div><div class="row lin"></div><div class="leds lq"></div><div class="lbad"></div></div><table class="tt">${L.tt.map((r, j) => `<tr>${r.map(c => j ? `<td>${c}</td>` : `<th>${c}</th>`).join('')}</tr>`).join('')}</table></div><div class="lw"></div>`;
    $(el, '.lin').innerHTML = L.ins.map(([k]) => `<button class="tog" data-i="${k}"></button>`).join('') + (L.clk ? `<button class="tog clk" data-c="1">CLK = <b>0</b></button><button class="tog" data-p="1">Pulse ↑↓</button>` : '');
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { inp[b.dataset.i] ^= 1; upd(false); });
    if (L.clk) { $(el, '[data-c]').onclick = () => { clk ^= 1; upd(clk === 1); }; $(el, '[data-p]').onclick = () => { clk = 1; upd(true); setTimeout(() => { clk = 0; upd(false); }, 350); }; }
    upd(false);
  };
  const upd = edge => {
    const L = LATCHES[cur]; st = L.step(inp, st, edge);
    el.querySelectorAll('[data-i]').forEach(b => { const v = inp[b.dataset.i]; b.setAttribute('aria-pressed', !!v); b.innerHTML = `${b.dataset.i} = <b>${v}</b>`; });
    if (L.clk) { const c = $(el, '[data-c]'); c.setAttribute('aria-pressed', !!clk); $(c, 'b').textContent = clk; }
    $(el, '.lq').innerHTML = led('Q', st.Q) + led('Q̄', st.Qb);
    $(el, '.lbad').innerHTML = st.bad ? '<p class="bad">⚠ Invalid: Q and Q̄ are equal. When both inputs are released together, the result is unpredictable.</p>' : '';
    hist.push({ ...inp, CLK: clk, Q: st.Q });
    $(el, '.lw').innerHTML = wave(hist, [...L.ins.map(x => x[0]), ...(L.clk ? ['CLK'] : []), 'Q']);
  };
  el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => load(+b.dataset.l));
  load(0);
};

/* ---------- adders ---------- */
W['lab-half'] = el => {
  let a = 0, b = 0, c = 0;
  el.innerHTML = head('Simulator', 'Half adder and full adder', 'A half adder adds two bits: Sum = A ⊕ B (an XOR) and Carry = A · B (an AND). A full adder also takes a carry in, so adders can be chained.') +
    `<div class="row">${tog('a', 'A', 0)}${tog('b', 'B', 0)}${tog('c', 'Carry in', 0)}</div><div class="addgrid"></div>`;
  const draw = () => {
    el.querySelectorAll('[data-k]').forEach(t => { const v = { a, b, c }[t.dataset.k]; t.setAttribute('aria-pressed', !!v); $(t, 'b').textContent = v; });
    const hs = a ^ b, hc = a & b, fs = a ^ b ^ c, fc = (a & b) | (c & (a ^ b));
    $(el, '.addgrid').innerHTML = `<div class="gcard"><div class="gtop"><b>Half adder</b><span>1 × XOR + 1 × AND</span></div><p>${a} + ${b} = ${hc}${hs} (binary) = ${a + b}</p><div class="leds">${led('Sum', hs)}${led('Carry', hc)}</div></div>
      <div class="gcard"><div class="gtop"><b>Full adder</b><span>2 half adders + OR</span></div><p>${a} + ${b} + ${c} = ${fc}${fs} (binary) = ${a + b + c}</p><div class="leds">${led('Sum', fs)}${led('Carry out', fc)}</div></div>`;
  };
  el.querySelectorAll('[data-k]').forEach(t => t.onclick = () => { ({ a: () => a ^= 1, b: () => b ^= 1, c: () => c ^= 1 })[t.dataset.k](); draw(); });
  draw();
};
W['lab-adder4'] = el => {
  const A = [0, 0, 0, 0], B = [0, 0, 0, 0]; let cin = 0;
  const bits = (n, arr) => [3, 2, 1, 0].map(i => `<button class="bit" data-r="${n}" data-i="${i}" aria-pressed="${!!arr[i]}">${arr[i]}</button>`).join('');
  el.innerHTML = head('Simulator', '4-bit ripple-carry adder (74LS283)', 'Four full adders in a row. Click the bits to set A and B; each carry ripples into the next stage. This is the 4-bit adder planned for the next part, first with a 74LS283 chip and then built from transistors.') +
    `<div class="adder4"></div>`;
  const draw = () => {
    let c = cin; const S = [], C = [];
    for (let i = 0; i < 4; i++) { S[i] = A[i] ^ B[i] ^ c; c = (A[i] & B[i]) | (c & (A[i] ^ B[i])); C[i] = c; }
    const val = arr => arr.reduce((s, v, i) => s + v * 2 ** i, 0), sum = val(S) + 16 * c;
    $(el, '.adder4').innerHTML = `<div class="arow"><span>A</span>${bits('A', A)}<em>= ${val(A)}</em></div><div class="arow"><span>B</span>${bits('B', B)}<em>= ${val(B)}</em></div>
      <div class="arow"><span>C<sub>in</sub></span><button class="bit" data-cin="1" aria-pressed="${!!cin}">${cin}</button></div>
      <div class="arow carry"><span>carry</span>${[3, 2, 1, 0].map(i => `<i class="${C[i] ? 'on' : ''}">${C[i]}</i>`).join('')}</div>
      <div class="arow sum"><span>Sum</span><b class="${c ? 'on' : ''}">${c}</b>${[3, 2, 1, 0].map(i => `<b class="${S[i] ? 'on' : ''}">${S[i]}</b>`).join('')}<em>= ${sum}${sum > 15 ? ' (overflow: carry out = 1)' : ''}</em></div>
      <p class="sm" style="margin-top:10px">${val(A)} + ${val(B)}${cin ? ' + 1' : ''} = ${sum}</p>`;
    el.querySelectorAll('.bit[data-r]').forEach(b => b.onclick = () => { const arr = b.dataset.r === 'A' ? A : B; arr[+b.dataset.i] ^= 1; draw(); });
    $(el, '[data-cin]').onclick = () => { cin ^= 1; draw(); };
  };
  draw();
};

document.querySelectorAll('.widget[data-w^="lab-"]').forEach(el => { const f = W[el.dataset.w]; if (f) f(el); });
})();
