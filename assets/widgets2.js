/* 07~12장 인터랙티브 위젯. <div data-widget="이름"></div> 위치에 렌더링됨 (widgets.js 와 같은 방식) */
(function () {
  const W = {};
  const f3 = x => (Math.abs(x) < 5e-4 ? 0 : x).toFixed(3);
  const f4 = x => (Math.abs(x) < 5e-5 ? 0 : x).toFixed(4);
  const vec = (a, f = f4) => `(${a.map(f).join(', ')})`;
  const num = s => s.split(',').map(t => parseFloat(t)).filter(x => !isNaN(x));
  const IN = 'style="width:64px"';

  /* ---------- ch07: 옵티마이저 비교 f(x) = ½(x₁² + 15x₂²) ---------- */
  const fq = x => 0.5 * (x[0] * x[0] + 15 * x[1] * x[1]);
  const gq = x => [x[0], 15 * x[1]];
  function runOpt(m, x0, p, n) {
    let x = x0.slice(), v = [0, 0], s = [0, 0]; const rows = [];
    for (let k = 0; k <= n; k++) {
      const g = gq(x), row = { k, x: x.slice(), g, f: fq(x) };
      if (k === n) { if (m === 'mom') row.v = v.slice(); rows.push(row); break; }
      if (m === 'gd') { x = x.map((xi, i) => xi - p.a * g[i]); }
      if (m === 'mom') { row.v = v.slice(); v = v.map((vi, i) => p.b * vi - p.a * g[i]); x = x.map((xi, i) => xi + v[i]); }
      if (m === 'ada') { s = s.map((si, i) => si + g[i] * g[i]); const st = g.map((gi, i) => p.a * gi / (p.e + Math.sqrt(s[i]))); row.s = s.slice(); row.st = st; x = x.map((xi, i) => xi - st[i]); }
      if (m === 'rms') { s = s.map((si, i) => p.b * si + (1 - p.b) * g[i] * g[i]); const st = g.map((gi, i) => p.a * gi / (p.e + Math.sqrt(s[i]))); row.s = s.slice(); row.st = st; x = x.map((xi, i) => xi - st[i]); }
      if (m === 'adam') {
        const t = k + 1; v = v.map((vi, i) => p.bv * vi + (1 - p.bv) * g[i]); s = s.map((si, i) => p.bs * si + (1 - p.bs) * g[i] * g[i]);
        const vh = v.map(vi => vi / (1 - Math.pow(p.bv, t))), sh = s.map(si => si / (1 - Math.pow(p.bs, t)));
        const st = vh.map((vi, i) => p.a * vi / (1e-8 + Math.sqrt(sh[i]))); row.v = v.slice(); row.s = s.slice(); row.st = st; x = x.map((xi, i) => xi - st[i]);
      }
      rows.push(row);
    }
    return rows;
  }
  const OPT = { gd: ['Gradient Descent', '#171717'], mom: ['Momentum', '#ff7a1a'], ada: ['AdaGrad', '#2563eb'], rms: ['RMSProp', '#15803d'], adam: ['Adam', '#9333ea'] };
  W.optim = (root) => {
    root.innerHTML = `<div class="w-title">직접 해보기: 같은 함수, 다른 옵티마이저</div>
      <div class="controls">
        <label>방법 <select class="m">${Object.entries(OPT).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select></label>
        <label>α <input type="number" class="a" value="0.1" step="0.01" ${IN}></label>
        <label>β <input type="number" class="b" value="0.9" step="0.05" ${IN}></label>
        <label>x₀ <input type="text" class="x0" value="1, 1" style="width:70px"></label>
        <label>표에 보일 스텝 <input type="number" class="n" value="3" min="1" max="30" ${IN}></label>
      </div>
      <div class="tbl-wrap"><table class="t"><thead></thead><tbody></tbody></table></div>
      <svg class="optplot" viewBox="0 0 520 300" style="width:100%;max-width:560px;display:block;margin:10px auto 0"></svg>
      <div class="readout"></div>`;
    const $ = s => root.querySelector(s);
    function upd() {
      const m = $('.m').value, a = +$('.a').value, b = +$('.b').value, n = Math.max(1, Math.min(30, +$('.n').value | 0));
      const x0 = num($('.x0').value).slice(0, 2); if (x0.length < 2) return;
      const p = { a, b, e: 0, bv: 0.9, bs: 0.999 };
      const rows = runOpt(m, x0, m === 'adam' ? { ...p, a } : p, n);
      const head = { gd: ['k', 'x', 'g = ∇f', 'f'], mom: ['k', 'x', 'v', 'g', 'f'], ada: ['k', 'x', 'g', 's (누적 g²)', 'α/√s ⊙ g', 'f'], rms: ['k', 'x', 'g', 'ŝ (지수평균 g²)', 'α/√ŝ ⊙ g', 'f'], adam: ['k', 'x', 'g', 'v', 's', '이동량', 'f'] }[m];
      $('thead').innerHTML = `<tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>`;
      $('tbody').innerHTML = rows.map(r => {
        const last = r.k === n;
        const c = { gd: () => [vec(r.g)], mom: () => [vec(r.v || [0, 0]), vec(r.g)], ada: () => [vec(r.g), last ? '−' : vec(r.s), last ? '−' : vec(r.st)], rms: () => [vec(r.g), last ? '−' : vec(r.s), last ? '−' : vec(r.st)], adam: () => [vec(r.g), last ? '−' : vec(r.v), last ? '−' : vec(r.s), last ? '−' : vec(r.st)] }[m]();
        return `<tr><td>${r.k}</td><td>${vec(r.x)}</td>${c.map(t => `<td>${t}</td>`).join('')}<td class="num">${f4(r.f)}</td></tr>`;
      }).join('');
      // 등고선 + 다섯 방법의 경로 (30 스텝)
      const X = v => 260 + v * 200, Y = v => 150 - v * 120;
      let svg = '';
      [0.05, 0.3, 1, 2.5, 5, 8].forEach(L => { const rx = Math.sqrt(2 * L) * 200, ry = Math.sqrt(2 * L / 15) * 120; svg += `<ellipse cx="260" cy="150" rx="${rx}" ry="${ry}" fill="none" stroke="#d6d1c4" stroke-width="1"/>`; });
      svg += `<circle cx="260" cy="150" r="4" fill="#171717"/><text x="266" y="146" font-size="11" font-family="var(--font-mono)">최솟값 (0,0)</text>`;
      Object.entries(OPT).forEach(([k, [nm, col]]) => {
        const pts = runOpt(k, x0, { a: k === 'adam' ? a : a, b, e: 0, bv: 0.9, bs: 0.999 }, 30).map(r => r.x);
        const ok = pts.every(q => isFinite(q[0]) && isFinite(q[1]) && Math.abs(q[0]) < 50 && Math.abs(q[1]) < 50);
        if (!ok) return;
        svg += `<polyline points="${pts.map(q => `${X(q[0]).toFixed(1)},${Y(q[1]).toFixed(1)}`).join(' ')}" fill="none" stroke="${col}" stroke-width="${k === m ? 2.6 : 1.2}" opacity="${k === m ? 1 : 0.45}"/>`;
      });
      svg += Object.entries(OPT).map(([k, [nm, col]], i) => `<rect x="${8}" y="${8 + i * 16}" width="10" height="10" fill="${col}"/><text x="22" y="${17 + i * 16}" font-size="11" font-family="var(--font-ui)">${nm}</text>`).join('');
      $('.optplot').innerHTML = svg;
      const fin = runOpt(m, x0, p, 30).pop();
      $('.readout').textContent = `${OPT[m][0]} 30 스텝 뒤: x = ${vec(fin.x)}, f = ${f4(fin.f)}\n` + ({
        gd: 'x₂ 방향(곡률 15)으로는 크게 튀고 x₁ 방향으로는 느리게 가요 → 지그재그.',
        mom: '속도 v 가 쌓여 평평한 x₁ 방향으로 빨리 가지만, 관성 때문에 x₂ 방향으로 크게 오버슈트할 수 있어요 (표의 k=2: x₂ = −1.1).',
        ada: '좌표마다 누적 g² 로 나눠서, 기울기가 큰 x₂ 와 작은 x₁ 이 같은 크기로 움직여요. 대신 s 가 계속 커져서 스텝이 점점 작아져요.',
        rms: 'AdaGrad 처럼 좌표별로 나누지만 g² 의 "지수 이동 평균"이라 스텝이 0 으로 죽지 않아요.',
        adam: 'Momentum(v) + RMSProp(s) + 편향 보정. 첫 스텝에서 v̂ = g, ŝ = g² 라 이동량 ≈ α·sign(g) 로 시작해요 (β 칸은 Adam 에선 무시: β_v=0.9, β_s=0.999 고정).'
      })[m];
    }
    root.querySelectorAll('input,select').forEach(x => x.oninput = upd); upd();
  };

  /* ---------- ch08: 2-행동 softmax 정책 그래디언트 ---------- */
  W.pgsoftmax = (root) => {
    root.innerHTML = `<div class="w-title">직접 해보기: 행동 A/B, softmax 정책의 θ 업데이트</div>
      <div class="controls"><label>α <input type="number" class="a" value="0.1" step="0.05" ${IN}></label>
        <label>에피소드 (행동:리턴) <input type="text" class="eps" value="A:1, B:100" style="width:200px"></label></div>
      <div class="readout"></div>`;
    const $ = s => root.querySelector(s);
    function upd() {
      const a = +$('.a').value; let tA = 0, tB = 0; let out = `시작: θ_A = 0, θ_B = 0 → π_A = π_B = 0.5\n`;
      $('.eps').value.split(',').map(s => s.trim().split(':')).filter(p => p.length === 2).forEach(([act, g], i) => {
        const G = +g, eA = Math.exp(tA), eB = Math.exp(tB), pA = eA / (eA + eB), pB = 1 - pA;
        const dA = act.trim().toUpperCase() === 'A' ? 1 - pA : -pA, dB = act.trim().toUpperCase() === 'A' ? -pB : 1 - pB;
        const nA = tA + a * G * dA, nB = tB + a * G * dB;
        out += `\n${i + 1}) 행동 ${act.trim().toUpperCase()}, G = ${G}   (업데이트 전 π_A = ${f3(pA)}, π_B = ${f3(pB)})\n` +
          `   θ_A ← ${f3(tA)} + ${a}×${G}×(${f3(dA)}) = ${f3(nA)}\n   θ_B ← ${f3(tB)} + ${a}×${G}×(${f3(dB)}) = ${f3(nB)}\n`;
        tA = nA; tB = nB; const qA = Math.exp(tA) / (Math.exp(tA) + Math.exp(tB));
        out += `   → π_A = ${qA < 1e-3 ? qA.toExponential(2) : f4(qA)}, π_B = ${f4(1 - qA)}\n`;
      });
      $('.readout').textContent = out + `\n선택한 행동의 θ 는 G 만큼 올라가고(∇log π = 1 − π), 다른 행동의 θ 는 내려가요(−π).\n리턴이 큰 행동일수록 강하게 강화 → G=100 한 번에 B 로 쏠림.`;
    }
    root.querySelectorAll('input').forEach(x => x.oninput = upd); upd();
  };

  /* ---------- ch08/09: 3×3 최단 경로 — REINFORCE / baseline / one-step actor-critic ---------- */
  // 상태 1..9 (1 2 3 / 4 5 6 / 7 8 9), 시작 1, 목표 9. 행동 L R D U. 매 스텝 −1, 목표 도착 스텝은 0.
  const ACT = ['L', 'R', 'D', 'U'];
  function gridStep(s, a) {
    const r = Math.floor((s - 1) / 3), c = (s - 1) % 3;
    let nr = r, nc = c; if (a === 'L') nc--; if (a === 'R') nc++; if (a === 'D') nr++; if (a === 'U') nr--;
    if (nr < 0 || nr > 2 || nc < 0 || nc > 2) { nr = r; nc = c; }
    const s2 = nr * 3 + nc + 1; return [s2, s2 === 9 ? 0 : -1, s2 === 9];
  }
  W.pggrid = (root) => {
    const mode0 = root.dataset.mode || 'reinforce';
    root.innerHTML = `<div class="w-title">직접 해보기: 3×3 최단 경로에서 에피소드 한 번씩 업데이트</div>
      <div class="controls">
        <label>방법 <select class="md"><option value="reinforce">REINFORCE</option><option value="baseline">REINFORCE with baseline</option><option value="ac">One-step Actor-Critic</option></select></label>
        <label>α <input type="number" class="a" value="0.1" step="0.05" ${IN}></label><label>β <input type="number" class="b" value="0.5" step="0.1" ${IN}></label><label>γ <input type="number" class="g" value="1" step="0.1" ${IN}></label>
      </div>
      <div class="controls">
        <button class="pill small e1">에피소드 1: R D L D R R</button><button class="pill small e2">에피소드 2: R D D R</button>
        <label>직접 입력 <input type="text" class="cust" value="R R D D" style="width:110px"></label><button class="pill small ec">적용</button><button class="pill small rs">초기화</button>
      </div>
      <div class="cols"><div class="box"><h4>지금 정책 π(·|s) · V(s)</h4><div class="tbl-wrap"><table class="t pol"></table></div></div><div class="box"><h4>방금 에피소드 계산</h4><div class="readout log" style="margin-top:0;max-height:340px;overflow:auto"></div></div></div>`;
    const $ = s => root.querySelector(s); $('.md').value = mode0;
    let th, V, used;
    const pi = s => { const e = ACT.map(a => Math.exp(th[s][a])), z = e.reduce((p, q) => p + q, 0); const o = {}; ACT.forEach((a, i) => o[a] = e[i] / z); return o; };
    function reset() { th = {}; V = {}; for (let s = 1; s <= 9; s++) { th[s] = { L: 0, R: 0, D: 0, U: 0 }; V[s] = 0; } used = new Set([1, 2, 5]); draw(); $('.log').textContent = '에피소드 버튼을 눌러 보세요. 처음엔 모든 θ = 0 → 모든 행동 확률 0.25.'; }
    function draw() {
      const ss = [...used].sort((a, b) => a - b);
      $('.pol').innerHTML = `<thead><tr><th>s</th>${ACT.map(a => `<th class="num">${a}</th>`).join('')}<th class="num">V(s)</th></tr></thead><tbody>` +
        ss.map(s => { const p = pi(s); return `<tr><td>${s}</td>${ACT.map(a => `<td class="num" title="θ=${f3(th[s][a])}">${f3(p[a])}<br><span style="font-size:11px;color:var(--muted)">θ ${f3(th[s][a])}</span></td>`).join('')}<td class="num">${f3(V[s])}</td></tr>`; }).join('') + '</tbody>';
    }
    function scoreLine(s, a, coef, before) {
      // ∇_{θ_X} log π(a|s) = 1[X=a] − π(X|s)
      const p = before; let t = '';
      ACT.forEach(X => { const sc = (X === a ? 1 : 0) - p[X]; const old = th[s][X]; th[s][X] = old + coef * sc; if (X === a || true) t += `      θ_${X}|${s} ← ${f3(old)} + (${f3(coef)})×(${f3(sc)}) = ${f3(th[s][X])}\n`; });
      return t;
    }
    function apply(seq) {
      const md = $('.md').value, al = +$('.a').value, be = +$('.b').value, ga = +$('.g').value;
      // 에피소드 진행 (최대 30 스텝)
      let s = 1; const traj = [];
      for (const a of seq) { if (s === 9) break; const [s2, r, done] = gridStep(s, a); traj.push({ s, a, r, s2, done }); used.add(s); s = s2; if (done) break; }
      if (!traj.length) return;
      let log = `경로: ${traj.map(t => `${t.s}-${t.a}→`).join('')}${traj[traj.length - 1].s2}${traj[traj.length - 1].done ? ' (목표)' : ' (목표 못 감)'}\n`;
      if (md === 'ac') {
        let I = 1;
        traj.forEach((t, k) => {
          const before = pi(t.s), vS = V[t.s], vS2 = t.done ? 0 : V[t.s2];
          const d = t.r + ga * vS2 - vS;
          log += `\nt=${k}: S=${t.s}, A=${t.a}, R=${t.r}, S′=${t.s2}  π(A|S)=${f3(before[t.a])}\n   δ = R + γV(S′) − V(S) = ${t.r} + ${ga}×${f3(vS2)} − ${f3(vS)} = ${f3(d)}\n`;
          log += scoreLine(t.s, t.a, al * I * d, before);
          V[t.s] = vS + be * d; log += `      V(${t.s}) ← ${f3(vS)} + ${be}×${f3(d)} = ${f3(V[t.s])}\n`;
          I *= ga;
        });
      } else {
        // 리턴 G_t 계산
        const Gs = []; let G = 0; for (let k = traj.length - 1; k >= 0; k--) { G = traj[k].r + ga * G; Gs[k] = G; }
        traj.forEach((t, k) => {
          const before = pi(t.s), gt = Math.pow(ga, k);
          let sig = Gs[k], line = `\nt=${k}: S=${t.s}, A=${t.a}, π(A|S)=${f3(before[t.a])}, G=${f3(Gs[k])}`;
          if (md === 'baseline') { const v0 = V[t.s]; sig = Gs[k] - v0; V[t.s] = v0 + be * sig; line += `\n   δ = G − V(S) = ${f3(Gs[k])} − (${f3(v0)}) = ${f3(sig)};  V(${t.s}) ← ${f3(v0)} + ${be}×${f3(sig)} = ${f3(V[t.s])}`; }
          log += line + `\n   계수 α·γ^t·${md === 'baseline' ? 'δ' : 'G'} = ${al}×${f3(gt)}×${f3(sig)} = ${f3(al * gt * sig)}\n`;
          log += scoreLine(t.s, t.a, al * gt * sig, before);
        });
      }
      $('.log').textContent = log; draw();
    }
    $('.e1').onclick = () => apply('R D L D R R'.split(' '));
    $('.e2').onclick = () => apply('R D D R'.split(' '));
    $('.ec').onclick = () => apply($('.cust').value.toUpperCase().split(/[\s,]+/).filter(a => ACT.includes(a)));
    $('.rs').onclick = reset; $('.md').onchange = reset; reset();
  };

  /* ---------- ch10: 선형 가치함수 근사 한 스텝 ---------- */
  W.lintd = (root) => {
    root.innerHTML = `<div class="w-title">직접 해보기: 선형 v_w(s) = wᵀx(s) 한 스텝 업데이트</div>
      <div class="controls"><label>w <input type="text" class="w" value="0.5, -0.2, 1" style="width:120px"></label><label>x(S) <input type="text" class="x" value="1, 0, 1" style="width:90px"></label><label>x(S′) <input type="text" class="x2" value="0, 1, 1" style="width:90px"></label></div>
      <div class="controls"><label>R <input type="number" class="r" value="1" step="0.5" ${IN}></label><label>γ <input type="number" class="g" value="0.9" step="0.05" ${IN}></label><label>α <input type="number" class="a" value="0.1" step="0.05" ${IN}></label><label>MC 리턴 G <input type="number" class="G" value="3" step="0.5" ${IN}></label>
        <label>TD 업데이트 <select class="k"><option value="semi">semi-gradient (기본 TD)</option><option value="res">residual gradient</option></select></label></div>
      <div class="cols"><div class="box"><h4>Linear MC</h4><div class="readout mc"></div></div><div class="box"><h4>Linear TD(0)</h4><div class="readout td"></div></div></div>`;
    const $ = s => root.querySelector(s); const dot = (a, b) => a.reduce((s, x, i) => s + x * (b[i] || 0), 0);
    function upd() {
      const w = num($('.w').value), x = num($('.x').value), x2 = num($('.x2').value), r = +$('.r').value, g = +$('.g').value, a = +$('.a').value, G = +$('.G').value;
      const v = dot(w, x), v2 = dot(w, x2);
      const dm = G - v, wm = w.map((wi, i) => wi + a * dm * (x[i] || 0));
      $('.mc').textContent = `v_w(S) = wᵀx = ${f3(v)}\n오차 = G − v_w(S) = ${G} − ${f3(v)} = ${f3(dm)}\nΔw = α·오차·x = ${a}×${f3(dm)}×${vec(x, f3)}\nw ← ${vec(wm, f3)}`;
      const d = r + g * v2 - v, res = $('.k').value === 'res';
      const grad = res ? x.map((xi, i) => xi - g * (x2[i] || 0)) : x;
      const wt = w.map((wi, i) => wi + a * d * grad[i]);
      $('.td').textContent = `v_w(S) = ${f3(v)}, v_w(S′) = ${f3(v2)}\nδ = R + γv_w(S′) − v_w(S) = ${r} + ${g}×${f3(v2)} − ${f3(v)} = ${f3(d)}\n${res ? '∇ = x(S) − γx(S′)' : '∇ = x(S)  (타깃의 w 의존성은 무시)'} = ${vec(grad, f3)}\nw ← ${vec(wt, f3)}`;
    }
    root.querySelectorAll('input,select').forEach(x => x.oninput = upd); upd();
  };

  /* ---------- ch10: w → 2w 발산 예제 (deadly triad) ---------- */
  W.divergence = (root) => {
    root.innerHTML = `<div class="w-title">직접 해보기: v = w → v = 2w, 어떤 업데이트가 발산할까?</div>
      <div class="controls"><label>γ <input type="range" min="0" max="1" step="0.01" value="0.9" class="g"> <b class="gv"></b></label><label>λ <input type="range" min="0" max="1" step="0.01" value="0" class="l"> <b class="lv"></b></label><label>α <input type="number" class="a" value="0.1" step="0.05" ${IN}></label><label>w₀ <input type="number" class="w0" value="1" step="0.5" ${IN}></label></div>
      <svg class="dv" viewBox="0 0 520 220" style="width:100%;max-width:560px;display:block;margin:8px auto"></svg>
      <div class="readout"></div>`;
    const $ = s => root.querySelector(s);
    function upd() {
      const g = +$('.g').value, l = +$('.l').value, a = +$('.a').value, w0 = +$('.w0').value;
      $('.gv').textContent = g.toFixed(2); $('.lv').textContent = l.toFixed(2);
      const series = [
        ['off-policy TD(0): 왼쪽 상태만 반복', 1 + a * (2 * g - 1), '#ff7a1a'],
        ['on-policy: 에피소드 전체 (두 상태 모두)', 1 + a * (2 * g - 5), '#15803d'],
        ['off-policy + λ-return: 왼쪽만', 1 + a * (2 * g * (1 - l) - 1), '#2563eb'],
      ];
      const N = 40, X = t => 40 + t * 11.5, lim = 4 * Math.max(1, Math.abs(w0));
      const Y = w => 110 - Math.max(-lim, Math.min(lim, w)) / lim * 95;
      let svg = `<line x1="40" y1="110" x2="510" y2="110" stroke="#999"/><text x="4" y="114" font-size="11">w=0</text><line x1="40" y1="${Y(w0)}" x2="510" y2="${Y(w0)}" stroke="#ddd" stroke-dasharray="4 3"/>`;
      series.forEach(([nm, mult, col], i) => {
        const pts = []; let w = w0; for (let t = 0; t <= N; t++) { pts.push(`${X(t)},${Y(w).toFixed(1)}`); w *= mult; }
        svg += `<polyline points="${pts.join(' ')}" fill="none" stroke="${col}" stroke-width="2"/><rect x="300" y="${150 + i * 18}" width="10" height="10" fill="${col}"/><text x="314" y="${159 + i * 18}" font-size="11">${nm}</text>`;
      });
      svg += `<text x="40" y="212" font-size="11">업데이트 횟수 t → (0 ~ ${N})</text>`;
      $('.dv').innerHTML = svg;
      $('.readout').textContent = series.map(([nm, mult]) => `${nm}\n   w_{t+1} = ${f3(mult)} × w_t  → ${Math.abs(mult) > 1 ? '발산 ✗' : '수렴 ✓'}`).join('\n') +
        `\n\n조건: off-policy TD(0) 는 γ > 1/2 이면 발산, on-policy 는 배수 1 + α(2γ − 5) 로 항상 수렴, λ-return 은 λ > 1 − 1/(2γ) = ${f3(1 - 1 / (2 * g))} 이면 수렴.`;
    }
    root.querySelectorAll('input').forEach(x => x.oninput = upd); upd();
  };

  /* ---------- ch11: 순전파 · 역전파 (2-2-2 네트워크) ---------- */
  W.backprop = (root) => {
    root.innerHTML = `<div class="w-title">직접 해보기: 순전파 → 손실 → 역전파 → 가중치 업데이트</div>
      <div class="controls"><label>x₁, x₂ <input type="text" class="x" value="0.1, 0.2" style="width:80px"></label><label>정답 y₁, y₂ <input type="text" class="y" value="0.4, 0.6" style="width:80px"></label><label>α <input type="number" class="a" value="0.5" step="0.1" ${IN}></label></div>
      <div class="controls"><label>W₁…W₈ <input type="text" class="W" value="0.3, 0.25, 0.4, 0.35, 0.45, 0.4, 0.7, 0.6" style="width:300px"></label>
        <button class="pill small step">업데이트 적용 →</button><button class="pill small rs">슬라이드 값으로</button></div>
      <div class="cols"><div class="box"><h4>순전파</h4><div class="readout fw" style="margin-top:0"></div></div><div class="box"><h4>역전파 (∂L/∂W)</h4><div class="readout bw" style="margin-top:0"></div></div></div>
      <div class="readout hist"></div>`;
    const $ = s => root.querySelector(s), sg = z => 1 / (1 + Math.exp(-z)); let hist = [];
    function calc() {
      const [x1, x2] = num($('.x').value), [y1, y2] = num($('.y').value), Wt = num($('.W').value);
      if (Wt.length < 8) return null;
      const [W1, W2, W3, W4, W5, W6, W7, W8] = Wt;
      const z1 = W1 * x1 + W2 * x2, z2 = W3 * x1 + W4 * x2, h1 = sg(z1), h2 = sg(z2);
      const z3 = W5 * h1 + W6 * h2, z4 = W7 * h1 + W8 * h2, o1 = sg(z3), o2 = sg(z4);
      const L1 = 0.5 * (o1 - y1) ** 2, L2 = 0.5 * (o2 - y2) ** 2;
      const d3 = (o1 - y1) * o1 * (1 - o1), d4 = (o2 - y2) * o2 * (1 - o2);
      const d1 = (d3 * W5 + d4 * W7) * h1 * (1 - h1), d2 = (d3 * W6 + d4 * W8) * h2 * (1 - h2);
      const gr = [d1 * x1, d1 * x2, d2 * x1, d2 * x2, d3 * h1, d3 * h2, d4 * h1, d4 * h2];
      return { x1, x2, y1, y2, Wt, z1, z2, h1, h2, z3, z4, o1, o2, L1, L2, d3, d4, d1, d2, gr };
    }
    function upd() {
      const c = calc(); if (!c) return;
      $('.fw').textContent = `z₁ = W₁x₁ + W₂x₂ = ${f4(c.z1)}   h₁ = σ(z₁) = ${f4(c.h1)}\nz₂ = W₃x₁ + W₄x₂ = ${f4(c.z2)}   h₂ = σ(z₂) = ${f4(c.h2)}\nz₃ = W₅h₁ + W₆h₂ = ${f4(c.z3)}   ŷ₁ = σ(z₃) = ${f4(c.o1)}\nz₄ = W₇h₁ + W₈h₂ = ${f4(c.z4)}   ŷ₂ = σ(z₄) = ${f4(c.o2)}\n\nL₁ = ½(ŷ₁ − y₁)² = ${f4(c.L1)}\nL₂ = ½(ŷ₂ − y₂)² = ${f4(c.L2)}\nL_total = ${f4(c.L1 + c.L2)}`;
      $('.bw').textContent = `∂L/∂W₅ = (ŷ₁−y₁) · ŷ₁(1−ŷ₁) · h₁\n        = ${f4(c.o1 - c.y1)} × ${f4(c.o1 * (1 - c.o1))} × ${f4(c.h1)} = ${f4(c.gr[4])}\n` +
        `∂L/∂W₆ = ${f4(c.gr[5])}   ∂L/∂W₇ = ${f4(c.gr[6])}   ∂L/∂W₈ = ${f4(c.gr[7])}\n\n은닉층은 두 출력에서 오는 오차를 합쳐서:\n∂L/∂W₁ = (δ₃W₅ + δ₄W₇) · h₁(1−h₁) · x₁ = ${f4(c.gr[0])}\n∂L/∂W₂ = ${f4(c.gr[1])}   ∂L/∂W₃ = ${f4(c.gr[2])}   ∂L/∂W₄ = ${f4(c.gr[3])}\n(δ₃ = ${f4(c.d3)}, δ₄ = ${f4(c.d4)})`;
      $('.hist').textContent = hist.length ? `업데이트 기록 (L_total): ${hist.map(f4).join(' → ')}` : '“업데이트 적용”을 누르면 W ← W − α∂L/∂W 로 8개 가중치를 한꺼번에 바꾸고, 손실이 줄어드는지 보여 줘요.';
    }
    $('.step').onclick = () => { const c = calc(); if (!c) return; if (!hist.length) hist.push(c.L1 + c.L2); const a = +$('.a').value; $('.W').value = c.Wt.map((w, i) => +(w - a * c.gr[i]).toFixed(5)).join(', '); hist.push((calc().L1 + calc().L2)); upd(); };
    $('.rs').onclick = () => { $('.W').value = '0.3, 0.25, 0.4, 0.35, 0.45, 0.4, 0.7, 0.6'; $('.x').value = '0.1, 0.2'; $('.y').value = '0.4, 0.6'; hist = []; upd(); };
    root.querySelectorAll('input').forEach(x => x.oninput = () => { hist = []; upd(); }); upd();
  };

  /* ---------- ch11: 합성곱 · 패딩 · 스트라이드 · 맥스 풀링 ---------- */
  W.conv = (root) => {
    const IMG = [[1, 2, 3, 4, 5], [2, 1, 0, 1, 2], [3, 0, 1, 1, 0], [1, 4, 1, 1, 2], [2, 1, 1, 0, 0]];
    const POOLIMG = [[5, 2, 3, 4], [2, 1, 0, 1], [3, 7, 9, 5], [1, 4, 1, 8]]; // 슬라이드 21쪽
    root.innerHTML = `<div class="w-title">직접 해보기: 커널을 밀면서 가중합 (출력 칸을 누르면 계산이 보여요)</div>
      <div class="controls"><label>연산 <select class="op"><option value="conv">합성곱 (3×3 커널)</option><option value="pool">맥스 풀링 (2×2)</option></select></label>
        <label>패딩 <select class="pd"><option value="0">0</option><option value="1">1 (zero-padding)</option></select></label>
        <label>스트라이드 <select class="st"><option value="1">1</option><option value="2">2</option></select></label>
        <label>커널 <input type="text" class="k" value="1,0,1, 1,0,1, 0,1,0" style="width:150px"></label></div>
      <div class="convwrap" style="display:flex;gap:28px;flex-wrap:wrap;align-items:flex-start"></div>
      <div class="readout"></div>`;
    const $ = s => root.querySelector(s); let sel = [0, 0];
    const grid = (M, cls, hi) => `<table class="t" style="width:auto;text-align:center"><tbody>${M.map((r, i) => `<tr>${r.map((v, j) => `<td class="${cls}" data-i="${i}" data-j="${j}" style="padding:4px 9px;${hi && hi(i, j) ? 'background:#ffd9b8;font-weight:700' : ''}">${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    function upd() {
      const op = $('.op').value, pd = +$('.pd').value, st = +$('.st').value;
      const kv = num($('.k').value); const K = op === 'conv' ? [kv.slice(0, 3), kv.slice(3, 6), kv.slice(6, 9)] : null; const ks = op === 'conv' ? 3 : 2;
      const SRC = op === 'pool' ? POOLIMG : IMG, N0 = SRC.length;
      const P = N0 + 2 * pd, inp = [...Array(P)].map((_, i) => [...Array(P)].map((_, j) => { const a = i - pd, b = j - pd; return a >= 0 && b >= 0 && a < N0 && b < N0 ? SRC[a][b] : 0; }));
      const stride = op === 'pool' ? 2 : st, n = Math.floor((P - ks) / stride) + 1;
      const out = [...Array(n)].map((_, i) => [...Array(n)].map((_, j) => {
        let v = op === 'pool' ? -Infinity : 0;
        for (let a = 0; a < ks; a++) for (let b = 0; b < ks; b++) { const x = inp[i * stride + a][j * stride + b]; v = op === 'pool' ? Math.max(v, x) : v + x * K[a][b]; }
        return v;
      }));
      if (sel[0] >= n || sel[1] >= n) sel = [0, 0];
      const [si, sj] = sel, r0 = si * stride, c0 = sj * stride;
      $('.convwrap').innerHTML = `<div><b>입력 ${P}×${P}</b>${grid(inp, 'in', (i, j) => i >= r0 && i < r0 + ks && j >= c0 && j < c0 + ks)}</div>` +
        (K ? `<div><b>커널 3×3</b>${grid(K, 'kk')}</div>` : '') + `<div><b>출력 ${n}×${n}</b>${grid(out, 'oc', (i, j) => i === si && j === sj)}</div>`;
      root.querySelectorAll('.oc').forEach(td => td.onclick = () => { sel = [+td.dataset.i, +td.dataset.j]; upd(); });
      const terms = []; for (let a = 0; a < ks; a++) for (let b = 0; b < ks; b++) terms.push(K ? `${inp[r0 + a][c0 + b]}×${K[a][b]}` : inp[r0 + a][c0 + b]);
      $('.readout').textContent = `출력[${si},${sj}] = ${K ? terms.join(' + ') : `max(${terms.join(', ')})`} = ${out[si][sj]}\n출력 크기 = ⌊(입력 ${N0} + 2×패딩 ${pd} − 커널 ${ks}) / 스트라이드 ${stride}⌋ + 1 = ${n}` +
        (op === 'pool' ? '\n맥스 풀링: 각 2×2 영역의 최댓값만 남겨서 크기를 줄이고(다운샘플링), 작은 이동에 덜 민감하게 만들어요.' : '');
    }
    root.querySelectorAll('input,select').forEach(x => x.oninput = upd); upd();
  };

  /* ---------- ch12: Q-learning / DQN / Double DQN 타깃 ---------- */
  W.dqntarget = (root) => {
    root.innerHTML = `<div class="w-title">직접 해보기: 같은 전이, 세 가지 타깃</div>
      <div class="controls"><label>R <input type="number" class="r" value="1" step="0.5" ${IN}></label><label>γ <input type="number" class="g" value="0.99" step="0.01" ${IN}></label><label>done <select class="d"><option value="0">False</option><option value="1">True</option></select></label></div>
      <div class="controls"><label>온라인 q_w(S′,·) <input type="text" class="qo" value="2.0, 3.5, 1.0" style="width:120px"></label><label>타깃 q_w′(S′,·) <input type="text" class="qt" value="2.4, 1.8, 3.0" style="width:120px"></label></div>
      <div class="readout"></div>`;
    const $ = s => root.querySelector(s);
    function upd() {
      const r = +$('.r').value, g = +$('.g').value, d = +$('.d').value, qo = num($('.qo').value), qt = num($('.qt').value);
      const am = a => a.indexOf(Math.max(...a)), k = am(qo), m = 1 - d;
      const tq = r + m * g * Math.max(...qo), td = r + m * g * Math.max(...qt), tdd = r + m * g * qt[k];
      $('.readout').textContent =
        `Neural Q-learning: R + γ max_a q_w(S′,a)        = ${r} + ${m ? g + '×' + Math.max(...qo) : '0'} = ${f3(tq)}   (같은 네트워크로 타깃까지 → 타깃이 계속 움직임)\n` +
        `DQN:               R + γ max_a q_w′(S′,a)       = ${r} + ${m ? g + '×' + Math.max(...qt) : '0'} = ${f3(td)}   (타깃 네트워크 w′ 는 가끔만 동기화)\n` +
        `Double DQN:        R + γ q_w′(S′, argmax_a q_w(S′,a)) — 고르기는 온라인(a = ${k + 1}번), 평가는 타깃 = ${r} + ${m ? g + '×' + qt[k] : '0'} = ${f3(tdd)}\n\n` +
        `max 는 노이즈 낀 추정치 중 가장 큰 것을 고르니 위로 치우침(과대평가). Double DQN 은 고르는 네트워크와 평가하는 네트워크를 나눠서 줄여요.` + (d ? '\ndone=True → 다음 상태 가치는 0, 타깃 = R.' : '');
    }
    root.querySelectorAll('input,select').forEach(x => x.oninput = upd); upd();
  };

  /* ---------- ch12: PER 샘플링 확률 ---------- */
  W.per = (root) => {
    root.innerHTML = `<div class="w-title">직접 해보기: Prioritized Experience Replay 의 샘플링 확률</div>
      <div class="controls"><label>TD 오차 |δ| <input type="text" class="d" value="0.1, 2, 0.5, 0, 4" style="width:150px"></label><label>ε <input type="number" class="e" value="0.01" step="0.01" ${IN}></label><label>α <input type="range" class="a" min="0" max="1" step="0.05" value="0.6"> <b class="av"></b></label></div>
      <div class="bars"></div><div class="bars-x"></div><div class="readout"></div>`;
    const $ = s => root.querySelector(s);
    function upd() {
      const d = num($('.d').value).map(Math.abs), e = +$('.e').value, a = +$('.a').value; $('.av').textContent = a.toFixed(2);
      const pr = d.map(x => Math.pow(x + e, a)), z = pr.reduce((p, q) => p + q, 0), p = pr.map(x => x / z), mx = Math.max(...p);
      $('.bars').innerHTML = p.map(x => `<i style="height:${x / mx * 100}%"></i>`).join('');
      $('.bars-x').innerHTML = p.map((x, i) => `<span>${i + 1}: ${f3(x)}</span>`).join('');
      $('.readout').textContent = `p_i = (|δ_i| + ε)^α / Σ_k (|δ_k| + ε)^α\n${p.map((x, i) => `경험 ${i + 1}: (${d[i]} + ${e})^${a} = ${f3(pr[i])} → ${f3(x)}`).join('\n')}\n\nα = 0 이면 균등 샘플링(기본 replay), α = 1 이면 오차에 정비례. ε 은 |δ| = 0 인 경험도 가끔 뽑히게 해요.`;
    }
    root.querySelectorAll('input').forEach(x => x.oninput = upd); upd();
  };

  /* ---------- ch12: Dueling DQN ---------- */
  W.dueling = (root) => {
    root.innerHTML = `<div class="w-title">직접 해보기: Dueling 구조 Q = V + (A − 평균 A)</div>
      <div class="controls"><label>V(s) <input type="number" class="v" value="5" step="0.5" ${IN}></label><label>A(s,·) <input type="text" class="a" value="1, -1, 3" style="width:120px"></label></div>
      <div class="readout"></div>`;
    const $ = s => root.querySelector(s);
    function upd() {
      const V = +$('.v').value, A = num($('.a').value), m = A.reduce((p, q) => p + q, 0) / A.length;
      const Q = A.map(x => V + x - m);
      $('.readout').textContent = `평균 A = ${f3(m)}  (균등 정책 π 로 가중평균)\n${Q.map((q, i) => `Q(s,a${i + 1}) = ${V} + (${A[i]} − ${f3(m)}) = ${f3(q)}`).join('\n')}\n\n확인: Q 의 평균 = ${f3(Q.reduce((p, q) => p + q, 0) / Q.length)} = V(s). 평균을 빼지 않으면 V 에 c 를 더하고 A 에서 c 를 빼도 Q 가 같아서 V 와 A 를 구별할 수 없어요.\n장점: 행동과 상관없이 V(s) 한 줄기가 매번 업데이트돼서, 모든 행동의 Q 값이 함께 좋아져요.`;
    }
    root.querySelectorAll('input').forEach(x => x.oninput = upd); upd();
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-widget]').forEach(node => {
      const fn = W[node.dataset.widget];
      if (fn) { node.classList.add('widget'); fn(node); }
    });
  });
})();
