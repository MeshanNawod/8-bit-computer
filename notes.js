// Animations and step-throughs for the "Build guide from the lecture notes" section.
// Each widget is a <div class="widget" data-w="anim-..."> produced by tools/build.py.
(() => {
const W = {};
const bin = (v, n) => (v >>> 0).toString(2).padStart(n, '0').slice(-n);
const hex = v => '0x' + (v & 255).toString(16).toUpperCase().padStart(2, '0');
const head = (el, title, sub) => `<span class="wtag">Animation</span><h4>${title}</h4><p class="sm">${sub}</p>`;
const btns = ids => `<div class="an-btns">${ids.map(([id, t]) => `<button type="button" class="an-b" data-a="${id}">${t}</button>`).join('')}</div>`;

// small SVG helpers ---------------------------------------------------------
const S = {
  box: (id, x, y, w, h, label, sub = '') => `<g class="an-box" id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/><text x="${x + w / 2}" y="${y + h / 2 + (sub ? -3 : 5)}" class="an-l">${label}</text>${sub !== null ? `<text x="${x + w / 2}" y="${y + h / 2 + 13}" class="an-v" data-v="${id}">${sub}</text>` : ''}</g>`,
  line: (id, pts) => `<path class="an-w" id="${id}" d="M${pts.map(p => p.join(' ')).join(' L')}"/>`,
};
const light = (svg, ids) => {
  svg.querySelectorAll('.an-box,.an-w').forEach(n => n.classList.toggle('on', ids.includes(n.id)));
};
const setV = (svg, id, v) => { const t = svg.querySelector(`[data-v="${id}"]`); if (t) t.textContent = v; };

// ---------------------------------------------------------------------------
// 1. 8-bit manual processor: the (A+B)/2 program, step by step
W['anim-exec8'] = el => {
  el.innerHTML = head(el, 'Run the (A+B)/2 program on the 8-bit manual processor',
    'Pick two numbers, then press Next. Each press is one clock step of the controller. The red paths are the ones used in that step; the highlighted registers are the ones that load.') +
    `<div class="grid3"><div><label>Number A<input id="xa" type="number" min="0" max="255" value="20"></label></div><div><label>Number B<input id="xb" type="number" min="0" max="255" value="36"></label></div></div>` +
    `<svg viewBox="0 0 720 300" class="an-svg">
      ${S.line('w-in', [[20, 40], [20, 250]])}
      <text x="20" y="28" class="an-l" style="text-anchor:start">Data In</text>
      ${S.line('w-ina', [[20, 60], [70, 60]])}${S.line('w-inir', [[20, 150], [70, 150]])}${S.line('w-inb', [[20, 240], [230, 240]])}
      ${S.box('muxa', 70, 40, 60, 46, 'Sel A', null)}
      ${S.line('w-mxa', [[130, 63], [160, 63]])}
      ${S.box('ra', 160, 40, 70, 46, 'A', '0')}
      ${S.box('ir', 70, 130, 120, 42, 'IR', '00000000')}
      ${S.box('rb', 230, 218, 70, 46, 'B', '0')}
      ${S.line('w-ash', [[230, 63], [320, 63]])}${S.line('w-aalu', [[260, 63], [260, 150], [320, 150]])}${S.line('w-balu', [[300, 240], [320, 240]])}
      ${S.box('sh', 320, 40, 100, 46, 'Shifter', '')}
      ${S.box('alu', 320, 130, 100, 130, 'ALU', '')}
      ${S.line('w-shr', [[420, 63], [460, 63], [460, 110], [480, 110]])}${S.line('w-alur', [[420, 170], [480, 170]])}
      ${S.box('muxr', 480, 90, 60, 100, 'Sel RES', null)}
      ${S.line('w-mxr', [[540, 140], [580, 140]])}${S.line('w-fb', [[560, 140], [560, 16], [100, 16], [100, 40]])}
      ${S.box('res', 580, 116, 90, 48, 'RES', '0')}
      ${S.line('w-cout', [[420, 240], [580, 240]])}
      ${S.box('rc', 580, 220, 60, 40, 'C', '0')}
      ${S.line('w-cfb', [[610, 260], [610, 280], [370, 280], [370, 260]])}
      <text x="490" y="296" class="an-s">C → Sel Cin → ALU carry in</text>
    </svg>
    <div class="an-step" id="st"></div>` + btns([['back', '◀ Back'], ['next', 'Next ▶'], ['reset', 'Reset']]);
  const svg = el.querySelector('svg'), st = el.querySelector('#st');
  const alu = (f, a, b, cin) => { // returns [res, cout] per the lecture's function table
    switch (f) {
      case 0: return [0, 0];
      case 1: { const r = b - a - cin; return [r & 255, r < 0 ? 1 : 0]; }
      case 2: { const r = a - b - cin; return [r & 255, r < 0 ? 1 : 0]; }
      case 3: { const r = a + b + cin; return [r & 255, r > 255 ? 1 : 0]; }
      case 4: return [(a ^ b) & 255, 0];
      case 5: return [(a | b) & 255, 0];
      case 6: return [(a & b) & 255, 0];
      default: return [255, 0];
    }
  };
  const shift = (f, a) => { // eight-function shifter, shifter Cin = 0 in this processor
    switch (f) {
      case 0: return a;
      case 1: return ((a << 1) | (a >> 7)) & 255;
      case 2: case 3: return (a << 1) & 255;
      case 4: return ((a >> 1) | ((a & 1) << 7)) & 255;
      case 5: case 7: return a >> 1;
      default: return (a >> 1) | (a & 128);
    }
  };
  let steps = [], k = 0;
  const build = () => {
    const A = Math.max(0, Math.min(255, +el.querySelector('#xa').value | 0)), B = Math.max(0, Math.min(255, +el.querySelector('#xb').value | 0));
    const s = { IR: 0, A: 0, B: 0, C: 0, RES: 0 };
    const out = [{ txt: 'Step 0: OPERATE = 0, so the controller sits in the IDLE state.', lit: [], s: { ...s } }];
    const datapath = (din) => { // combinational outputs for the current registers
      const f = (s.IR >> 4) & 7, cin = (s.IR & 2) ? s.C : 1;
      const [r, co] = alu(f, s.A, s.B, cin), sh = shift(f, s.A);
      const selres = (s.IR & 4) ? r : sh, sela = (s.IR & 1) ? din : selres;
      return { r, co, sh, selres, sela };
    };
    const prog = [
      [0b00000001, A, B, 0b00110110, 'First execution cycle'],
      [0b00110110, 0, 0, 0b01100000, 'Second execution cycle']];
    prog.forEach(([op1, d1, d2, op2, name], c) => {
      s.IR = op1; out.push({ txt: `${name}, step 1: Data In = ${bin(op1, 8)} (written x${c ? '011x110' : '000xxx1'} in the notes). IR is loaded.`, lit: ['ir', 'w-in', 'w-inir'], s: { ...s } });
      let d = datapath(d1); s.A = d.sela;
      out.push({ txt: `Step 2: A is loaded ${s.IR & 1 ? 'from Data In (IR0 = 1)' : 'from the fed-back result, the ALU output (IR0 = 0)'}. A = ${s.A}.`, lit: s.IR & 1 ? ['ra', 'muxa', 'w-in', 'w-ina', 'w-mxa'] : ['ra', 'muxa', 'w-mxa', 'w-fb', 'w-alur', 'muxr', 'w-mxr', 'alu', 'w-aalu', 'w-balu'], s: { ...s } });
      d = datapath(d2); s.B = d2; s.C = d.co;
      out.push({ txt: `Step 3: B ← Data In (${c ? 'not used now' : 'number B'}) and C ← ALU carry out. B = ${s.B}, C = ${s.C}.`, lit: ['rb', 'rc', 'w-in', 'w-inb', 'w-cout', 'alu'], s: { ...s } });
      s.IR = op2; out.push({ txt: `Step 4: Data In = ${bin(op2, 8)} (x${c ? '110x0xx' : '011x11x'}). IR is loaded: ${c ? 'shifter = arithmetic shift right, Sel RES = shifter' : 'ALU = A plus B, Sel RES = ALU, Cin = C'}.`, lit: ['ir', 'w-in', 'w-inir'], s: { ...s } });
      d = datapath(0); s.RES = d.selres; s.C = d.co;
      out.push({ txt: `Step 5: RES and C are loaded. RES = ${s.RES} ${c ? '(the shifted sum)' : '= A + B'}, C = ${s.C}.`, lit: c ? ['res', 'rc', 'sh', 'w-ash', 'w-shr', 'muxr', 'w-mxr', 'w-cout'] : ['res', 'rc', 'alu', 'w-aalu', 'w-balu', 'w-alur', 'muxr', 'w-mxr', 'w-cout', 'w-cfb'], s: { ...s } });
    });
    const sum = A + B, last = out[out.length - 1];
    last.txt += sum > 255 ? ' A + B is over 255, so the 8-bit sum overflowed and the answer is wrong (C shows it).' :
      sum > 127 ? ` Note: A + B = ${sum} is 128 or more, so its top bit is 1 and the arithmetic right shift copies it. The result is not ${sum >> 1}. Keep A + B below 128, or use the logical right shift (101).` : ' Correct!';
    steps = out; k = 0; draw();
  };
  const draw = () => {
    const x = steps[k]; light(svg, x.lit);
    setV(svg, 'ra', x.s.A); setV(svg, 'rb', x.s.B); setV(svg, 'rc', x.s.C); setV(svg, 'res', x.s.RES); setV(svg, 'ir', bin(x.s.IR, 8));
    st.innerHTML = `<b>${k} / ${steps.length - 1}</b> ${x.txt}`;
  };
  el.querySelector('.an-btns').onclick = e => { const a = e.target.dataset.a; if (a === 'next' && k < steps.length - 1) k++; if (a === 'back' && k > 0) k--; if (a === 'reset') build(); else draw(); };
  el.querySelectorAll('input').forEach(i => i.oninput = build);
  build();
};

// ---------------------------------------------------------------------------
// 2. Fetch cycle with RAM
W['anim-fetch'] = el => {
  const mem = [0b00000001, 20, 36, 0b00110110, 0, 0b00110110, 0, 0, 0b01100000, 0];
  el.innerHTML = head(el, 'The fetch cycle: watch PC, MAR, MDR and IR', 'Each press is one controller state. LOAD MAR → LOAD MDR (and PC + 1) → LOAD IR, then the processor would execute.') +
    `<svg viewBox="0 0 720 230" class="an-svg">
      ${S.box('pc', 20, 40, 90, 50, 'PC', '0')}${S.box('inc', 20, 140, 90, 40, '+1', null)}
      ${S.line('w-pcinc', [[50, 90], [50, 140]])}${S.line('w-incpc', [[80, 140], [80, 90]])}
      ${S.line('w-pcmar', [[110, 65], [170, 65]])}${S.box('mar', 170, 40, 90, 50, 'MAR', '0')}
      ${S.line('w-marmem', [[260, 65], [310, 65]])}
      <g id="memg"></g>
      ${S.line('w-memmdr', [[480, 65], [520, 65]])}${S.box('mdr', 520, 40, 90, 50, 'MDR', '0')}
      ${S.line('w-mdrir', [[565, 90], [565, 140]])}${S.box('irr', 520, 140, 90, 50, 'IR', '0')}
    </svg><div class="an-step" id="st"></div>` + btns([['next', 'Next ▶'], ['reset', 'Reset']]);
  const svg = el.querySelector('svg'), st = el.querySelector('#st'), g = svg.querySelector('#memg');
  let s, ph;
  const memDraw = hi => { g.innerHTML = mem.map((v, i) => `<g class="an-box${i === hi ? ' on' : ''}"><rect x="310" y="${10 + i * 21}" width="170" height="19" rx="3"/><text x="318" y="${24 + i * 21}" class="an-s" style="text-anchor:start">${i}: ${bin(v, 8)}</text></g>`).join(''); };
  const reset = () => { s = { PC: 0, MAR: 0, MDR: 0, IR: 0 }; ph = 0; light(svg, []); memDraw(-1); show('Press Next to start fetching from address 0.'); };
  const show = t => { setV(svg, 'pc', s.PC); setV(svg, 'mar', s.MAR); setV(svg, 'mdr', bin(s.MDR, 8)); setV(svg, 'irr', bin(s.IR, 8)); st.innerHTML = t; };
  el.querySelector('.an-btns').onclick = e => {
    if (e.target.dataset.a === 'reset') return reset();
    if (ph === 0) { s.MAR = s.PC; light(svg, ['mar', 'w-pcmar', 'pc']); memDraw(-1); show('<b>F1</b> MAR ← PC: the address goes out to the RAM.'); }
    if (ph === 1) { s.MDR = mem[s.MAR % mem.length]; s.PC++; light(svg, ['mdr', 'w-marmem', 'w-memmdr', 'pc', 'inc', 'w-pcinc', 'w-incpc']); memDraw(s.MAR % mem.length); show('<b>F2</b> MDR ← RAM[MAR] and PC ← PC + 1: two transfers in the same step.'); }
    if (ph === 2) { s.IR = s.MDR; light(svg, ['irr', 'w-mdrir']); memDraw(-1); show('<b>F3</b> IR ← MDR: the instruction is ready. Now the controller would run its execute steps.'); }
    ph = (ph + 1) % 3;
  };
  reset();
};

// ---------------------------------------------------------------------------
// 3. Serial-in / parallel-out shift register
W['anim-shift'] = el => {
  el.innerHTML = head(el, 'Shift register: serial in, parallel out', 'Type the bits to send (first bit on the left) and press Clock. On each falling edge every flip-flop copies the one before it.') +
    `<div class="grid3"><div><label>Bits to send<input id="bits" value="1001" maxlength="8"></label></div></div>
     <svg viewBox="0 0 720 130" class="an-svg"><text x="20" y="70" class="an-l" style="text-anchor:start">in:</text><text x="50" y="70" class="an-l" id="sin" text-anchor="start">–</text>
     ${[0, 1, 2, 3].map(i => S.box('ff' + i, 120 + i * 140, 40, 100, 50, 'b' + (3 - i), '?')).join('')}
     ${[0, 1, 2].map(i => S.line('w' + i, [[220 + i * 140, 65], [260 + i * 140, 65]])).join('')}${S.line('win', [[80, 65], [120, 65]])}</svg>
     <div class="an-step" id="st"></div>` + btns([['clk', 'Clock ⏷'], ['reset', 'Reset']]);
  const svg = el.querySelector('svg'), st = el.querySelector('#st');
  let q, n;
  const reset = () => { q = ['?', '?', '?', '?']; n = 0; draw('Press Clock.'); };
  const draw = t => { q.forEach((v, i) => setV(svg, 'ff' + i, v)); const b = el.querySelector('#bits').value.replace(/[^01]/g, ''); svg.querySelector('#sin').textContent = b[n] ?? '–'; st.innerHTML = t; };
  el.querySelector('.an-btns').onclick = e => {
    if (e.target.dataset.a === 'reset') return reset();
    const b = el.querySelector('#bits').value.replace(/[^01]/g, ''); if (n >= b.length) return draw('All bits are in. Read them in parallel on b3 … b0 (the first bit sent ends up in b0).');
    q = [b[n], q[0], q[1], q[2]]; n++;
    light(svg, ['ff0', 'ff1', 'ff2', 'ff3', 'win', 'w0', 'w1', 'w2']); setTimeout(() => light(svg, []), 450);
    draw(`Edge ${n}: b3 b2 b1 b0 = ${q.join(' ')}`);
  };
  el.querySelector('#bits').oninput = reset; reset();
};

// ---------------------------------------------------------------------------
// 4. D latch versus edge-triggered D flip-flop
W['anim-dff'] = el => {
  el.innerHTML = head(el, 'D latch or D flip-flop? Try changing D while the clock is high', 'Flip D and the clock. The latch follows D the whole time the clock is 1. The flip-flop only copies D at the moment the clock goes from 0 to 1.') +
    `<div class="an-row"><button type="button" class="an-tg" id="d">D = 0</button><button type="button" class="an-tg" id="c">Clock = 0</button></div>
     <div class="an-row"><div class="an-led" id="ql"><i></i>Latch Q</div><div class="an-led" id="qf"><i></i>Flip-flop Q</div></div><svg viewBox="0 0 720 120" class="an-svg" id="tr"></svg>`;
  let D = 0, C = 0, QL = 0, QF = 0; const hist = [];
  const upd = () => {
    if (C) QL = D;
    hist.push([D, C, QL, QF]); if (hist.length > 36) hist.shift();
    el.querySelector('#d').textContent = 'D = ' + D; el.querySelector('#c').textContent = 'Clock = ' + C;
    el.querySelector('#ql').classList.toggle('on', !!QL); el.querySelector('#qf').classList.toggle('on', !!QF);
    const rows = ['D', 'Clock', 'Latch Q', 'FF Q'];
    el.querySelector('#tr').innerHTML = rows.map((r, j) => `<text x="70" y="${22 + j * 27}" class="an-s" style="text-anchor:end">${r}</text><path class="an-tr" d="M80 ${26 + j * 27} ${hist.map((h, i) => `L${80 + i * 17} ${26 + j * 27 - h[j] * 14} L${97 + i * 17} ${26 + j * 27 - h[j] * 14}`).join(' ')}"/>`).join('');
  };
  el.querySelector('#d').onclick = () => { D ^= 1; upd(); };
  el.querySelector('#c').onclick = () => { const was = C; C ^= 1; if (!was && C) QF = D; upd(); };
  upd();
};

// ---------------------------------------------------------------------------
// 5. Traffic lights (second state assignment from the case study)
W['anim-traffic'] = el => {
  el.innerHTML = head(el, 'Traffic lights from three flip-flops', 'This runs the final equations from the case study (Q1 = R1, Q2 = R2). Flip J between busy and quiet and watch the sequence change.') +
    `<div class="an-row"><button type="button" class="an-tg" id="j">J = 0 (busy)</button></div>
     <div class="an-row"><div class="an-tl" id="t1"><i class="r"></i><i class="a"></i><i class="g"></i><span>Direction 1</span></div><div class="an-tl" id="t2"><i class="r"></i><i class="a"></i><i class="g"></i><span>Direction 2</span></div></div>
     <div class="an-step" id="st"></div>` + btns([['clk', 'Clock'], ['play', '▶ Play'], ['state7', 'Start in unused state 000']]);
  let J = 0, Q = [1, 0, 0], timer = null;
  const name = { '100': 1, '101': 2, '111': 3, '011': 4, '010': 5, '110': 6, '000': 7, '001': 8 };
  const draw = () => {
    const [q1, q2, q3] = Q, n = x => 1 - x;
    const L = { R1: q1, A1: n(q1) & n(q3), G1: n(q1) & q3, R2: q2, A2: n(q2) & q3, G2: n(q2) & n(q3) };
    const set = (id, r, a, g) => { const t = el.querySelector(id); t.querySelector('.r').classList.toggle('on', !!r); t.querySelector('.a').classList.toggle('on', !!a); t.querySelector('.g').classList.toggle('on', !!g); };
    set('#t1', L.R1, L.A1, L.G1); set('#t2', L.R2, L.A2, L.G2);
    const code = Q.join(''); el.querySelector('#st').innerHTML = `State ${name[code]} (Q1 Q2 Q3 = ${code})${name[code] > 6 ? ' — an unused code: the next clock brings it back into the sequence.' : ''}`;
    el.querySelector('#j').textContent = J ? 'J = 1 (quiet)' : 'J = 0 (busy)';
  };
  const clk = () => {
    const [q1, q2, q3] = Q, n = x => 1 - x, Jn = n(J);
    Q = [(Jn & n(q2)) | n(q3), (Jn & n(q1)) | q3, n(q2) | (q1 & q3)]; draw();
  };
  el.querySelector('#j').onclick = () => { J ^= 1; draw(); };
  el.querySelector('.an-btns').onclick = e => {
    const a = e.target.dataset.a;
    if (a === 'clk') clk();
    if (a === 'state7') { Q = [0, 0, 0]; draw(); }
    if (a === 'play') { if (timer) { clearInterval(timer); timer = null; e.target.textContent = '▶ Play'; } else { timer = setInterval(clk, 900); e.target.textContent = '❚❚ Pause'; } }
  };
  draw();
};

// ---------------------------------------------------------------------------
// 6. Three-bit controlled counter
W['anim-counter3'] = el => {
  el.innerHTML = head(el, 'The 3-bit controlled counter', 'C = 0 counts even numbers up, C = 1 counts odd numbers down. Start it in any state: thanks to the don\'t-care check, it always finds its way into the right loop.') +
    `<div class="an-row"><button type="button" class="an-tg" id="c">C = 0</button>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<button type="button" class="an-n" data-n="${i}">${i}</button>`).join('')}</div>
     <div class="an-big" id="big"></div><div class="an-step" id="st"></div>` + btns([['clk', 'Clock'], ['play', '▶ Play']]);
  let C = 0, Q = [0, 0, 0], t = null, hist = [];
  const val = () => Q[0] * 4 + Q[1] * 2 + Q[2];
  const draw = () => { el.querySelector('#c').textContent = 'C = ' + C; el.querySelector('#big').innerHTML = `<b>${val()}</b><span>Q1 Q2 Q3 = ${Q.join('')}</span>`; el.querySelector('#st').textContent = 'History: ' + hist.slice(-14).join(' → '); };
  const clk = () => {
    const [q1, q2, q3] = Q, n = x => 1 - x;
    const D1 = (n(C) & (q1 ^ q2)) | (C & ((q1 & q2) | n(q3)));
    const D2 = n(q2) & (q1 | n(q3));
    const D3 = C & (q1 | n(q3) | q2);
    Q = [D1, D2, D3]; hist.push(val()); draw();
  };
  el.querySelector('#c').onclick = () => { C ^= 1; draw(); };
  el.querySelectorAll('.an-n').forEach(b => b.onclick = () => { const v = +b.dataset.n; Q = [v >> 2 & 1, v >> 1 & 1, v & 1]; hist = [v]; draw(); });
  el.querySelector('.an-btns').onclick = e => {
    if (e.target.dataset.a === 'clk') clk();
    if (e.target.dataset.a === 'play') { if (t) { clearInterval(t); t = null; e.target.textContent = '▶ Play'; } else { t = setInterval(clk, 800); e.target.textContent = '❚❚ Pause'; } }
  };
  hist = [0]; draw();
};

// ---------------------------------------------------------------------------
// 7. The 4-bit ALU function table
W['anim-alu'] = el => {
  el.innerHTML = head(el, 'Try the 4-bit ALU', 'Set A, B, the select lines S2 S1 S0 and the carry in. The result follows the function table from the lectures.') +
    `<div class="grid3"><div><label>A (0–15)<input id="a" type="number" min="0" max="15" value="9"></label></div><div><label>B (0–15)<input id="b" type="number" min="0" max="15" value="5"></label></div>
     <div><label>S2 S1 S0<select id="s">${['000  0', '001  B − A', '010  A − B', '011  A plus B', '100  A XOR B', '101  A OR B', '110  A AND B', '111  −1'].map((x, i) => `<option value="${i}"${i === 3 ? ' selected' : ''}>${x}</option>`).join('')}</select></label></div>
     <div><label>Cin<select id="ci"><option value="0">0</option><option value="1">1</option></select></label></div></div><div class="an-big" id="o"></div>`;
  const run = () => {
    const a = +el.querySelector('#a').value & 15, b = +el.querySelector('#b').value & 15, s = +el.querySelector('#s').value, c = +el.querySelector('#ci').value;
    let r, co = 0;
    if (s === 0) r = 0; else if (s === 1) { r = b - a - c; co = r < 0 ? 1 : 0; } else if (s === 2) { r = a - b - c; co = r < 0 ? 1 : 0; } else if (s === 3) { r = a + b + c; co = r > 15 ? 1 : 0; }
    else if (s === 4) r = a ^ b; else if (s === 5) r = a | b; else if (s === 6) r = a & b; else r = -1;
    el.querySelector('#o').innerHTML = `<b>${bin(r & 15, 4)}</b><span>Res = ${r & 15} · Cout = ${co} · A = ${bin(a, 4)} · B = ${bin(b, 4)}</span>`;
  };
  el.querySelectorAll('input,select').forEach(i => i.oninput = run); run();
};

// ---------------------------------------------------------------------------
// 8. 32-bit processor: every instruction, fetch then execute
const T32 = {
  'LOAD Rdest, Address': [['E1', 'MAR ← MDR', 'via the bit mask', ['mdr', 'mask', 'bus', 'mar'], 'C11'], ['E2', 'MDR ← Memory', '', ['mem', 'mdr'], 'C14'], ['E3', 'Rdest ← MDR', 'no mask', ['mdr', 'bus', 'regs'], 'Rdest']],
  'STORE Rdest, Address': [['E1', 'MAR ← MDR; A ← Rdest', 'via the bit mask', ['mdr', 'mask', 'bus', 'mar', 'regs', 'rmux', 'a'], 'C11, C7'], ['E2', 'Memory ← A', 'shifter (unchanged)', ['a', 'sh', 'bus', 'mem'], 'C13']],
  'JUMP Address': [['E1', 'PC ← MDR', 'via the bit mask', ['mdr', 'mask', 'bus', 'pc'], 'C10']],
  'CALL Rdest, Address': [['E1', 'PC ← PC + 1', '', ['pc', 'inc'], 'C10'], ['E2', 'Rdest ← PC', '', ['pc', 'bus', 'regs'], 'Rdest'], ['E3', 'PC ← MDR', 'via the bit mask', ['mdr', 'mask', 'bus', 'pc'], 'C10']],
  'LOADINDIRECT Rdest, Rsrc': [['E1', 'A ← Rsrc', '', ['regs', 'rmux', 'a'], 'C7'], ['E2', 'MAR ← A', '', ['a', 'sh', 'bus', 'mar'], 'C11'], ['E3', 'MDR ← Memory', '', ['mem', 'mdr'], 'C14'], ['E4', 'Rdest ← MDR', 'no mask', ['mdr', 'bus', 'regs'], 'Rdest']],
  'STOREINDIRECT Rdest, Rsrc': [['E1', 'A ← Rsrc', '', ['regs', 'rmux', 'a'], 'C7'], ['E2', 'MAR ← A; A ← Rdest', 'via the shifter', ['a', 'sh', 'bus', 'mar', 'regs', 'rmux'], 'C11, C7'], ['E3', 'Memory ← A', 'via the shifter', ['a', 'sh', 'bus', 'mem'], 'C13']],
  'JUMPINDIRECT Rsrc': [['E1', 'A ← Rsrc', '', ['regs', 'rmux', 'a'], 'C7'], ['E2', 'PC ← A', 'via the shifter', ['a', 'sh', 'bus', 'pc'], 'C10']],
  'CALLINDIRECT Rdest, Rsrc': [['E1', 'PC ← PC + 1; A ← Rsrc', '', ['pc', 'inc', 'regs', 'rmux', 'a'], 'C10, C7'], ['E2', 'Rdest ← PC', '', ['pc', 'bus', 'regs'], 'Rdest'], ['E3', 'PC ← A', 'via the shifter', ['a', 'sh', 'bus', 'pc'], 'C10']],
  'MOVE Rdest, Rsrc': [['E1', 'A ← Rsrc', '', ['regs', 'rmux', 'a'], 'C7'], ['E2', 'Rdest ← Shifter', 'shifter (unchanged)', ['a', 'sh', 'bus', 'regs'], 'Rdest']],
  'ADD Rdest, Rsrc (also SUBTRACT, AND, OR, XOR)': [['E1', 'A ← Rsrc', '', ['regs', 'rmux', 'a'], 'C7'], ['E2', 'B ← Rdest', '', ['regs', 'rmux', 'b'], 'C8'], ['E3', 'Rdest ← ALUres; C ← ALUcout', 'ALU = A + B, Cin = 0', ['a', 'b', 'alu', 'bus', 'regs', 'c'], 'Rdest, C9']],
  'COMPARE Rdest, Rsrc': [['E1', 'A ← Rsrc', '', ['regs', 'rmux', 'a'], 'C7'], ['E2', 'B ← Rdest', '', ['regs', 'rmux', 'b'], 'C8'], ['E3', 'C ← ALUcout', 'ALU = A − B, Cin = 0', ['a', 'b', 'alu', 'c'], 'C9']],
  'CLEAR Rdest': [['E1', 'Rdest ← ALUres', 'ALU = zero out', ['alu', 'bus', 'regs'], 'Rdest']],
  'INC Rdest': [['E1', 'A ← Rdest', '', ['regs', 'rmux', 'a'], 'C7'], ['E2', 'B ← ALUres', 'ALU = zero out', ['alu', 'bus', 'rmux', 'b'], 'C8'], ['E3', 'Rdest ← ALUres; C ← ALUcout', 'ALU = A + B, Cin = 1', ['a', 'b', 'alu', 'bus', 'regs', 'c'], 'Rdest, C9']],
  'DEC Rdest': [['E1', 'A ← Rdest', '', ['regs', 'rmux', 'a'], 'C7'], ['E2', 'B ← ALUres', 'ALU = −1 out', ['alu', 'bus', 'rmux', 'b'], 'C8'], ['E3', 'Rdest ← ALUres; C ← ALUcout', 'ALU = A + B, Cin = 0', ['a', 'b', 'alu', 'bus', 'regs', 'c'], 'Rdest, C9']],
  'COMP Rdest': [['E1', 'A ← Rdest', '', ['regs', 'rmux', 'a'], 'C7'], ['E2', 'B ← ALUres', 'ALU = −1 out', ['alu', 'bus', 'rmux', 'b'], 'C8'], ['E3', 'Rdest ← ALUres', 'ALU = A XOR B', ['a', 'b', 'alu', 'bus', 'regs'], 'Rdest']],
  'ASL / ASR / ROR Rdest': [['E1', 'A ← Rdest', '', ['regs', 'rmux', 'a'], 'C7'], ['E2', 'Rdest ← Shifter', 'shifter set to the shift', ['a', 'sh', 'bus', 'regs'], 'Rdest']],
  'RETURN Rdest': [['E1', 'A ← Rdest', '', ['regs', 'rmux', 'a'], 'C7'], ['E2', 'PC ← Shifter', 'shifter (unchanged)', ['a', 'sh', 'bus', 'pc'], 'C10']],
  'SKIP (also SKIPPOSITIVE / SKIPNEGATIVE)': [['E1', 'PC ← PC + 1', 'the conditional skips depend on the carry', ['pc', 'inc'], 'C10']],
  'NOP': [],
};
W['anim-instr32'] = el => {
  el.innerHTML = head(el, 'Step through any 32-bit instruction', 'Choose an instruction. Every instruction starts with the same three fetch steps, then its own execute steps from the register-transfer tables.') +
    `<label>Instruction<select id="ins">${Object.keys(T32).map(k => `<option>${k}</option>`).join('')}</select></label>
     <svg viewBox="0 0 720 210" class="an-svg">
      ${S.box('regs', 10, 20, 80, 170, 'R0–R6', 'C0–C6')}${S.box('rmux', 105, 60, 50, 90, 'MUX', 'S0–S2')}
      ${S.box('a', 170, 30, 60, 44, 'A', 'C7')}${S.box('b', 170, 136, 60, 44, 'B', 'C8')}
      ${S.box('sh', 250, 20, 90, 44, 'Shifter', 'F3 F4')}${S.box('alu', 250, 86, 90, 70, 'ALU', 'F0–F2, F5')}${S.box('c', 270, 166, 50, 34, 'C', 'C9')}
      ${S.box('bus', 360, 20, 60, 180, 'Bus MUX', 'S4–S6')}
      ${S.box('pc', 440, 20, 70, 40, 'PC', 'C10')}${S.box('inc', 525, 20, 45, 40, '+1', null)}
      ${S.box('mar', 440, 76, 70, 40, 'MAR', 'C11')}${S.box('mem', 585, 60, 125, 70, 'Memory', 'C13 = write')}
      ${S.box('mdr', 440, 146, 70, 40, 'MDR', 'C14')}${S.box('mask', 525, 150, 60, 34, 'Mask', null)}${S.box('ir', 600, 150, 60, 34, 'IR', 'C12')}
     </svg><div class="an-step" id="st"></div>` + btns([['back', '◀ Back'], ['next', 'Next ▶']]);
  const svg = el.querySelector('svg'), st = el.querySelector('#st');
  const F = [['F1', 'MAR ← PC; PC ← PC + 1', '', ['pc', 'bus', 'mar', 'inc'], 'C11, C10'], ['F2', 'MDR ← Memory', '', ['mem', 'mdr'], 'C14'], ['F3', 'IR ← MDR', '', ['mdr', 'ir'], 'C12']];
  let list, k;
  const pick = () => { list = [...F, ...T32[el.querySelector('#ins').value]]; k = 0; draw(); };
  const draw = () => {
    const [st_, tr, path, lit, clk] = list[k];
    light(svg, lit);
    st.innerHTML = `<b>${st_}</b> ${tr}${path ? ` <span class="an-dim">(${path})</span>` : ''} · clocks: <b>${clk}</b>` +
      (k === list.length - 1 ? ` <span class="an-dim">· last step: the controller's C input is 0, so it goes back to F1.</span>` : '') +
      (list.length === 3 && k === 2 ? ' <span class="an-dim">NOP has no execute steps at all.</span>' : '');
  };
  el.querySelector('#ins').onchange = pick;
  el.querySelector('.an-btns').onclick = e => { const a = e.target.dataset.a; if (a === 'next') k = (k + 1) % list.length; if (a === 'back') k = (k - 1 + list.length) % list.length; draw(); };
  pick();
};

document.querySelectorAll('.widget[data-w^="anim-"]').forEach(el => { const f = W[el.dataset.w]; if (f) f(el); });
})();
