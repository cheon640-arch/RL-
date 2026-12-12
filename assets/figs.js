/* =========================================================
   figs.js — 슬라이드 그림을 다시 그린 정적 SVG
   <figure class="fig" data-fig="이름"><figcaption>…</figcaption></figure>
   ========================================================= */
(function () {
  const F = {};
  const C = { ink: '#171717', mute: '#8a7d70', line: '#d6d1c4', or: '#ff6f1e', si: '#ce500a', sky: '#3b82f6', pink: '#e0479e', gr: '#16a34a', pu: '#7c3aed', yel: '#fde7a8' };
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.fs || 13}" font-family="${o.ff || 'var(--font-ui)'}" text-anchor="${o.a || 'middle'}" fill="${o.c || C.ink}" ${o.w ? `font-weight="${o.w}"` : ''} ${o.it ? 'font-style="italic"' : ''}>${s}</text>`;
  const arrowDef = (id, col) => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${col}"/></marker></defs>`;
  const svg = (w, h, body, maxw) => `<svg viewBox="0 0 ${w} ${h}" style="width:100%;max-width:${maxw || w}px">${body}</svg>`;
  F._ = { C, T, arrowDef, svg };

  /* ---------- 07 p.3: RL 에이전트 분류 벤 다이어그램 ---------- */
  F.venn = () => {
    let b = '';
    b += `<circle cx="210" cy="140" r="105" fill="${C.sky}" fill-opacity=".12" stroke="${C.sky}" stroke-width="2"/>`;
    b += `<circle cx="350" cy="140" r="105" fill="${C.or}" fill-opacity=".12" stroke="${C.or}" stroke-width="2"/>`;
    b += `<circle cx="280" cy="270" r="105" fill="${C.gr}" fill-opacity=".10" stroke="${C.gr}" stroke-width="2"/>`;
    b += T(160, 80, 'Value Function', { w: 700, c: C.sky });
    b += T(400, 80, 'Policy', { w: 700, c: C.si });
    b += T(280, 355, 'Model', { w: 700, c: C.gr });
    b += T(150, 140, 'Value-Based', { fs: 14, w: 700 });
    b += T(150, 158, '(04~06장)', { fs: 11, c: C.mute });
    b += T(410, 140, 'Policy-Based', { fs: 14, w: 700 });
    b += T(410, 158, '(08장)', { fs: 11, c: C.mute });
    b += T(280, 120, 'Actor', { fs: 14, w: 700 });
    b += T(280, 137, 'Critic', { fs: 14, w: 700 });
    b += T(280, 153, '(09장)', { fs: 11, c: C.mute });
    b += T(280, 22, 'Model-Free  = Model 원 바깥 (환경 모델 없이 경험만으로)', { fs: 12, c: C.mute });
    b += T(280, 300, 'Model-Based', { fs: 14, w: 700, c: C.gr });
    b += T(280, 317, '(전이확률·보상 모델 사용, 예: DP)', { fs: 11, c: C.mute });
    return svg(560, 380, b, 520);
  };

  /* ---------- 2차 함수 위 경로 그리기 공통 ---------- */
  function quadPlot({ a, b, xr, yr, W, H, paths, levels, start, legend, title }) {
    const pad = 34, X = v => pad + (v - xr[0]) / (xr[1] - xr[0]) * (W - pad - 10), Y = v => 10 + (yr[1] - v) / (yr[1] - yr[0]) * (H - pad - 10);
    let s = `<rect x="${pad}" y="10" width="${W - pad - 10}" height="${H - pad - 10}" fill="#fff" stroke="#bbb"/>`;
    s += `<clipPath id="cp${W}${H}${a}${b}"><rect x="${pad}" y="10" width="${W - pad - 10}" height="${H - pad - 10}"/></clipPath><g clip-path="url(#cp${W}${H}${a}${b})">`;
    levels.forEach(L => { const rx = Math.sqrt(2 * L / a), ry = Math.sqrt(2 * L / b); s += `<ellipse cx="${X(0)}" cy="${Y(0)}" rx="${X(rx) - X(0)}" ry="${Y(0) - Y(ry)}" fill="none" stroke="${C.line}"/>`; });
    paths.forEach(p => {
      const pts = p.pts.filter(q => Math.abs(q[0]) < 1e3 && Math.abs(q[1]) < 1e3);
      s += `<polyline points="${pts.map(q => `${X(q[0]).toFixed(1)},${Y(q[1]).toFixed(1)}`).join(' ')}" fill="none" stroke="${p.col}" stroke-width="${p.w || 1.8}" opacity="${p.op || 1}"/>`;
      if (p.dots) pts.forEach(q => { s += `<circle cx="${X(q[0]).toFixed(1)}" cy="${Y(q[1]).toFixed(1)}" r="1.8" fill="${p.col}" opacity="${p.op || 1}"/>`; });
    });
    s += `</g><circle cx="${X(start[0])}" cy="${Y(start[1])}" r="4" fill="${C.ink}"/>`;
    s += `<text x="${X(0)}" y="${Y(0) + 5}" font-size="15" text-anchor="middle">★</text>`;
    const nice = r => [1, 2, 2.5, 5, 10].find(c => c >= r) || 10;
    const sx = nice((xr[1] - xr[0]) / 8), sy = nice((yr[1] - yr[0]) / 4);
    for (let v = Math.ceil(xr[0] / sx) * sx; v <= xr[1] + 1e-9; v += sx) if (Math.abs(v - xr[0]) > 1e-9) s += T(X(v), H - pad + 14, +v.toFixed(1), { fs: 10, c: C.mute });
    for (let v = Math.ceil(yr[0] / sy) * sy; v <= yr[1] + 1e-9; v += sy) s += T(pad - 6, Y(v) + 3, +v.toFixed(1), { fs: 10, c: C.mute, a: 'end' });
    s += T((W + pad) / 2, H - 4, 'x₁', { fs: 11, it: 1 });
    if (title) s += T((W + pad) / 2, 26, title, { fs: 13, w: 700 });
    (legend || paths.filter(p => p.name)).forEach((p, i) => { s += `<rect x="${W - 196}" y="${16 + i * 16}" width="12" height="3" fill="${p.col}"/>` + T(W - 178, 21 + i * 16, p.name, { fs: 11, a: 'start' }); });
    return s;
  }
  function runQ(method, x0, a, b, p, n) {
    let x = x0.slice(), v = [0, 0], s = [0, 0]; const out = [x.slice()];
    for (let k = 1; k <= n; k++) {
      const g = [a * x[0], b * x[1]];
      for (let i = 0; i < 2; i++) {
        if (method === 'gd') x[i] -= p.al * g[i];
        if (method === 'mom') { v[i] = p.be * v[i] - p.al * g[i]; x[i] += v[i]; }
        if (method === 'ada') { s[i] += g[i] * g[i]; x[i] -= p.al * g[i] / (1e-8 + Math.sqrt(s[i])); }
        if (method === 'rms') { s[i] = 0.9 * s[i] + 0.1 * g[i] * g[i]; x[i] -= p.al * g[i] / (1e-8 + Math.sqrt(s[i])); }
        if (method === 'adam') { v[i] = 0.9 * v[i] + 0.1 * g[i]; s[i] = 0.999 * s[i] + 0.001 * g[i] * g[i]; const vh = v[i] / (1 - 0.9 ** k), sh = s[i] / (1 - 0.999 ** k); x[i] -= p.al * vh / (1e-8 + Math.sqrt(sh)); }
      }
      out.push(x.slice());
    }
    return out;
  }
  F._.runQ = runQ;

  /* ---------- 07 p.10: 평평한 골짜기에서 GD vs Momentum ---------- */
  F.gdmom = () => {
    const a = 0.04, b = 4, x0 = [-9, 1.5];
    const gd = runQ('gd', x0, a, b, { al: 0.42 }, 40), mo = runQ('mom', x0, a, b, { al: 0.06, be: 0.9 }, 40);
    const body = quadPlot({ a, b, xr: [-10, 4], yr: [-2, 2], W: 560, H: 250, levels: [0.05, 0.3, 0.8, 1.6, 3, 5], start: x0,
      paths: [{ pts: gd, col: '#ef4444', name: `GD 40걸음 → x₁ = ${gd[40][0].toFixed(1)}`, dots: 1 }, { pts: mo, col: C.ink, name: `Momentum 40걸음 → x₁ = ${mo[40][0].toFixed(1)}`, dots: 1 }] });
    return svg(560, 250, body);
  };

  /* ---------- 07 p.17: 옵티마이저 4개 패널 ---------- */
  F.optim4 = () => {
    const a = 1, b = 15, x0 = [-9, 2], lv = [0.5, 2, 6, 15, 30, 60, 100];
    const gd = runQ('gd', x0, a, b, { al: 0.12 }, 60), mo = runQ('mom', x0, a, b, { al: 0.02, be: 0.9 }, 60);
    const ada = runQ('ada', x0, a, b, { al: 0.1 }, 300), rms = runQ('rms', x0, a, b, { al: 0.1 }, 120), ad = runQ('adam', x0, a, b, { al: 0.3 }, 80);
    const P = (title, paths) => svg(330, 190, quadPlot({ a, b, xr: [-10, 10], yr: [-4, 4], W: 330, H: 190, levels: lv, start: x0, paths, title: '' }) , 330);
    const cell = (t, s) => `<div style="flex:1 1 300px;min-width:260px"><div style="font-family:var(--font-ui);font-weight:700;font-size:13px;text-align:center">${t}</div>${s}</div>`;
    const ae = ada[300];
    return `<div style="display:flex;flex-wrap:wrap;gap:10px">` +
      cell('Gradient Descent (α = 0.12)', P('', [{ pts: gd, col: '#ef4444', name: 'GD', dots: 1 }])) +
      cell('Momentum (α = 0.02, β = 0.9)', P('', [{ pts: gd, col: '#999', name: 'GD', op: .6 }, { pts: mo, col: C.sky, name: 'Momentum', dots: 1 }])) +
      cell(`AdaGrad vs RMSProp (α = 0.1) — AdaGrad 는 300걸음 뒤 x₁ ≈ ${ae[0].toFixed(1)} 에서 사실상 멈춤`, P('', [{ pts: ada, col: '#777', name: 'AdaGrad', dots: 1 }, { pts: rms, col: C.pu, name: 'RMSProp', dots: 1 }])) +
      cell('Adam (α = 0.3) vs Momentum, RMSProp', P('', [{ pts: mo, col: '#999', name: 'Momentum', op: .5 }, { pts: rms, col: '#bbb', name: 'RMSProp', op: .6 }, { pts: ad, col: C.or, name: 'Adam', dots: 1 }])) +
      `</div>`;
  };


  /* ---------- 격자 세계: 지도 + 경로  |  상태별 행동 확률(X 칸) ---------- */
  // data-n, data-kinds="S,F,F,...", data-labels, data-path="0,1,5", data-theta='{"0":[L,R,D,U]}', data-show="map,prob"
  F.grid = (el) => {
    const n = +el.dataset.n, cs = n === 4 ? 86 : 100, kinds = (el.dataset.kinds || '').split(','), labels = (el.dataset.labels || '').split(',');
    const path = (el.dataset.path || '').split(',').filter(x => x !== '').map(Number);
    const th = JSON.parse(el.dataset.theta || '{}'), show = (el.dataset.show || 'map,prob').split(',');
    const fill = k => ({ S: '#ffd9bf', G: '#ffd9bf', H: '#bdbdbd', F: '#dbe5f3' }[k] || '#fff');
    const W = n * cs, gap = 40, ox2 = show.includes('map') ? W + gap : 0, TW = ox2 + (show.includes('prob') ? W : 0);
    let b = arrowDef('gp' + n, C.pu);
    const cxy = (st, ox) => [ox + (st % n) * cs + cs / 2, 4 + Math.floor(st / n) * cs + cs / 2];
    if (show.includes('map')) {
      for (let st = 0; st < n * n; st++) {
        const x = (st % n) * cs, y = 4 + Math.floor(st / n) * cs, k = kinds[st] || '';
        b += `<rect x="${x}" y="${y}" width="${cs}" height="${cs}" fill="${kinds.length > 1 ? fill(k) : '#fff'}" stroke="${C.ink}"/>`;
        b += T(x + 5, y + 16, labels[st] !== undefined && labels[st] !== '' ? labels[st] : st, { a: 'start', fs: 12 });
        if (k && kinds.length > 1) b += T(x + cs - 6, y + cs - 7, k, { a: 'end', fs: 13 });
      }
      if (path.length > 1) b += `<polyline points="${path.map(st => cxy(st, 0).join(',')).join(' ')}" fill="none" stroke="${C.pu}" stroke-width="3" marker-end="url(#gp${n})" opacity=".9"/>`;
    }
    if (show.includes('prob')) {
      for (let st = 0; st < n * n; st++) {
        const x = ox2 + (st % n) * cs, y = 4 + Math.floor(st / n) * cs, k = kinds[st] || '';
        const cx = x + cs / 2, cy = y + cs / 2;
        b += `<rect x="${x}" y="${y}" width="${cs}" height="${cs}" fill="${kinds.length > 1 ? fill(k) : '#fff'}" stroke="${C.ink}"/>`;
        b += `<line x1="${x}" y1="${y}" x2="${x + cs}" y2="${y + cs}" stroke="${C.ink}" stroke-width=".7"/><line x1="${x + cs}" y1="${y}" x2="${x}" y2="${y + cs}" stroke="${C.ink}" stroke-width=".7"/>`;
        const t = th[st];
        if (t) {
          const e = t.map(Math.exp), z = e.reduce((a, c) => a + c, 0), pr = e.map(v => v / z); // L R D U
          const pos = [[x + cs * 0.2, cy + 4], [x + cs * 0.8, cy + 4], [cx, y + cs - 8], [cx, y + 15]];
          pr.forEach((v, i) => { const col = v > 0.2555 ? '#15803d' : v < 0.2445 ? '#dc2626' : C.ink; b += T(pos[i][0], pos[i][1], v.toFixed(3).replace(/^0/, ''), { fs: 11, c: col, w: col === C.ink ? 400 : 700, ff: 'var(--font-mono)' }); });
        }
      }
    }
    const H = n * cs + 8;
    let leg = show.includes('prob') ? `<div style="font-family:var(--font-ui);font-size:12px;color:var(--muted);text-align:center">오른쪽 칸: 위 = U, 아래 = D, 왼쪽 = L, 오른쪽 = R 확률 · <span style="color:#15803d">초록 = 0.25 보다 커짐</span> · <span style="color:#dc2626">빨강 = 작아짐</span></div>` : '';
    return svg(TW, H, b, TW) + leg;
  };

  /* ---------- 08 p.12/15: MC 정책 경사 체인 ---------- */
  F.pgchain = () => {
    let b = '';
    const boxes = [['S₀', 'A₀', '#fcd9b6', '#f0a35e'], ['S₁', 'A₁', '#c7e7f5', '#5bb5dc'], ['S_T', 'A_T', '#d4edc9', '#79c267']];
    const xs = [20, 190, 430];
    boxes.forEach(([s1, a1, f, st], i) => {
      const x = xs[i];
      b += `<rect x="${x}" y="20" width="120" height="70" rx="12" fill="${f}" stroke="${st}" stroke-width="1.5"/>`;
      b += `<circle cx="${x + 30}" cy="45" r="11" fill="#fff" stroke="#555"/><circle cx="${x + 80}" cy="45" r="5" fill="#555"/><line x1="${x + 41}" y1="45" x2="${x + 75}" y2="45" stroke="#555"/>`;
      b += T(x + 30, 78, s1, { fs: 13, it: 1 }) + T(x + 80, 78, a1, { fs: 13, it: 1 });
      b += `<line x1="${x + 85}" y1="45" x2="${x + 150}" y2="45" stroke="#555"/>`;
      const term = `G(τ)∇log π(${a1}|${s1})`;
      b += T(x + 60, 122, term, { fs: 12.5, ff: 'var(--font-mono)' });
      b += `<line x1="${x}" y1="128" x2="${x + 120}" y2="128" stroke="${st}" stroke-width="2.5"/>`;
      if (i < 2) b += T(x + 152, 122, '+', { fs: 16 });
    });
    b += T(370, 50, '⋯', { fs: 20 });
    b += `<rect x="565" y="36" width="18" height="18" fill="#fff" stroke="#555"/>` + T(575, 78, 'S_{T+1}', { fs: 11, it: 1 });
    b += T(310, 160, '한 에피소드가 끝나면 지나온 모든 (상태, 행동) 쌍마다 같은 G(τ) 를 곱해서 θ 를 밀어 줘요', { fs: 12, c: C.mute });
    return svg(620, 172, b, 620);
  };

  /* ---------- 08 p.23: 시험 점수 baseline ---------- */
  F.exam = () => {
    const tbl = (x, y, vals, title, col) => {
      let s = '';
      ['A', 'B', 'C'].forEach((k, i) => { s += `<rect x="${x}" y="${y + i * 28}" width="40" height="28" fill="#eef1f6" stroke="#aaa"/><rect x="${x + 40}" y="${y + i * 28}" width="50" height="28" fill="#fff" stroke="#aaa"/>` + T(x + 20, y + i * 28 + 19, k) + T(x + 65, y + i * 28 + 19, vals[i], { c: col || C.ink, w: col ? 700 : 400 }); });
      return s + T(x + 45, y + 104, title, { fs: 12 });
    };
    let b = arrowDef('ex', C.pu);
    b += tbl(10, 10, [90, 40, 50], '실제 점수');
    b += `<line x1="130" y1="52" x2="250" y2="52" stroke="${C.pu}" stroke-width="5" marker-end="url(#ex)"/>` + T(190, 40, '분산', { fs: 12 });
    b += T(262, 47, '466.67', { fs: 20, a: 'start', w: 700 }) + T(262, 68, '평균 60 → (30² + 20² + 10²)/3', { fs: 11, a: 'start', c: C.mute });
    b += tbl(10, 150, [90, 40, 50], '실제 점수') + T(118, 196, '−', { fs: 22 }) + tbl(135, 150, [82, 46, 49], '예상 점수 (baseline)') + T(245, 196, '=', { fs: 22 }) + tbl(262, 150, [8, -6, 1], '차이', C.si);
    b += `<line x1="380" y1="192" x2="470" y2="192" stroke="${C.pu}" stroke-width="5" marker-end="url(#ex)"/>` + T(425, 180, '분산', { fs: 12 });
    b += T(482, 187, '32.67', { fs: 20, a: 'start', w: 700 }) + T(482, 208, '평균 1 → (7² + 7² + 0²)/3', { fs: 11, a: 'start', c: C.mute });
    return svg(660, 270, b, 620);
  };


  /* ---------- 09: Actor-Critic 구조 ---------- */
  F.acloop = () => {
    let b = arrowDef('ac', '#555');
    const box = (x, y, w, h, t, sub, f, st) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${f}" stroke="${st}" stroke-width="2"/>` + T(x + w / 2, y + 26, t, { fs: 15, w: 700 }) + T(x + w / 2, y + 46, sub, { fs: 12, c: C.mute });
    b += box(30, 30, 180, 60, 'Actor  π_θ(a|s)', '정책: 무엇을 할지', '#fff3e8', C.or);
    b += box(30, 170, 180, 60, 'Critic  V(s)', '가치: 얼마나 좋은지', '#eaf2ff', C.sky);
    b += box(400, 100, 160, 60, '환경', 'p(s′, r | s, a)', '#f1f1f1', '#777');
    const ar = (d, lab, lx, ly, col) => `<path d="${d}" fill="none" stroke="${col || '#555'}" stroke-width="2" marker-end="url(#ac)"/>` + T(lx, ly, lab, { fs: 12.5, c: col || C.ink });
    b += ar('M210,55 C320,55 360,80 400,115', '행동 A', 320, 50);
    b += ar('M400,145 C350,200 300,205 212,205', '보상 R, 다음 상태 S′', 330, 222);
    b += ar('M120,170 L120,92', '', 0, 0, C.si);
    b += T(126, 128, 'TD 오차 δ = R + γV(S′) − V(S)', { fs: 12.5, a: 'start', c: C.si, w: 700 });
    b += T(126, 146, '"생각보다 좋았다(+)/나빴다(−)"', { fs: 11.5, a: 'start', c: C.mute });
    return svg(590, 250, b, 560);
  };


  /* ---------- 10 p.19: 근사 GPI (지그재그) ---------- */
  F.gpi = () => {
    let b = arrowDef('gp', C.ink);
    b += `<line x1="40" y1="30" x2="470" y2="150" stroke="${C.sky}" stroke-width="2"/><line x1="40" y1="270" x2="470" y2="150" stroke="${C.or}" stroke-width="2"/>`;
    b += T(250, 72, 'q_w = q_π   (정책 평가: 근사)', { fs: 13, c: C.sky, w: 700 });
    b += T(250, 252, 'π = ε-greedy(q_w)   (정책 개선)', { fs: 13, c: C.si, w: 700 });
    // zigzag between the lines
    const top = x => 30 + (x - 40) * 120 / 430, bot = x => 270 - (x - 40) * 120 / 430;
    const xs = [90, 150, 205, 255, 300, 340, 375, 405, 430];
    let pts = [[60, 140]];
    xs.forEach((x, i) => pts.push([x, i % 2 === 0 ? bot(x) - 3 : top(x) + 3]));
    pts.forEach((p, i) => { if (i) b += `<line x1="${pts[i - 1][0]}" y1="${pts[i - 1][1]}" x2="${p[0]}" y2="${p[1]}" stroke="${C.ink}" stroke-width="1.4" marker-end="url(#gp)"/>`; });
    b += T(60, 128, 'Starting w', { fs: 12, a: 'start' });
    b += `<circle cx="470" cy="150" r="5" fill="${C.ink}"/>` + T(480, 155, 'q_w ≈ q_*', { fs: 13, a: 'start', w: 700 });
    return svg(570, 290, b, 540);
  };

  /* ---------- 10 p.30 – 34: 발산 예제 상태 그림 ---------- */
  F.chain = (el) => {
    const v = el.dataset.variant || 'two';
    let b = arrowDef('ch', C.ink);
    const st = (cx, top, inside) => `<circle cx="${cx}" cy="80" r="36" fill="#fff" stroke="#3d7a74" stroke-width="2"/>` + T(cx, 85, inside, { fs: 14, it: 1 }) + T(cx, 30, top, { fs: 14, it: 1 });
    const arr = (x1, x2, lab) => `<line x1="${x1}" y1="80" x2="${x2}" y2="80" stroke="${C.ink}" stroke-width="1.6" marker-end="url(#ch)"/>` + T((x1 + x2) / 2, 72, lab, { fs: 13, it: 1 });
    if (v === 'tab') { b += st(70, 'v = w[0]', 'x = (1,0)') + arr(106, 194, 'r = 0') + st(230, 'v = w[1]', 'x = (0,1)'); }
    else { b += st(70, 'v = w', 'x = 1') + arr(106, 194, 'r = 0') + st(230, 'v = 2w', 'x = 2'); }
    let W = 300;
    if (v !== 'two') { b += arr(266, 330, 'r = 0') + `<rect x="332" y="46" width="68" height="68" fill="#d9d9d9" stroke="${C.ink}"/>` + T(366, 30, 'v = 0', { fs: 14, it: 1 }) + T(366, 85, '종료', { fs: 12, c: C.mute }); W = 410; }
    return svg(W, 125, b, W + 40);
  };


  /* ---------- 11: 신경망 그림 공통 ---------- */
  const node = (x, y, t, o = {}) => `<circle cx="${x}" cy="${y}" r="${o.r || 18}" fill="${o.f || '#fff'}" stroke="${o.st || C.ink}" stroke-width="1.6"/>` + T(x, y + 4.5, t, { fs: o.fs || 13, it: o.it });
  const edge = (x1, y1, x2, y2, col) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col || '#3d7a74'}" stroke-width="1.3" marker-end="url(#nn)"/>`;
  const nnDef = arrowDef('nn', '#3d7a74');

  F.perceptron = () => {
    let b = nnDef; const ys = [30, 80, 130, 210, 260], lab = ['x₁', 'x₂', 'x₃', 'xₙ', '1'], wl = ['W₁', 'W₂', 'W₃', 'Wₙ', 'b'];
    ys.forEach((y, i) => { b += edge(58, y, 300, 145, '#3d7a74') + node(40, y, lab[i], { it: i < 4 }); b += T(150 + i * 4, y + (145 - y) * 0.45 - 4, wl[i], { fs: 12, it: 1 }); });
    b += T(40, 175, '⋮', { fs: 16 });
    b += node(320, 145, 'y', { r: 22, it: 1 });
    b += T(360, 120, 'Σ Wᵢxᵢ + b ≥ 0 → y = 1', { fs: 13, a: 'start' }) + T(360, 145, 'Σ Wᵢxᵢ + b < 0 → y = 0', { fs: 13, a: 'start' }) + T(360, 172, '(계단 함수 = step function)', { fs: 12, a: 'start', c: C.mute });
    return svg(560, 290, b, 540);
  };

  F.act = () => {
    const fns = [['Step', z => z >= 0 ? 1 : 0, [-0.2, 1.2]], ['Sigmoid', z => 1 / (1 + Math.exp(-z)), [-0.2, 1.2]], ['Tanh', Math.tanh, [-1.2, 1.2]], ['ReLU', z => Math.max(0, z), [-0.5, 4.5]]];
    let b = '';
    fns.forEach(([nm, f, yr], k) => {
      const ox = 10 + k * 145, W = 130, H = 110, X = z => ox + (z + 4) / 8 * W, Y = v => 20 + (yr[1] - v) / (yr[1] - yr[0]) * H;
      b += `<rect x="${ox}" y="20" width="${W}" height="${H}" fill="#fff" stroke="#ccc"/>`;
      b += `<line x1="${X(0)}" y1="20" x2="${X(0)}" y2="${20 + H}" stroke="#f0c36b"/><line x1="${ox}" y1="${Y(0)}" x2="${ox + W}" y2="${Y(0)}" stroke="#f0c36b"/>`;
      let pts = []; for (let z = -4; z <= 4.001; z += 0.05) pts.push(`${X(z).toFixed(1)},${Y(f(z)).toFixed(1)}`);
      b += `<polyline points="${pts.join(' ')}" fill="none" stroke="${C.sky}" stroke-width="2"/>` + T(ox + W / 2, 14, nm, { fs: 13, w: 700 });
    });
    b += T(295, 152, '가로축 z ∈ [−4, 4]', { fs: 12, c: C.mute });
    return svg(590, 160, b, 590);
  };

  F.xornet = () => {
    let b = nnDef;
    b += `<rect x="18" y="40" width="64" height="130" rx="10" fill="none" stroke="#c9cf6b" stroke-width="2"/><rect x="178" y="40" width="64" height="130" rx="10" fill="none" stroke="#c9cf6b" stroke-width="2"/>`;
    const I = [[50, 70], [50, 140], [50, 215]], Hn = [[210, 70], [210, 140], [210, 215]], O = [360, 105];
    [0, 1, 2].forEach(i => [0, 1].forEach(j => { b += edge(I[i][0] + 18, I[i][1], Hn[j][0] - 20, Hn[j][1]); }));
    [0, 1, 2].forEach(j => { b += edge(Hn[j][0] + 18, Hn[j][1], O[0] - 22, O[1]); });
    b += node(50, 70, 'x₁', { it: 1 }) + node(50, 140, 'x₂', { it: 1 }) + node(50, 215, '1') + node(210, 70, 's₁', { it: 1 }) + node(210, 140, 's₂', { it: 1 }) + node(210, 215, '1') + node(360, 105, 'y', { r: 22, it: 1 });
    b += T(210, 30, 'NAND', { fs: 13, c: '#dc2626', w: 700 }) + T(252, 118, 'OR', { fs: 13, c: '#dc2626', w: 700, a: 'start' }) + T(360, 72, 'AND', { fs: 13, c: '#dc2626', w: 700 });
    b += T(50, 262, 'Input Layer', { fs: 12 }) + T(210, 262, 'Hidden Layer', { fs: 12 }) + T(360, 262, 'Output Layer', { fs: 12 });
    return svg(420, 272, b, 420);
  };

  F.fwdnet = (el) => {
    const showBack = el.dataset.back;
    let b = nnDef;
    const P = { x1: [50, 60], x2: [50, 200], h1: [250, 60], h2: [250, 200], o1: [450, 60], o2: [450, 200] };
    const E = [['x1', 'h1', 'W₁ = 0.3', 0.25], ['x2', 'h1', 'W₂ = 0.25', 0.35], ['x1', 'h2', 'W₃ = 0.4', 0.2], ['x2', 'h2', 'W₄ = 0.35', 0.25], ['h1', 'o1', 'W₅ = 0.45', 0.25], ['h2', 'o1', 'W₆ = 0.4', 0.2], ['h1', 'o2', 'W₇ = 0.7', 0.2], ['h2', 'o2', 'W₈ = 0.6', 0.25]];
    E.forEach(([a, c, lab, t]) => {
      const [x1, y1] = P[a], [x2, y2] = P[c], hi = showBack && lab.startsWith('W₅');
      b += `<line x1="${x1 + 22}" y1="${y1}" x2="${x2 - 24}" y2="${y2}" stroke="${hi ? C.or : '#3d7a74'}" stroke-width="${hi ? 3 : 1.3}" marker-end="url(#nn)"/>`;
      const lx = x1 + 22 + (x2 - x1 - 46) * t, ly = y1 + (y2 - y1) * t + (y1 === y2 ? -6 : (y2 > y1 ? -4 : 14));
      b += T(lx + (y1 === y2 ? 40 : 0), ly, lab, { fs: 12, c: hi ? C.si : C.ink, w: hi ? 700 : 400 });
    });
    const N = (k, t, v, side) => node(P[k][0], P[k][1], t, { r: 22, fs: 12, it: 1 }) + T(P[k][0] + (side || 0), P[k][1] + 40, v, { fs: 12, c: C.si, w: 700 });
    b += N('x1', 'x₁', '0.1') + N('x2', 'x₂', '0.2') + N('h1', 'z₁|h₁', 'z₁=0.08, h₁=0.52') + N('h2', 'z₂|h₂', 'z₂=0.11, h₂=0.53') + N('o1', 'z₃|ŷ₁', 'z₃=0.45, ŷ₁=0.61') + N('o2', 'z₄|ŷ₂', 'z₄=0.68, ŷ₂=0.66');
    b += T(500, 64, 'y₁ = 0.4', { fs: 13, a: 'start' }) + T(500, 204, 'y₂ = 0.6', { fs: 13, a: 'start' });
    return svg(580, 260, b, 580);
  };

  /* ---------- 11 p.15 – 19: 합성곱 격자 ---------- */
  const IMG = [[1, 2, 3, 4, 5], [2, 1, 0, 1, 2], [3, 0, 1, 1, 0], [1, 4, 1, 1, 2], [2, 1, 1, 0, 0]], KER = [[1, 0, 1], [1, 0, 1], [0, 1, 0]];
  F._.IMG = IMG; F._.KER = KER;
  const gridM = (ox, oy, M, cs, hl, title, opt = {}) => {
    let s = '';
    M.forEach((row, i) => row.forEach((v, j) => {
      const on = hl && hl(i, j);
      s += `<rect x="${ox + j * cs}" y="${oy + i * cs}" width="${cs}" height="${cs}" fill="${on ? (opt.hc || C.yel) : (opt.bg ? opt.bg(i, j) : '#fff')}" stroke="#555"/>` + (v === '' ? '' : T(ox + j * cs + cs / 2, oy + i * cs + cs / 2 + 5, v, { fs: opt.fs || 14, w: on && opt.bold ? 700 : 400 }));
    }));
    if (title) s += T(ox + M[0].length * cs / 2, oy + M.length * cs + 20, title, { fs: 13 });
    return s;
  };
  F._.gridM = gridM;
  F.convgrid = (el) => {
    const r = +el.dataset.r || 0, c = +el.dataset.c || 0, upto = el.dataset.upto ? +el.dataset.upto : r * 3 + c;
    const out = [0, 1, 2].map(i => [0, 1, 2].map(j => { let v = 0; for (let a = 0; a < 3; a++) for (let b2 = 0; b2 < 3; b2++) v += IMG[i + a][j + b2] * KER[a][b2]; return (i * 3 + j) <= upto ? v : ''; }));
    let b = gridM(10, 10, IMG, 30, (i, j) => i >= r && i < r + 3 && j >= c && j < c + 3, 'Input 5×5');
    b += T(185, 90, '∗', { fs: 22 }) + gridM(205, 40, KER, 30, () => false, 'Kernel 3×3');
    b += T(320, 90, '=', { fs: 22 }) + gridM(340, 40, out, 30, (i, j) => i === r && j === c, 'Output 3×3', { bold: 1 });
    return svg(440, 185, b, 440);
  };
  F.convtable = () => {
    let rows = '';
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const terms = []; let v = 0;
      for (let a = 0; a < 3; a++) for (let b2 = 0; b2 < 3; b2++) if (KER[a][b2]) { terms.push(IMG[i + a][j + b2]); v += IMG[i + a][j + b2]; }
      rows += `<tr><td>(${i + 1}, ${j + 1})</td><td>행 ${i + 1}~${i + 3}, 열 ${j + 1}~${j + 3}</td><td>${terms.join(' + ')}</td><td class="num"><b>${v}</b></td></tr>`;
    }
    return `<div class="tbl-wrap"><table class="t"><thead><tr><th>출력 위치</th><th>입력에서 겹치는 3×3</th><th>커널이 1 인 자리의 값 (위 1·3, 가운데 1·3, 아래 2)</th><th class="num">합</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  };
  F.padstride = () => {
    const P = [[0, 0, 0, 0, 0, 0, 0]].concat(IMG.map(r => [0, ...r, 0]), [[0, 0, 0, 0, 0, 0, 0]]);
    let b = gridM(10, 10, P, 24, (i, j) => i === 0 || j === 0 || i === 6 || j === 6, 'Zero-padding (p = 1) → 7×7', { hc: '#e8e8e8', fs: 12 });
    b += gridM(210, 34, IMG, 24, (i, j) => i < 3 && j < 3, 'stride 2: 첫 위치', { fs: 12 });
    b += gridM(350, 34, IMG, 24, (i, j) => i < 3 && j >= 2, '다음 위치 (2칸 이동)', { fs: 12 });
    return svg(490, 205, b, 490);
  };
  F.pool = () => {
    const M = [[5, 2, 3, 4], [2, 1, 0, 1], [3, 7, 9, 5], [1, 4, 1, 8]];
    const col = (i, j) => ['#fde7a8', '#e9f2c6', '#c9d9ea', '#e1d3f0'][(i >= 2) * 2 + (j >= 2)];
    let b = gridM(10, 10, M, 34, () => false, '4×4 입력', { bg: col }) + `<line x1="160" y1="78" x2="225" y2="78" stroke="${C.ink}" stroke-width="8" marker-end="url(#pl)"/>`;
    b = arrowDef('pl', C.ink) + b + gridM(250, 44, [[5, 4], [7, 9]], 34, () => false, '2×2 출력 (각 색 영역의 최댓값)', { bg: (i, j) => col(i * 2, j * 2) });
    return svg(420, 175, b, 420);
  };
  F.channels = () => {
    const ins = [[[1, 2, 0], [0, 0, 1], [1, 0, 5]], [[1, 2, 3], [3, 1, 0], [0, 1, 0]], [[1, 2, 3], [2, 1, 0], [3, 0, 1]]];
    const ks = [[[1, 0], [0, 1]], [[1, 1], [1, 0]], [[0, 0], [0, 1]]];
    let b = '', tot = [[0, 0], [0, 0]];
    ins.forEach((M, k) => {
      const y = 8 + k * 100, o = [[0, 0], [0, 0]];
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { for (let a = 0; a < 2; a++) for (let c = 0; c < 2; c++) o[i][j] += M[i + a][j + c] * ks[k][a][c]; tot[i][j] += o[i][j]; }
      b += gridM(10, y, M, 26, () => false, '', { fs: 12 }) + T(105, y + 44, '∗', { fs: 18 }) + gridM(122, y + 13, ks[k], 26, () => false, '', { fs: 12 }) + T(195, y + 44, '=', { fs: 18 }) + gridM(212, y + 13, o, 26, () => false, '', { fs: 12 });
      if (k < 2) b += T(238, y + 92, '+', { fs: 18 });
    });
    b += T(290, 160, '=', { fs: 20 }) + gridM(310, 128, tot, 30, () => true, '', { hc: C.yel, bold: 1 });
    b += T(50, 316, 'Input (3×3×3)', { fs: 12 }) + T(148, 316, 'Kernel (3×2×2)', { fs: 12 }) + T(330, 316, 'Output (1×2×2)', { fs: 12 });
    return svg(400, 325, b, 400);
  };


  /* ---------- 12장 ---------- */
  F.cartpole = () => {
    let b = `<line x1="20" y1="150" x2="440" y2="150" stroke="#999" stroke-width="2"/>`;
    b += `<rect x="200" y="132" width="60" height="22" rx="3" fill="${C.ink}"/>`;
    b += `<line x1="230" y1="134" x2="262" y2="40" stroke="#b07b54" stroke-width="8" stroke-linecap="round"/>`;
    b += `<path d="M230,70 A64,64 0 0,1 252,74" fill="none" stroke="${C.si}" stroke-width="1.5"/>` + T(258, 62, 'θ 막대 각도', { fs: 12, a: 'start', c: C.si });
    b += `<line x1="230" y1="134" x2="230" y2="40" stroke="#bbb" stroke-dasharray="4 3"/>`;
    b += T(230, 176, '카트 위치 x', { fs: 12 });
    b += `<line x1="150" y1="143" x2="195" y2="143" stroke="${C.sky}" stroke-width="3" marker-end="url(#cp)"/><line x1="310" y1="143" x2="265" y2="143" stroke="${C.sky}" stroke-width="3" marker-end="url(#cp)"/>`;
    b += T(130, 132, '행동 1: 오른쪽으로 밀기', { fs: 11.5, c: C.sky }) + T(335, 132, '행동 0: 왼쪽으로 밀기', { fs: 11.5, c: C.sky });
    b += `<line x1="38" y1="150" x2="38" y2="140" stroke="#dc2626" stroke-width="2"/><line x1="422" y1="150" x2="422" y2="140" stroke="#dc2626" stroke-width="2"/>` + T(38, 196, '−2.4', { fs: 11, c: '#dc2626' }) + T(422, 196, '+2.4', { fs: 11, c: '#dc2626' });
    return svg(460, 205, arrowDef('cp', C.sky) + b, 460);
  };
  F.epsanneal = () => {
    const X = f => 50 + f / 2.2 * 360, Y = e => 20 + (1.05 - e) / 1.05 * 130;
    let b = `<line x1="50" y1="150" x2="420" y2="150" stroke="#777"/><line x1="50" y1="20" x2="50" y2="150" stroke="#777"/>`;
    b += `<polyline points="${X(0)},${Y(1)} ${X(1)},${Y(0.1)} ${X(2.2)},${Y(0.1)}" fill="none" stroke="${C.sky}" stroke-width="2.5"/>`;
    [0, 0.5, 1, 1.5, 2].forEach(f => b += T(X(f), 166, f === 0 ? '0' : (f * 1000) + 'K', { fs: 11, c: C.mute }));
    b += T(44, Y(1) + 4, '1.0', { fs: 11, a: 'end' }) + T(44, Y(0.1) + 4, '0.1', { fs: 11, a: 'end' }) + T(420, 140, '프레임 수', { fs: 11, a: 'end', c: C.mute }) + T(60, 16, 'ε', { fs: 13, it: 1 });
    b += T(X(0.55), Y(0.55) - 8, '선형 감소', { fs: 12, a: 'start', c: C.sky }) + T(X(1.6), Y(0.1) - 8, '이후 0.1 고정', { fs: 12, c: C.sky });
    return svg(440, 175, b, 440);
  };
  F.atarinet = () => {
    const L = [['4×84×84', '입력 (흑백 4프레임)', 70, 70], ['32×20×20', 'Conv1', 52, 52], ['64×9×9', 'Conv2', 36, 36], ['64×7×7', 'Conv3', 30, 30], ['512', 'FC 512', 10, 90], ['18', '행동별 Q', 10, 40]];
    let b = '', x = 20;
    L.forEach(([sz, nm, w, h], i) => {
      const y = 95 - h / 2;
      b += `<rect x="${x + 6}" y="${y - 6}" width="${w}" height="${h}" fill="#eee" stroke="#888"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${i < 4 ? '#f6f6f6' : '#e7f0fb'}" stroke="#555"/>`;
      b += T(x + w / 2 + 3, 30, sz, { fs: 11.5, w: 700 }) + T(x + w / 2 + 3, 170, nm, { fs: 11 });
      if (i < L.length - 1) b += `<line x1="${x + w + 10}" y1="95" x2="${x + w + 34}" y2="95" stroke="#555" marker-end="url(#at)"/>`;
      x += w + 44;
    });
    x += 20;
    return svg(x, 182, arrowDef('at', '#555') + b, x);
  };
  F.dqnloop = () => {
    let b = arrowDef('dq', '#555');
    const box = (x, y, w, h, t, sub, f, st) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${f}" stroke="${st}" stroke-width="1.8"/>` + T(x + w / 2, y + 22, t, { fs: 13.5, w: 700 }) + T(x + w / 2, y + 40, sub, { fs: 11, c: C.mute });
    b += box(20, 20, 150, 50, '환경 (CartPole)', 'env.step(action)', '#f1f1f1', '#777');
    b += box(240, 20, 170, 50, 'Replay buffer', 'deque(maxlen=10000)', '#fff8e6', '#e0a326');
    b += box(240, 130, 170, 50, 'qnet (w)', '매 업데이트 학습', '#eaf2ff', C.sky);
    b += box(470, 130, 170, 50, 'qnet_target (w′)', '20 에피소드마다 복사', '#f3ecfb', C.pu);
    const ar = (d, lab, lx, ly, o = {}) => `<path d="${d}" fill="none" stroke="${o.c || '#555'}" stroke-width="1.8" ${o.dash ? 'stroke-dasharray="5 4"' : ''} marker-end="url(#dq)"/>` + T(lx, ly, lab, { fs: 11.5, a: o.a || 'middle', c: o.c || C.ink });
    b += ar('M170,45 L238,45', '(s, a, r, s′, done) 저장', 204, 38);
    b += ar('M325,70 L325,128', '무작위 32개 뽑기', 332, 103, { a: 'start' });
    b += ar('M555,128 C555,90 470,85 412,72', '', 0, 0);
    b += T(500, 100, 'next_q = max Q_target(s′)', { fs: 11.5, a: 'start', c: C.pu });
    b += ar('M412,165 L468,165', 'sync_qnet()', 440, 200, { dash: 1, c: C.pu });
    b += ar('M240,155 C150,155 95,130 95,72', 'ε-greedy 로 행동', 120, 120, { a: 'start', c: C.sky });
    b += T(330, 225, 'loss = MSE( q_w(s, a),  r + γ(1 − done)·max q_w′(s′, ·) )', { fs: 12.5, w: 700 });
    return svg(660, 240, b, 660);
  };
  F.dueling = () => {
    let b = arrowDef('du', '#555');
    const blk = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="#555"/>`;
    const trunk = (ox, oy) => blk(ox, oy, 40, 60, '#f6f6f6') + blk(ox + 55, oy + 8, 30, 44, '#dbe8f6') + blk(ox + 100, oy + 12, 24, 36, '#dbe8f6');
    b += T(110, 20, 'DQN', { fs: 13, w: 700 }) + trunk(20, 60) + blk(170, 50, 14, 80, '#f5c6c0') + `<line x1="145" y1="90" x2="168" y2="90" stroke="#555" marker-end="url(#du)"/>` + T(177, 150, 'Q(s, a)', { fs: 12 });
    b += T(420, 20, 'Dueling DQN', { fs: 13, w: 700 }) + trunk(290, 60);
    b += blk(450, 30, 14, 40, '#f5c6c0') + blk(450, 110, 14, 40, '#f5c6c0') + `<line x1="415" y1="85" x2="448" y2="52" stroke="#555" marker-end="url(#du)"/><line x1="415" y1="95" x2="448" y2="128" stroke="#555" marker-end="url(#du)"/>`;
    b += T(470, 46, 'V(s) 가치 함수', { fs: 12, a: 'start', c: C.gr }) + T(470, 150, 'A(s, a) 어드밴티지', { fs: 12, a: 'start', c: C.gr });
    b += `<line x1="466" y1="50" x2="540" y2="85" stroke="${C.gr}" stroke-width="2"/><line x1="466" y1="130" x2="540" y2="95" stroke="${C.gr}" stroke-width="2"/>` + `<circle cx="545" cy="90" r="9" fill="#fff" stroke="${C.gr}" stroke-width="2"/>` + T(545, 95, '+', { fs: 14 });
    b += blk(570, 50, 14, 80, '#f5c6c0') + `<line x1="555" y1="90" x2="568" y2="90" stroke="#555" marker-end="url(#du)"/>` + T(577, 150, 'Q(s, a)', { fs: 12 });
    return svg(640, 165, b, 640);
  };

  window.RL_FIGS = F;
  function render(root) {
    (root || document).querySelectorAll('[data-fig]').forEach(el => {
      const fn = F[el.dataset.fig]; if (!fn || el.dataset.done) return;
      try { el.insertAdjacentHTML('afterbegin', fn(el)); el.dataset.done = 1; } catch (e) { console.error('fig', el.dataset.fig, e); }
    });
  }
  window.RL_RENDER_FIGS = render;
  document.addEventListener('DOMContentLoaded', () => setTimeout(() => render(), 0));
})();
