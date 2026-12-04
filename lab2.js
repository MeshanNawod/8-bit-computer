// Course-path simulators: they follow the order of the Computer Architecture lectures
// (combinational recap → K-maps → arithmetic, MUX, decoders, comparators → ALU → feedback
// and timing → registers → 8-bit manual processor → with RAM → 32-bit). Each has a live
// circuit or data-path diagram and a two-level explanation: plain words, then engineering detail.
(() => {
const $ = (el, s) => el.querySelector(s);
const { svg, wire, dot, T, pill, gate, box, ON, OFF, INK, MUTE } = window.CKT.h;
const head = (tag, title, sub) => `<span class="wtag">${tag}</span><h4>${title}</h4><p class="sm">${sub}</p>`;
const led = (name, on) => `<div class="led ${on ? 'on' : ''}"><i></i>${name}</div>`;
const tog = (id, label, v) => `<button class="tog" data-k="${id}" aria-pressed="${!!v}">${label} = <b>${v ? 1 : 0}</b></button>`;
const explain = (simple, deep) => `<div class="ex"><p class="ex-s"><span class="ex-tag">In simple words</span>${simple}</p>${deep ? `<details class="ex-d"><summary>Go deeper (for engineers)</summary>${deep}</details>` : ''}</div>`;
const fig = (s, cap) => `<figure class="ckfig">${s}${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
const bin = (v, n) => v.toString(2).padStart(n, '0');
const W = {}, V = window.VIEWS;
// toggles helper: keys -> state object, redraw on click
function toggles(el, st, draw) {
  el.querySelectorAll('[data-k]').forEach(t => t.onclick = () => { st[t.dataset.k] ^= 1; draw(); });
  return () => el.querySelectorAll('[data-k]').forEach(t => { const v = st[t.dataset.k]; t.setAttribute('aria-pressed', !!v); $(t, 'b').textContent = v; });
}
const bitBtns = (name, arr, n) => [...Array(n).keys()].reverse().map(i => `<button class="bit" data-r="${name}" data-i="${i}" aria-pressed="${!!arr[i]}">${arr[i]}</button>`).join('');
const val = arr => arr.reduce((s, v, i) => s + v * 2 ** i, 0);

/* ---------- legend ---------- */
W['lab-legend'] = el => {
  el.innerHTML = head('Key', 'How to read the circuit diagrams', 'Every simulator on this page draws its real circuit. These are the symbols it uses. The colours are live: they change as you press the buttons.') +
    `<div class="legend">${window.CKT.legend()}</div>`;
};

/* ---------- NAND is universal ---------- */
W['lab-nand'] = el => {
  const st = { a: 0, b: 0 }; let mode = 'NOT';
  el.innerHTML = head('Simulator', 'Every gate from NAND alone', 'Pick a gate. The circuit shows how to make it from nothing but NAND gates (one 74LS00 chip has four).') +
    `<div class="row">${tog('a', 'A', 0)}${tog('b', 'B', 0)}</div><div class="row nt">${['NOT', 'AND', 'OR', 'NOR'].map((t, i) => `<button class="tog" data-m="${t}" aria-pressed="${!i}">${t} from NAND</button>`).join('')}</div><div class="ck"></div><div class="exw"></div>`;
  const N = (x, y) => +!(x && y);
  const draw = () => {
    sync(); const { a, b } = st; let s = '', y;
    if (mode === 'NOT') {
      y = N(a, a);
      s = svg(330, 110, pill(4, 60, 'A', a) + wire(a, [46, 60], [80, 60]) + dot(80, 60, a) + wire(a, [80, 60], [80, 50], [110, 50]) + wire(a, [80, 60], [80, 70], [110, 70]) +
        gate('NAND', 110, 60, y) + wire(y, [168, 60], [240, 60]) + T(248, 64, 'Y = ' + y, { b: 1, f: y ? ON : INK }), 'NOT from one NAND');
    } else if (mode === 'AND') {
      const x = N(a, b); y = N(x, x);
      s = svg(420, 130, pill(4, 50, 'A', a) + wire(a, [46, 50], [110, 50]) + pill(4, 90, 'B', b) + wire(b, [46, 90], [80, 90], [80, 70], [110, 70]) +
        gate('NAND', 110, 60, x) + wire(x, [168, 60], [200, 60]) + dot(200, 60, x) + wire(x, [200, 60], [200, 50], [230, 50]) + wire(x, [200, 60], [200, 70], [230, 70]) +
        T(176, 52, '' + x, { s: 10, f: MUTE }) + gate('NAND', 230, 60, y) + wire(y, [288, 60], [340, 60]) + T(348, 64, 'Y = ' + y, { b: 1, f: y ? ON : INK }), 'AND from two NANDs');
    } else {
      const na = N(a, a), nb = N(b, b), o = N(na, nb); y = mode === 'OR' ? o : N(o, o);
      s = svg(mode === 'OR' ? 420 : 520, 170, pill(4, 40, 'A', a) + wire(a, [46, 40], [80, 40]) + dot(80, 40, a) + wire(a, [80, 40], [80, 30], [110, 30]) + wire(a, [80, 40], [80, 50], [110, 50]) +
        pill(4, 130, 'B', b) + wire(b, [46, 130], [80, 130]) + dot(80, 130, b) + wire(b, [80, 130], [80, 120], [110, 120]) + wire(b, [80, 130], [80, 140], [110, 140]) +
        gate('NAND', 110, 40, na) + gate('NAND', 110, 130, nb) + wire(na, [168, 40], [200, 40], [200, 75], [230, 75]) + wire(nb, [168, 130], [200, 130], [200, 95], [230, 95]) +
        T(172, 34, 'Ā=' + na, { s: 10, f: MUTE }) + T(172, 124, 'B̄=' + nb, { s: 10, f: MUTE }) + gate('NAND', 230, 85, o) +
        (mode === 'OR' ? wire(o, [288, 85], [340, 85]) + T(348, 89, 'Y = ' + o, { b: 1, f: o ? ON : INK })
          : wire(o, [288, 85], [320, 85]) + dot(320, 85, o) + wire(o, [320, 85], [320, 75], [350, 75]) + wire(o, [320, 85], [320, 95], [350, 95]) + gate('NAND', 350, 85, y) + wire(y, [408, 85], [450, 85]) + T(456, 89, 'Y = ' + y, { b: 1, f: y ? ON : INK })), mode + ' from NANDs');
    }
    $(el, '.ck').innerHTML = fig(s, `${mode}: A = ${a}, B = ${b} → Y = ${y}`);
    $(el, '.exw').innerHTML = explain({
      NOT: 'Join both inputs of a NAND together. If both are 1 the NAND says 0; if both are 0 it says 1. That is exactly what NOT does.',
      AND: 'NAND means "NOT AND". Put a NOT (made from a NAND, as in the first tab) after it, and the two NOTs cancel: you are left with AND.',
      OR: 'Turn both inputs upside down first, then NAND them. The result is OR. This trick is called De Morgan’s rule: "not (not A and not B)" is the same as "A or B".',
      NOR: 'Make OR as in the last tab, then add one more NAND as a NOT. Four NANDs make a NOR.'
    }[mode], '<p>Functional completeness: {NAND} alone can express any Boolean function. NOT A = A↑A, A·B = (A↑B)↑(A↑B), A + B = (A↑A)↑(B↑B) by De Morgan (¬(¬A·¬B) = A + B), and NOR adds one more inverter. Gate counts: NOT 1, AND 2, OR 3, NOR 4, XOR 4 (A↑(A↑B)) ↑ (B↑(A↑B)). In practice, a two-level AND-OR (sum of products) maps directly onto two levels of NAND-NAND, which is why SOP expressions from a Karnaugh map are cheap to build with 74LS00s.</p>');
  };
  const sync = toggles(el, st, () => draw());
  el.querySelectorAll('[data-m]').forEach(t => t.onclick = () => { mode = t.dataset.m; el.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', x === t)); draw(); });
  draw();
};

/* ---------- canonical forms and Karnaugh maps (3 variables) ---------- */
function minimise(ones) {
  // all 27 cubes over A,B,C: each var is 0, 1 or '-'
  const cubes = [];
  for (let a of [0, 1, 2]) for (let b of [0, 1, 2]) for (let c of [0, 1, 2]) {
    const ms = [];
    for (let m = 0; m < 8; m++) { const v = [m >> 2 & 1, m >> 1 & 1, m & 1]; if ([a, b, c].every((x, i) => x === 2 || x === v[i])) ms.push(m); }
    if (ms.every(m => ones.includes(m))) cubes.push({ t: [a, b, c], ms });
  }
  const primes = cubes.filter(c => !cubes.some(d => d !== c && d.ms.length > c.ms.length && c.ms.every(m => d.ms.includes(m))));
  if (!ones.length) return [];
  let best = null;
  for (let mask = 1; mask < 1 << primes.length; mask++) {
    const sel = primes.filter((_, i) => mask >> i & 1);
    if (best && sel.length > best.length) continue;
    if (ones.every(m => sel.some(p => p.ms.includes(m)))) {
      const lits = s => s.reduce((n, p) => n + p.t.filter(x => x !== 2).length, 0);
      if (!best || sel.length < best.length || lits(sel) < lits(best)) best = sel;
    }
  }
  return best;
}
const term = t => t.every(x => x === 2) ? '1' : t.map((x, i) => x === 2 ? '' : x ? 'ABC'[i] : `<span class="ov">${'ABC'[i]}</span>`).join('');
W['lab-kmap'] = el => {
  let out = [0, 1, 0, 1, 0, 1, 1, 1];
  const COL = ['#ef4e45', '#2a78d6', '#1f9d63', '#b26be0', '#e08a1e'];
  el.innerHTML = head('Simulator', 'Truth table → canonical form → Karnaugh map → fewest gates', 'Click the Y column to write any 3-input function. The site writes its canonical forms, draws its Karnaugh map, finds the biggest groups and gives the simplest circuit.') +
    `<div class="row"><button class="tog" data-p="maj">Example: majority vote</button><button class="tog" data-p="sum">Example: adder Sum</button><button class="tog" data-p="carry">Example: adder Carry</button><button class="tog" data-p="clr">Clear</button></div><div class="kgrid"><div class="ktt"></div><div class="kmw"></div></div><div class="kres"></div>` +
    explain('A truth table lists every possible input and what the output should be. The Karnaugh map is the same table rearranged so that neighbouring boxes differ by only one input. Circle neighbouring 1s in groups of 1, 2 or 4: inside a group, any input that changes does not matter, so you can drop it. Bigger groups mean fewer gates.',
      '<p>Canonical sum of products (SOP) = OR of minterms m<sub>i</sub> where Y = 1; canonical product of sums (POS) = AND of maxterms M<sub>i</sub> where Y = 0. The map uses Gray-code order (00, 01, 11, 10) so that adjacent cells, including the wrap-around edges, differ in one variable; a group of 2<sup>k</sup> cells eliminates k variables (X·Y + X·Ȳ = X). The tool enumerates all implicants, keeps the prime ones, then searches for a minimum cover (fewest terms, then fewest literals), the same result as Quine–McCluskey with Petrick’s method for this size. The minimal SOP maps onto a 2-level NAND-NAND circuit.</p>');
  const draw = () => {
    const ones = out.map((v, i) => v ? i : -1).filter(i => i >= 0), zeros = out.map((v, i) => v ? -1 : i).filter(i => i >= 0);
    const best = minimise(ones) || [];
    $(el, '.ktt').innerHTML = `<table class="tt"><tr><th>#</th><th>A</th><th>B</th><th>C</th><th>Y</th></tr>${out.map((v, m) => `<tr><td class="mu">m${m}</td><td>${m >> 2 & 1}</td><td>${m >> 1 & 1}</td><td>${m & 1}</td><td><button class="bit" data-m="${m}" aria-pressed="${!!v}">${v}</button></td></tr>`).join('')}</table>`;
    const order = [0, 1, 3, 2];
    let g = '<table class="kmap"><tr><th class="corner">A \\ BC</th>' + order.map(o => `<th>${bin(o, 2)}</th>`).join('') + '</tr>';
    for (let a = 0; a < 2; a++) {
      g += `<tr><th>${a}</th>` + order.map(bc => {
        const m = a * 4 + bc, tags = best.map((p, i) => p.ms.includes(m) ? `<i style="background:${COL[i % 5]}"></i>` : '').join('');
        return `<td class="${out[m] ? 'one' : ''}"><b>${out[m]}</b><small>m${m}</small><span class="gr">${tags}</span></td>`;
      }).join('') + '</tr>';
    }
    $(el, '.kmw').innerHTML = g + '</table><p class="sm">Coloured bars show which group each 1 belongs to.</p>';
    const sop = ones.length ? 'Σm(' + ones.join(', ') + ')' : '0', pos = zeros.length ? 'ΠM(' + zeros.join(', ') + ')' : '1';
    const minimal = !ones.length ? '0' : best.map((p, i) => `<span style="color:${COL[i % 5]}">${term(p.t)}</span>`).join(' + ');
    const lits = best.reduce((n, p) => n + p.t.filter(x => x !== 2).length, 0);
    $(el, '.kres').innerHTML = `<div class="out"><div><b>Y = ${sop}</b><span>canonical sum of products (${ones.length} terms, ${ones.length * 3} literals)</span></div><div><b>Y = ${pos}</b><span>canonical product of sums</span></div><div class="ok"><b>Y = ${minimal}</b><span>minimal: ${best.length} term${best.length === 1 ? '' : 's'}, ${lits} literal${lits === 1 ? '' : 's'}</span></div></div>`;
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { out[+b.dataset.m] ^= 1; draw(); });
  };
  const P = { maj: [0, 0, 0, 1, 0, 1, 1, 1], sum: [0, 1, 1, 0, 1, 0, 0, 1], carry: [0, 0, 0, 1, 0, 1, 1, 1], clr: [0, 0, 0, 0, 0, 0, 0, 0] };
  P.carry = [0, 0, 0, 1, 0, 1, 1, 1];
  el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { out = [...P[b.dataset.p]]; draw(); });
  draw();
};

