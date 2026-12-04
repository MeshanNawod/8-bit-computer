// Course-path simulators: they follow the order of the Computer Architecture lectures
// (combinational recap → K-maps → arithmetic, MUX, decoders, comparators → ALU → feedback
// and timing → registers → 8-bit manual processor → with RAM → 32-bit). Each has a live
// circuit or data-path diagram and a two-level explanation: plain words, then engineering detail.
(() => {
const $ = (el, s) => el.querySelector(s);
const { svg, wire, wireW, dot, T, pill, gate, box, ON, OFF, INK, MUTE } = window.CKT.h;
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

/* ---------- canonical forms and Karnaugh maps (3 variables, with don't cares) — Lecture 2 ---------- */
function minimise(ones, dc = []) {
  const ok = [...ones, ...dc], cubes = [];
  for (let a of [0, 1, 2]) for (let b of [0, 1, 2]) for (let c of [0, 1, 2]) {
    const ms = [];
    for (let m = 0; m < 8; m++) { const v = [m >> 2 & 1, m >> 1 & 1, m & 1]; if ([a, b, c].every((x, i) => x === 2 || x === v[i])) ms.push(m); }
    if (ms.every(m => ok.includes(m)) && ms.some(m => ones.includes(m))) cubes.push({ t: [a, b, c], ms });
  }
  const primes = cubes.filter(c => !cubes.some(d => d !== c && d.ms.length > c.ms.length && c.ms.every(m => d.ms.includes(m))));
  if (!ones.length) return [];
  let best = null;
  const lits = s => s.reduce((n, p) => n + p.t.filter(x => x !== 2).length, 0);
  for (let mask = 1; mask < 1 << primes.length; mask++) {
    const sel = primes.filter((_, i) => mask >> i & 1);
    if (best && sel.length > best.length) continue;
    if (ones.every(m => sel.some(p => p.ms.includes(m))) && (!best || sel.length < best.length || lits(sel) < lits(best))) best = sel;
  }
  return best;
}
const term = t => t.every(x => x === 2) ? '1' : t.map((x, i) => x === 2 ? '' : x ? 'ABC'[i] : `<span class="ov">${'ABC'[i]}</span>`).join('');
W['lab-kmap'] = el => {
  let out = [0, 1, 0, 1, 0, 1, 1, 1];
  const COL = ['#ef4e45', '#2a78d6', '#1f9d63', '#b26be0', '#e08a1e'], show = v => v === 2 ? 'X' : v;
  el.innerHTML = head('Simulator', 'Truth table → canonical form → Karnaugh map → fewest gates', 'Click the R column to write any 3-input function: each click goes 0 → 1 → X (don’t care) → 0. The site writes the canonical minterm and maxterm forms, draws the Karnaugh map, circles the biggest groups and gives the smallest sum of products.') +
    `<div class="row"><button class="tog" data-p="ex">Lecture example: R = C + A·B</button><button class="tog" data-p="maj">Majority vote</button><button class="tog" data-p="sum">Full adder SUM</button><button class="tog" data-p="dc">With don’t cares</button><button class="tog" data-p="clr">Clear</button></div><div class="kgrid"><div class="ktt"></div><div class="kmw"></div></div><div class="kres"></div>` +
    explain('A truth table lists every possible input and what the output should be. The Karnaugh map is the same table rearranged so that neighbouring boxes differ by only one input. Circle neighbouring 1s in groups of 1, 2 or 4 (never 3): inside a group, any input that changes does not matter, so you can drop it. Bigger groups mean fewer gates. An X is an input that will never happen, so you may count it as a 1 if that makes a group bigger.',
      '<p>Canonical minterm form: OR together the minterm of every row where R = 1 (e.g. A′·B·C is 1 only for A = 0, B = 1, C = 1). Canonical maxterm form: AND together the maxterm of every row where R = 0, using the variable where the input is 0 and its complement where it is 1. The map uses the order 00, 01, 11, 10 so adjacent cells, including the wrap-around edges, differ in one variable; a circle of 2<sup>k</sup> cells drops k variables because X·Y + X·Y′ = X. Rules from the lecture: a circle covers only 1s (or Xs), its size in each direction is a power of 2, and larger is better. Don’t cares inside a circle become 1, outside become 0, and the finished circuit must then be checked for every input (Lecture 4’s counter and the traffic-light case study show why). The tool finds all prime implicants and the smallest cover, which is what the hand method aims for. Finally, AND-OR becomes NAND-NAND to save size (gate sizes from the lecture: inverter 3, NAND/NOR 4, AND/OR 6, XOR 8).</p>');
  const draw = () => {
    const ones = [], zeros = [], dcs = [];
    out.forEach((v, i) => (v === 1 ? ones : v === 2 ? dcs : zeros).push(i));
    const best = minimise(ones, dcs) || [];
    $(el, '.ktt').innerHTML = `<table class="tt"><tr><th>#</th><th>A</th><th>B</th><th>C</th><th>R</th></tr>${out.map((v, m) => `<tr><td class="mu">m${m}</td><td>${m >> 2 & 1}</td><td>${m >> 1 & 1}</td><td>${m & 1}</td><td><button class="bit" data-m="${m}" aria-pressed="${v === 1}">${show(v)}</button></td></tr>`).join('')}</table>`;
    const order = [0, 1, 3, 2];
    let g = '<table class="kmap"><tr><th class="corner">A \\ BC</th>' + order.map(o => `<th>${bin(o, 2)}</th>`).join('') + '</tr>';
    for (let a = 0; a < 2; a++) {
      g += `<tr><th>${a}</th>` + order.map(bc => {
        const m = a * 4 + bc, tags = best.map((p, i) => p.ms.includes(m) ? `<i style="background:${COL[i % 5]}"></i>` : '').join('');
        return `<td class="${out[m] === 1 ? 'one' : out[m] === 2 ? 'dc' : ''}"><b>${show(out[m])}</b><small>m${m}</small><span class="gr">${tags}</span></td>`;
      }).join('') + '</tr>';
    }
    $(el, '.kmw').innerHTML = g + '</table><p class="sm">Coloured bars show which circle (group) each cell is in.</p>';
    const minterm = ones.length ? ones.map(m => [0, 1, 2].map(i => (m >> (2 - i) & 1) ? 'ABC'[i] : 'ABC'[i] + '′').join('·')).join(' + ') : '0';
    const maxterm = zeros.length ? zeros.map(m => '(' + [0, 1, 2].map(i => (m >> (2 - i) & 1) ? 'ABC'[i] + '′' : 'ABC'[i]).join('+') + ')').join('·') : '1';
    const minimal = !ones.length ? '0' : best.map((p, i) => `<span style="color:${COL[i % 5]}">${term(p.t)}</span>`).join(' + ');
    const lits = best.reduce((n, p) => n + p.t.filter(x => x !== 2).length, 0);
    $(el, '.kres').innerHTML = `<div class="out"><div><b>R = Σm(${ones.join(', ')})${dcs.length ? ' + d(' + dcs.join(', ') + ')' : ''}</b><span>minterm form: ${minterm}</span></div><div><b>R = ΠM(${zeros.join(', ')})</b><span>maxterm form: ${maxterm}</span></div><div class="ok"><b>R = ${minimal}</b><span>smallest: ${best.length} term${best.length === 1 ? '' : 's'}, ${lits} literal${lits === 1 ? '' : 's'}</span></div></div>`;
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { out[+b.dataset.m] = (out[+b.dataset.m] + 1) % 3; draw(); });
  };
  const P = { ex: [0, 1, 0, 1, 0, 1, 1, 1], maj: [0, 0, 0, 1, 0, 1, 1, 1], sum: [0, 1, 1, 0, 1, 0, 0, 1], dc: [2, 0, 1, 1, 2, 0, 1, 1], clr: [0, 0, 0, 0, 0, 0, 0, 0] };
  el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { out = [...P[b.dataset.p]]; draw(); });
  draw();
};

