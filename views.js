// Three views of every module: Logic diagram | IC (chip pinout and wiring) | Transistor circuit.
// The IC and transistor views are live: pins and wires turn red when they carry a 1.
window.VIEWS = (() => {
const ON = '#ef4e45', OFF = '#aab0bc', INK = '#16171d', MUTE = '#6b6f7b';
const c = v => v === undefined ? INK : v ? ON : OFF;
const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-size="${o.s || 11}" font-family="JetBrains Mono,monospace" text-anchor="${o.a || 'start'}" fill="${o.f || INK}" font-weight="${o.b ? 700 : 500}">${String(t).replace(/</g, '&lt;')}</text>`;
const ln = (v, ...p) => `<polyline points="${p.map(q => q.join(',')).join(' ')}" fill="none" stroke="${c(v)}" stroke-width="${v ? 2.6 : 2}" stroke-linejoin="round"/>`;
const b = v => v ? 1 : 0;

/* ================= IC view: DIP chip with live pins ================= */
const P14 = (n) => n; // marker
const PIN = {
  '74LS00': ['1A', '1B', '1Y', '2A', '2B', '2Y', 'GND', '3Y', '3A', '3B', '4Y', '4A', '4B', 'VCC'],
  '74LS08': ['1A', '1B', '1Y', '2A', '2B', '2Y', 'GND', '3Y', '3A', '3B', '4Y', '4A', '4B', 'VCC'],
  '74LS32': ['1A', '1B', '1Y', '2A', '2B', '2Y', 'GND', '3Y', '3A', '3B', '4Y', '4A', '4B', 'VCC'],
  '74LS86': ['1A', '1B', '1Y', '2A', '2B', '2Y', 'GND', '3Y', '3A', '3B', '4Y', '4A', '4B', 'VCC'],
  '74LS02': ['1Y', '1A', '1B', '2Y', '2A', '2B', 'GND', '3A', '3B', '3Y', '4A', '4B', '4Y', 'VCC'],
  '74LS266': ['1A', '1B', '1Y', '2Y', '2A', '2B', 'GND', '3A', '3B', '3Y', '4Y', '4A', '4B', 'VCC'],
  '74LS04': ['1A', '1Y', '2A', '2Y', '3A', '3Y', 'GND', '4Y', '4A', '5Y', '5A', '6Y', '6A', 'VCC'],
  '74LS74': ['1CLR̅', '1D', '1CLK', '1PRE̅', '1Q', '1Q̅', 'GND', '2Q̅', '2Q', '2PRE̅', '2CLK', '2D', '2CLR̅', 'VCC'],
  '74LS75': ['1Q̅', '1D', '2D', '3-4C', 'VCC', '3D', '4D', '4Q̅', '4Q', '3Q', '3Q̅', 'GND', '1-2C', '2Q̅', '2Q', '1Q'],
  '74LS76': ['1CLK', '1PRE̅', '1CLR̅', '1J', 'VCC', '2CLK', '2PRE̅', '2CLR̅', '2J', '2Q̅', '2Q', '2K', 'GND', '1Q̅', '1Q', '1K'],
  '74LS283': ['S2', 'B2', 'A2', 'S1', 'A1', 'B1', 'C0', 'GND', 'C4', 'S4', 'B4', 'A4', 'S3', 'A3', 'B3', 'VCC'],
  '74LS157': ['S', '1A', '1B', '1Y', '2A', '2B', '2Y', 'GND', '3Y', '3B', '3A', '4Y', '4B', '4A', 'G̅', 'VCC'],
  '74LS153': ['1G̅', 'B', '1C3', '1C2', '1C1', '1C0', '1Y', 'GND', '2Y', '2C0', '2C1', '2C2', '2C3', 'A', '2G̅', 'VCC'],
  '74LS139': ['1G̅', '1A', '1B', '1Y̅0', '1Y̅1', '1Y̅2', '1Y̅3', 'GND', '2Y̅3', '2Y̅2', '2Y̅1', '2Y̅0', '2B', '2A', '2G̅', 'VCC'],
  '74LS85': ['B3', 'A<Bin', 'A=Bin', 'A>Bin', 'A>Bout', 'A=Bout', 'A<Bout', 'GND', 'B0', 'A0', 'B1', 'A1', 'A2', 'B2', 'A3', 'VCC'],
  '74LS151': ['D3', 'D2', 'D1', 'D0', 'Y', 'W(Y̅)', 'G̅', 'GND', 'C', 'B', 'A', 'D7', 'D6', 'D5', 'D4', 'VCC'],
  '74LS194': ['CLR̅', 'SR ser', 'A', 'B', 'C', 'D', 'SL ser', 'GND', 'S0', 'S1', 'CLK', 'QD', 'QC', 'QB', 'QA', 'VCC'],
  '74LS173': ['M', 'N', '1Q', '2Q', '3Q', '4Q', 'CLK', 'GND', 'G̅1', 'G̅2', '4D', '3D', '2D', '1D', 'CLR', 'VCC'],
};
const DESC = {
  '74LS00': 'quad 2-input NAND', '74LS08': 'quad 2-input AND', '74LS32': 'quad 2-input OR', '74LS86': 'quad 2-input XOR', '74LS02': 'quad 2-input NOR', '74LS266': 'quad XNOR (open collector)',
  '74LS04': 'hex inverter', '74LS74': 'dual D flip-flop, rising edge', '74LS75': '4-bit transparent D latch', '74LS76': 'dual JK flip-flop, falling edge', '74LS283': '4-bit binary full adder',
  '74LS157': 'quad 2-to-1 multiplexer', '74LS153': 'dual 4-to-1 multiplexer', '74LS139': 'dual 2-to-4 decoder, active-low outputs', '74LS85': '4-bit magnitude comparator', '74LS151': '8-to-1 multiplexer', '74LS173': '4-bit D register, tri-state', '74LS194': '4-bit bidirectional shift register',
};
// nets: { pin: [label, value] }  value: 0/1, or undefined for "not used / fixed"
function chip(part, nets = {}, note = '') {
  const pins = PIN[part], n = pins.length, half = n / 2, sp = 24, top = 40, h = half * sp + 16, cx = 150, w = 120;
  let s = `<rect x="${cx}" y="${top}" width="${w}" height="${h}" rx="6" fill="#1d1f27"/><path d="M${cx + w / 2 - 12} ${top} a12 12 0 0 0 24 0" fill="#fff"/>` +
    T(cx + w / 2, top + h / 2 - 4, part, { a: 'middle', f: '#fff', b: 1, s: 12 }) + `<circle cx="${cx + 12}" cy="${top + 12}" r="3" fill="#888"/>`;
  pins.forEach((nm, i) => {
    const left = i < half, k = left ? i : n - 1 - i, y = top + 16 + k * sp, num = i + 1;
    const net = nets[num] || (nm === 'VCC' ? ['+5 V', 1] : nm === 'GND' ? ['0 V', 0] : null), v = net ? net[1] : undefined, used = !!net;
    const px = left ? cx - 16 : cx + w, col = used ? c(v) : '#c9cad3';
    s += `<rect x="${px}" y="${y - 5}" width="16" height="10" fill="${used ? col : '#d9dae0'}"/>` + T(left ? cx + 6 : cx + w - 6, y + 4, nm, { s: 9, a: left ? 'start' : 'end', f: '#c9cad3' }) +
      T(left ? px - 3 : px + 19, y - 7, num, { s: 8, a: left ? 'end' : 'start', f: MUTE });
    if (used) {
      const lx = left ? cx - 16 : cx + w + 16, ex = left ? 30 : 390;
      s += ln(v, [lx, y], [left ? 112 : 308, y]) + T(left ? 108 : 312, y + 4, net[0] + (v === undefined ? '' : ' = ' + b(v)), { s: 10, a: left ? 'end' : 'start', b: 1, f: v === undefined ? INK : v ? ON : MUTE });
    }
  });
  const H = top + h + 30;
  return `<figure class="icfig"><svg class="ckt" viewBox="0 0 420 ${H}" role="img" aria-label="${part} pinout">${T(210, 16, part + ' · ' + DESC[part], { a: 'middle', b: 1, s: 12 })}${T(210, 30, 'top view, notch up · pin 1 at the dot', { a: 'middle', s: 9, f: MUTE })}${s}</svg>${note ? `<figcaption>${note}</figcaption>` : ''}</figure>`;
}

/* ================= Transistor view: RTL cells (one per gate) ================= */
function npn(x, y, on) { // base (x,y), C (x+30,y-30), E (x+30,y+30)
  return `<circle cx="${x + 22}" cy="${y}" r="19" fill="${on ? 'rgba(239,78,69,.12)' : '#fff'}" stroke="${on ? ON : INK}" stroke-width="1.6"/>` +
    `<line x1="${x}" y1="${y}" x2="${x + 14}" y2="${y}" stroke="${INK}" stroke-width="2"/><line x1="${x + 14}" y1="${y - 12}" x2="${x + 14}" y2="${y + 12}" stroke="${INK}" stroke-width="3"/>` +
    `<polyline points="${x + 14},${y - 6} ${x + 30},${y - 18} ${x + 30},${y - 30}" fill="none" stroke="${INK}" stroke-width="2"/><polyline points="${x + 14},${y + 6} ${x + 30},${y + 18} ${x + 30},${y + 30}" fill="none" stroke="${INK}" stroke-width="2"/><path d="M${x + 30} ${y + 18} l-9 -1 l4 -6z" fill="${INK}"/>` +
    T(x + 44, y + 4, on ? 'ON' : 'OFF', { s: 9, b: 1, f: on ? ON : MUTE });
}
const rbox = (x1, x2, y, v, lab) => ln(v, [x1, y], [x2, y]) + `<rect x="${(x1 + x2) / 2 - 10}" y="${y - 5}" width="20" height="10" fill="#fff" stroke="${INK}" stroke-width="1.6"/>` + (lab ? T((x1 + x2) / 2, y - 8, lab, { s: 8, a: 'middle', f: MUTE }) : '');
const rboxV = (x, y1, y2, v, lab) => ln(v, [x, y1], [x, y2]) + `<rect x="${x - 5}" y="${(y1 + y2) / 2 - 10}" width="10" height="20" fill="#fff" stroke="${INK}" stroke-width="1.6"/>` + (lab ? T(x + 9, (y1 + y2) / 2 + 3, lab, { s: 8, f: MUTE }) : '');
const gnd = (x, y) => `<path d="M${x - 8} ${y} H${x + 8} M${x - 5} ${y + 3} H${x + 5} M${x - 2} ${y + 6} H${x + 2}" stroke="${INK}" stroke-width="2"/>`;
const vcc = (x, y) => `<path d="M${x - 9} ${y} H${x + 9}" stroke="${INK}" stroke-width="2.5"/>` + T(x, y - 4, '+5 V', { s: 8, a: 'middle', b: 1 });
const netIn = (x, y, name, v) => `<rect x="${x}" y="${y - 9}" width="${Math.max(22, name.length * 7 + 10)}" height="18" rx="4" fill="${v ? '#16171d' : '#fff'}" stroke="#16171d"/>` + T(x + 5, y + 4, name, { s: 10, b: 1, f: v ? '#fff' : INK });
// type: NOT | NAND | NOR ; ins: [[name,v],..] ; out: [name,v]
function cell(type, ins, out, title) {
  const [on, ov] = [ins.map(i => !!i[1]), out[1]];
  let s = '', W = 200, H;
  if (type === 'NOT' || type === 'NAND') {
    H = type === 'NOT' ? 160 : 216;
    s += vcc(110, 22) + rboxV(110, 22, 56, 1, '1k') + ln(ov, [110, 56], [110, 66]) + `<circle cx="110" cy="66" r="3" fill="${c(ov)}"/>` + ln(ov, [110, 66], [170, 66]) + netIn(150, 82, out[0], ov) +
      ln(ov, [110, 66], [110, 70]) + npn(80, 100, on[0]) + netIn(2, 100, ins[0][0], ins[0][1]) + rbox(38, 80, 100, ins[0][1], '10k');
    if (type === 'NOT') s += ln(on[0] && ov === 0 ? 1 : 0, [110, 130], [110, 142]) + gnd(110, 142);
    else s += npn(80, 160, on[1]) + netIn(2, 160, ins[1][0], ins[1][1]) + rbox(38, 80, 160, ins[1][1], '10k') + gnd(110, 196) + ln(0, [110, 190], [110, 196]);
  } else { // NOR: parallel
    H = 196; W = 220;
    s += vcc(115, 22) + rboxV(115, 22, 56, 1, '1k') + ln(ov, [115, 56], [115, 66]) + `<circle cx="115" cy="66" r="3" fill="${c(ov)}"/>` + ln(ov, [115, 66], [195, 66]) + netIn(170, 50, out[0], ov) +
      ln(ov, [70, 70], [70, 66], [150, 66], [150, 70]) + npn(40, 100, on[0]) + npn(120, 100, on[1]) +
      netIn(2, 100, ins[0][0], ins[0][1]) + rbox(24, 40, 100, ins[0][1]) + ln(ins[1][1], [104, 100], [120, 100]) + ln(ins[1][1], [104, 100], [104, 160]) + netIn(90, 172, ins[1][0], ins[1][1]) +
      ln(0, [70, 130], [70, 146]) + gnd(70, 146) + ln(0, [150, 130], [150, 146]) + gnd(150, 146);
  }
  return `<figure class="trcell"><figcaption><b>${title || type}</b> <span>${type} · ${type === 'NOT' ? 1 : 2} transistor${type === 'NOT' ? '' : 's'}</span></figcaption><svg class="ckt" viewBox="0 0 ${W} ${H}" role="img" aria-label="${type} gate made of transistors">${s}</svg></figure>`;
}
const N = (x, y) => b(!(x && y)), R = (x, y) => b(!(x || y)), I = x => b(!x);
function cells(list) { // list of [type, ins, out, title]
  const tc = list.reduce((n, l) => n + (l[0] === 'NOT' ? 1 : 2), 0);
  return `<p class="sm trsum"><b>${list.length} gates = ${tc} transistors</b> (plus their resistors). Each box is one gate built exactly like Steps 15–19. Signals between boxes are joined by name: every label with the same name is the same wire.</p><div class="trgrid">${list.map(l => cell(...l)).join('')}</div>`;
}

/* ================= module descriptions ================= */
const mod = {};
mod.gate = (t, a, bb) => {
  const chipOf = { NOT: '74LS04', AND: '74LS08', OR: '74LS32', NAND: '74LS00', NOR: '74LS02' }[t], y = { NOT: I(a), AND: b(a && bb), OR: b(a || bb), NAND: N(a, bb), NOR: R(a, bb) }[t];
  const nets = t === 'NOT' ? { 1: ['A', a], 2: ['Y', y] } : t === 'NOR' ? { 2: ['A', a], 3: ['B', bb], 1: ['Y', y] } : { 1: ['A', a], 2: ['B', bb], 3: ['Y', y] };
  return chip(chipOf, nets, `Gate 1 of the chip is used. Pin 14 to +5 V, pin 7 to 0 V. The other ${t === 'NOT' ? 5 : 3} gates are spare: tie their inputs to 0 V.`);
};
mod.latch = (id, i, st, x) => {
  const Q = st.Q, Qb = st.Qb;
  if (id === 'srnor') return { ic: chip('74LS02', { 2: ['R', i.R], 3: ['Q̄', Qb], 1: ['Q', Q], 5: ['S', i.S], 6: ['Q', Q], 4: ['Q̄', Qb] }, 'Wire pin 1 to pin 6 and pin 4 to pin 3: that is the feedback loop.'),
    tr: cells([['NOR', [['R', i.R], ['Q̄', Qb]], ['Q', Q], 'Gate 1'], ['NOR', [['S', i.S], ['Q', Q]], ['Q̄', Qb], 'Gate 2']]) };
  if (id === 'srnand') return { ic: chip('74LS00', { 1: ['S̄', i['S̄']], 2: ['Q̄', Qb], 3: ['Q', Q], 4: ['R̄', i['R̄']], 5: ['Q', Q], 6: ['Q̄', Qb] }, 'Wire pin 3 to pin 5 and pin 6 to pin 2.'),
    tr: cells([['NAND', [['S̄', i['S̄']], ['Q̄', Qb]], ['Q', Q], 'Gate 1'], ['NAND', [['R̄', i['R̄']], ['Q', Q]], ['Q̄', Qb], 'Gate 2']]) };
  const latch4 = (s, r, en, sl, rl) => {
    const sp = N(s, en), rp = N(r, en);
    return { sp, rp, ic: { 1: [sl, s], 2: ['EN', en], 3: ['S̄′', sp], 4: [rl, r], 5: ['EN', en], 6: ['R̄′', rp], 9: ['S̄′', sp], 10: ['Q̄', Qb], 8: ['Q', Q], 12: ['R̄′', rp], 13: ['Q', Q], 11: ['Q̄', Qb] },
      tr: [['NAND', [[sl, s], ['EN', en]], ['S̄′', sp], 'Steering 1'], ['NAND', [[rl, r], ['EN', en]], ['R̄′', rp], 'Steering 2'], ['NAND', [['S̄′', sp], ['Q̄', Qb]], ['Q', Q], 'Latch 1'], ['NAND', [['R̄′', rp], ['Q', Q]], ['Q̄', Qb], 'Latch 2']] };
  };
  if (id === 'gsr') { const L = latch4(i.S, i.R, i.EN, 'S', 'R'); return { ic: chip('74LS00', L.ic, 'All four NANDs of one chip. Join 3→9, 6→12, 8→13, 11→10, and pins 2 and 5 together (EN).'), tr: cells(L.tr) }; }
  if (id === 'dlatch') {
    const nd = I(i.D), L = latch4(i.D, nd, i.EN, 'D', 'D̄');
    return { ic: chip('74LS04', { 1: ['D', i.D], 2: ['D̄', nd] }, 'Inverter makes D̄.') + chip('74LS00', L.ic, 'Same wiring as the gated SR latch, with S = D and R = D̄.') +
      chip('74LS75', { 2: ['D', i.D], 13: ['EN', i.EN], 16: ['Q', Q], 1: ['Q̄', Qb] }, 'Or use one 74LS75, which has four ready-made D latches. Note: on this chip VCC is pin 5 and GND pin 12.'),
      tr: cells([['NOT', [['D', i.D]], ['D̄', nd], 'Inverter'], ...L.tr]) };
  }
  // edge-triggered: master-slave D flip-flop from NAND D latches
  const dm = id === 'dff' ? i.D : id === 'jk' ? b((i.J && Qb) || (!i.K && Q)) : b(i.T ^ Q), ck = x.clk, nck = I(ck), m = x.m, mb = I(m);
  const ff = [['NOT', [['CLK', ck]], ['CLK̄', nck], 'Clock inverter'], ['NOT', [['D', dm]], ['D̄', I(dm)], 'Data inverter'],
    ['NAND', [['D', dm], ['CLK̄', nck]], ['s1', N(dm, nck)], 'Master steer 1'], ['NAND', [['D̄', I(dm)], ['CLK̄', nck]], ['r1', N(I(dm), nck)], 'Master steer 2'],
    ['NAND', [['s1', N(dm, nck)], ['Qm̄', mb]], ['Qm', m], 'Master latch 1'], ['NAND', [['r1', N(I(dm), nck)], ['Qm', m]], ['Qm̄', mb], 'Master latch 2'],
    ['NAND', [['Qm', m], ['CLK', ck]], ['s2', N(m, ck)], 'Slave steer 1'], ['NAND', [['Qm̄', mb], ['CLK', ck]], ['r2', N(mb, ck)], 'Slave steer 2'],
    ['NAND', [['s2', N(m, ck)], ['Q̄', Qb]], ['Q', Q], 'Slave latch 1'], ['NAND', [['r2', N(mb, ck)], ['Q', Q]], ['Q̄', Qb], 'Slave latch 2']];
  if (id === 'dff') return { ic: chip('74LS74', { 2: ['D', i.D], 3: ['CLK', ck], 5: ['Q', Q], 6: ['Q̄', Qb], 1: ['CLR̅ → +5 V', 1], 4: ['PRE̅ → +5 V', 1] }, 'Tie PRE̅ and CLR̅ high (to +5 V) or the flip-flop is forced to 1 or 0.'), tr: cells(ff) };
  if (id === 'jk') {
    const nk = I(i.K), n1 = N(i.J, Qb), n2 = N(nk, Q);
    return { ic: chip('74LS76', { 4: ['J', i.J], 16: ['K', i.K], 1: ['CLK', ck], 15: ['Q', Q], 14: ['Q̄', Qb], 2: ['PRE̅ → +5 V', 1], 3: ['CLR̅ → +5 V', 1] }, 'The 74LS76 changes on the falling clock edge (the simulator uses the rising edge, like the 74LS74). VCC is pin 5 and GND pin 13 on this chip.'),
      tr: cells([['NOT', [['K', i.K]], ['K̄', nk], 'K inverter'], ['NAND', [['J', i.J], ['Q̄', Qb]], ['n1', n1], 'J·Q̄'], ['NAND', [['K̄', nk], ['Q', Q]], ['n2', n2], 'K̄·Q'], ['NAND', [['n1', n1], ['n2', n2]], ['D', dm], 'OR (NAND form)'], ...ff]) };
  }
  const n1 = N(i.T, Q), n2 = N(i.T, n1), n3 = N(Q, n1);
  return { ic: chip('74LS76', { 4: ['T', i.T], 16: ['T', i.T], 1: ['CLK', ck], 15: ['Q', Q], 14: ['Q̄', Qb], 2: ['PRE̅ → +5 V', 1], 3: ['CLR̅ → +5 V', 1] }, 'A T flip-flop is a JK with J and K joined together (pins 4 and 16). Or: 74LS74 + one XOR of a 74LS86.'),
    tr: cells([['NAND', [['T', i.T], ['Q', Q]], ['n1', n1], 'XOR part 1'], ['NAND', [['T', i.T], ['n1', n1]], ['n2', n2], 'XOR part 2'], ['NAND', [['Q', Q], ['n1', n1]], ['n3', n3], 'XOR part 3'], ['NAND', [['n2', n2], ['n3', n3]], ['D', dm], 'XOR out: D = T ⊕ Q'], ...ff]) };
};
mod.half = (a, bb) => {
  const n1 = N(a, bb), n2 = N(a, n1), n3 = N(bb, n1), s = N(n2, n3), cy = I(n1);
  return { ic: chip('74LS86', { 1: ['A', a], 2: ['B', bb], 3: ['Sum', s] }) + chip('74LS08', { 1: ['A', a], 2: ['B', bb], 3: ['Carry', cy] }, 'A and B go to both chips.'),
    tr: cells([['NAND', [['A', a], ['B', bb]], ['n1', n1], 'NAND 1'], ['NAND', [['A', a], ['n1', n1]], ['n2', n2], 'NAND 2'], ['NAND', [['B', bb], ['n1', n1]], ['n3', n3], 'NAND 3'], ['NAND', [['n2', n2], ['n3', n3]], ['Sum', s], 'XOR out'], ['NOT', [['n1', n1]], ['Carry', cy], 'AND = NAND + NOT']]) };
};
function faCells(a, bb, ci, sfx = '') {
  const n1 = N(a, bb), n2 = N(a, n1), n3 = N(bb, n1), x = N(n2, n3), n5 = N(x, ci), n6 = N(x, n5), n7 = N(ci, n5), s = N(n6, n7), co = N(n1, n5);
  const A = 'A' + sfx, B = 'B' + sfx, C = 'Cin', S = 'S' + sfx;
  return { s, co, list: [['NAND', [[A, a], [B, bb]], ['n1', n1], '1'], ['NAND', [[A, a], ['n1', n1]], ['n2', n2], '2'], ['NAND', [[B, bb], ['n1', n1]], ['n3', n3], '3'], ['NAND', [['n2', n2], ['n3', n3]], ['X', x], '4: X = A ⊕ B'],
    ['NAND', [['X', x], [C, ci]], ['n5', n5], '5'], ['NAND', [['X', x], ['n5', n5]], ['n6', n6], '6'], ['NAND', [[C, ci], ['n5', n5]], ['n7', n7], '7'], ['NAND', [['n6', n6], ['n7', n7]], [S, s], '8: Sum'], ['NAND', [['n1', n1], ['n5', n5]], ['Cout', co], '9: Carry out']] };
}
mod.full = (a, bb, ci) => {
  const x = b(a ^ bb), g = b(a && bb), p = b(x && ci), F = faCells(a, bb, ci);
  return { ic: chip('74LS86', { 1: ['A', a], 2: ['B', bb], 3: ['X', x], 4: ['X', x], 5: ['Cin', ci], 6: ['Sum', F.s] }, 'Two XORs: pin 3 → pin 4.') + chip('74LS08', { 1: ['A', a], 2: ['B', bb], 3: ['G', g], 4: ['X', x], 5: ['Cin', ci], 6: ['P·C', p] }) + chip('74LS32', { 1: ['G', g], 2: ['P·C', p], 3: ['Cout', F.co] }, 'Cout = A·B + (A ⊕ B)·Cin.'),
    tr: cells(F.list.map(l => (l[3] = 'NAND ' + l[3], l))) };
};
mod.adder4 = (A, B, cin, S, C, bit) => {
  const ci = bit ? C[bit - 1] : cin, F = faCells(A[bit], B[bit], ci, bit);
  return { ic: chip('74LS283', { 5: ['A0', A[0]], 6: ['B0', B[0]], 4: ['S0', S[0]], 3: ['A1', A[1]], 2: ['B1', B[1]], 1: ['S1', S[1]], 14: ['A2', A[2]], 15: ['B2', B[2]], 13: ['S2', S[2]], 12: ['A3', A[3]], 11: ['B3', B[3]], 10: ['S3', S[3]], 7: ['Cin', cin], 9: ['Cout', C[3]] }, 'The datasheet numbers bits 1–4; this site numbers them 0–3. For 8 bits use two chips: pin 9 of the first to pin 7 of the second.'),
    tr: cells(F.list.map(l => (l[3] = 'Bit ' + bit + ' · NAND ' + l[3], l))) };
};
mod.mux = (d0, d1, d2, d3, s0, s1) => {
  const ns = I(s0), n1 = N(d0, ns), n2 = N(d1, s0), y = N(n1, n2), y4 = [d0, d1, d2, d3][2 * s1 + s0];
  return { ic: chip('74LS157', { 1: ['S0', s0], 15: ['G̅ → 0 V', 0], 2: ['D0', d0], 3: ['D1', d1], 4: ['Y', s0 ? d1 : d0] }, '2-to-1: one of four sections used. G̅ (enable, active low) must be at 0 V.') +
      chip('74LS153', { 14: ['S0', s0], 2: ['S1', s1], 1: ['1G̅ → 0 V', 0], 6: ['D0', d0], 5: ['D1', d1], 4: ['D2', d2], 3: ['D3', d3], 7: ['Y', y4] }, '4-to-1: S1 and S0 (pins 2 and 14) are shared by both sections.'),
    tr: cells([['NOT', [['S0', s0]], ['S̄0', ns], 'Select inverter'], ['NAND', [['D0', d0], ['S̄0', ns]], ['n1', n1], 'Path for D0'], ['NAND', [['D1', d1], ['S0', s0]], ['n2', n2], 'Path for D1'], ['NAND', [['n1', n1], ['n2', n2]], ['Y', y], 'Output (OR in NAND form)']]) };
};
mod.decoder = (a1, a0) => {
  const k = 2 * a1 + a0, n1 = I(a1), n0 = I(a0);
  return { ic: chip('74LS139', { 1: ['G̅ → 0 V', 0], 2: ['A0', a0], 3: ['A1', a1], 4: ['Y̅0', b(k !== 0)], 5: ['Y̅1', b(k !== 1)], 6: ['Y̅2', b(k !== 2)], 7: ['Y̅3', b(k !== 3)] }, 'The outputs are active LOW: the chosen output goes to 0 and the others stay at 1. Datasheet pin names: A = pin 2, B = pin 3.'),
    tr: cells([['NOT', [['A1', a1]], ['Ā1', n1], 'Inverter'], ['NOT', [['A0', a0]], ['Ā0', n0], 'Inverter'], ['NOR', [['A1', a1], ['A0', a0]], ['Y0', R(a1, a0)], 'Y0 = Ā1·Ā0'], ['NOR', [['A1', a1], ['Ā0', n0]], ['Y1', R(a1, n0)], 'Y1 = Ā1·A0'], ['NOR', [['Ā1', n1], ['A0', a0]], ['Y2', R(n1, a0)], 'Y2 = A1·Ā0'], ['NOR', [['Ā1', n1], ['Ā0', n0]], ['Y3', R(n1, n0)], 'Y3 = A1·A0']]) };
};
mod.comparator = (a, bb, A, B) => {
  const na = I(a), nb = I(bb), gt = R(na, bb), lt = R(a, nb), eq = R(gt, lt), va = A.reduce((s, v, i) => s + v * 2 ** i, 0), vb = B.reduce((s, v, i) => s + v * 2 ** i, 0);
  return { ic: chip('74LS85', { 10: ['A0', A[0]], 9: ['B0', B[0]], 12: ['A1', A[1]], 11: ['B1', B[1]], 13: ['A2', A[2]], 14: ['B2', B[2]], 15: ['A3', A[3]], 1: ['B3', B[3]], 2: ['A<B in → 0', 0], 3: ['A=B in → +5 V', 1], 4: ['A>B in → 0', 0], 5: ['A>B', b(va > vb)], 6: ['A=B', b(va === vb)], 7: ['A<B', b(va < vb)] }, 'Live for the 4-bit numbers below. For one chip alone, tie the cascade input A=B to +5 V and the other two to 0 V.'),
    tr: cells([['NOT', [['A', a]], ['Ā', na], 'Inverter'], ['NOT', [['B', bb]], ['B̄', nb], 'Inverter'], ['NOR', [['Ā', na], ['B', bb]], ['A>B', gt], 'A·B̄'], ['NOR', [['A', a], ['B̄', nb]], ['A<B', lt], 'Ā·B'], ['NOR', [['A>B', gt], ['A<B', lt]], ['A=B', eq], 'neither: equal']]) };
};
mod.alu = (A, B, sel, results, ci) => {
  // 74LS151 per bit: data pins carry bit 0 of each function, in the lecture's order (000 = 0 … 111 = −1)
  const d = results.map(r => r & 1), y = d[sel], sub = b(sel === 2), acin = sub ? I(ci) : ci, Bx = B.map(v => v ^ sub);
  const ap = A.reduce((s2, v, i) => s2 + v * 2 ** i, 0) + Bx.reduce((s2, v, i) => s2 + v * 2 ** i, 0) + acin;
  const nets = { 4: ['D0: 0', d[0]], 3: ['D1: B−A', d[1]], 2: ['D2: A−B', d[2]], 1: ['D3: A plus B', d[3]], 15: ['D4: XOR', d[4]], 14: ['D5: OR', d[5]], 13: ['D6: AND', d[6]], 12: ['D7: −1', d[7]], 11: ['S0', sel & 1], 10: ['S1', sel >> 1 & 1], 9: ['S2', sel >> 2 & 1], 7: ['G̅ → 0 V', 0], 5: ['Res0', y], 6: ['Res0′', I(y)] };
  const xb = [N(B[0], sub)]; xb.push(N(B[0], xb[0]), N(sub, xb[0])); const bx0 = N(xb[1], xb[2]);
  return { ic: chip('74LS151', nets, 'One 74LS151 per result bit (four for 4 bits), plus one more for Cout. This is bit 0: each data pin gets bit 0 of one function, and S2 S1 S0 pick which, exactly like the lecture’s per-bit MPX.') +
      chip('74LS86', { 1: ['B0', B[0]], 2: ['SUB', sub], 3: ['B0′', Bx[0]], 4: ['B1', B[1]], 5: ['SUB', sub], 6: ['B1′', Bx[1]], 9: ['B2', B[2]], 10: ['SUB', sub], 8: ['B2′', Bx[2]], 12: ['B3', B[3]], 13: ['SUB', sub], 11: ['B3′', Bx[3]] }, 'The lecture draws separate subtractor blocks. With chips, a subtractor is an adder with B inverted by XOR gates (two’s complement). Shown live for A − B (SUB = 1 when S2 S1 S0 = 010); B − A uses a second set of XORs on A.') +
      chip('74LS283', { 5: ['A0', A[0]], 6: ['B0′', Bx[0]], 3: ['A1', A[1]], 2: ['B1′', Bx[1]], 14: ['A2', A[2]], 15: ['B2′', Bx[2]], 12: ['A3', A[3]], 11: ['B3′', Bx[3]], 7: ['C0 = ' + (sub ? 'Cin′' : 'Cin'), acin], 4: ['Σ0', ap & 1], 1: ['Σ1', ap >> 1 & 1], 13: ['Σ2', ap >> 2 & 1], 10: ['Σ3', ap >> 3 & 1], 9: ['C4', ap >> 4 & 1] }, 'For A − B the chip’s carry in is the inverse of the lecture’s borrow-style Cin, and its C4 is the inverse of the borrow out.'),
    tr: cells([['NAND', [['B0', B[0]], ['SUB', sub]], ['x1', xb[0]], 'B invert XOR 1'], ['NAND', [['B0', B[0]], ['x1', xb[0]]], ['x2', xb[1]], 'B invert XOR 2'], ['NAND', [['SUB', sub], ['x1', xb[0]]], ['x3', xb[2]], 'B invert XOR 3'], ['NAND', [['x2', xb[1]], ['x3', xb[2]]], ['B0′', bx0], 'B0′ = B0 ⊕ SUB'],
      ...faCells(A[0], bx0, acin, '0').list.map(l => { l[1] = l[1].map(q => q[0] === 'B0' ? ['B0′', q[1]] : q[0] === 'Cin' ? ['C0', q[1]] : q); l[3] = 'Adder NAND ' + l[3]; return l; })]) };
};
mod.register = (D, Q, mode, clk, sin) => chip('74LS194', { 3: ['PI3', D[3]], 4: ['PI2', D[2]], 5: ['PI1', D[1]], 6: ['PI0', D[0]], 15: ['Q3', Q[3]], 14: ['Q2', Q[2]], 13: ['Q1', Q[1]], 12: ['Q0', Q[0]], 10: ['S1', mode >> 1 & 1], 9: ['S0', mode & 1], 11: ['CLK', clk], 2: ['serial in (right)', mode === 1 ? sin : undefined], 7: ['serial in (left)', mode === 2 ? sin : undefined], 1: ['CLR̅ → +5 V', 1] }, 'The 74LS194 uses the same S1 S0 codes as the lecture: 00 hold, 01 shift right, 10 shift left, 11 load. QA is bit 3 and QD is bit 0 here, so "shift right" moves bits towards bit 0.') +
  chip('74LS173', { 14: ['PI0', D[0]], 13: ['PI1', D[1]], 12: ['PI2', D[2]], 11: ['PI3', D[3]], 3: ['Q0', Q[0]], 4: ['Q1', Q[1]], 5: ['Q2', Q[2]], 6: ['Q3', Q[3]], 7: ['CLK', clk], 9: ['G̅1 (LOAD̅)', b(mode !== 3)], 10: ['G̅2 → 0 V', 0], 15: ['CLR → 0 V', 0], 1: ['M → 0 V', 0], 2: ['N → 0 V', 0] }, 'If you only need load and hold (as for registers A, B and IR in the processor), the 74LS173 is simpler and has tri-state outputs for a bus.');

/* ================= tabbed renderer ================= */
const LABELS = { logic: 'Logic diagram', ic: 'IC wiring (chips)', tr: 'Transistor circuit' };
function render(box, spec) {
  let cur = box.dataset.view || 'logic';
  if (!spec[cur]) cur = 'logic';
  box.innerHTML = `<div class="vtabs" role="tablist">${['logic', 'ic', 'tr'].filter(k => spec[k]).map(k => `<button role="tab" class="vt" data-v="${k}" aria-selected="${k === cur}">${LABELS[k]}</button>`).join('')}</div><div class="vbody ${cur}">${spec[cur]}</div>`;
  box.querySelectorAll('.vt').forEach(t => t.onclick = () => { box.dataset.view = t.dataset.v; render(box, spec); });
}
return { chip, cell, cells, mod, render };
})();