/* ---------- multiplexer ---------- */
W['lab-mux'] = el => {
  const st = { d0: 0, d1: 1, s: 0, d2: 1, d3: 0, s1: 0 };
  el.innerHTML = head('Simulator', 'Multiplexer: a switch that picks one input', 'A 2-to-1 multiplexer built from gates, then four inputs picked by two select lines (74LS157 / 74LS153).') +
    `<div class="row">${tog('d0', 'D0', 0)}${tog('d1', 'D1', 1)}${tog('d2', 'D2', 1)}${tog('d3', 'D3', 0)}</div><div class="row">${tog('s1', 'S1', 0)}${tog('s', 'S0', 0)}</div><div class="ck"></div>` +
    explain('A multiplexer is like a railway junction. Several trains (inputs) wait, but the switch (S) lets only one through to the output. With one select line you can choose between 2 inputs, with two select lines between 4, with three between 8. Inside the processor, multiplexers decide which number goes where.',
      '<p>2:1 MUX: Y = S̄·D0 + S·D1, one inverter, two AND, one OR (or three NANDs plus an inverter). An n-select MUX has 2<sup>n</sup> inputs: Y = Σ m<sub>i</sub>(S)·D<sub>i</sub>, a decoder ANDed with the data and ORed. A 4:1 can be built as a tree of three 2:1s, as shown. A MUX can implement any function of its select variables by tying the data inputs to 0/1 (Shannon expansion), so a 4:1 MUX is a universal 2-variable function generator. In the processor, the ALU’s function select and every "which source feeds this register" choice is a MUX.</p>');
  const draw = () => {
    sync(); const { d0, d1, s, d2, d3, s1 } = st, ns = +!s, a1 = ns & d0, a2 = s & d1, y = a1 | a2;
    const L1 = fig(svg(420, 200, pill(4, 40, 'D0', d0) + wire(d0, [54, 40], [180, 40]) + pill(4, 120, 'D1', d1) + wire(d1, [54, 120], [180, 120]) +
      pill(4, 170, 'S0', s) + wire(s, [54, 170], [90, 170]) + dot(70, 170, s) + wire(s, [70, 170], [70, 140], [180, 140]) + gate('NOT', 90, 170, ns) + wire(ns, [136, 170], [150, 170], [150, 60], [180, 60]) +
      gate('AND', 180, 50, a1) + gate('AND', 180, 130, a2) + wire(a1, [228, 50], [245, 50], [245, 80], [260, 80]) + wire(a2, [228, 130], [245, 130], [245, 100], [260, 100]) +
      gate('OR', 260, 90, y) + wire(y, [308, 90], [350, 90]) + T(356, 94, 'Y = ' + y, { b: 1, f: y ? ON : INK }) + T(160, 196, s ? 'S0 = 1: the lower AND is open, D1 passes' : 'S0 = 0: the upper AND is open, D0 passes', { s: 10, f: MUTE }), '2-to-1 multiplexer from gates'),
      `2-to-1 MUX: Y = D${s} = ${y}`);
    // 4:1 tree
    const m0 = s ? d1 : d0, m1 = s ? d3 : d2, y4 = s1 ? m1 : m0, mx = (x, y, sel, o) => `<path d="M${x} ${y} L${x + 50} ${y + 14} L${x + 50} ${y + 56} L${x} ${y + 70} Z" fill="#fff" stroke="${INK}" stroke-width="2"/>` + T(x + 25, y + 40, 'MUX', { s: 10, a: 'middle', b: 1 }) + T(x + 6, y + 22, '0', { s: 9, f: MUTE }) + T(x + 6, y + 58, '1', { s: 9, f: MUTE });
    const L2 = fig(svg(460, 240, [['D0', d0, 30], ['D1', d1, 70], ['D2', d2, 140], ['D3', d3, 180]].map(([n, v, yy]) => pill(4, yy, n, v) + wire(v, [54, yy], [120, yy])).join('') +
      mx(120, 15, s, m0) + mx(120, 125, s, m1) + wire(m0, [170, 50], [250, 50], [250, 85], [280, 85]) + wire(m1, [170, 160], [250, 160], [250, 121], [280, 121]) +
      mx(280, 68, s1, y4) + wire(y4, [330, 103], [380, 103]) + T(386, 107, 'Y = ' + y4, { b: 1, f: y4 ? ON : INK }) +
      wire(s, [145, 222], [145, 192]) + wire(s, [145, 222], [100, 222], [100, 110], [145, 110], [145, 82]) + T(150, 236, 'S0 = ' + s, { s: 10, b: 1, f: s ? ON : MUTE }) +
      wire(s1, [305, 222], [305, 135]) + T(312, 236, 'S1 = ' + s1, { s: 10, b: 1, f: s1 ? ON : MUTE }), '4-to-1 multiplexer as a tree of 2-to-1 multiplexers'),
      `4-to-1 MUX: S1 S0 = ${s1}${s} (binary ${2 * s1 + s}), so Y = D${2 * s1 + s} = ${y4}`);
    const mv = V.mod.mux(d0, d1, d2, d3, s, s1);
    V.render($(el, '.ck'), { logic: L1 + L2, ic: mv.ic, tr: mv.tr });
  };
  const sync = toggles(el, st, () => draw()); draw();
};