/* ---------- subtraction (borrow and payback) and the 2-bit multiplier — Lecture 3 ---------- */
W['lab-sub'] = el => {
  const st = { a: 1, b: 0, p: 1 }, A = [1, 0, 0, 1, 1], B = [0, 1, 1, 0, 1];
  el.innerHTML = head('Simulator', 'Full subtractor and a 5-bit subtraction', 'The lecture’s borrow-and-payback method: DIFFERENCE = A ⊕ B ⊕ P and BORROW = B·P + A′·(B ⊕ P). Below it, the lecture exercise 11001 − 10110, worked bit by bit.') +
    `<div class="row">${tog('a', 'A', 1)}${tog('b', 'B', 0)}${tog('p', 'P (borrow in)', 1)}</div><div class="ck"></div><div class="adder4 sb5"></div>` +
    explain('Subtracting in binary is like subtracting on paper. When the top digit is too small, you borrow 1 from the next column, and that column has to pay it back. P is the borrow coming in from the column on the right; BORROW is the one this column passes to the left.',
      '<p>Truth table (Lecture 3): DIFFERENCE is the same XOR chain as the adder’s SUM. BORROW = B·P + A′·(B + P), and B + P may be replaced by B ⊕ P because the case B = P = 1 is already covered by B·P; that lets the XOR be shared, saving one gate. The lecture also gives the alternative that most chips use: A − B = A + (two’s complement of B) = A + B′ + 1, i.e. invert B and set the adder’s carry in to 1, so one adder does both jobs.</p>');
  const draw = () => {
    sync(); const { a, b, p } = st, x = b ^ p, d = a ^ x, na = +!a, g1 = na & x, g2 = b & p, bo = g1 | g2;
    $(el, '.ck').innerHTML = fig(svg(520, 245, pill(4, 30, 'A', a) + wire(a, [46, 30], [230, 30]) + dot(70, 30, a) + wire(a, [70, 30], [70, 80], [140, 80]) + gate('NOT', 140, 80, na) + wire(na, [186, 80], [245, 80], [245, 130], [260, 130]) +
      pill(4, 120, 'B', b) + wire(b, [46, 120], [130, 120]) + dot(100, 120, b) + wire(b, [100, 120], [100, 190], [260, 190]) +
      pill(4, 210, 'P', p) + wire(p, [46, 210], [115, 210], [115, 140], [130, 140]) + dot(115, 210, p) + wire(p, [115, 210], [260, 210]) +
      gate('XOR', 130, 130, x) + wire(x, [178, 130], [200, 130]) + dot(200, 130, x) + wire(x, [200, 130], [200, 50], [230, 50]) + wire(x, [200, 130], [200, 150], [260, 150]) + T(206, 124, 'B⊕P', { s: 9, f: MUTE }) +
      gate('XOR', 230, 40, d) + wire(d, [278, 40], [380, 40]) + T(386, 44, 'DIFFERENCE = ' + d, { b: 1, f: d ? ON : INK }) +
      gate('AND', 260, 140, g1) + gate('AND', 260, 200, g2) + wire(g1, [308, 140], [320, 140], [320, 160], [340, 160]) + wire(g2, [308, 200], [320, 200], [320, 180], [340, 180]) +
      gate('OR', 340, 170, bo) + wire(bo, [388, 170], [400, 170]) + T(404, 174, 'BORROW = ' + bo, { b: 1, f: bo ? ON : INK }), 'Full subtractor'), 'One-bit full subtractor, drawn as in Lecture 3 (with the B ⊕ P form).');
    let pin = 0; const D = [], Bo = [];
    for (let i = 0; i < 5; i++) { const t = A[i] - B[i] - pin; D[i] = t & 1; Bo[i] = +(t < 0); pin = Bo[i]; }
    const va = val(A), vb = val(B);
    $(el, '.sb5').innerHTML = `<div class="arow"><span>A</span>${bitBtns('A', A, 5)}<em>= ${va}</em></div><div class="arow"><span>B</span>${bitBtns('B', B, 5)}<em>= ${vb}</em></div>
      <div class="arow carry"><span>borrow</span>${[4, 3, 2, 1, 0].map(i => `<i class="${Bo[i] ? 'on' : ''}">${Bo[i]}</i>`).join('')}</div>
      <div class="arow sum"><span>A − B</span>${[4, 3, 2, 1, 0].map(i => `<b class="${D[i] ? 'on' : ''}">${D[i]}</b>`).join('')}<em>= ${val(D)}${Bo[4] ? ' (final borrow 1: A < B, the answer wrapped round)' : ''}</em></div>`;
    el.querySelectorAll('.sb5 .bit').forEach(bt => bt.onclick = () => { (bt.dataset.r === 'A' ? A : B)[+bt.dataset.i] ^= 1; draw(); });
  };
  const sync = toggles(el, st, () => draw()); draw();
};
W['lab-mul2'] = el => {
  const A = [1, 1], B = [0, 1];
  el.innerHTML = head('Simulator', '2-bit multiplier', 'For single bits, × is just AND, and × 2 is a shift left done by wiring. Four AND gates and two half adders multiply two 2-bit numbers (Lecture 3).') +
    `<div class="adder4 m2"></div><div class="ck"></div>` +
    explain('Multiplying in binary is long multiplication with only 0s and 1s. 1 × 1 = 1 and anything × 0 = 0, which is exactly what an AND gate does. The partial answers are then added, each moved one place left, just like on paper.',
      '<p>a1a0 × b1b0 = (a1·b1)·2² + (a0·b1)·2 + (a1·b0)·2 + a0·b0. op0 = A0·B0; the two middle products go into a half adder (S → op1, carry up); A1·B1 and that carry go into a second half adder (S → op2, C → op3). A 4-bit multiplier uses four of these 2-bit multipliers (base-4 digits) and three 4-bit adders; 8 bits uses four 4-bit multipliers and three 8-bit adders, and so on. This handles unsigned numbers only.</p>');
  const draw = () => {
    const p11 = A[1] & B[1], p01 = A[0] & B[1], p10 = A[1] & B[0], p00 = A[0] & B[0], s1 = p01 ^ p10, c1 = p01 & p10, s2 = p11 ^ c1, c2 = p11 & c1;
    $(el, '.m2').innerHTML = `<div class="arow"><span>A</span>${bitBtns('A', A, 2)}<em>= ${val(A)}</em></div><div class="arow"><span>B</span>${bitBtns('B', B, 2)}<em>= ${val(B)}</em></div><div class="arow sum"><span>A×B</span>${[c2, s2, s1, p00].map(v => `<b class="${v ? 'on' : ''}">${v}</b>`).join('')}<em>= ${val(A) * val(B)}</em></div>`;
    el.querySelectorAll('.m2 .bit').forEach(bt => bt.onclick = () => { (bt.dataset.r === 'A' ? A : B)[+bt.dataset.i] ^= 1; draw(); });
    const ins = (x, y, n1, v1, n2, v2) => wire(v1, [x - 30, y - 10], [x, y - 10]) + T(x - 34, y - 6, n1, { s: 10, a: 'end', b: 1, f: v1 ? ON : INK }) + wire(v2, [x - 30, y + 10], [x, y + 10]) + T(x - 34, y + 14, n2, { s: 10, a: 'end', b: 1, f: v2 ? ON : INK });
    const ha = (x, y, a, b2, s, c) => box(x, y, 80, 60, 'Half adder', '') + T(x + 4, y + 18, 'A', { s: 9, f: MUTE }) + T(x + 4, y + 50, 'B', { s: 9, f: MUTE }) + T(x + 70, y + 18, 'S', { s: 9, f: MUTE }) + T(x + 70, y + 50, 'C', { s: 9, f: MUTE });
    let s = ins(80, 40, 'A1', A[1], 'B1', B[1]) + gate('AND', 80, 40, p11) + ins(80, 110, 'A0', A[0], 'B1', B[1]) + gate('AND', 80, 110, p01) +
      ins(80, 170, 'A1', A[1], 'B0', B[0]) + gate('AND', 80, 170, p10) + ins(80, 240, 'A0', A[0], 'B0', B[0]) + gate('AND', 80, 240, p00) +
      ha(220, 110, p01, p10, s1, c1) + wire(p01, [128, 110], [190, 110], [190, 125], [220, 125]) + wire(p10, [128, 170], [190, 170], [190, 155], [220, 155]) +
      ha(370, 20, p11, c1, s2, c2) + wire(p11, [128, 40], [370, 40]) + wire(c1, [300, 155], [330, 155], [330, 70], [370, 70]) +
      wire(s1, [300, 125], [470, 125]) + T(476, 129, 'op1 = ' + s1, { b: 1, f: s1 ? ON : INK }) + wire(s2, [450, 35], [470, 35]) + T(476, 39, 'op2 = ' + s2, { b: 1, f: s2 ? ON : INK }) +
      wire(c2, [450, 65], [470, 65]) + T(476, 69, 'op3 = ' + c2, { b: 1, f: c2 ? ON : INK }) + wire(p00, [128, 240], [470, 240]) + T(476, 244, 'op0 = ' + p00, { b: 1, f: p00 ? ON : INK }) +
      T(160, 30, 'A1·B1', { s: 9, f: MUTE }) + T(140, 104, 'A0·B1', { s: 9, f: MUTE }) + T(140, 184, 'A1·B0', { s: 9, f: MUTE }) + T(140, 234, 'A0·B0', { s: 9, f: MUTE });
    $(el, '.ck').innerHTML = fig(svg(560, 290, s, '2-bit multiplier: four AND gates and two half adders'), `${val(A)} × ${val(B)} = ${val(A) * val(B)} = ${c2}${s2}${s1}${p00} in binary.`);
  };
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
    V.render($(el, '.ck'), { logic: L1 + L2, ic: mv.ic, tr: fig(window.CKT.muxTransistor(d0, d1, s).replace('class="ckt"', 'class="ckt wide"'), `The whole 2-to-1 multiplexer from 7 BC547s, every wire drawn: S = ${s}, so Y = D${s} = ${y}. A transistor marked ON is a closed switch to ground.`) +
      '<h5 class="trh">How to build it on a breadboard</h5><ol class="sm trsteps"><li>Build the NOT stage (1 transistor): S through 10 kΩ to the base, 1 kΩ from +5 V to the collector, emitter to 0 V. The collector is S̄.</li><li>Build NAND n1 (2 transistors in series): D0 on the top base, S̄ on the bottom base, 1 kΩ pull-up. Test it alone: n1 = 0 only when D0 = 1 and S = 0.</li><li>Build NAND n2 the same way with D1 and S.</li><li>Build the last NAND with n1 and n2 on its bases. Its collector is Y. Put an LED with a 220 Ω resistor from Y to 0 V, or better, feed Y into the next stage.</li><li>Test all 8 rows: with S = 0 the LED must follow D0; with S = 1 it must follow D1.</li><li>For a 4-to-1 multiplexer, build three of these (two for the inputs, one to choose between them), or a 2-to-4 decoder plus four NANDs and a final NAND: about 18 transistors. An 8-bit 2-to-1 MUX for the processor needs 8 of these, sharing one NOT: 57 transistors.</li></ol>' +
      '<h5 class="trh">The same circuit as separate gates</h5>' + mv.tr });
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
      pill(4, 112, 'A0', a0) + wire(a0, [54, 112], [250, 112], [250, 340]) + dot(100, 112, a0) + wire(a0, [100, 112], [100, 140], [124, 140]) + gate('NOT', 124, 140, n0) + wire(n0, [170, 140], [200, 140], [200, 340]) +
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
    explain('To compare two numbers you look at the biggest digit first. If they are different, you already know which number is bigger. If they are the same, you move to the next digit. The 1-bit circuit does one digit: A is bigger only if A is 1 and B is 0, and they are equal when neither of those is true, so a NOR gate on the other two outputs gives A = B.',
      '<p>1-bit: G = A·B̄, L = Ā·B, E = ¬(A ⊕ B) = A⊙B, and G + E + L = 1 always. n-bit equality: E = Π (A<sub>i</sub> ⊙ B<sub>i</sub>). Greater-than: G = A<sub>3</sub>B̄<sub>3</sub> + E<sub>3</sub>A<sub>2</sub>B̄<sub>2</sub> + E<sub>3</sub>E<sub>2</sub>A<sub>1</sub>B̄<sub>1</sub> + E<sub>3</sub>E<sub>2</sub>E<sub>1</sub>A<sub>0</sub>B̄<sub>0</sub>. The 74LS85 adds cascade inputs (A&gt;B, A=B, A&lt;B in) so chips chain for 8 bits. An ALU often does this instead by subtracting: A − B gives zero ⇒ equal, and the borrow ⇒ A &lt; B (unsigned). Jump-if-zero and jump-if-carry instructions use exactly those flags.</p>');
  const draw = () => {
    sync(); const { a, b } = st, na = +!a, nb = +!b, gt = a & nb, lt = na & b, eq = +(a === b);
    const cl = fig(svg(470, 200, pill(4, 30, 'A', a) + wire(a, [46, 30], [200, 30]) + dot(80, 30, a) + wire(a, [80, 30], [80, 150], [110, 150]) + gate('NOT', 110, 150, na) + wire(na, [156, 150], [200, 150]) +
      pill(4, 170, 'B', b) + wire(b, [46, 170], [200, 170]) + dot(60, 170, b) + wire(b, [60, 170], [60, 50], [110, 50]) + gate('NOT', 110, 50, nb) + wire(nb, [156, 50], [200, 50]) +
      gate('AND', 200, 40, gt) + gate('AND', 200, 160, lt) + dot(270, 40, gt) + dot(270, 160, lt) + wire(gt, [270, 40], [270, 90], [290, 90]) + wire(lt, [270, 160], [270, 110], [290, 110]) + gate('NOR', 290, 100, eq) +
      wire(gt, [248, 40], [370, 40]) + T(376, 44, 'A>B = ' + gt, { b: 1, f: gt ? ON : INK }) + wire(eq, [348, 100], [370, 100]) + T(376, 104, 'A=B = ' + eq, { b: 1, f: eq ? ON : INK }) + wire(lt, [248, 160], [370, 160]) + T(376, 164, 'A<B = ' + lt, { b: 1, f: lt ? ON : INK }), '1-bit comparator'), '1-bit comparator as in Lecture 5: A&gt;B = A·B′, A&lt;B = A′·B, and A=B = NOR of the other two.');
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

/* ---------- 4-bit ALU — function table exactly as in Lecture 6/7 ---------- */
const subN = (x, y, ci, m) => { const d = x - y - ci; return { r: d & m, c: +(d < 0) }; };
const ALUF = [
  ['0', () => ({ r: 0, c: 0 }), 'constant 0'],
  ['B − A', (a, b, ci, m) => subN(b, a, ci, m), 'subtractor (B − A)'],
  ['A − B', (a, b, ci, m) => subN(a, b, ci, m), 'subtractor (A − B)'],
  ['A plus B', (a, b, ci, m) => { const s = a + b + ci; return { r: s & m, c: +(s > m) }; }, 'adder'],
  ['A XOR B', (a, b) => ({ r: a ^ b, c: 0 }), 'XOR gates'],
  ['A OR B', (a, b) => ({ r: a | b, c: 0 }), 'OR gates'],
  ['A AND B', (a, b) => ({ r: a & b, c: 0 }), 'AND gates'],
  ['−1', (a, b, ci, m) => ({ r: m, c: 0 }), 'constant 1111 (−1)'],
];
function aluSVG(A, B, sel, ci) {
  let s = T(10, 14, 'A = ' + bin(A, 4) + '   B = ' + bin(B, 4) + '   Cin = ' + ci, { s: 11, b: 1 });
  ALUF.forEach(([n, f], i) => {
    const y = 26 + i * 34, r = f(A, B, ci, 15), on = i === sel;
    s += `<rect x="20" y="${y}" width="190" height="26" rx="6" fill="${on ? 'rgba(239,78,69,.1)' : '#fff'}" stroke="${on ? ON : INK}" stroke-width="${on ? 2.2 : 1.4}"/>` + T(30, y + 17, bin(i, 3) + '  ' + n, { s: 11, b: on }) + T(202, y + 17, bin(r.r, 4) + (i >= 1 && i <= 3 ? ' c' + r.c : ''), { s: 11, a: 'end', f: on ? ON : MUTE, b: 1 }) +
      wire(on, [210, y + 13], [250, y + 13]);
  });
  s += `<path d="M250 20 L300 50 L300 266 L250 296 Z" fill="#fff" stroke="${INK}" stroke-width="2"/>` + T(275, 158, 'MPX', { s: 11, a: 'middle', b: 1 }) + T(275, 172, '8 to 1', { s: 9, a: 'middle', f: MUTE }) + T(275, 186, '× 4 bits', { s: 9, a: 'middle', f: MUTE });
  const r = ALUF[sel][1](A, B, ci, 15);
  s += wire(1, [300, 158], [350, 158]) + T(356, 154, 'Res = ' + bin(r.r, 4), { b: 1, f: ON }) + T(356, 170, '= ' + r.r, { s: 11, f: MUTE }) +
    `<path d="M330 214 L360 228 L360 262 L330 276 Z" fill="#fff" stroke="${INK}" stroke-width="1.6"/>` + T(345, 249, 'MPX', { s: 8, a: 'middle', b: 1 }) + wire(r.c, [360, 245], [390, 245]) + T(394, 249, 'Cout = ' + r.c, { s: 11, b: 1, f: r.c ? ON : INK }) +
    T(312, 290, 'carry MPX: 0, Cout(B−A),', { s: 8, f: MUTE }) + T(312, 300, 'Cout(A−B), Cout(A+B), 0, 0, 0, 0', { s: 8, f: MUTE }) +
    [0, 1, 2].map(k => wire(sel >> (2 - k) & 1, [262 + k * 13, 318], [262 + k * 13, 288])).join('') + T(232, 332, 'S2 S1 S0 = ' + bin(sel, 3), { s: 10, b: 1 });
  return svg(480, 340, s, '4-bit ALU: every function calculated at once, a multiplexer per bit chooses one');
}
W['lab-alu'] = el => {
  const A = [1, 0, 1, 0], B = [1, 1, 0, 0]; let sel = 3, ci = 0;
  el.innerHTML = head('Simulator', '4-bit ALU (the table from the lectures)', 'Set A and B, choose the function with S2 S1 S0, and set the carry in. Every function is calculated all the time; one multiplexer per bit picks the result, and one more multiplexer picks the carry out. Two of these, carry out to carry in, make the 8-bit ALU.') +
    `<div class="adder4 alu4"></div><div class="row">${ALUF.map((f, i) => `<button class="tog" data-s="${i}">${bin(i, 3)} ${f[0]}</button>`).join('')}</div><div class="row"><button class="tog cin"></button></div><div class="ck"></div><div class="out"></div>` +
    explain('The ALU (arithmetic logic unit) is the calculator inside the computer. It works out all eight answers at the same time: zero, two subtractions, the sum, XOR, OR, AND and −1. Then a multiplexer, which works like a TV remote choosing a channel, lets only the answer the program asked for come out. The three select wires S2 S1 S0 are the channel number.',
      '<p>Lecture 6/7 design: A and B feed a 4-bit subtractor for B − A, a second subtractor for A − B and a 4-bit adder; XOR, OR and AND gates make the logic functions. Each result bit Ri comes from an 8-input MPX: A ← 0, B ← Ri(B−A), C ← Ri(A−B), D ← Ri(A+B), E ← XOR, F ← OR, G ← AND, H ← 1. A ninth MPX picks Cout: 0, Cout(B−A), Cout(A−B), Cout(A+B), then 0 for the logic functions. Cin feeds the arithmetic blocks, so with Cin = 1 three functions change: 011 gives A plus B plus 1, 010 gives A − B − 1 and 001 gives B − A − 1 (for subtraction Cin acts as a borrow, and Cout is the borrow out). Two 4-bit ALUs with the low ALU’s Cout wired to the high ALU’s Cin make 8 bits; F2 F1 F0 drive S2 S1 S0 of both. 000 (zero) and 111 (−1 = 1111) look useless, but the 32-bit processor uses them for CLEAR, INC, DEC and COMP.</p>');
  const draw = () => {
    const a = val(A), b = val(B), r = ALUF[sel][1](a, b, ci, 15);
    $(el, '.alu4').innerHTML = `<div class="arow"><span>A</span>${bitBtns('A', A, 4)}<em>= ${a}</em></div><div class="arow"><span>B</span>${bitBtns('B', B, 4)}<em>= ${b}</em></div>`;
    el.querySelectorAll('.alu4 .bit').forEach(bt => bt.onclick = () => { (bt.dataset.r === 'A' ? A : B)[+bt.dataset.i] ^= 1; draw(); });
    el.querySelectorAll('[data-s]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.s === sel));
    const cb = $(el, '.cin'); cb.innerHTML = `Cin = <b>${ci}</b>`; cb.setAttribute('aria-pressed', !!ci);
    const av = V.mod.alu(A, B, sel, ALUF.map(f => f[1](a, b, ci, 15).r), ci);
    V.render($(el, '.ck'), { logic: fig(aluSVG(a, b, sel, ci), `Selected ${bin(sel, 3)}: ${ALUF[sel][0]} (from the ${ALUF[sel][2]}).`), ic: av.ic, tr: '<p class="sm">Transistor level of <b>bit 0 of the arithmetic part</b> (adder, or subtractor as adder + inverted B). The logic functions use the gate circuits from the Gates simulator, and the selector is a multiplexer like the one above.</p>' + av.tr });
    $(el, '.out').innerHTML = `<div class="ok"><b>${bin(r.r, 4)} = ${r.r}</b><span>Res (as a signed number: ${r.r > 7 ? r.r - 16 : r.r})</span></div><div><b>${r.c}</b><span>Cout${sel === 1 || sel === 2 ? ' (here: borrow out)' : ''}</span></div><div><b>${+(r.r === 0)}</b><span>is the result zero?</span></div>`;
  };
  el.querySelectorAll('[data-s]').forEach(x => x.onclick = () => { sel = +x.dataset.s; draw(); });
  $(el, '.cin').onclick = () => { ci ^= 1; draw(); };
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
    $(el, '.ck').innerHTML = fig(svg(380, 128, pill(4, 50, 'A', 1) + wire(1, [46, 50], [80, 50]) + dot(80, 50, 1) + wire(1, [80, 50], [80, 40], [230, 40]) + wire(1, [80, 50], [80, 80], [110, 80]) +
      gate('NOT', 110, 80, 0) + wire(0, [156, 80], [200, 80], [200, 60], [230, 60]) + T(176, 112, 'delay ' + d + ' ns', { s: 10, f: MUTE }) + gate('AND', 230, 50, 0) + wire(0, [278, 50], [320, 50]) + T(326, 54, 'Y', { b: 1 }), 'A AND NOT A with a delayed inverter'));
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

/* ---------- registers: the four-function shift register of Lecture 5 ---------- */
const RMODE = [['00', 'Hold'], ['01', 'Shift right'], ['10', 'Shift left'], ['11', 'Parallel load']];
W['lab-register'] = el => {
  const D = [1, 0, 1, 1], Q = [0, 0, 0, 0]; let mode = 3, sin = 0, clk = 0;
  el.innerHTML = head('Simulator', '4-bit four-function shift register', 'Four D flip-flops share one clock. A 4-way multiplexer in front of each one chooses what it stores at the next clock edge, using the lecture’s codes: 00 hold, 01 shift right, 10 shift left, 11 parallel load.') +
    `<div class="adder4 rg"></div><div class="row">${RMODE.map((m, i) => `<button class="tog" data-md="${i}">${m[0]} ${m[1]}</button>`).join('')}</div><div class="row"><button class="tog" data-sin="1"></button><button class="tog clkb">Clock pulse</button></div><div class="ck"></div>` +
    explain('A register is a row of memory boxes, one per bit, that all listen to the same clock. On each tick, every box does the same job at the same moment: keep its number, take a new number, or pass its number to its neighbour. Shifting left doubles the number and shifting right halves it. Eight boxes hold one byte; the computer’s A and B registers are exactly this.',
      '<p>Stage i: MPX(S1 S0) with inputs Ai ← Qi (hold), Bi ← Q of stage i+1 (shift right), Ci ← Q of stage i−1 (shift left), Di ← PIi (parallel load), feeding the D flip-flop of that stage. The 4-way MPX itself is a binary-to-unary converter (decoder) on S1 S0 driving four AND gates into one OR. Serial in enters bit 3 when shifting right and bit 0 when shifting left. Used as a serial-to-parallel converter, each bit is read on a falling clock edge, and the first bit sent ends up in b0. Shift left = × 2 (the top bit is lost if it was 1: overflow); shift right = ÷ 2 (the bottom bit is lost). The 74LS194 is this exact circuit in one chip, with the same S1 S0 codes.</p>');
  const nextOf = i => mode === 0 ? Q[i] : mode === 1 ? (i === 3 ? sin : Q[i + 1]) : mode === 2 ? (i === 0 ? sin : Q[i - 1]) : D[i];
  const draw = () => {
    $(el, '.rg').innerHTML = `<div class="arow"><span>PI</span>${bitBtns('D', D, 4)}<em>= ${val(D)}</em></div><div class="arow sum"><span>Q</span>${[3, 2, 1, 0].map(i => `<b class="${Q[i] ? 'on' : ''}">${Q[i]}</b>`).join('')}<em>= ${val(Q)}</em></div>`;
    el.querySelectorAll('.rg .bit').forEach(b => b.onclick = () => { D[+b.dataset.i] ^= 1; draw(); });
    el.querySelectorAll('[data-md]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.md === mode));
    const sb = $(el, '[data-sin]'); sb.innerHTML = `serial in = <b>${sin}</b>`; sb.setAttribute('aria-pressed', !!sin);
    let s = '';
    for (let k = 0; k < 4; k++) {
      const i = 3 - k, x = 40 + k * 120, nd = nextOf(i);
      s += wire(D[i], [x + 45, 10], [x + 45, 40]) + T(x + 50, 22, 'PI' + i, { s: 9, f: MUTE }) +
        `<path d="M${x} 40 H${x + 64} L${x + 54} 74 H${x + 10} Z" fill="#fff" stroke="${INK}" stroke-width="1.8"/>` + T(x + 32, 56, 'MPX', { s: 9, a: 'middle', b: 1 }) + T(x + 32, 68, 'A B C D', { s: 7, a: 'middle', f: MUTE }) +
        wire(nd, [x + 32, 74], [x + 32, 100]) + T(x + 38, 92, 'D=' + nd, { s: 9, f: nd ? ON : MUTE, b: 1 }) +
        box(x + 2, 100, 60, 46, 'D FF', '') + wire(Q[i], [x + 32, 146], [x + 32, 186]) + T(x + 32, 200, 'Q' + i + '=' + Q[i], { s: 11, a: 'middle', b: 1, f: Q[i] ? ON : INK }) +
        dot(x + 32, 166, Q[i]) + wire(Q[i], [x + 32, 166], [x + 80, 166], [x + 80, 32], [x + 8, 32], [x + 8, 40]) +
        wire(clk, [x + 6, 136], [x - 10, 136], [x - 10, 214]);
    }
    s += wire(clk, [20, 214], [510, 214]) + T(510, 228, 'CLK', { s: 10, a: 'end', b: 1, f: clk ? ON : MUTE }) +
      T(270, 244, 'S1 S0 = ' + RMODE[mode][0] + ' (' + RMODE[mode][1] + ')', { s: 10, a: 'middle', b: 1 });
    V.render($(el, '.ck'), { logic: fig(svg(540, 252, s, '4-bit shift register: a 4-way multiplexer and a D flip-flop per bit'), 'Each MPX shows the value its flip-flop will store at the next clock edge. The grey loops are the feedback lines: each Q goes back to its own MPX (input A, hold) and to the neighbours’ B and C inputs.'), ic: V.mod.register(D, Q, mode, clk, sin),
      tr: '<p class="sm">Each bit is a 4-way multiplexer (a 2-to-4 decoder shared by all bits, plus 4 AND gates and an OR: about 14 transistors per bit when built from NAND gates) feeding a D flip-flop (10 gates, 18 transistors; see the Latches simulator, D flip-flop tab, Transistor circuit). A 4-bit shift register is about 130 transistors; an 8-bit one about 260.</p>' });
  };
  el.querySelectorAll('[data-md]').forEach(b => b.onclick = () => { mode = +b.dataset.md; draw(); });
  $(el, '[data-sin]').onclick = () => { sin ^= 1; draw(); };
  $(el, '.clkb').onclick = () => { const n = [0, 1, 2, 3].map(nextOf); clk = 1; n.forEach((v, i) => Q[i] = v); draw(); setTimeout(() => { clk = 0; draw(); }, 300); };
  draw();
};

/* ---------- the 8-bit manual processor — Lecture 6/7, exactly as in the notes ---------- */
const SH8 = ['unchanged', 'rotate left', 'arithmetic left shift', 'left shift with carry', 'rotate right', 'logical right shift', 'arithmetic right shift', 'shift right with carry'];
function shift8(x, f, cin = 0) {
  switch (f) {
    case 0: return x; case 1: return ((x << 1) | (x >> 7)) & 255; case 2: return (x << 1) & 255; case 3: return ((x << 1) | cin) & 255;
    case 4: return ((x >> 1) | ((x & 1) << 7)) & 255; case 5: return x >> 1; case 6: return (x >> 1) | (x & 128); default: return (x >> 1) | (cin << 7);
  }
}
const CTRL = [['0', 'none (idle)'], ['1', 'ClkIR'], ['2', 'ClkA'], ['3', 'ClkB, ClkC'], ['4', 'ClkIR'], ['5', 'ClkRES, ClkC']];
const QCODE = ['000', '001', '100', '010', '101', '110'];
W['lab-proc'] = el => {
  const R = { A: 0, B: 0, RES: 0, C: 0, IR: 0 }; let state = 0, operate = 0, din = 1, prog = null, pi = 0, flash = [];
  el.innerHTML = head('Simulator', 'The 8-bit manual processor (Lecture 6/7)', 'Everything comes in on the 8-bit Data In lines: first an instruction, then data, then a second instruction. A 5-state controller loads one group of registers per clock. Press "Load the (A+B)/2 program" and then "Next step" to watch the lecture’s worked example, or set Data In and press Clock yourself.') +
    `<div class="row"><label class="sm">A = <input type="number" class="pa" min="0" max="255" value="10" style="width:70px"></label><label class="sm">B = <input type="number" class="pb" min="0" max="255" value="6" style="width:70px"></label><button class="tog ld">Load the (A+B)/2 program</button><button class="tog nx">Next step ▶</button></div>
    <div class="adder4 dinrow"></div><div class="row"><button class="tog op"></button><button class="tog clkb">Clock (falling edge)</button><button class="tog rs">Reset</button></div>
    <div class="pgrid"><div class="ck"></div><div class="side"></div></div><div class="plog"></div>` +
    explain('This is a tiny computer that has no memory for programs yet. A person (or a list of bytes) puts each byte on the Data In switches at the right moment. The controller counts 1, 2, 3, 4, 5: at 1 it reads an instruction, at 2 it reads the first number into A, at 3 the second number into B, at 4 a second instruction, and at 5 it stores the answer in RES. The instruction byte sets the switches (multiplexers) that decide which way the numbers flow.',
      '<p>Data path (Lecture 6/7): Data In feeds the IR, register B and input S=1 of the Sel A MPX; S=0 of Sel A is the fed-back output of the Sel RES MPX. A feeds the ALU and the eight-function shifter (shifter Cin = 0); B feeds the ALU. IR6 IR5 IR4 set both the ALU function and the shifter function. IR2 (S/R) picks RES ← shifter (0) or ALU (1); IR1 (S/C) picks Cin = 1 (0) or Cin = C (1); IR0 (S/A) picks A ← fed-back result (0) or Data In (1); IR7 and IR3 are unused. Controller: states 0–5, Operate = 1 runs 0→1→2→3→4→5→1, Operate = 0 returns to 0. State codes Q2Q1Q0: 0 = 000, 1 = 001, 2 = 100, 3 = 010, 4 = 101, 5 = 110, giving ClkA = Q2Q1′Q0′, ClkB = Q2′Q1, ClkC = Q1, ClkIR = Q0, ClkRES = Q2Q1, and next state D2 = I(Q0 + Q2′Q1), D1 = I·Q2·Q1′, D0 = I(Q1 + Q2′Q0′). The register clocks are made by NANDing these with the system clock, so the state register changes on the falling edge and the processor registers on the next rising edge: this avoids a race hazard.</p>');
  const comb = () => {
    const f = R.IR >> 4 & 7, cin = (R.IR >> 1 & 1) ? R.C : 1, alu = ALUF[f][1](R.A, R.B, cin, 255), sh = shift8(R.A, f, 0), res = (R.IR >> 2 & 1) ? alu.r : sh;
    return { f, cin, alu, sh, res, ain: (R.IR & 1) ? din : res };
  };
  const clock = () => {
    const c = comb(), next = operate ? (state === 5 ? 1 : state + 1) : 0;
    state = next; flash = [];
    if (state === 1 || state === 4) { R.IR = din; flash = ['IR']; }
    if (state === 2) { R.A = c.ain; flash = ['A']; }
    if (state === 3) { R.B = din; R.C = c.alu.c; flash = ['B', 'C']; }
    if (state === 5) { R.RES = c.res; R.C = c.alu.c; flash = ['RES', 'C']; }
    draw();
  };
  const draw = () => {
    const c = comb(), nextState = operate ? (state === 5 ? 1 : state + 1) : 0, will = { 1: ['IR'], 4: ['IR'], 2: ['A'], 3: ['B', 'C'], 5: ['RES', 'C'] }[nextState] || [];
    $(el, '.dinrow').innerHTML = `<div class="arow"><span>Data In</span>${[7, 6, 5, 4, 3, 2, 1, 0].map(i => `<button class="bit" data-d="${i}" aria-pressed="${!!(din >> i & 1)}">${din >> i & 1}</button>`).join('')}<em>= ${din}</em></div>`;
    el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { din ^= 1 << +b.dataset.d; draw(); });
    const ob = $(el, '.op'); ob.innerHTML = `Operate = <b>${operate}</b>`; ob.setAttribute('aria-pressed', !!operate);
    const on = k => will.includes(k), hot = k => flash.includes(k);
    const reg = (x, y, w, n, v) => `<rect x="${x}" y="${y}" width="${w}" height="36" rx="7" fill="${hot(n) ? 'rgba(239,78,69,.16)' : '#fff'}" stroke="${on(n) ? ON : INK}" stroke-width="${on(n) ? 2.6 : 2}"/>` + T(x + 7, y + 14, n, { s: 9, f: MUTE, b: 1 }) + T(x + w - 7, y + 27, v + '', { s: 12, a: 'end', b: 1 });
    const mx = (x, y, n, sel, l0, l1) => `<path d="M${x} ${y} H${x + 70} L${x + 58} ${y + 26} H${x + 12} Z" fill="#fff" stroke="${INK}" stroke-width="1.8"/>` + T(x + 35, y + 12, n, { s: 8, a: 'middle', b: 1 }) + T(x + 35, y + 22, 'S=' + sel, { s: 8, a: 'middle', f: ON, b: 1 });
    const fb = on('A') && !(R.IR & 1);
    let s = T(4, 16, 'Data In', { s: 10, b: 1 }) + wire(on('IR') || on('B') || (on('A') && R.IR & 1), [22, 22], [22, 392]) +
      wire(on('A') && (R.IR & 1), [22, 50], [70, 50], [70, 62]) + mx(40, 62, 'Sel A MPX', R.IR & 1) + T(28, 76, '1', { s: 8, f: MUTE }) + T(118, 76, '0', { s: 8, f: MUTE }) +
      wire(on('A'), [75, 88], [75, 112]) + reg(30, 112, 90, 'A', R.A) +
      wire(on('B'), [22, 96], [255, 96], [255, 112]) + reg(210, 112, 90, 'B', R.B) +
      wire(on('RES') && !(R.IR >> 2 & 1) || fb && !(R.IR >> 2 & 1), [60, 148], [60, 190]) + `<rect x="20" y="190" width="100" height="36" rx="6" fill="#fff" stroke="${INK}" stroke-width="2"/>` + T(70, 206, 'Shifter', { s: 10, a: 'middle', b: 1 }) + T(70, 219, SH8[c.f].slice(0, 16), { s: 8, a: 'middle', f: MUTE }) +
      wire(on('RES') || on('C') || fb, [95, 148], [95, 166], [200, 166], [200, 186]) + wire(on('RES') || on('C') || fb, [255, 148], [255, 186]) +
      `<path d="M170 186 H310 L290 228 H190 Z" fill="#fff" stroke="${INK}" stroke-width="2"/>` + T(240, 204, 'ALU', { s: 11, a: 'middle', b: 1 }) + T(240, 218, bin(c.f, 3) + ' ' + ALUF[c.f][0], { s: 8, a: 'middle', f: MUTE }) +
      mx(330, 190, 'Sel Cin MPX', R.IR >> 1 & 1) + T(338, 184, '1', { s: 8, f: MUTE }) + T(392, 184, 'C', { s: 8, f: MUTE }) + wire(on('RES') || on('C'), [365, 216], [365, 230], [312, 230], [304, 214]) + T(318, 244, 'Cin=' + c.cin, { s: 8, f: MUTE }) +
      wire(on('C'), [280, 228], [280, 256], [420, 256], [420, 268]) + reg(380, 268, 70, 'C', R.C) + wire(0, [450, 286], [470, 286], [470, 178], [392, 178], [392, 190]) +
      wire((on('RES') || fb) && !(R.IR >> 2 & 1), [70, 226], [70, 252], [150, 252], [150, 270]) + wire((on('RES') || fb) && (R.IR >> 2 & 1), [240, 228], [240, 252], [190, 252], [190, 270]) +
      mx(135, 270, 'Sel RES MPX', R.IR >> 2 & 1) + wire(on('RES') || fb, [170, 296], [170, 312]) + dot(170, 304, fb) +
      wire(fb, [170, 304], [490, 304], [490, 36], [105, 36], [105, 62]) + reg(125, 312, 90, 'RES', R.RES) + wire(0, [215, 330], [250, 330]) + T(254, 334, 'Data Out = ' + R.RES, { s: 10, b: 1 }) +
      wire(on('IR'), [22, 376], [40, 376]) + reg(40, 358, 170, 'IR', bin(R.IR, 8)) +
      `<rect x="250" y="352" width="230" height="46" rx="8" fill="#1d1f27"/>` + T(262, 370, 'Controller: state ' + state + ' (' + QCODE[state] + ')', { s: 10, f: '#fff', b: 1 }) + T(262, 388, 'next clock → state ' + nextState + ': ' + CTRL[nextState][1], { s: 9, f: '#ffb3ab' });
    $(el, '.ck').innerHTML = fig(svg(500, 404, s, 'Data path of the 8-bit manual processor'), 'Red paths and red outlines show what the next clock will load. A register that just loaded is shaded.');
    const b = i => R.IR >> i & 1;
    $(el, '.side').innerHTML = `<table class="tt irt"><tr><th>bit</th><th>name</th><th>value</th><th>meaning now</th></tr>
      <tr><td>7</td><td>UN</td><td>${b(7)}</td><td>unused</td></tr><tr><td>6–4</td><td>F/ALU-SHIFT</td><td>${bin(c.f, 3)}</td><td>ALU: ${ALUF[c.f][0]} · shifter: ${SH8[c.f]}</td></tr>
      <tr><td>3</td><td>UN</td><td>${b(3)}</td><td>unused</td></tr><tr><td>2</td><td>S/R</td><td>${b(2)}</td><td>RES ← ${b(2) ? 'ALU' : 'shifter'}</td></tr>
      <tr><td>1</td><td>S/C</td><td>${b(1)}</td><td>ALU Cin ← ${b(1) ? 'C (= ' + R.C + ')' : 'logic 1'}</td></tr><tr><td>0</td><td>S/A</td><td>${b(0)}</td><td>A ← ${b(0) ? 'Data In' : 'fed-back result'}</td></tr></table>
      <div class="ring">${CTRL.map((s2, i) => `<span class="${i === state ? 'cur' : ''}">${s2[0]}<small>${s2[1]}</small></span>`).join('')}</div>`;
    $(el, '.plog').innerHTML = prog ? `<ol class="psteps">${prog.map((p, i) => `<li class="${i === pi ? 'cur' : i < pi ? 'done' : ''}">Step ${p[2]}: Data In = <code>${p[0] === null ? '–' : p[3] || p[0]}</code> → ${p[1]}</li>`).join('')}</ol>` : '';
  };
  $(el, '.op').onclick = () => { operate ^= 1; draw(); };
  $(el, '.clkb').onclick = clock;
  $(el, '.rs').onclick = () => { Object.assign(R, { A: 0, B: 0, RES: 0, C: 0, IR: 0 }); state = 0; operate = 0; prog = null; pi = 0; flash = []; draw(); };
  $(el, '.ld').onclick = () => {
    const a = +$(el, '.pa').value & 255, bb = +$(el, '.pb').value & 255;
    Object.assign(R, { A: 0, B: 0, RES: 0, C: 0, IR: 0 }); state = 0; operate = 1; pi = 0; flash = [];
    prog = [[0b00000001, 'IR ← x000xxx1: ALU gives 0 and Cout 0; Sel A picks Data In', 1, 'x000xxx1'], [a, 'A ← Data In (IR0 = 1)', 2, '' + a], [bb, 'B ← Data In; C ← Cout = 0', 3, '' + bb],
      [0b00110110, 'IR ← x011x11x: ALU = A plus B, RES ← ALU, Cin ← C (0)', 4, 'x011x11x'], [null, 'RES ← A plus B; C shows any overflow', 5],
      [0b00110110, 'IR ← x011x110: same, but now Sel A picks the fed-back ALU result', 1, 'x011x110'], [null, 'A ← A plus B (through the feedback bus)', 2], [null, 'B ← whatever is on Data In (not used); C ← Cout', 3],
      [0b01100000, 'IR ← x110x0xx: shifter = arithmetic right shift, RES ← shifter', 4, 'x110x0xx'], [null, 'RES ← (A plus B)/2. Done: set Operate = 0', 5]];
    din = prog[0][0]; draw();
  };
  $(el, '.nx').onclick = () => { if (!prog) $(el, '.ld').onclick(); if (pi >= prog.length) { operate = 0; clock(); return; } if (prog[pi][0] !== null) din = prog[pi][0]; clock(); pi++; if (pi < prog.length && prog[pi][0] !== null) din = prog[pi][0]; draw(); };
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
  el.innerHTML = head('Simulator', 'Adding RAM: fetch and execute', 'The program now lives in memory. Every instruction is fetched in three clock steps, exactly as in Lecture 8: MAR ← PC; MDR ← RAM[MAR], PC ← PC+1; IR ← MDR. Lecture 8 stops at the fetch, so the small instruction set used here to execute (LDA, ADD, SUB, STA, JMP, OUT, HLT, as in Ben Eater’s design) is my illustration, not from the notes.') +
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

/* ---------- the 32-bit manual processor with RAM — Lecture 9/10 ---------- */
// Register transfers exactly as in the lecture tables. Tokens: dest<-src.
const I32 = {
  LOAD: { f: 1, steps: [['MAR<-MASK'], ['MDR<-MEM'], ['RD<-MDR']] },
  STORE: { f: 1, steps: [['MAR<-MASK', 'A<-RD'], ['MEM<-A']] },
  JUMP: { f: 1, steps: [['PC<-MASK']] },
  CALL: { f: 1, steps: [['PC<-PC+1'], ['RD<-PC'], ['PC<-MASK']] },
  LOADINDIRECT: { f: 2, steps: [['A<-RS'], ['MAR<-A'], ['MDR<-MEM'], ['RD<-MDR']] },
  STOREINDIRECT: { f: 2, steps: [['A<-RS'], ['MAR<-A', 'A<-RD'], ['MEM<-A']] },
  JUMPINDIRECT: { f: 2, steps: [['A<-RS'], ['PC<-A']] },
  CALLINDIRECT: { f: 2, steps: [['PC<-PC+1', 'A<-RS'], ['RD<-PC'], ['PC<-A']] },
  CLEAR: { f: 1, steps: [['RD<-ALU:0']] },
  INC: { f: 1, steps: [['A<-RD'], ['B<-ALU:0'], ['RD<-ALU:3:1', 'C<-COUT:3:1']] },
  DEC: { f: 1, steps: [['A<-RD'], ['B<-ALU:7'], ['RD<-ALU:3', 'C<-COUT:3']] },
  COMP: { f: 1, steps: [['A<-RD'], ['B<-ALU:7'], ['RD<-ALU:4']] },
  ASL: { f: 1, steps: [['A<-RD'], ['RD<-SH:1']] },
  ASR: { f: 1, steps: [['A<-RD'], ['RD<-SH:2']] },
  ROR: { f: 1, steps: [['A<-RD'], ['RD<-SH:3']] },
  RETURN: { f: 1, steps: [['A<-RD'], ['PC<-SH:0']] },
  MOVE: { f: 2, steps: [['A<-RS'], ['RD<-SH:0']] },
  ADD: { f: 2, steps: [['A<-RS'], ['B<-RD'], ['RD<-ALU:3', 'C<-COUT:3']] },
  SUBTRACT: { f: 2, steps: [['A<-RS'], ['B<-RD'], ['RD<-ALU:2', 'C<-COUT:2']] },
  AND: { f: 2, steps: [['A<-RS'], ['B<-RD'], ['RD<-ALU:6', 'C<-COUT:6']] },
  OR: { f: 2, steps: [['A<-RS'], ['B<-RD'], ['RD<-ALU:5', 'C<-COUT:5']] },
  XOR: { f: 2, steps: [['A<-RS'], ['B<-RD'], ['RD<-ALU:4', 'C<-COUT:4']] },
  COMPARE: { f: 2, steps: [['A<-RS'], ['B<-RD'], ['C<-COUT:2']] },
  SKIP: { f: 3, steps: [['PC<-PC+1']] },
  SKIPPOSITIVE: { f: 3, steps: [['PC<-PC+1?P']] },
  SKIPNEGATIVE: { f: 3, steps: [['PC<-PC+1?N']] },
  NOP: { f: 3, steps: [] },
};
const FETCH32 = [['MAR<-PC', 'PC<-PC+1'], ['MDR<-MEM'], ['IR<-MDR']];
const SH4 = ['No action', 'Arithmetic shift left', 'Arithmetic shift right', 'Rotate right'];
const M32 = 0xffffffff;
function sh32(x, f) { x >>>= 0; return f === 1 ? (x << 1) >>> 0 : f === 2 ? ((x >>> 1) | (x & 0x80000000)) >>> 0 : f === 3 ? ((x >>> 1) | ((x & 1) << 31)) >>> 0 : x; }
function alu32(a, b, f, ci) {
  a >>>= 0; b >>>= 0;
  if (f === 3) { const s = a + b + ci; return { r: s >>> 0, c: +(s > M32) }; }
  if (f === 2) { const d = a - b - ci; return { r: d >>> 0, c: +(d < 0) }; }
  if (f === 1) { const d = b - a - ci; return { r: d >>> 0, c: +(d < 0) }; }
  return { r: [0, 0, 0, 0, a ^ b, a | b, a & b, M32][f] >>> 0, c: 0 };
}
const disp = v => { v >>>= 0; return v > 0x7fffffff ? `${v - 4294967296}` : `${v}`; };
// control signals for one state, from its transfers (names as in the lecture: C0–C14, S0–S6, F0–F5)
function signals(tok, ins) {
  const c = new Set(); let bus = null, rsel = null, s3 = null, alu = 0, sh = 0, f5 = 0;
  const rd = ins ? ins.rd : 0, rs = ins ? ins.rs : 0;
  tok.forEach(t => {
    const [d, src] = t.split('<-'), [s, a1, a2] = src.split(':');
    if (d === 'RD') c.add('C' + rd); else c.add({ A: 'C7', B: 'C8', C: 'C9', PC: 'C10', MAR: 'C11', IR: 'C12', MEM: 'C13', MDR: 'C14' }[d]);
    if (s === 'RD' || s === 'RS') rsel = s === 'RD' ? 'R' + rd + ' (Rdest)' : 'R' + rs + ' (Rsrc)';
    if (s.startsWith('PC+1')) s3 = '1 (incrementer)';
    if (d === 'PC' && !s.startsWith('PC+1')) s3 = '0 (bus)';
    if (s === 'MASK') bus = 'Mask'; if (s === 'MDR' && d !== 'IR') bus = 'MDR'; if (s === 'PC' && d !== 'PC') bus = 'PC';
    if (s === 'A' || s === 'SH') { bus = 'Shifter'; sh = +(a1 || 0); }
    if (s === 'ALU') { bus = 'ALU'; alu = +a1; f5 = +(a2 || 0); if (d === 'B') rsel = 'Bus'; }
    if (s === 'COUT') { alu = +a1; f5 = +(a2 || 0); }
  });
  const busCode = { Shifter: '000', ALU: '001', PC: '010', Mask: '100', MDR: '101' }[bus];
  return { clk: [...c], bus, busCode, rsel, s3, alu, sh, f5 };
}
W['lab-proc32'] = el => {
  const names = Object.keys(I32);
  let S, ins = { op: 'ADD', rd: 1, rs: 2, addr: 12 }, timer = null;
  const reset = () => {
    S = { R: [0, 5, 3, 7, 0, 0, 12], A: 0, B: 0, C: 0, PC: 0, MAR: 0, MDR: 0, IR: null, MEM: Array(16).fill(0), st: 0, last: null, log: [], done: false };
    S.MEM[0] = { ...ins }; S.MEM[1] = { op: 'NOP', rd: 0, rs: 0, addr: 0 }; S.MEM[12] = 42; S.MEM[13] = 99;
  };
  el.innerHTML = head('Simulator', 'The 32-bit processor: fetch and execute, step by step', 'Pick an instruction and its registers. Every clock runs one state: F1, F2, F3 fetch the instruction, then E1–E4 carry it out, exactly following the register-transfer tables of Lecture 9/10. The control lines the controller must set are listed for every state.') +
    `<div class="row p32c"><label class="sm">Instruction <select class="iop">${names.map(n => `<option>${n}</option>`).join('')}</select></label><label class="sm">Rdest <select class="ird">${[0, 1, 2, 3, 4, 5, 6].map(i => `<option value="${i}">R${i}</option>`).join('')}</select></label><label class="sm">Rsrc <select class="irs">${[0, 1, 2, 3, 4, 5, 6].map(i => `<option value="${i}">R${i}</option>`).join('')}</select></label><label class="sm">Address <input type="number" class="iad" min="0" max="15" value="12" style="width:60px"></label></div>
    <div class="ck iw"></div><div class="row"><button class="tog st">Clock: next state ▶</button><button class="tog rn">Run</button><button class="tog rs">Reset</button></div>
    <div class="pgrid"><div class="ck dp"></div><div class="side"></div></div><div class="sig"></div>` +
    explain('Now the computer is bigger (32 bits) and has seven registers, R0 to R6, that a program can use for its own numbers. Every instruction is done in small moves called register transfers, one move (or two at once) per clock tick. First three ticks fetch the instruction from memory (F1, F2, F3). Then one to four more ticks do the work (E1 to E4). The controller is the part that, on every tick, turns on exactly the right switches and loads exactly the right registers.',
      '<p>Data path: R0–R6 (clocks C0–C6) feed a register-select MPX (S2 S1 S0: R0–R6, or 111 = Bus) whose output loads A (C7) and B (C8). A feeds the four-function shifter (F4 F3: 00 no action, 01 ASL, 10 ASR, 11 ROR) and the ALU (F2 F1 F0, same table as the 8-bit ALU; Cin = F5); Cout loads C (C9), which goes to the controller. The internal-bus MPX (S6 S5 S4: 000 shifter, 001 ALU, 010 PC, 100 bit mask, 101 MDR) drives R0–R6, the register-select MPX, the PC MPX (S3: 0 bus, 1 incrementer), the MAR (C11) and the memory Din. Memory Dout → MDR (C14) → IR (C12), bit mask and bus. The bit mask passes I0–I19 and ties O20–O31 to 0, turning the 20-bit address field into a 32-bit address. Fetch: F1 MAR ← PC; PC ← PC+1, F2 MDR ← Memory, F3 IR ← MDR. Instruction words: Format 1 Opcode (31–24) | Rdest (23–20) | Address (19–0); Format 2 Opcode | Rdest | Rscr (19–16) | unused; Format 3 Opcode | unused. Rdest uses IR22–20 with 7 registers. The notes give no numeric opcode values, so the opcode field here shows the name only. The controller has 7 states (F1 000, F2 011, F3 001, E1 010, E2 100, E3 110, E4 111) and one input C = "continue", built from the opcode decoder (8 to 256) and the state decoder (3 to 8); it is a Mealy machine because the output logic needs the instruction.</p>');
  const steps = op => [...FETCH32, ...I32[op].steps];
  const stName = i => i < 3 ? 'F' + (i + 1) : 'E' + (i - 2);
  const exec = () => {
    if (S.done) return;
    const ir = S.IR, list = steps(ir ? ir.op : 'NOP');
    if (S.st >= 3 && (!ir || S.st >= list.length)) { S.st = 0; }
    const toks = S.st < 3 ? FETCH32[S.st] : list[S.st];
    const old = { ...S, R: [...S.R], MEM: [...S.MEM] }, cur = S.st < 3 ? null : ir, rd = cur ? cur.rd : 0, rs = cur ? cur.rs : 0;
    const mask = old.MDR && typeof old.MDR === 'object' ? old.MDR.addr : (old.MDR >>> 0) & 0xfffff;
    const getv = src => {
      const [s, a1, a2] = src.split(':');
      if (s === 'PC') return old.PC; if (s === 'MASK') return mask; if (s === 'MDR') return old.MDR; if (s === 'MEM') return old.MEM[old.MAR & 15];
      if (s === 'RD') return old.R[rd]; if (s === 'RS') return old.R[rs]; if (s === 'A') return old.A; if (s === 'SH') return sh32(old.A, +a1);
      if (s === 'ALU') return alu32(old.A, old.B, +a1, +(a2 || 0)).r; if (s === 'COUT') return alu32(old.A, old.B, +a1, +(a2 || 0)).c;
    };
    toks.forEach(t => {
      const [d, src] = t.split('<-');
      if (src.startsWith('PC+1')) { const cond = src.split('?')[1]; if (!cond || (cond === 'N' ? old.C === 1 : old.C === 0)) S.PC = (old.PC + 1) & 15; return; }
      const v = getv(src);
      if (d === 'RD') S.R[rd] = v; else if (d === 'MEM') S.MEM[old.MAR & 15] = v; else if (d === 'PC') S.PC = v & 15; else if (d === 'MAR') S.MAR = v & 15; else S[d] = v;
    });
    S.last = { st: S.st, toks, ins: cur }; S.log.unshift(stName(S.st) + ': ' + toks.join('; ').replace(/<-/g, ' ← '));
    S.log = S.log.slice(0, 8);
    S.st++;
    const nlist = steps(S.IR ? S.IR.op : 'NOP');
    if (S.st >= 3 && S.st >= nlist.length) { S.st = 0; if (S.IR && S.IR.op === 'NOP') { S.done = true; stop(); } }
    draw();
  };
  const stop = () => { clearInterval(timer); timer = null; const r = $(el, '.rn'); if (r) r.textContent = 'Run'; };
  const word = w => {
    if (!w || typeof w !== 'object') return '';
    const f = I32[w.op].f, cells = [];
    for (let b = 31; b >= 0; b--) {
      let col, bit;
      if (b >= 24) { col = '#ef4e45'; bit = '·'; }
      else if (f !== 3 && b >= 20) { col = '#2a78d6'; bit = w.rd >> (b - 20) & 1; }
      else if (f === 2 && b >= 16) { col = '#1f9d63'; bit = w.rs >> (b - 16) & 1; }
      else if (f === 1) { col = '#b26be0'; bit = w.addr >> b & 1; }
      else { col = '#c9cad3'; bit = 0; }
      const x = 10 + (31 - b) * 17;
      cells.push(`<rect x="${x}" y="22" width="16" height="24" rx="3" fill="#fff" stroke="${col}" stroke-width="1.5"/>` + T(x + 8, 39, bit, { s: 10, a: 'middle', b: 1, f: col }) + (b % 4 === 3 || b === 0 ? T(x + 8, 16, b, { s: 7, a: 'middle', f: MUTE }) : ''));
    }
    const lab = f === 1 ? [['Opcode: ' + w.op, 31, 24, '#ef4e45'], ['Rdest', 23, 20, '#2a78d6'], ['Address = ' + w.addr, 19, 0, '#b26be0']] : f === 2 ? [['Opcode: ' + w.op, 31, 24, '#ef4e45'], ['Rdest', 23, 20, '#2a78d6'], ['Rscr', 19, 16, '#1f9d63'], ['unused', 15, 0, '#9aa0ad']] : [['Opcode: ' + w.op, 31, 24, '#ef4e45'], ['unused', 23, 0, '#9aa0ad']];
    return svg(570, 80, cells.join('') + lab.map(([n, hi, lo, col]) => { const x1 = 10 + (31 - hi) * 17, x2 = 10 + (31 - lo) * 17 + 16; return `<path d="M${x1} 52 V58 H${x2} V52" fill="none" stroke="${col}" stroke-width="2"/>` + T((x1 + x2) / 2, 72, n, { s: 10, a: 'middle', b: 1, f: col }); }).join(''), 'Instruction word');
  };
  const draw = () => {
    $(el, '.iw').innerHTML = fig(word(ins), `Format ${I32[ins.op].f}. The notes give no numeric opcode values, so the opcode bits are shown as dots.`);
    const L = S.last, sig = L ? signals(L.toks, L.ins) : null, act = new Set();
    if (L) L.toks.forEach(t => { const [d, s] = t.split('<-'); act.add(d === 'RD' ? 'R' + L.ins.rd : d); const s0 = s.split(':')[0].split('?')[0]; act.add(s0 === 'RD' ? 'R' + L.ins.rd : s0 === 'RS' ? 'R' + L.ins.rs : s0 === 'SH' ? 'Shifter' : s0 === 'COUT' ? 'ALU' : s0 === 'PC+1' ? '+1' : s0 === 'MASK' ? 'Mask' : s0 === 'MEM' ? 'Memory' : s0); if (s0 === 'A' && d !== 'A') act.add('Shifter'); if (d === 'MEM') act.add('Memory'); });
    const bx = (x, y, w, h, n, v, key) => { const k = key || n, on = act.has(k); return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${on ? 'rgba(239,78,69,.13)' : '#fff'}" stroke="${on ? ON : INK}" stroke-width="${on ? 2.4 : 1.6}"/>` + T(x + 6, y + 13, n, { s: 9, b: 1, f: MUTE }) + (v !== undefined ? T(x + w - 6, y + h - 7, v, { s: 11, a: 'end', b: 1 }) : ''); };
    let s = '';
    S.R.forEach((v, i) => s += bx(10, 10 + i * 34, 80, 28, 'R' + i, disp(v)));
    s += `<path d="M110 40 L140 55 L140 200 L110 215 Z" fill="#fff" stroke="${INK}" stroke-width="1.6"/>` + T(125, 130, 'MPX', { s: 8, a: 'middle', b: 1 }) + T(125, 228, 'S2–S0', { s: 8, a: 'middle', f: MUTE });
    s += bx(165, 40, 80, 30, 'A', disp(S.A)) + bx(165, 150, 80, 30, 'B', disp(S.B)) + bx(270, 20, 90, 34, 'Shifter', '', 'Shifter') + T(315, 48, 'F4 F3', { s: 8, a: 'middle', f: MUTE }) +
      `<path d="M270 90 H360 L345 140 H285 Z" fill="${act.has('ALU') ? 'rgba(239,78,69,.13)' : '#fff'}" stroke="${act.has('ALU') ? ON : INK}" stroke-width="1.8"/>` + T(315, 112, 'ALU', { s: 10, a: 'middle', b: 1 }) + T(315, 126, 'F2–F0, F5', { s: 8, a: 'middle', f: MUTE }) +
      bx(290, 160, 50, 28, 'C', S.C);
    s += `<path d="M390 20 L420 35 L420 250 L390 265 Z" fill="#fff" stroke="${INK}" stroke-width="1.6"/>` + T(405, 140, 'BUS', { s: 8, a: 'middle', b: 1 }) + T(405, 152, 'MPX', { s: 8, a: 'middle', b: 1 }) + T(405, 278, 'S6–S4', { s: 8, a: 'middle', f: MUTE }) +
      wireW(sig ? ON : OFF, sig && sig.bus ? 3.5 : 2, [420, 142], [440, 142], [440, 300], [5, 300], [5, 10]) + T(12, 314, 'internal bus' + (sig && sig.bus ? ' = ' + sig.bus : ''), { s: 9, f: sig && sig.bus ? ON : MUTE, b: 1 });
    s += bx(460, 10, 90, 30, 'PC', S.PC) + bx(460, 50, 40, 26, '+1') + bx(460, 90, 90, 30, 'MAR', S.MAR) + bx(460, 135, 90, 56, 'Memory', '16 words') + bx(460, 205, 90, 30, 'MDR', typeof S.MDR === 'object' ? S.MDR.op : disp(S.MDR)) +
      bx(460, 248, 90, 30, 'IR', S.IR ? S.IR.op : '–') + bx(320, 232, 60, 26, 'Mask', '') + T(350, 270, 'bit mask', { s: 8, a: 'middle', f: MUTE });
    s += `<rect x="460" y="292" width="90" height="34" rx="6" fill="#1d1f27"/>` + T(505, 306, 'Controller', { s: 9, a: 'middle', f: '#fff', b: 1 }) + T(505, 320, 'next: ' + (S.done ? 'stopped' : stName(S.st)), { s: 9, a: 'middle', f: '#ffb3ab' });
    $(el, '.dp').innerHTML = fig(svg(560, 330, s, '32-bit processor data path'), L ? `Just ran ${stName(L.st)}: ${L.toks.join('; ').replace(/<-/g, ' ← ').replace(/:\d(:\d)?/g, '').replace(/\?[PN]/, ' (if the condition holds)').replace(/\bRD\b/g, 'R' + (L.ins ? L.ins.rd : '')).replace(/\bRS\b/g, 'R' + (L.ins ? L.ins.rs : '')).replace('COUT', 'ALU Cout').replace(/\bSH\b/, 'shifter').replace('MASK', 'MDR (via the bit mask)').replace(/\bMEM\b/g, 'Memory')}` : 'Press Clock to run F1.');
    const list = steps(S.IR ? S.IR.op : ins.op);
    $(el, '.side').innerHTML = `<p class="sm"><b>${(S.IR || ins).op}</b>: ${list.length - 3} execute state${list.length - 3 === 1 ? '' : 's'}</p><ol class="psteps">${list.map((t, i) => `<li class="${S.last && S.last.st === i ? 'cur' : ''}"><code>${stName(i)}</code> ${t.join('; ').replace(/<-/g, ' ← ').replace(/ALU:0/, 'ALU (zero out)').replace(/ALU:7/, 'ALU (−1 out)').replace(/(ALU|COUT|SH):\d(:\d)?/g, '$1').replace('COUT', 'ALU Cout').replace('SH', 'Shifter').replace('MASK', 'MDR via the bit mask').replace(/\?[PN]/, ' (if…)').replace('RD', 'Rdest').replace('RS', 'Rsrc').replace('RD', 'Rdest').replace('MEM', 'Memory').replace('MEM', 'Memory')}</li>`).join('')}</ol>
      <table class="tt ram"><tr><th>addr</th><th>word</th></tr>${S.MEM.map((v, i) => `<tr class="${i === S.PC ? 'cur' : ''} ${i === S.MAR ? 'mar' : ''}"><td>${i}</td><td>${typeof v === 'object' ? v.op + (I32[v.op].f !== 3 ? ' R' + v.rd : '') + (I32[v.op].f === 2 ? ', R' + v.rs : '') + (I32[v.op].f === 1 && !['CLEAR', 'INC', 'DEC', 'COMP', 'ASL', 'ASR', 'ROR', 'RETURN'].includes(v.op) ? ', ' + v.addr : '') : disp(v)}</td></tr>`).join('')}</table>`;
    $(el, '.sig').innerHTML = sig ? `<table class="tt sigt"><tr><th>Control line</th><th>Value in ${stName(L.st)}</th><th>Meaning</th></tr>
      <tr><td>C0–C14 (clocks)</td><td>${sig.clk.join(', ')}</td><td>${sig.clk.map(c => ({ C7: 'A', C8: 'B', C9: 'C', C10: 'PC', C11: 'MAR', C12: 'IR', C13: 'Memory write', C14: 'MDR' }[c] || 'R' + c.slice(1))).join(', ')} load on this edge</td></tr>
      <tr><td>S6 S5 S4</td><td>${sig.busCode || '000 (default)'}</td><td>internal bus = ${sig.bus || 'shifter (default)'}</td></tr>
      <tr><td>S3</td><td>${sig.s3 || '–'}</td><td>PC input</td></tr><tr><td>S2 S1 S0</td><td>${sig.rsel ? (sig.rsel === 'Bus' ? '111' : bin(+sig.rsel[1], 3)) : '–'}</td><td>register select = ${sig.rsel || 'not used'}</td></tr>
      <tr><td>F2 F1 F0</td><td>${bin(sig.alu, 3)}</td><td>ALU = ${ALUF[sig.alu][0]}${sig.alu ? '' : ' (default)'}</td></tr><tr><td>F4 F3</td><td>${bin(sig.sh, 2)}</td><td>shifter = ${SH4[sig.sh]}</td></tr><tr><td>F5</td><td>${sig.f5}</td><td>ALU carry in</td></tr></table>
      <p class="sm"><b>Last states:</b> ${S.log.map(x => `<code>${x}</code>`).join(' ← ')}</p>` : '';
  };
  const setIns = () => { ins = { op: $(el, '.iop').value, rd: +$(el, '.ird').value, rs: +$(el, '.irs').value, addr: +$(el, '.iad').value & 15 }; stop(); reset(); draw(); };
  $(el, '.iop').value = ins.op; $(el, '.ird').value = ins.rd; $(el, '.irs').value = ins.rs;
  ['.iop', '.ird', '.irs', '.iad'].forEach(k => $(el, k).onchange = setIns);
  $(el, '.st').onclick = () => { stop(); exec(); };
  $(el, '.rn').onclick = () => { if (timer) return stop(); $(el, '.rn').textContent = 'Pause'; timer = setInterval(exec, 600); };
  $(el, '.rs').onclick = () => { stop(); reset(); draw(); };
  reset(); draw();
};

document.querySelectorAll('.widget[data-w^="lab-"]').forEach(el => { const f = W[el.dataset.w]; if (f) f(el); });
})();
