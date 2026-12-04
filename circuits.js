// Live circuit diagrams for the lab. Every function returns an SVG string.
// Wires carrying a 1 (or current) are drawn red; 0 wires are grey.
window.CKT = (() => {
const ON = '#ef4e45', OFF = '#aab0bc', INK = '#16171d', MUTE = '#6b6f7b';
const c = v => v ? ON : OFF;
const svg = (w, h, body, label) => `<svg class="ckt" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>`;
const wire = (v, ...p) => `<polyline points="${p.map(q => q.join(',')).join(' ')}" fill="none" stroke="${c(v)}" stroke-width="${v ? 3 : 2.2}" stroke-linejoin="round" stroke-linecap="round"/>`;
const wireW = (col, w, ...p) => `<polyline points="${p.map(q => q.join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const dot = (x, y, v) => `<circle cx="${x}" cy="${y}" r="3.5" fill="${c(v)}"/>`;
const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-size="${o.s || 12}" font-family="${o.m === false ? 'Inter,sans-serif' : 'JetBrains Mono,monospace'}" text-anchor="${o.a || 'start'}" fill="${o.f || INK}" font-weight="${o.b ? 700 : 500}">${String(t).replace(/</g, '&lt;')}</text>`;
const pill = (x, y, name, v) => `<g><rect x="${x}" y="${y - 11}" width="${name.length * 8 + 34}" height="22" rx="11" fill="${v ? '#16171d' : '#fff'}" stroke="#16171d" stroke-width="1.5"/>${T(x + 10, y + 4, name + '=' + (v ? 1 : 0), { f: v ? '#fff' : INK, b: 1 })}</g>`;
const zig = (pts) => `<polyline points="${pts.map(q => q.join(',')).join(' ')}" fill="none" stroke="${INK}" stroke-width="2"/>`;
// vertical resistor between y1 and y2 at x (zigzag 36 px in the middle)
function resV(x, y1, y2, v, lab, opt = {}) {
  const m = (y1 + y2) / 2, a = m - 18, b = m + 18, p = [[x, a]];
  for (let i = 1; i <= 6; i++) p.push([x + (i % 2 ? 7 : -7), a + i * 6 - 3]);
  p.push([x, b]);
  let s = wire(v, [x, y1], [x, a]) + zig(p) + wire(v, [x, b], [x, y2]);
  if (opt.pot !== undefined) s += `<line x1="${x - 18}" y1="${b + 4}" x2="${x + 16}" y2="${a - 4}" stroke="${INK}" stroke-width="1.8"/><path d="M${x + 16} ${a - 4} l-8 1 l5 6z" fill="${INK}"/>`;
  if (lab) s += T(x + 14, m + 4, lab, { s: 11, f: MUTE });
  return s;
}
function resH(x1, x2, y, v, lab) {
  const m = (x1 + x2) / 2, a = m - 18, b = m + 18, p = [[a, y]];
  for (let i = 1; i <= 6; i++) p.push([a + i * 6 - 3, y + (i % 2 ? -7 : 7)]);
  p.push([b, y]);
  return wire(v, [x1, y], [a, y]) + zig(p) + wire(v, [b, y], [x2, y]) + (lab ? T(m, y - 12, lab, { s: 11, f: MUTE, a: 'middle' }) : '');
}
// LED pointing down: anode at y, cathode at y+32
function ledV(x, y, lit, v = lit, lab = '') {
  return (lit ? `<circle cx="${x}" cy="${y + 15}" r="17" fill="rgba(255,107,94,.28)"/>` : '') + wire(v, [x, y], [x, y + 8]) +
    `<path d="M${x - 9} ${y + 8} H${x + 9} L${x} ${y + 23} Z" fill="${lit ? '#ff6b5e' : '#fff'}" stroke="${INK}" stroke-width="2"/><line x1="${x - 9}" y1="${y + 23}" x2="${x + 9}" y2="${y + 23}" stroke="${INK}" stroke-width="2"/>` +
    `<path d="M${x + 12} ${y + 10} l8 -6 M${x + 14} ${y + 17} l8 -6" stroke="${lit ? ON : MUTE}" stroke-width="1.5"/>` + wire(v, [x, y + 23], [x, y + 32]) + (lab ? T(x + 24, y + 22, lab, { s: 11, f: MUTE }) : '');
}
const gnd = (x, y) => `<path d="M${x - 10} ${y} H${x + 10} M${x - 6} ${y + 4} H${x + 6} M${x - 2} ${y + 8} H${x + 2}" stroke="${INK}" stroke-width="2"/>`;
const vcc = (x, y) => `<path d="M${x - 10} ${y} H${x + 10}" stroke="${INK}" stroke-width="2.5"/>` + T(x, y - 5, '+5 V', { s: 11, a: 'middle', b: 1 });
// NPN: base terminal (x,y), collector (x+30,y-30), emitter (x+30,y+30)
function npn(x, y, on, name = '') {
  return `<circle cx="${x + 22}" cy="${y}" r="20" fill="${on ? 'rgba(239,78,69,.12)' : '#fff'}" stroke="${on ? ON : INK}" stroke-width="1.8"/>` +
    `<line x1="${x}" y1="${y}" x2="${x + 14}" y2="${y}" stroke="${INK}" stroke-width="2"/><line x1="${x + 14}" y1="${y - 13}" x2="${x + 14}" y2="${y + 13}" stroke="${INK}" stroke-width="3"/>` +
    `<polyline points="${x + 14},${y - 6} ${x + 30},${y - 18} ${x + 30},${y - 30}" fill="none" stroke="${INK}" stroke-width="2"/>` +
    `<polyline points="${x + 14},${y + 6} ${x + 30},${y + 18} ${x + 30},${y + 30}" fill="none" stroke="${INK}" stroke-width="2"/><path d="M${x + 30} ${y + 18} l-9 -1 l4 -6z" fill="${INK}"/>` +
    (name ? T(x + 46, y + 4, name, { s: 11, b: 1 }) : '') + T(x + 46, y + 17, on ? 'ON' : 'OFF', { s: 10, f: on ? ON : MUTE, b: 1 });
}
const cap = (x, y1, y2, v, lab, pol) => {
  const m = (y1 + y2) / 2;
  return wire(v, [x, y1], [x, m - 4]) + `<line x1="${x - 12}" y1="${m - 4}" x2="${x + 12}" y2="${m - 4}" stroke="${INK}" stroke-width="2.5"/><line x1="${x - 12}" y1="${m + 4}" x2="${x + 12}" y2="${m + 4}" stroke="${INK}" stroke-width="2.5"/>` +
    wire(v, [x, m + 4], [x, y2]) + (pol ? T(x - 20, m - 6, '+', { s: 11 }) : '') + (lab ? T(x + 16, m + 4, lab, { s: 11, f: MUTE }) : '');
};

/* ---------- logic gate symbols placed in a circuit ----------
   body spans x..x+50, inputs at (x, y-10) and (x, y+10), output returned by gout() */
function gate(type, x, y, out) {
  const inv = /^N|XNOR|NOT/.test(type) && type !== 'BUF';
  let s = '';
  if (type === 'NOT' || type === 'BUF') s = `<path d="M${x} ${y - 16} L${x} ${y + 16} L${x + 36} ${y} Z" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
  else if (/AND/.test(type)) s = `<path d="M${x} ${y - 20} H${x + 28} A20 20 0 0 1 ${x + 28} ${y + 20} H${x} Z" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
  else {
    s = `<path d="M${x - 4} ${y - 20} Q${x + 20} ${y - 20} ${x + 50} ${y} Q${x + 20} ${y + 20} ${x - 4} ${y + 20} Q${x + 8} ${y} ${x - 4} ${y - 20} Z" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
    if (/X/.test(type)) s += `<path d="M${x - 11} ${y - 20} Q${x + 1} ${y} ${x - 11} ${y + 20}" fill="none" stroke="${INK}" stroke-width="2"/>`;
  }
  const ex = (type === 'NOT' || type === 'BUF') ? x + 36 : x + 48;
  if (inv) s += `<circle cx="${ex + 5}" cy="${y}" r="4.5" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
  s += `<text x="${x + 18}" y="${y + 34}" font-size="9" font-family="JetBrains Mono,monospace" fill="${MUTE}" text-anchor="middle">${type}</text>`;
  return s + `<circle cx="${(inv ? ex + 10 : ex)}" cy="${y}" r="2.5" fill="${c(out)}"/>`;
}
const gout = (type, x) => (type === 'NOT' || type === 'BUF') ? x + 46 : /^N|XNOR/.test(type) ? x + 58 : x + 48;
const box = (x, y, w, h, title, sub) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#fff" stroke="${INK}" stroke-width="2"/>` + T(x + w / 2, y + h / 2 - 2, title, { a: 'middle', s: 12, b: 1, m: false }) + (sub ? T(x + w / 2, y + h / 2 + 14, sub, { a: 'middle', s: 10, f: MUTE }) : '');

/* ================= transistor-level gates (as built in Steps 15-19) ================= */
function inputRes(lbl, v, y, x1, xb, rlab) { return pill(4, y, lbl, v) + resH(x1, xb, y, v, rlab); }
const transistorGate = {
  NOT(a) {
    const led = !a;
    return svg(330, 230,
      vcc(200, 18) + resV(200, 18, 80, 1, '220 Ω') + dot(200, 90, 1) + wire(1, [200, 80], [200, 90]) +
      wire(led, [200, 90], [270, 90], [270, 100]) + ledV(270, 100, led, led, 'OUT LED') + wire(led, [270, 132], [270, 150]) + gnd(270, 150) +
      wire(a, [200, 90], [200, 130]) + npn(170, 160, a, 'Q1') + wire(a, [200, 190], [200, 205]) + gnd(200, 205) +
      inputRes('A', a, 160, 50, 170, '10 kΩ') + T(208, 104, 'OUT', { s: 11, b: 1 }), 'NOT gate built from one transistor');
  },
  AND(a, b) {
    const on = a && b;
    return svg(330, 270,
      vcc(200, 16) + resV(200, 16, 66, on, '220 Ω') + ledV(200, 66, on, on, 'LED') + wire(on, [200, 98], [200, 110]) +
      npn(170, 140, b, 'Q2') + wire(on, [200, 170], [200, 190]) + npn(170, 220, a, 'Q1') + wire(on, [200, 250], [200, 258]) + gnd(200, 258) +
      inputRes('B', b, 140, 50, 170, '1 kΩ') + inputRes('A', a, 220, 50, 170, '1 kΩ') +
      T(250, 186, 'series:', { s: 10, f: MUTE }) + T(250, 199, 'both must be ON', { s: 10, f: MUTE }), 'AND gate: two transistors in series');
  },
  OR(a, b) {
    const on = a || b;
    return svg(340, 250,
      vcc(170, 16) + resV(170, 16, 62, on, '220 Ω') + ledV(170, 62, on, on, 'LED') + wire(on, [170, 94], [170, 110]) + dot(170, 110, on) +
      wire(a, [170, 110], [110, 110], [110, 140]) + wire(b, [170, 110], [270, 110], [270, 140]) +
      npn(80, 170, a, 'Q1') + wire(a, [110, 200], [110, 215]) + gnd(110, 215) +
      npn(240, 170, b, 'Q2') + wire(b, [270, 200], [270, 215]) + gnd(270, 215) +
      pill(4, 140, 'A', a) + resH(26, 80, 170, a) + wire(a, [26, 151], [26, 170]) +
      pill(150, 230, 'B', b) + wire(b, [190, 219], [190, 200], [190, 170]) + resH(190, 240, 170, b) +
      T(10, 192, '1 kΩ', { s: 10, f: MUTE }) + T(198, 160, '1 kΩ', { s: 10, f: MUTE }), 'OR gate: two transistors in parallel');
  },
  NAND(a, b) {
    const both = a && b, out = !both;
    return svg(340, 270,
      vcc(200, 16) + resV(200, 16, 66, 1, '1 kΩ pull-up') + wire(1, [200, 66], [200, 80]) + dot(200, 80, 1) + T(208, 94, 'OUT', { s: 11, b: 1 }) +
      wire(out, [200, 80], [280, 80], [280, 92]) + ledV(280, 92, out, out, 'OUT') + wire(out, [280, 124], [280, 140]) + gnd(280, 140) +
      wire(both, [200, 80], [200, 110]) + npn(170, 140, b, 'Q2') + wire(both, [200, 170], [200, 190]) + npn(170, 220, a, 'Q1') + wire(both, [200, 250], [200, 258]) + gnd(200, 258) +
      inputRes('B', b, 140, 50, 170, '10 kΩ') + inputRes('A', a, 220, 50, 170, '10 kΩ'), 'NAND gate: series transistors with a pull-up');
  },
  NOR(a, b) {
    const any = a || b, out = !any;
    return svg(350, 260,
      vcc(170, 16) + resV(170, 16, 66, 1, '1 kΩ pull-up') + wire(1, [170, 66], [170, 82]) + dot(170, 82, 1) + T(178, 76, 'OUT', { s: 11, b: 1 }) +
      wire(out, [170, 82], [310, 82], [310, 92]) + ledV(310, 92, out, out, '') + wire(out, [310, 124], [310, 138]) + gnd(310, 138) +
      wire(any, [170, 82], [170, 112]) + dot(170, 112, any) + wire(a, [170, 112], [110, 112], [110, 150]) + wire(b, [170, 112], [250, 112], [250, 150]) +
      npn(80, 180, a, 'Q1') + wire(a, [110, 210], [110, 225]) + gnd(110, 225) + npn(220, 180, b, 'Q2') + wire(b, [250, 210], [250, 225]) + gnd(250, 225) +
      pill(4, 150, 'A', a) + resH(26, 80, 180, a) + wire(a, [26, 161], [26, 180]) +
      pill(130, 240, 'B', b) + wire(b, [170, 229], [170, 210], [170, 180]) + resH(170, 220, 180, b), 'NOR gate: parallel transistors with a pull-up');
  },
};

/* ================= latches and flip-flops at gate level ================= */
function crossLatch(type, x, i1, i2, top, bot, n1, n2) {
  // two gates at (x,60) and (x,140); top input external at y=50, bottom external at y=150
  const o = gout(type, x), j = o + 18;
  return gate(type, x, 60, top) + gate(type, x, 140, bot) +
    wire(top, [o, 60], [x + 150, 60]) + dot(j, 60, top) + wire(bot, [o, 140], [x + 150, 140]) + dot(j, 140, bot) +
    wire(top, [j, 60], [j, 82], [x - 22, 112], [x - 22, 130], [x, 130]) +
    wire(bot, [j, 140], [j, 118], [x - 22, 88], [x - 22, 70], [x, 70]) +
    T(x + 156, 64, n1, { b: 1 }) + T(x + 156, 144, n2, { b: 1 });
}
const latchCircuit = {
  srnor(i, s) {
    return svg(380, 200, pill(4, 50, 'R', i.R) + wire(i.R, [56, 50], [150, 50]) + pill(4, 150, 'S', i.S) + wire(i.S, [56, 150], [150, 150]) +
      crossLatch('NOR', 150, 0, 0, s.Q, s.Qb, 'Q', 'Q̄'), 'SR latch from two cross-coupled NOR gates');
  },
  srnand(i, s) {
    return svg(380, 200, pill(4, 50, 'S̄', i['S̄']) + wire(i['S̄'], [56, 50], [150, 50]) + pill(4, 150, 'R̄', i['R̄']) + wire(i['R̄'], [56, 150], [150, 150]) +
      crossLatch('NAND', 150, 0, 0, s.Q, s.Qb, 'Q', 'Q̄'), 'S̄R̄ latch from two cross-coupled NAND gates');
  },
  gsr(i, s) {
    const sb = !(i.S && i.EN), rb = !(i.R && i.EN);
    return svg(470, 220, pill(4, 40, 'S', i.S) + wire(i.S, [56, 40], [110, 40]) + pill(4, 160, 'R', i.R) + wire(i.R, [56, 160], [110, 160]) +
      pill(4, 100, 'EN', i.EN) + wire(i.EN, [62, 100], [85, 100], [85, 60], [110, 60]) + wire(i.EN, [85, 100], [85, 140], [110, 140]) + dot(85, 100, i.EN) +
      gate('NAND', 110, 50, sb) + gate('NAND', 110, 150, rb) +
      wire(sb, [168, 50], [240, 50]) + wire(rb, [168, 150], [240, 150]) + T(176, 44, 'S̄', { s: 11, f: MUTE }) + T(176, 166, 'R̄', { s: 11, f: MUTE }) +
      crossLatch('NAND', 240, 0, 0, s.Q, s.Qb, 'Q', 'Q̄'), 'Gated SR latch: two input NAND gates and a NAND latch');
  },
  dlatch(i, s) {
    const sb = !(i.D && i.EN), rb = !(!i.D && i.EN);
    return svg(490, 220, pill(4, 40, 'D', i.D) + wire(i.D, [56, 40], [130, 40]) + dot(70, 40, i.D) + wire(i.D, [70, 40], [70, 175], [80, 175]) +
      gate('NOT', 80, 175, !i.D) + wire(!i.D, [126, 175], [130, 175], [130, 160]) +
      pill(4, 100, 'EN', i.EN) + wire(i.EN, [62, 100], [105, 100], [105, 60], [130, 60]) + wire(i.EN, [105, 100], [105, 140], [130, 140]) + dot(105, 100, i.EN) +
      gate('NAND', 130, 50, sb) + gate('NAND', 130, 150, rb) +
      wire(sb, [188, 50], [260, 50]) + wire(rb, [188, 150], [260, 150]) +
      crossLatch('NAND', 260, 0, 0, s.Q, s.Qb, 'Q', 'Q̄'), 'Gated D latch: SR latch with an inverter so S and R are never both 1');
  },
  dff(i, s, x) {
    const clk = x.clk, mEN = !clk;
    return svg(500, 210, pill(4, 60, 'D', i.D) + wire(i.D, [46, 60], [120, 60]) +
      pill(4, 150, 'CLK', clk) + wire(clk, [62, 150], [320, 150], [320, 110]) + dot(80, 150, clk) + wire(clk, [80, 150], [80, 130], [92, 130]) +
      gate('NOT', 92, 130, mEN) + wire(mEN, [138, 130], [160, 130], [160, 110]) +
      box(120, 40, 120, 70, 'D latch', 'master') + T(152, 104, 'EN', { s: 9, f: MUTE }) + T(124, 64, 'D', { s: 9, f: MUTE }) +
      wire(x.m, [240, 60], [280, 60]) + T(244, 52, 'Qm=' + (x.m ? 1 : 0), { s: 10, f: x.m ? ON : MUTE, b: 1 }) +
      box(280, 40, 120, 70, 'D latch', 'slave') + T(312, 104, 'EN', { s: 9, f: MUTE }) +
      wire(s.Q, [400, 60], [460, 60]) + T(466, 64, 'Q', { b: 1 }) + wire(s.Qb, [400, 90], [460, 90]) + T(466, 94, 'Q̄', { b: 1 }) +
      T(10, 186, 'CLK = 0: the master copies D, the slave holds.', { s: 10, f: MUTE }) + T(10, 202, 'CLK rises: the master freezes and the slave copies it, so Q changes only on the edge.', { s: 10, f: MUTE }),
      'Edge-triggered D flip-flop built from two D latches, master and slave');
  },
  jk(i, s, x) {
    const nk = !i.K, a1 = i.J && s.Qb, a2 = nk && s.Q, d = a1 || a2;
    return svg(520, 220, pill(4, 40, 'J', i.J) + wire(i.J, [56, 40], [140, 40]) + T(100, 74, 'Q̄', { s: 11, f: MUTE }) + wire(s.Qb, [90, 60], [140, 60]) +
      pill(4, 130, 'K', i.K) + wire(i.K, [56, 130], [70, 130]) + gate('NOT', 70, 130, nk) + wire(nk, [116, 130], [140, 130]) +
      T(100, 162, 'Q', { s: 11, f: MUTE }) + wire(s.Q, [90, 150], [140, 150]) +
      gate('AND', 140, 50, a1) + gate('AND', 140, 140, a2) + wire(a1, [188, 50], [205, 50], [205, 85], [225, 85]) + wire(a2, [188, 140], [205, 140], [205, 105], [225, 105]) +
      gate('OR', 225, 95, d) + wire(d, [273, 95], [320, 95]) + T(282, 88, 'D=' + (d ? 1 : 0), { s: 10, f: d ? ON : MUTE, b: 1 }) +
      box(320, 70, 110, 80, 'D flip-flop', '74LS74') + pill(300, 190, 'CLK', x.clk) + wire(x.clk, [350, 179], [350, 150]) +
      wire(s.Q, [430, 90], [480, 90]) + T(486, 94, 'Q', { b: 1 }) + wire(s.Qb, [430, 130], [480, 130]) + T(486, 134, 'Q̄', { b: 1 }) +
      T(10, 212, 'D = J·Q̄ + K̄·Q  (the Q and Q̄ labels are fed back from the outputs)', { s: 10, f: MUTE }), 'JK flip-flop built from a D flip-flop and gates');
  },
  tff(i, s, x) {
    const d = i.T ^ s.Q;
    return svg(470, 190, pill(4, 50, 'T', i.T) + wire(i.T, [56, 50], [150, 50]) + T(100, 84, 'Q', { s: 11, f: MUTE }) + wire(s.Q, [90, 70], [150, 70]) +
      gate('XOR', 150, 60, d) + wire(d, [198, 60], [260, 60]) + T(212, 54, 'D=' + d, { s: 10, f: d ? ON : MUTE, b: 1 }) +
      box(260, 35, 110, 80, 'D flip-flop', '74LS74') + pill(240, 160, 'CLK', x.clk) + wire(x.clk, [290, 149], [290, 115]) +
      wire(s.Q, [370, 55], [420, 55]) + T(426, 59, 'Q', { b: 1 }) + wire(s.Qb, [370, 95], [420, 95]) + T(426, 99, 'Q̄', { b: 1 }) +
      T(10, 184, 'D = T ⊕ Q: with T = 1 the flip-flop loads the opposite of Q every clock', { s: 10, f: MUTE }), 'T flip-flop built from an XOR gate and a D flip-flop');
  },
};

/* ================= potentiometer circuits ================= */
function c555(o) {
  const ledOn = o.led;
  return svg(440, 270,
    `<line x1="60" y1="30" x2="300" y2="30" stroke="${INK}" stroke-width="2.5"/>` + T(60, 22, '+5 V', { s: 11, b: 1 }) +
    `<line x1="60" y1="248" x2="380" y2="248" stroke="${INK}" stroke-width="2.5"/>` + gnd(220, 252) +
    resV(110, 30, 85, 1, 'R1 1 kΩ') + dot(110, 85, 1) + wire(1, [110, 85], [180, 85]) +
    resV(110, 85, 135, 1, 'R2a 1 kΩ') + resV(110, 135, 192, 1, 'pot ' + o.pot, { pot: 1 }) + dot(110, 192, 1) +
    cap(110, 192, 248, 1, 'C1 ' + o.c, 1) + wire(1, [110, 192], [150, 192], [150, 140], [180, 140]) + dot(150, 165, 1) + wire(1, [150, 165], [180, 165]) +
    `<rect x="180" y="65" width="100" height="125" rx="6" fill="#1d1f27"/>` + T(230, 132, 'NE555', { a: 'middle', f: '#fff', b: 1 }) +
    [['8', 255, 65, 'V'], ['4', 205, 65, 'R']].map(([n, x, y]) => wire(1, [x, y], [x, 30]) + T(x + 4, y + 14, n, { s: 9, f: '#c9cad3' })).join('') +
    T(184, 89, '7', { s: 9, f: '#c9cad3' }) + T(184, 144, '6', { s: 9, f: '#c9cad3' }) + T(184, 169, '2', { s: 9, f: '#c9cad3' }) +
    T(270, 134, '3', { s: 9, f: '#c9cad3' }) + T(212, 186, '1', { s: 9, f: '#c9cad3' }) + T(252, 186, '5', { s: 9, f: '#c9cad3' }) +
    wire(1, [215, 190], [215, 248]) + cap(255, 190, 248, 1, 'C2 0.01 µF') +
    wire(ledOn, [280, 130], [350, 130]) + resV(350, 130, 175, ledOn, '220 Ω') + ledV(350, 175, ledOn, ledOn) + wire(ledOn, [350, 207], [350, 248]) +
    T(300, 122, 'CLK', { s: 11, b: 1, f: ledOn ? ON : INK }) + T(300, 96, o.f, { s: 12, b: 1, f: ON }),
    'Astable 555 circuit with a potentiometer setting the speed');
}
function cTransistorPot(o) {
  const wb = 1.5 + 5 * Math.min(1, o.ib / 4e-4), wc = 1.5 + 5 * Math.min(1, o.ic / 0.0127), cb = o.ib > 1e-7 ? ON : OFF, cc = o.ic > 1e-5 ? ON : OFF;
  return svg(400, 250,
    `<line x1="40" y1="24" x2="300" y2="24" stroke="${INK}" stroke-width="2.5"/>` + T(40, 16, '+5 V', { s: 11, b: 1 }) +
    resV(70, 24, 100, o.ib > 1e-7, 'pot ' + o.rp, { pot: 1 }) + wireW(cb, wb, [70, 100], [70, 160], [85, 160]) + resH(85, 175, 160, o.ib > 1e-7, '1 kΩ') + wireW(cb, wb, [175, 160], [200, 160]) +
    T(120, 186, 'I_B = ' + o.ibs, { s: 11, b: 1, f: cb }) +
    resV(230, 24, 72, o.ic > 1e-5, '220 Ω') + ledV(230, 72, o.ic > 1e-5, o.ic > 1e-5) + wireW(cc, wc, [230, 104], [230, 130]) +
    npn(200, 160, o.region !== 'Cut-off', 'BC547') + wireW(cc, wc, [230, 190], [230, 212]) + gnd(230, 212) +
    T(300, 100, 'I_C = ' + o.ics, { s: 11, b: 1, f: cc }) + T(300, 116, o.region, { s: 11, f: MUTE }) +
    T(10, 244, 'Wire thickness shows how much current flows.', { s: 10, f: MUTE }), 'Transistor switch with a potentiometer in the base circuit');
}
function cLedPot(o) {
  const w = 1.5 + 5 * Math.min(1, o.i / 0.0136);
  return svg(420, 150, vcc(20, 50) + wireW(ON, w, [20, 50], [20, 70], [40, 70]) + resH(40, 120, 70, 1, '220 Ω') +
    `<line x1="120" y1="70" x2="130" y2="70" stroke="${ON}" stroke-width="${w}"/>` + resH(130, 230, 70, 1, 'pot ' + o.rp) + `<line x1="162" y1="86" x2="200" y2="54" stroke="${INK}" stroke-width="1.8"/><path d="M200 54 l-8 1 l4 6z" fill="${INK}"/>` +
    wireW(ON, w, [230, 70], [300, 70], [300, 80]) + ledV(300, 80, 1, 1, 'red LED') + wireW(ON, w, [300, 112], [300, 128]) + gnd(300, 128) +
    T(20, 140, 'I = 3 V ÷ ' + o.rt + ' = ' + o.is, { s: 11, b: 1, f: ON }), 'LED with a fixed 220 ohm resistor and a potentiometer in series');
}
function cDivider(o) {
  const y = 30 + (1 - o.x) * 120, z = [[90, 30]];
  for (let i = 1; i <= 20; i++) z.push([90 + (i % 2 ? 8 : -8), 30 + i * 6 - 3]);
  z.push([90, 150]);
  return svg(380, 200, vcc(90, 14) + wire(1, [90, 14], [90, 30]) + zig(z) + wire(0, [90, 150], [90, 180]) + gnd(90, 180) +
    `<line x1="104" y1="${y}" x2="200" y2="${y}" stroke="${ON}" stroke-width="3"/><path d="M99 ${y} l10 -6 v12z" fill="${INK}"/>` +
    wire(1, [200, y], [200, 60], [250, 60], [250, 78]) + `<circle cx="250" cy="100" r="22" fill="#fff" stroke="${INK}" stroke-width="2"/>` + T(250, 105, 'V', { a: 'middle', b: 1 }) +
    wire(0, [250, 122], [250, 180], [90, 180]) + T(282, 104, o.v + ' V', { b: 1, f: ON, s: 14 }) + T(14, 92, '10 kΩ', { s: 11, f: MUTE }) + T(14, 106, 'pot', { s: 11, f: MUTE }) +
    T(108, y - 8, 'wiper', { s: 10, f: MUTE }), 'Potentiometer wired as a voltage divider');
}

/* ================= adders ================= */
function halfAdder(a, b) {
  const s = a ^ b, cy = a & b;
  return svg(330, 190, pill(4, 40, 'A', a) + wire(a, [56, 40], [130, 40]) + dot(80, 40, a) + wire(a, [80, 40], [80, 120], [130, 120]) +
    pill(4, 70, 'B', b) + wire(b, [56, 70], [100, 70], [100, 60], [130, 60]) + dot(100, 70, b) + wire(b, [100, 70], [100, 140], [130, 140]) +
    gate('XOR', 130, 50, s) + gate('AND', 130, 130, cy) + wire(s, [178, 50], [260, 50]) + T(266, 54, 'Sum = ' + s, { b: 1, f: s ? ON : INK }) +
    wire(cy, [178, 130], [260, 130]) + T(266, 134, 'Carry = ' + cy, { b: 1, f: cy ? ON : INK }), 'Half adder: an XOR gate and an AND gate');
}
function fullAdder(a, b, ci) {
  const x1 = a ^ b, s = x1 ^ ci, a1 = a & b, a2 = x1 & ci, co = a1 | a2;
  return svg(470, 230, pill(4, 30, 'A', a) + wire(a, [56, 30], [110, 30]) + dot(70, 30, a) + wire(a, [70, 30], [70, 180], [250, 180]) +
    pill(4, 60, 'B', b) + wire(b, [56, 60], [90, 60], [90, 50], [110, 50]) + dot(90, 60, b) + wire(b, [90, 60], [90, 200], [250, 200]) +
    pill(4, 110, 'Cin', ci) + wire(ci, [70, 110], [215, 110], [215, 70], [250, 70]) + dot(215, 110, ci) + wire(ci, [215, 110], [215, 140], [250, 140]) +
    gate('XOR', 110, 40, x1) + wire(x1, [158, 40], [195, 40], [195, 50], [250, 50]) + dot(195, 50, x1) + wire(x1, [195, 50], [195, 120], [250, 120]) +
    gate('XOR', 250, 60, s) + wire(s, [298, 60], [400, 60]) + T(406, 64, 'S=' + s, { b: 1, f: s ? ON : INK }) +
    gate('AND', 250, 130, a2) + gate('AND', 250, 190, a1) +
    wire(a2, [298, 130], [320, 130], [320, 150], [335, 150]) + wire(a1, [298, 190], [320, 190], [320, 170], [335, 170]) +
    gate('OR', 335, 160, co) + wire(co, [383, 160], [400, 160]) + T(406, 164, 'Cout=' + co, { b: 1, f: co ? ON : INK }), 'Full adder: two XOR, two AND and one OR gate');
}
function adder4(A, B, cin, S, C) {
  let s = '';
  for (let i = 0; i < 4; i++) {
    const x = 410 - i * 125;
    s += box(x, 60, 90, 60, 'Full adder', 'bit ' + i) + wire(A[i], [x + 25, 28], [x + 25, 60]) + wire(B[i], [x + 65, 28], [x + 65, 60]) +
      T(x + 25, 22, 'A' + i + '=' + A[i], { s: 10, a: 'middle', f: A[i] ? ON : MUTE, b: 1 }) + T(x + 65, 22, 'B' + i + '=' + B[i], { s: 10, a: 'middle', f: B[i] ? ON : MUTE, b: 1 }) +
      wire(S[i], [x + 45, 120], [x + 45, 150]) + T(x + 45, 166, 'S' + i + '=' + S[i], { s: 11, a: 'middle', f: S[i] ? ON : INK, b: 1 });
    const cinv = i ? C[i - 1] : cin;
    s += wire(cinv, [x + (i ? 125 : 140), 90], [x + 90, 90]);
    if (i === 0) s += T(x + 96, 82, 'Cin=' + cin, { s: 10, f: cin ? ON : MUTE, b: 1 });
    else s += T(x + 107, 82, 'C' + (i - 1), { s: 9, a: 'middle', f: cinv ? ON : MUTE, b: 1 });
  }
  s += wire(C[3], [35, 90], [10, 90]) + T(8, 80, 'Cout=' + C[3], { s: 10, f: C[3] ? ON : MUTE, b: 1 });
  return svg(560, 180, s, '4-bit ripple-carry adder made of four full adders');
}

/* full transistor-level 2-to-1 multiplexer: one NOT + three NANDs (7 transistors), every wire drawn */
function muxTransistor(d0, d1, sv) {
  const ns = +!sv, n1 = +!(d0 && ns), n2 = +!(d1 && sv), y = +!(n1 && n2);
  const stage = (bx, top, bot, out, title) => { // NAND with base inputs at (bx,130) and (bx,190); collector column x = bx+30
    const cx = bx + 30, onT = !!top, onB = !!bot, flow = onT && onB;
    return T(cx, 14, title, { s: 10, a: 'middle', b: 1, m: false }) + resV(cx, 24, 84, 1, '1 kΩ') + wire(out, [cx, 84], [cx, 100]) + dot(cx, 92, out) +
      npn(bx, 130, onT) + wire(flow, [cx, 160], [cx, 160]) + npn(bx, 190, onB) + wire(flow, [cx, 220], [cx, 232]) + gnd(cx, 232);
  };
  let s = `<line x1="10" y1="24" x2="860" y2="24" stroke="${INK}" stroke-width="2.5"/>` + T(14, 18, '+5 V', { s: 10, b: 1 });
  // NOT stage
  s += T(130, 14, 'NOT → S̄', { s: 10, a: 'middle', b: 1, m: false }) + resV(130, 24, 84, 1, '1 kΩ') + wire(ns, [130, 84], [130, 100]) + dot(130, 92, ns) +
    pill(4, 130, 'S', sv) + resH(46, 100, 130, sv) + npn(100, 130, !!sv) + wire(0, [130, 160], [130, 172]) + gnd(130, 172);
  // NAND 1: D0 and S̄  → n1
  s += stage(310, d0, ns, n1, 'NAND → n1') + pill(196, 130, 'D0', d0) + resH(246, 310, 130, d0) + wire(ns, [130, 92], [170, 92], [170, 190]) + resH(170, 310, 190, ns) + T(176, 184, 'S̄', { s: 10, b: 1, f: ns ? ON : MUTE });
  // NAND 2: D1 and S → n2
  s += stage(520, d1, sv, n2, 'NAND → n2') + pill(410, 130, 'D1', d1) + resH(460, 520, 130, d1) + pill(410, 190, 'S', sv) + resH(452, 520, 190, sv);
  // NAND 3: n1 and n2 → Y
  s += stage(740, n2, n1, y, 'NAND → Y') + wire(n2, [550, 92], [600, 92], [600, 130]) + resH(600, 740, 130, n2) + T(604, 122, 'n2', { s: 10, b: 1, f: n2 ? ON : MUTE }) +
    wire(n1, [340, 92], [380, 92], [380, 262], [660, 262], [660, 190]) + resH(660, 740, 190, n1) + T(666, 184, 'n1', { s: 10, b: 1, f: n1 ? ON : MUTE }) +
    wire(y, [770, 92], [820, 92]) + T(826, 96, 'Y = ' + y, { b: 1, f: y ? ON : INK });
  return svg(880, 280, s, '2-to-1 multiplexer built from seven transistors');
}

function legend() {
  const it = (g, t) => `<div class="lgi"><svg viewBox="0 0 70 50">${g}</svg><span>${t}</span></div>`;
  return [
    it(wire(1, [5, 25], [65, 25]), 'Red wire: carries a 1 (about 5 V) or current is flowing'),
    it(wire(0, [5, 25], [65, 25]), 'Grey wire: a 0 (about 0 V), no current'),
    it(vcc(35, 30), 'Battery + side, the 5 V supply rail'),
    it(gnd(35, 20), 'Ground, the 0 V return path'),
    it(resH(2, 68, 28, 0), 'Resistor: limits how much current flows'),
    it(resH(2, 68, 28, 0) + '<line x1="20" y1="42" x2="50" y2="14" stroke="#16171d" stroke-width="1.8"/>', 'Potentiometer: a resistor you can turn'),
    it(`<g transform="translate(35 4)">${ledV(0, 6, 1)}</g>`, 'LED: lights when current flows in the arrow direction'),
    it(cap(35, 6, 46, 0), 'Capacitor: stores charge like a tiny bucket'),
    it(`<g transform="translate(8 0)">${npn(0, 25, 1)}</g>`.replace(/<text[^>]*>ON<\/text>/, ''), 'NPN transistor: a switch worked by a small base current'),
    it(`<g transform="translate(10 0)">${gate('AND', 4, 25, 0)}</g>`.replace(/<text[^]*?<\/text>/, ''), 'Logic gate symbol (this one is AND)'),
    it(dot(35, 25, 1) + wire(1, [5, 25], [65, 25]) + wire(1, [35, 25], [35, 45]), 'Dot: wires joined. Crossing without a dot: not joined'),
  ].join('');
}

return { h: { svg, wire, wireW, dot, T, pill, gate, gout, box, npn, resH, resV, gnd, vcc, ON, OFF, INK, MUTE }, muxTransistor, legend, transistorGate, latchCircuit, c555, cTransistorPot, cLedPot, cDivider, halfAdder, fullAdder, adder4 };
})();