/* ---------- decoder ---------- */
W['lab-decoder'] = el => {
  const st = { a1: 0, a0: 0 };
  el.innerHTML = head('Simulator', '2-to-4 decoder', 'Two input bits choose exactly one of four outputs (74LS139). A memory chip uses one to choose which byte to read; the control logic uses one to turn an instruction number into control lines.') +
    `<div class="row">${tog('a1', 'A1', 0)}${tog('a0', 'A0', 0)}</div><div class="ck"></div><div class="leds dl"></div>` +
    explain('Imagine four doors numbered 0, 1, 2 and 3, and you write a door number in binary with two switches. The decoder opens only the door whose number you wrote and keeps the others shut.',
      '<p>Y<sub>i</sub> = m<sub>i</sub>(A1, A0): each output is one minterm, so an n-to-2<sup>n</sup> decoder is a minterm generator. Any function can be made by ORing decoder outputs (decoder + OR = canonical SOP). The 74LS139 has active-low outputs and an enable (G̅), which lets two 2-to-4 decoders form a 3-to-8 decoder. In RAM, the address decoder drives the word lines; in a microcoded or hard-wired controller, the opcode decoder produces one line per instruction, which is ANDed with the step counter T<sub>k</sub> to form each clock-enable signal.</p>');
  const draw = () => {
    sync(); const { a1, a0 } = st, n1 = +!a1, n0 = +!a0, R = { n1: [180, n1], n0: [200, n0], a1: [230, a1], a0: [250, a0] };
    let s = pill(4, 40, 'A1', a1) + wire(a1, [54, 40], [230, 40], [230, 340]) + dot(100, 40, a1) + wire(a1, [100, 40], [100, 70], [124, 70]) + gate('NOT', 124, 70, n1) + wire(n1, [170, 70], [180, 70], [180, 340]) +
      pill(4, 100, 'A0', a0) + wire(a0, [54, 100], [250, 100], [250, 340]) + dot(100, 100, a0) + wire(a0, [100, 100], [100, 130], [124, 130]) + gate('NOT', 124, 130, n0) + wire(n0, [170, 130], [200, 130], [200, 340]) +
      T(176, 352, 'Ā1', { s: 9, f: MUTE }) + T(196, 352, 'Ā0', { s: 9, f: MUTE }) + T(226, 352, 'A1', { s: 9, f: MUTE }) + T(246, 352, 'A0', { s: 9, f: MUTE });
    const rows = [['n1', 'n0'], ['n1', 'a0'], ['a1', 'n0'], ['a1', 'a0']];
    rows.forEach(([p, q], i) => {
      const y = 180 + i * 46, o = R[p][1] & R[q][1];
      s += wire(R[p][1], [R[p][0], y - 10], [300, y - 10]) + dot(R[p][0], y - 10, R[p][1]) + wire(R[q][1], [R[q][0], y + 10], [300, y + 10]) + dot(R[q][0], y + 10, R[q][1]) +
        gate('AND', 300, y, o) + wire(o, [348, y], [380, y]) + T(386, y + 4, 'Y' + i + ' = ' + o, { b: 1, f: o ? ON : INK });
    });
    const dv = V.mod.decoder(a1, a0);
    V.render($(el, '.ck'), { logic: fig(svg(460, 360, s, '2-to-4 decoder from two inverters and four AND gates'), `A1 A0 = ${a1}${a0} = ${2 * a1 + a0}, so only Y${2 * a1 + a0} is 1.`), ic: dv.ic, tr: dv.tr });
    $(el, '.dl').innerHTML = [0, 1, 2, 3].map(i => led('Y' + i, i === 2 * a1 + a0)).join('');
  };
  const sync = toggles(el, st, () => draw()); draw();
};

/* ---------- comparator ---------- */
W['lab-comparator'] = el => {
  const st = { a: 0, b: 0 }, A = [1, 0, 1, 0], B = [0, 1, 1, 0];
  el.innerHTML = head('Simulator', 'Comparator: bigger, equal or smaller?', 'A 1-bit comparator from gates, then a 4-bit comparator like the 74LS85, which checks from the most significant bit down.') +
    `<div class="row">${tog('a', 'A', 0)}${tog('b', 'B', 0)}</div><div class="ck"></div><div class="adder4 cmp4"></div>` +
    explain('To compare two numbers you look at the biggest digit first. If they are different, you already know which number is bigger. If they are the same, you move to the next digit. The 1-bit circuit does one digit: A is bigger only if A is 1 and B is 0, and they are equal when both are the same (that is the XNOR gate).',
      '<p>1-bit: G = A·B̄, L = Ā·B, E = ¬(A ⊕ B) = A⊙B, and G + E + L = 1 always. n-bit equality: E = Π (A<sub>i</sub> ⊙ B<sub>i</sub>). Greater-than: G = A<sub>3</sub>B̄<sub>3</sub> + E<sub>3</sub>A<sub>2</sub>B̄<sub>2</sub> + E<sub>3</sub>E<sub>2</sub>A<sub>1</sub>B̄<sub>1</sub> + E<sub>3</sub>E<sub>2</sub>E<sub>1</sub>A<sub>0</sub>B̄<sub>0</sub>. The 74LS85 adds cascade inputs (A&gt;B, A=B, A&lt;B in) so chips chain for 8 bits. An ALU often does this instead by subtracting: A − B gives zero ⇒ equal, and the borrow ⇒ A &lt; B (unsigned). Jump-if-zero and jump-if-carry instructions use exactly those flags.</p>');
  const draw = () => {
    sync(); const { a, b } = st, na = +!a, nb = +!b, gt = a & nb, lt = na & b, eq = +(a === b);
    const cl = fig(svg(380, 200, pill(4, 30, 'A', a) + wire(a, [46, 30], [200, 30]) + dot(80, 30, a) + wire(a, [80, 30], [80, 90], [200, 90]) + dot(80, 90, a) + wire(a, [80, 90], [80, 150], [110, 150]) + gate('NOT', 110, 150, na) + wire(na, [156, 150], [200, 150]) +
      pill(4, 170, 'B', b) + wire(b, [46, 170], [200, 170]) + dot(60, 170, b) + wire(b, [60, 170], [60, 110], [200, 110]) + dot(60, 110, b) + wire(b, [60, 110], [60, 50], [110, 50]) + gate('NOT', 110, 50, nb) + wire(nb, [156, 50], [200, 50]) +
      gate('AND', 200, 40, gt) + gate('XNOR', 200, 100, eq) + gate('AND', 200, 160, lt) +
      wire(gt, [248, 40], [290, 40]) + T(296, 44, 'A>B = ' + gt, { b: 1, f: gt ? ON : INK }) + wire(eq, [258, 100], [290, 100]) + T(296, 104, 'A=B = ' + eq, { b: 1, f: eq ? ON : INK }) + wire(lt, [248, 160], [290, 160]) + T(296, 164, 'A<B = ' + lt, { b: 1, f: lt ? ON : INK }), '1-bit comparator'), '1-bit comparator: exactly one output is 1.');
    const cv = V.mod.comparator(a, b, A, B);
    V.render($(el, '.ck'), { logic: cl, ic: cv.ic, tr: cv.tr });
    const va = val(A), vb = val(B); let at = -1;
    for (let i = 3; i >= 0; i--) if (A[i] !== B[i]) { at = i; break; }
    $(el, '.cmp4').innerHTML = `<div class="arow"><span>A</span>${bitBtns('A', A, 4)}<em>= ${va}</em></div><div class="arow"><span>B</span>${bitBtns('B', B, 4)}<em>= ${vb}</em></div>
      <div class="arow"><span>check</span>${[3, 2, 1, 0].map(i => `<i class="${i === at ? 'on' : ''}">${i > at ? '=' : i === at ? (A[i] ? '>' : '<') : '·'}</i>`).join('')}</div>
      <div class="leds">${led('A > B', va > vb)}${led('A = B', va === vb)}${led('A < B', va < vb)}</div><p class="sm">${at < 0 ? 'Every bit is the same, so A = B.' : `Bits above bit ${at} are equal; bit ${at} decides: A${at} = ${A[at]}, B${at} = ${B[at]}.`}</p>`;
    el.querySelectorAll('.cmp4 .bit').forEach(bt => bt.onclick = () => { (bt.dataset.r === 'A' ? A : B)[+bt.dataset.i] ^= 1; draw(); });
  };
  const sync = toggles(el, st, () => draw()); draw();
};

/* ---------- 4-bit ALU ---------- */
const ALUF = [
  ['A + B', (a, b) => a + b, 'adder'], ['A − B', (a, b) => a + (~b & 15) + 1, 'adder, B inverted, carry in = 1'], ['B − A', (a, b) => b + (~a & 15) + 1, 'adder, A inverted, carry in = 1'],
  ['A AND B', (a, b) => a & b, '74LS08'], ['A OR B', (a, b) => a | b, '74LS32'], ['A XOR B', (a, b) => a ^ b, '74LS86'], ['NOT A', a => ~a & 15, '74LS04'], ['A', a => a, 'pass A through'],
];
function aluSVG(A, B, sel) {
  let s = T(10, 14, 'A = ' + bin(A, 4) + '   B = ' + bin(B, 4), { s: 11, b: 1 });
  ALUF.forEach(([n, f], i) => {
    const y = 26 + i * 34, r = f(A, B) & 15, on = i === sel;
    s += `<rect x="20" y="${y}" width="170" height="26" rx="6" fill="${on ? 'rgba(239,78,69,.1)' : '#fff'}" stroke="${on ? ON : INK}" stroke-width="${on ? 2.2 : 1.4}"/>` + T(30, y + 17, bin(i, 3) + '  ' + n, { s: 11, b: on }) + T(182, y + 17, bin(r, 4), { s: 11, a: 'end', f: on ? ON : MUTE, b: 1 }) +
      wire(on, [190, y + 13], [250, y + 13]);
  });
  s += `<path d="M250 20 L300 50 L300 266 L250 296 Z" fill="#fff" stroke="${INK}" stroke-width="2"/>` + T(275, 162, 'MUX', { s: 11, a: 'middle', b: 1 }) + T(275, 176, '8:1', { s: 10, a: 'middle', f: MUTE });
  const r = ALUF[sel][1](A, B) & 15;
  s += wire(1, [300, 158], [360, 158]) + T(366, 154, 'F = ' + bin(r, 4), { b: 1, f: ON }) + T(366, 170, '= ' + r, { s: 11, f: MUTE }) +
    [0, 1, 2].map(k => wire(sel >> (2 - k) & 1, [262 + k * 13, 300 + 10], [262 + k * 13, 288 - k * 0])).join('') + T(252, 324, 'S2 S1 S0 = ' + bin(sel, 3), { s: 10, b: 1 });
  return svg(460, 330, s, '4-bit ALU: eight results computed at once, a multiplexer chooses one');
}
W['lab-alu'] = el => {
  const A = [1, 0, 1, 0], B = [1, 1, 0, 0]; let sel = 0;
  el.innerHTML = head('Simulator', '4-bit ALU: eight functions, one select code', 'Set A and B, then choose the function with S2 S1 S0. Every function is calculated all the time; a multiplexer picks which result comes out. Two of these joined by their carry make the 8-bit ALU.') +
    `<div class="adder4 alu4"></div><div class="row">${ALUF.map((f, i) => `<button class="tog" data-s="${i}" aria-pressed="${!i}">${bin(i, 3)} ${f[0]}</button>`).join('')}</div><div class="ck"></div><div class="out"></div>` +
    explain('The ALU (arithmetic logic unit) is the calculator inside the computer. It does all its sums at the same time: add, subtract, AND, OR and so on. Then a multiplexer, which works like a TV remote choosing a channel, picks the one answer the program asked for. The three select wires are the channel number.',
      '<p>Structure from the lectures: an adder, subtractors and bitwise logic in parallel, with a per-bit 8:1 MUX on the output controlled by S2 S1 S0. Subtraction uses two’s complement: A − B = A + B̄ + 1, so one adder serves ADD and SUB with XOR gates on B and C<sub>in</sub> = SUB (74LS86 + 74LS283). Flags: C (carry out of bit 3; for SUB, C = 1 means no borrow, i.e. A ≥ B unsigned), Z (NOR of all result bits), and for signed numbers V = C<sub>3</sub> ⊕ C<sub>4</sub>. Ripple-chaining two 4-bit ALUs (C<sub>out</sub> → C<sub>in</sub>) gives 8 bits. The 74LS181 is a commercial 4-bit ALU with 32 functions selected by S3–S0 and M. The function order here is an example; your course table may list them in a different order.</p>');
  const draw = () => {
    const a = val(A), b = val(B), raw = ALUF[sel][1](a, b), r = raw & 15, c = sel < 3 ? +(raw > 15) : 0;
    $(el, '.alu4').innerHTML = `<div class="arow"><span>A</span>${bitBtns('A', A, 4)}<em>= ${a}</em></div><div class="arow"><span>B</span>${bitBtns('B', B, 4)}<em>= ${b}</em></div>`;
    el.querySelectorAll('.alu4 .bit').forEach(bt => bt.onclick = () => { (bt.dataset.r === 'A' ? A : B)[+bt.dataset.i] ^= 1; draw(); });
    el.querySelectorAll('[data-s]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.s === sel));
    const av = V.mod.alu(A, B, sel, ALUF.map(f => f[1](a, b) & 15));
    V.render($(el, '.ck'), { logic: fig(aluSVG(a, b, sel), `Selected: ${ALUF[sel][0]} (built with ${ALUF[sel][2]}).`), ic: av.ic, tr: '<p class="sm">Transistor level of <b>bit 0 of the adder/subtractor</b> (the arithmetic part). The logic functions use the gate circuits from the Gates simulator, and the selector is a multiplexer like the one above.</p>' + av.tr });
    $(el, '.out').innerHTML = `<div class="ok"><b>${bin(r, 4)} = ${r}</b><span>result F</span></div><div><b>${c}</b><span>carry flag C${sel === 1 || sel === 2 ? ' (1 = no borrow)' : ''}</span></div><div><b>${+(r === 0)}</b><span>zero flag Z</span></div>`;
  };
  el.querySelectorAll('[data-s]').forEach(x => x.onclick = () => { sel = +x.dataset.s; draw(); });
  draw();
};

/* ---------- time-dependent behaviour: propagation delay and a glitch ---------- */
W['lab-delay'] = el => {
  el.innerHTML = head('Simulator', 'Gates are not instant: delay and glitches', 'Y = A AND (NOT A) should always be 0. But the NOT gate takes a little time, so for a moment both inputs of the AND are 1 and a short false pulse (a glitch) appears. Drag the delay.') +
    `<label>NOT-gate delay: <b class="kv"></b><input type="range" class="kn" min="0" max="40" step="1" value="10"></label><div class="ck"></div><div class="wv"></div>` +
    explain('Every gate needs a tiny moment to react, like a person who hears a question and answers a split second later. If one signal reaches a gate by a slow road and another by a fast road, they arrive at different times, and for a moment the gate gives a wrong answer. This is why computers use a clock: they wait until everything has settled, then take the answer.',
      '<p>Propagation delay t<sub>pd</sub> (74LS04 ≈ 10 ns typical, 15 ns max) turns a combinational circuit into a time-dependent one. Here the reconvergent paths A → AND and A → NOT → AND differ by t<sub>pd</sub>, so a rising A produces a static-0 hazard of width ≈ t<sub>pd</sub>. Hazards are removed by adding consensus terms (redundant K-map groups covering adjacent 1s) or, in synchronous design, simply ignored because flip-flops sample only after the longest path has settled: f<sub>max</sub> = 1 / (t<sub>clk→Q</sub> + t<sub>logic,max</sub> + t<sub>setup</sub>). Feedback around such delays is what makes latches possible, the next lecture topic.</p>');
  const kn = $(el, '.kn');
  const draw = () => {
    const d = +kn.value, x0 = 50, sc = 3, rise = 40, fall = 120, tot = 180;
    $(el, '.kv').textContent = d + ' ns';
    $(el, '.ck').innerHTML = fig(svg(380, 110, pill(4, 50, 'A', 1) + wire(1, [46, 50], [80, 50]) + dot(80, 50, 1) + wire(1, [80, 50], [80, 40], [230, 40]) + wire(1, [80, 50], [80, 80], [110, 80]) +
      gate('NOT', 110, 80, 0) + wire(0, [156, 80], [200, 80], [200, 60], [230, 60]) + T(150, 104, 'delay ' + d + ' ns', { s: 10, f: MUTE }) + gate('AND', 230, 50, 0) + wire(0, [278, 50], [320, 50]) + T(326, 54, 'Y', { b: 1 }), 'A AND NOT A with a delayed inverter'));
    const tr = (name, f, y, col) => {
      let p = '', prev = null;
      for (let t = 0; t <= tot; t += 0.5) { const v = f(t), yy = v ? y : y + 24, xx = x0 + t * sc * 0.9; p += prev === null ? `M${xx} ${yy}` : prev !== yy ? ` L${xx} ${prev} L${xx} ${yy}` : ` L${xx} ${yy}`; prev = yy; }
      return T(0, y + 16, name, { s: 12, b: 1 }) + `<path d="${p}" fill="none" stroke="${col}" stroke-width="2.2"/>`;
    };
    const A = t => t >= rise && t < fall, NA = t => !A(t - d), Y = t => A(t) && NA(t);
    $(el, '.wv').innerHTML = `<svg class="wave" viewBox="0 0 560 150" role="img" aria-label="Timing diagram showing the glitch">${tr('A', A, 6, INK)}${tr('Ā', NA, 52, '#2a78d6')}${tr('Y', Y, 98, ON)}<line x1="${x0 + rise * sc * .9}" y1="0" x2="${x0 + rise * sc * .9}" y2="150" stroke="${MUTE}" stroke-dasharray="3 3"/></svg><p class="sm">${d ? `Glitch: Y is wrongly 1 for ${d} ns after A rises.` : 'With zero delay there is no glitch, but real gates always have some.'}</p>`;
  };
  kn.oninput = draw; draw();
};

/* ---------- registers ---------- */
W['lab-register'] = el => {
  const D = [1, 0, 1, 1], Q = [0, 0, 0, 0]; let mode = 'load', sin = 0, clk = 0;
  el.innerHTML = head('Simulator', '4-bit register with load and shift', 'Four D flip-flops share one clock. A multiplexer in front of each decides what it stores at the next clock edge: its own value (hold), a new input (load) or its neighbour (shift).') +
    `<div class="adder4 rg"></div><div class="row"><button class="tog" data-md="hold">Hold</button><button class="tog" data-md="load">Load</button><button class="tog" data-md="shift">Shift right</button><button class="tog" data-sin="1"></button><button class="tog clkb">Clock pulse ↑</button></div><div class="ck"></div>` +
    explain('A register is a row of memory boxes, one per bit, that all listen to the same clock. Each tick, every box does the same job at the same moment: keep its number, take a new number, or pass its number to its neighbour. Eight boxes hold one byte. The computer’s A and B registers are exactly this.',
      '<p>Each bit: D<sub>i</sub> = MUX(mode; Q<sub>i</sub>, IN<sub>i</sub>, Q<sub>i+1</sub>) feeding an edge-triggered D flip-flop, so all bits update synchronously at ↑CLK. Hold via a feedback MUX is preferred to clock gating (ANDing the clock with LOAD), which causes skew and glitches; the lecture’s "clock enable" lines are this MUX select. 74LS173: 4-bit D register with two load-enable inputs (G̅1, G̅2) and tri-state outputs for a shared bus; two make an 8-bit register. 74LS194: 4-bit bidirectional universal shift register (hold, shift left, shift right, parallel load).</p>');
  const draw = () => {
    $(el, '.rg').innerHTML = `<div class="arow"><span>IN</span>${bitBtns('D', D, 4)}<em>= ${val(D)}</em></div><div class="arow sum"><span>Q</span>${[3, 2, 1, 0].map(i => `<b class="${Q[i] ? 'on' : ''}">${Q[i]}</b>`).join('')}<em>= ${val(Q)}</em></div>`;
    el.querySelectorAll('.rg .bit').forEach(b => b.onclick = () => { D[+b.dataset.i] ^= 1; draw(); });
    el.querySelectorAll('[data-md]').forEach(b => b.setAttribute('aria-pressed', b.dataset.md === mode));
    const sb = $(el, '[data-sin]'); sb.innerHTML = `serial in = <b>${sin}</b>`; sb.setAttribute('aria-pressed', !!sin);
    let s = '';
    for (let k = 0; k < 4; k++) {
      const i = 3 - k, x = 30 + k * 120, nd = mode === 'hold' ? Q[i] : mode === 'load' ? D[i] : (i === 3 ? sin : Q[i + 1]);
      s += wire(D[i], [x + 20, 10], [x + 20, 40]) + T(x + 26, 22, 'IN' + i, { s: 9, f: MUTE }) +
        `<path d="M${x} 40 H${x + 60} L${x + 50} 70 H${x + 10} Z" fill="#fff" stroke="${INK}" stroke-width="1.8"/>` + T(x + 30, 60, 'MUX', { s: 9, a: 'middle', b: 1 }) +
        wire(nd, [x + 30, 70], [x + 30, 100]) + T(x + 36, 90, 'D=' + nd, { s: 9, f: nd ? ON : MUTE, b: 1 }) +
        box(x, 100, 60, 46, 'D FF', '') + wire(Q[i], [x + 30, 146], [x + 30, 186]) + T(x + 30, 200, 'Q' + i + '=' + Q[i], { s: 11, a: 'middle', b: 1, f: Q[i] ? ON : INK }) +
        dot(x + 30, 170, Q[i]) + wire(Q[i], [x + 30, 170], [x + 72, 170], [x + 72, 50], [x + 56, 50]) +
        (k < 3 ? wire(Q[i], [x + 30, 160], [x + 100, 160], [x + 100, 30], [x + 160, 30], [x + 160, 42]) : '') +
        wire(clk, [x + 4, 136], [x - 10, 136], [x - 10, 214]);
    }
    s += wire(clk, [20, 214], [500, 214]) + T(500, 228, 'CLK', { s: 10, a: 'end', b: 1, f: clk ? ON : MUTE }) + wire(sin, [10, 30], [30 + 40, 30], [30 + 40, 42]) +
      T(4, 24, 'serial', { s: 8, f: MUTE }) + T(240, 244, 'Mode: ' + mode + ' (the MUX select lines)', { s: 10, a: 'middle', f: MUTE });
    V.render($(el, '.ck'), { logic: fig(svg(520, 250, s, '4-bit register: a multiplexer and a D flip-flop per bit'), 'Each MUX shows the value its flip-flop will store at the next clock edge.'), ic: V.mod.register(D, Q, mode, clk),
      tr: '<p class="sm">Each bit is a 2-to-1 multiplexer (4 gates, 7 transistors; see the Multiplexer simulator) feeding a D flip-flop (10 gates, 18 transistors; see the Latches simulator, D flip-flop tab, Transistor circuit). One bit = 25 transistors, so this 4-bit register needs 100 and an 8-bit register 200.</p>' });
  };
  el.querySelectorAll('[data-md]').forEach(b => b.onclick = () => { mode = b.dataset.md; draw(); });
  $(el, '[data-sin]').onclick = () => { sin ^= 1; draw(); };
  $(el, '.clkb').onclick = () => {
    const n = [0, 1, 2, 3].map(i => mode === 'hold' ? Q[i] : mode === 'load' ? D[i] : (i === 3 ? sin : Q[i + 1]));
    clk = 1; n.forEach((v, i) => Q[i] = v); draw(); setTimeout(() => { clk = 0; draw(); }, 300);
  };
  draw();
};

/* ---------- 8-bit manual processor ---------- */
const PF = [['A + B', (a, b) => a + b], ['A − B', (a, b) => a + (~b & 255) + 1], ['A AND B', (a, b) => a & b], ['A OR B', (a, b) => a | b], ['A XOR B', (a, b) => a ^ b], ['NOT A', a => ~a & 255], ['A', a => a], ['B', (a, b) => b]];
const SH = [['A × 2 (shift left)', a => (a << 1)], ['A ÷ 2 (shift right)', a => a >> 1]];
W['lab-proc'] = el => {
  const R = { A: 0, B: 0, RES: 0, C: 0 };
  const ctl = { IN: 5, sa: 0, sb: 0, f: 0, sh: 0, sr: 0, CA: 0, CB: 0, CR: 0, CC: 0 };
  const PROG = [
    ['Load 5 into A', 'A ← IN', { IN: 5, sa: 0, CA: 1 }], ['Load 3 into B', 'B ← IN', { IN: 3, sb: 0, CB: 1 }],
    ['Add them', 'RES ← A + B, C ← carry', { f: 0, sr: 0, CR: 1, CC: 1 }], ['Copy the answer into A', 'A ← RES', { sa: 1, CA: 1 }],
    ['Double it with the shifter', 'RES ← A × 2', { sh: 0, sr: 1, CR: 1 }], ['Subtract B', 'A ← RES; then RES ← A − B', { sa: 1, CA: 1 }], ['…', 'RES ← A − B, C ← no-borrow', { f: 1, sr: 0, CR: 1, CC: 1 }],
  ];
  let pstep = 0, flash = null;
  el.innerHTML = head('Simulator', 'The 8-bit manual processor', 'You are the controller. Set the multiplexers and the ALU function, tick the registers that should load, then press Clock. Or press "Next step" to run a short program one register transfer at a time.') +
    `<div class="pgrid"><div class="pctl"></div><div class="ck"></div></div><div class="prog"></div>` +
    explain('This is a tiny computer with no program memory yet: a person plays the part of the control unit. Registers A and B are boxes holding numbers. The ALU does the maths on them, and the answer goes into RES. Each press of Clock does one small move, like "copy RES into A". Every program a computer runs is made of long lists of moves like these.',
      '<p>Data path from the lectures: registers A and B feed the ALU and a shifter; a MUX selects which result is written to RES; C latches the ALU carry; input MUXes choose whether A and B load external data (IN) or the fed-back result. Each register has a clock-enable (C<sub>A</sub>, C<sub>B</sub>, C<sub>RES</sub>, C<sub>C</sub>) and all enabled registers load simultaneously on the same edge, so A ← RES and RES ← f(A, B) in one step both use the old values (that is register-transfer semantics, made safe by edge-triggered flip-flops). The controller’s job, automated in the next stage, is to produce the sequence of (select, function, enable) words, one per clock. Notation: A ← A + B means "on this clock edge, A loads the ALU output".</p>');
  const draw = () => {
    const alu = PF[ctl.f][1](R.A, R.B), aluV = alu & 255, carry = +(alu > 255), shv = SH[ctl.sh][1](R.A) & 255, rin = ctl.sr ? shv : aluV;
    const ain = ctl.sa ? R.RES : ctl.IN, bin_ = ctl.sb ? R.RES : ctl.IN;
    $(el, '.pctl').innerHTML = `<label>IN (switches) = <b>${ctl.IN}</b><input type="range" min="0" max="255" value="${ctl.IN}" data-c="IN"></label>
      <label>A loads from<select data-c="sa"><option value="0">IN</option><option value="1">RES</option></select></label>
      <label>B loads from<select data-c="sb"><option value="0">IN</option><option value="1">RES</option></select></label>
      <label>ALU function<select data-c="f">${PF.map((p, i) => `<option value="${i}">${p[0]}</option>`).join('')}</select></label>
      <label>Shifter<select data-c="sh">${SH.map((p, i) => `<option value="${i}">${p[0]}</option>`).join('')}</select></label>
      <label>RES takes<select data-c="sr"><option value="0">ALU</option><option value="1">shifter</option></select></label>
      <div class="row">${['CA', 'CB', 'CR', 'CC'].map(k => `<button class="tog" data-e="${k}" aria-pressed="${!!ctl[k]}">${{ CA: 'clock A', CB: 'clock B', CR: 'clock RES', CC: 'clock C' }[k]}</button>`).join('')}</div>
      <div class="row"><button class="tog clkb">Clock ↑</button><button class="tog nx">Next step ▶</button><button class="tog rs">Reset</button></div>`;
    ['sa', 'sb', 'f', 'sh', 'sr'].forEach(k => $(el, `[data-c="${k}"]`).value = ctl[k]);
    // data path drawing
    const hot = (k) => flash && flash.includes(k);
    const reg = (x, y, w, name, v, k) => `<rect x="${x}" y="${y}" width="${w}" height="40" rx="7" fill="${hot(k) ? 'rgba(239,78,69,.14)' : '#fff'}" stroke="${ctl['C' + k[0]] || (k === 'RES' && ctl.CR) ? ON : INK}" stroke-width="2"/>` + T(x + 8, y + 16, name, { s: 10, f: MUTE, b: 1 }) + T(x + w - 8, y + 30, v + '', { s: 13, a: 'end', b: 1 });
    const mx = (x, y, lab) => `<path d="M${x} ${y} H${x + 60} L${x + 50} ${y + 26} H${x + 10} Z" fill="#fff" stroke="${INK}" stroke-width="1.8"/>` + T(x + 30, y + 17, lab, { s: 9, a: 'middle', b: 1 });
    const pa = ctl.CA, pb = ctl.CB, pr = ctl.CR;
    let s = `<rect x="110" y="10" width="140" height="34" rx="7" fill="#1d1f27"/>` + T(118, 32, 'IN = ' + ctl.IN, { s: 12, f: '#fff', b: 1 }) +
      wire(pa && !ctl.sa || pb && !ctl.sb, [180, 44], [180, 60]) + wire(pa && !ctl.sa, [180, 60], [75, 60], [75, 84]) + wire(pb && !ctl.sb, [180, 60], [255, 60], [255, 84]) + dot(180, 60, (pa && !ctl.sa) || (pb && !ctl.sb)) +
      mx(40, 84, 'MUX A') + mx(220, 84, 'MUX B') + wire(pa, [70, 110], [70, 130]) + wire(pb, [250, 110], [250, 130]) +
      reg(30, 130, 90, 'A', R.A, 'A') + reg(210, 130, 90, 'B', R.B, 'B') +
      wire(pr && !ctl.sr || ctl.CC, [75, 170], [75, 210]) + wire(pr && !ctl.sr || ctl.CC, [255, 170], [255, 190], [160, 190], [160, 210]) + dot(75, 190, pr && ctl.sr) + wire(pr && ctl.sr, [75, 190], [40, 190], [40, 260], [20, 260]) +
      `<path d="M50 210 H190 L170 254 H70 Z" fill="#fff" stroke="${INK}" stroke-width="2"/>` + T(120, 230, 'ALU', { s: 12, a: 'middle', b: 1 }) + T(120, 246, PF[ctl.f][0], { s: 10, a: 'middle', f: MUTE }) +
      `<rect x="250" y="214" width="90" height="36" rx="6" fill="#fff" stroke="${INK}" stroke-width="2"/>` + T(295, 236, 'shifter', { s: 11, a: 'middle', b: 1 }) +
      wire(pr && ctl.sr, [20, 260], [20, 200], [230, 200], [230, 232], [250, 232]) +
      wire(pr && !ctl.sr, [120, 254], [120, 276], [175, 276], [175, 290]) + wire(pr && ctl.sr, [295, 250], [295, 276], [215, 276], [215, 290]) + mx(165, 290, 'MUX R') +
      wire(ctl.CC, [80, 254], [80, 300], [70, 300], [70, 330]) + reg(30, 330, 80, 'C', R.C, 'C') +
      wire(pr, [195, 316], [195, 330]) + reg(150, 330, 100, 'RES', R.RES, 'RES') +
      wire((pa && ctl.sa) || (pb && ctl.sb), [200, 370], [200, 390], [360, 390], [360, 97], [282, 97]) + wire(pa && ctl.sa, [200, 390], [10, 390], [10, 97], [42, 97]) + dot(200, 390, (pa && ctl.sa) || (pb && ctl.sb)) +
      T(262, 346, 'ALU = ' + aluV + (PF[ctl.f][0].includes('+') || PF[ctl.f][0].includes('−') ? ', carry ' + carry : ''), { s: 10, f: MUTE }) + T(262, 362, 'shifter = ' + shv, { s: 10, f: MUTE }) + T(212, 405, 'result bus (RES fed back)', { s: 9, f: MUTE });
    $(el, '.ck').innerHTML = fig(svg(380, 412, s, '8-bit manual processor data path'), 'Red paths will be used at the next clock edge. A register with a red outline has its clock enabled.');
    const p = PROG[pstep % PROG.length];
    $(el, '.prog').innerHTML = `<ol class="psteps">${PROG.map((q, i) => `<li class="${i === pstep % PROG.length ? 'cur' : i < pstep ? 'done' : ''}"><b>${q[0]}</b> <code>${q[1]}</code></li>`).join('')}</ol>`;
    el.querySelectorAll('[data-c]').forEach(x => x.oninput = x.onchange = () => { ctl[x.dataset.c] = +x.value; draw(); });
    el.querySelectorAll('[data-e]').forEach(x => x.onclick = () => { ctl[x.dataset.e] ^= 1; draw(); });
    $(el, '.clkb').onclick = () => {
      const changed = [];
      const nA = ain, nB = bin_, nR = rin, nC = carry;
      if (ctl.CA) { R.A = nA; changed.push('A'); } if (ctl.CB) { R.B = nB; changed.push('B'); } if (ctl.CR) { R.RES = nR; changed.push('RES'); } if (ctl.CC) { R.C = nC; changed.push('C'); }
      flash = changed; draw(); setTimeout(() => { flash = null; draw(); }, 500);
    };
    $(el, '.nx').onclick = () => { Object.assign(ctl, { CA: 0, CB: 0, CR: 0, CC: 0 }, PROG[pstep % PROG.length][2]); draw(); $(el, '.clkb').onclick(); Object.assign(ctl, { CA: 0, CB: 0, CR: 0, CC: 0 }); pstep++; if (pstep >= PROG.length) pstep = 0; };
    $(el, '.rs').onclick = () => { Object.assign(R, { A: 0, B: 0, RES: 0, C: 0 }); pstep = 0; Object.assign(ctl, { CA: 0, CB: 0, CR: 0, CC: 0 }); draw(); };
  };
  draw();
};

/* ---------- with RAM: fetch and execute ---------- */
const OPS = { 1: 'LDA', 2: 'ADD', 3: 'SUB', 4: 'STA', 6: 'JMP', 14: 'OUT', 15: 'HLT', 0: 'NOP' };
const MICRO = {
  LDA: [['MAR ← IR.address', 'IR', 'MAR'], ['MDR ← RAM[MAR]', 'RAM', 'MDR'], ['A ← MDR', 'MDR', 'A']],
  ADD: [['MAR ← IR.address', 'IR', 'MAR'], ['MDR ← RAM[MAR]', 'RAM', 'MDR'], ['B ← MDR', 'MDR', 'B'], ['A ← A + B', 'ALU', 'A']],
  SUB: [['MAR ← IR.address', 'IR', 'MAR'], ['MDR ← RAM[MAR]', 'RAM', 'MDR'], ['B ← MDR', 'MDR', 'B'], ['A ← A − B', 'ALU', 'A']],
  STA: [['MAR ← IR.address', 'IR', 'MAR'], ['MDR ← A', 'A', 'MDR'], ['RAM[MAR] ← MDR', 'MDR', 'RAM']],
  JMP: [['PC ← IR.address', 'IR', 'PC']], OUT: [['OUT ← A', 'A', 'OUT']], HLT: [['halt: the clock stops', '', '']], NOP: [],
};
const FETCH = [['F1: MAR ← PC', 'PC', 'MAR'], ['F2: MDR ← RAM[MAR], PC ← PC + 1', 'RAM', 'MDR'], ['F3: IR ← MDR', 'MDR', 'IR']];
const PROGS = {
  add: { name: '28 + 14 = ?', ram: [0x1E, 0x2F, 0xE0, 0xF0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 28, 14] },
  sub: { name: '50 − 8, store, show', ram: [0x1E, 0x3F, 0x4D, 0xE0, 0xF0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50, 8] },
  count: { name: 'Count up by 3 forever', ram: [0x2F, 0xE0, 0x60, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3] },
};
W['lab-fetch'] = el => {
  let S, prog = 'add', timer = null;
  const reset = () => { S = { PC: 0, MAR: 0, MDR: 0, IR: 0, A: 0, B: 0, OUT: null, C: 0, RAM: [...PROGS[prog].ram], step: 0, last: null, halt: 0, log: [] }; };
  el.innerHTML = head('Simulator', 'Adding RAM: fetch and execute', 'The program now lives in memory. Every instruction is fetched in three clock steps (F1–F3), then executed in a few more. Press Step to move one clock, or Run.') +
    `<div class="row">${Object.entries(PROGS).map(([k, p]) => `<button class="tog" data-pg="${k}">${p.name}</button>`).join('')}</div><div class="row"><button class="tog st">Step ▶</button><button class="tog rn">Run</button><button class="tog rs">Reset</button></div><div class="pgrid"><div class="ck"></div><div class="ramw"></div></div><div class="flog"></div>` +
    explain('The computer keeps its instructions in memory, like a recipe written on numbered lines. The program counter (PC) is a finger pointing at the next line. To fetch, the computer reads the line under the finger, moves the finger down one line, and puts the instruction where it can read it (IR). Then it does what the line says. Fetch, do, fetch, do: that is all a computer ever does, billions of times a second.',
      '<p>Fetch, as in the lectures: F1 MAR ← PC; F2 MDR ← M[MAR], PC ← PC + 1; F3 IR ← MDR. The opcode (IR[7:4] here) is decoded, and execute steps E1… follow, e.g. ADD: MAR ← IR.addr; MDR ← M[MAR]; B ← MDR; A ← A + B. Every step is one register transfer on the shared bus, so the control unit is a step counter (T-states) plus a decoder, and each control line = Σ(opcode<sub>i</sub> · T<sub>k</sub>). This is the von Neumann model: program and data share one memory and one bus, which is also its bottleneck. This 8-bit version uses a 4-bit opcode and a 4-bit address (16 bytes of RAM, 74LS189 × 2), the same scheme as Ben Eater’s design; the 32-bit lecture machine widens every field.</p>');
  const micro = () => { const op = OPS[S.IR >> 4] || 'NOP'; return S.step < 3 ? FETCH[S.step] : MICRO[op][S.step - 3]; };
  const tick = () => {
    if (S.halt) return;
    const m = micro(), op = OPS[S.IR >> 4] || 'NOP';
    if (!m) { S.step = 0; return tick(); }
    const t = m[0], a = S.IR & 15;
    if (t.startsWith('F1')) S.MAR = S.PC;
    else if (t.startsWith('F2')) { S.MDR = S.RAM[S.MAR]; S.PC = (S.PC + 1) & 15; }
    else if (t.startsWith('F3')) S.IR = S.MDR;
    else if (t === 'MAR ← IR.address') S.MAR = a;
    else if (t === 'MDR ← RAM[MAR]') S.MDR = S.RAM[S.MAR];
    else if (t === 'A ← MDR') S.A = S.MDR;
    else if (t === 'B ← MDR') S.B = S.MDR;
    else if (t === 'A ← A + B') { const r = S.A + S.B; S.C = +(r > 255); S.A = r & 255; }
    else if (t === 'A ← A − B') { const r = S.A + (~S.B & 255) + 1; S.C = +(r > 255); S.A = r & 255; }
    else if (t === 'MDR ← A') S.MDR = S.A;
    else if (t === 'RAM[MAR] ← MDR') S.RAM[S.MAR] = S.MDR;
    else if (t === 'PC ← IR.address') S.PC = a;
    else if (t === 'OUT ← A') S.OUT = S.A;
    else if (t.startsWith('halt')) { S.halt = 1; stop(); }
    S.last = m; S.log.unshift(`${S.step < 3 ? 'fetch' : op} · ${t}`); S.log = S.log.slice(0, 6);
    S.step++; const len = 3 + (MICRO[OPS[S.IR >> 4] || 'NOP'] || []).length; if (S.step >= len && !S.halt) S.step = 0;
    draw();
  };
  const stop = () => { clearInterval(timer); timer = null; const r = $(el, '.rn'); if (r) r.textContent = 'Run'; };
  const draw = () => {
    const src = S.last && S.last[1], dst = S.last && S.last[2], on = k => k === src || k === dst;
    const L = [['PC', S.PC, 20], ['MAR', S.MAR, 80], ['RAM', '16 × 8', 140], ['MDR', S.MDR, 210], ['IR', S.IR, 270]];
    const Rr = [['A', S.A, 20], ['ALU', '', 85], ['B', S.B, 150], ['OUT', S.OUT === null ? '–' : S.OUT, 215]];
    let s = wire(!!src, [230, 14], [230, 320]) + T(236, 330, 'bus', { s: 10, f: MUTE });
    L.forEach(([n, v, y]) => {
      const h = n === 'RAM' ? 56 : 40;
      s += `<rect x="30" y="${y}" width="150" height="${h}" rx="7" fill="${n === dst ? 'rgba(239,78,69,.14)' : '#fff'}" stroke="${on(n) ? ON : INK}" stroke-width="2"/>` + T(40, y + 17, n, { s: 10, b: 1, f: MUTE }) +
        T(170, y + 30, n === 'RAM' ? v : (n === 'IR' ? bin(v, 8) + ' ' + (OPS[v >> 4] || '?') : v + (n === 'PC' || n === 'MAR' ? '' : ' (' + bin(v, 8) + ')')), { s: 12, a: 'end', b: 1 }) + wire(on(n), [180, y + h / 2], [230, y + h / 2]);
    });
    Rr.forEach(([n, v, y]) => {
      s += `<rect x="280" y="${y}" width="120" height="40" rx="7" fill="${n === dst ? 'rgba(239,78,69,.14)' : '#fff'}" stroke="${on(n) ? ON : INK}" stroke-width="2"/>` + T(290, y + 17, n, { s: 10, b: 1, f: MUTE }) + T(392, y + 30, n === 'ALU' ? (S.C ? 'carry 1' : '') : v, { s: 13, a: 'end', b: 1 }) + wire(on(n), [230, y + 20], [280, y + 20]);
    });
    s += wire(0, [340, 60], [340, 85]) + wire(0, [340, 150], [340, 125]) +
      T(30, 352, S.halt ? 'HALTED' : 'next step: ' + (micro() ? micro()[0] : 'F1'), { s: 11, b: 1, f: S.halt ? ON : INK });
    $(el, '.ck').innerHTML = fig(svg(420, 362, s, 'Computer with RAM: registers on a shared bus'), S.last ? 'Just done: ' + S.last[0] : 'Press Step to run F1.');
    $(el, '.ramw').innerHTML = `<table class="tt ram"><tr><th>addr</th><th>value</th><th>meaning</th></tr>${S.RAM.map((v, i) => `<tr class="${i === S.PC ? 'cur' : ''} ${i === S.MAR && S.last ? 'mar' : ''}"><td>${bin(i, 4)}</td><td>${bin(v, 8)}</td><td>${i < 13 && v ? (OPS[v >> 4] || '?') + (['LDA', 'ADD', 'SUB', 'STA', 'JMP'].includes(OPS[v >> 4]) ? ' ' + (v & 15) : '') : v}</td></tr>`).join('')}</table><p class="sm">Highlighted row: where PC points.</p>`;
    $(el, '.flog').innerHTML = `<p class="sm"><b>Last clock steps:</b> ${S.log.map(x => `<code>${x}</code>`).join(' ← ') || '–'}</p>`;
    el.querySelectorAll('[data-pg]').forEach(b => b.setAttribute('aria-pressed', b.dataset.pg === prog));
  };
  el.querySelectorAll('[data-pg]').forEach(b => b.onclick = () => { prog = b.dataset.pg; stop(); reset(); draw(); });
  $(el, '.st').onclick = () => { stop(); tick(); };
  $(el, '.rn').onclick = () => { if (timer) return stop(); $(el, '.rn').textContent = 'Pause'; timer = setInterval(tick, 450); };
  $(el, '.rs').onclick = () => { stop(); reset(); draw(); };
  reset(); draw();
};

/* ---------- 32-bit instruction format ---------- */
W['lab-instr32'] = el => {
  el.innerHTML = head('Simulator', 'The 32-bit instruction word', 'Type an instruction in hexadecimal (8 digits). The fields light up: operation code, destination register, source register and memory address, as in the 32-bit manual processor.') +
    `<label>Instruction (hex): <input class="hx" value="0x01530020" spellcheck="false" style="font-family:monospace;max-width:180px"></label><div class="ck"></div><div class="out"></div>` +
    explain('An instruction is just a number, but different parts of the number mean different things, like a postal address: country, city, street, house. The first part says what to do, the next two say which registers to use, and the last part says where in memory.',
      '<p>Fields: bits 31–24 opcode (256 possible operations), 23–20 destination register, 19–16 source register (4 bits each, enough for R0–R6 plus spares), 15–0 address (64 K words). The controller decodes the opcode and steps through register transfers, for ADD: A ← R<sub>dest</sub>; B ← R<sub>src</sub>; R<sub>dest</sub> ← ALU, C ← carry. A bit mask (AND with 0x0000FFFF) extracts the address field onto the bus. The lecture design drives 15 clock-enables (C0–C14), 7 MUX selects (S0–S6) and 5 ALU function lines (F0–F4) from this decoder and a step counter. Same idea as the 8-bit machine, only wider.</p>');
  const COLS = [['opcode', 24, 8, '#ef4e45'], ['dest', 20, 4, '#2a78d6'], ['src', 16, 4, '#1f9d63'], ['address', 0, 16, '#b26be0']];
  const draw = () => {
    let v = parseInt($(el, '.hx').value.replace(/^0x/i, ''), 16); if (!Number.isFinite(v)) v = 0; v = v >>> 0;
    let s = '';
    for (let b = 31; b >= 0; b--) {
      const x = 10 + (31 - b) * 17, bit = v >>> b & 1, col = COLS.find(c => b >= c[1] && b < c[1] + c[2])[3];
      s += `<rect x="${x}" y="30" width="16" height="26" rx="3" fill="${bit ? col : '#fff'}" stroke="${col}" stroke-width="1.5"/>` + T(x + 8, 48, bit, { s: 11, a: 'middle', b: 1, f: bit ? '#fff' : col }) + (b % 4 === 0 || b === 31 ? T(x + 8, 22, b, { s: 8, a: 'middle', f: MUTE }) : '');
    }
    COLS.forEach(([n, lo, w, col]) => { const x1 = 10 + (31 - (lo + w - 1)) * 17, x2 = 10 + (31 - lo) * 17 + 16; s += `<path d="M${x1} 64 V70 H${x2} V64" fill="none" stroke="${col}" stroke-width="2"/>` + T((x1 + x2) / 2, 86, n, { s: 11, a: 'middle', b: 1, f: col }); });
    $(el, '.ck').innerHTML = fig(svg(570, 96, s, '32-bit instruction fields'));
    const op = v >>> 24, d = v >>> 20 & 15, sr = v >>> 16 & 15, ad = v & 0xffff;
    $(el, '.out').innerHTML = `<div><b>${op} (0x${op.toString(16).padStart(2, '0')})</b><span>opcode</span></div><div><b>R${d}</b><span>destination</span></div><div><b>R${sr}</b><span>source</span></div><div><b>${ad} (0x${ad.toString(16).padStart(4, '0')})</b><span>address</span></div>
      <div class="ok" style="grid-column:1/-1"><b>If this opcode is ADD: A ← R${d} · B ← R${sr} · R${d} ← A + B, C ← carry</b><span>three clock steps after the fetch</span></div>`;
  };
  $(el, '.hx').oninput = draw; draw();
};

document.querySelectorAll('.widget[data-w^="lab-"]').forEach(el => { const f = W[el.dataset.w]; if (f) f(el); });
})();
