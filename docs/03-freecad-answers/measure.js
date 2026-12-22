/* 3장 문제도면 측정 뷰어
   - 선 클릭: 선 길이 / 원 클릭: 지름
   - Ctrl(⌘)+클릭: 두 번째 선·원을 더해 사이 거리(평행선 = 수직 거리, 원–원 = 중심거리, 원–선 = 중심에서 선까지, 기울어진 두 선 = 사이 각)
   - 휠: 확대·축소, 끌기: 이동, 두 손가락: 확대
   데이터: <name>_measure.json { w, h (mm), lines:[[x1,y1,x2,y2]], circles:[[cx,cy,r]] } — 스캔 1:1 인쇄 기준 mm */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const f1 = v => (Math.round(v * 10) / 10).toFixed(1);
  // 도면 치수는 대부분 정수 → 정수로 반올림해 크게 보이고, 실측값은 괄호로 함께 보인다
  const I = v => String(Math.round(v));
  const M = v => ` <small class="mv-raw">(실측 ${f1(v)})</small>`;
  const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };

  function segDist(p, s) {
    const [x1, y1, x2, y2] = s, dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy;
    let t = L ? ((p[0] - x1) * dx + (p[1] - y1) * dy) / L : 0; t = Math.max(0, Math.min(1, t));
    return Math.hypot(p[0] - x1 - t * dx, p[1] - y1 - t * dy);
  }
  const ang = s => Math.atan2(s[3] - s[1], s[2] - s[0]);
  const len = s => Math.hypot(s[2] - s[0], s[3] - s[1]);
  // 점 p에서 직선 s(무한)로 내린 수선의 발
  function foot(p, s) {
    const [x1, y1, x2, y2] = s, dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy;
    const t = ((p[0] - x1) * dx + (p[1] - y1) * dy) / L; return [x1 + t * dx, y1 + t * dy];
  }

  function init(box) {
    const src = box.dataset.img, data = box.dataset.json;
    box.innerHTML = '<div class="mv-bar"><span class="mv-out" aria-live="polite">선을 클릭하면 길이, <b>Ctrl</b>+클릭으로 두 번째 선을 고르면 사이 거리를 보여 줍니다.</span>' +
      '<span class="mv-btns"><button type="button" data-z="in" aria-label="확대">＋</button><button type="button" data-z="out" aria-label="축소">－</button><button type="button" data-z="fit">전체</button><button type="button" data-z="clr">선택 해제</button></span></div>' +
      '<div class="mv-stage"></div><p class="mv-hint">휠 = 확대·축소 · 끌기 = 이동 · 선 클릭 = 길이 · 원 클릭 = 지름 · Ctrl+클릭 = 두 요소 사이 거리 · 도면 치수는 대부분 정수라 정수로 반올림해 보여 주고, 괄호 안에 스캔(1:1 인쇄)에서 잰 실측값을 함께 적습니다. 도면에 적힌 치수가 우선입니다.</p>';
    const stage = box.querySelector('.mv-stage'), out = box.querySelector('.mv-out');
    fetch(data).then(r => r.json()).then(D => {
      const svg = el('svg', { viewBox: `0 0 ${D.w} ${D.h}`, class: 'mv-svg' }, stage);
      el('image', { href: src, x: 0, y: 0, width: D.w, height: D.h }, svg);
      const gSel = el('g', {}, svg), gHov = el('g', {}, svg);
      let vb = [0, 0, D.w, D.h];
      const setVB = () => svg.setAttribute('viewBox', vb.join(' '));
      const pxmm = () => vb[2] / svg.getBoundingClientRect().width;     // 화면 1 px = ? mm
      const toMM = (cx, cy) => { const r = svg.getBoundingClientRect(); return [vb[0] + (cx - r.left) / r.width * vb[2], vb[1] + (cy - r.top) / r.height * vb[3]]; };
      function zoom(k, cx, cy) {
        const r = svg.getBoundingClientRect(); if (cx == null) { cx = r.left + r.width / 2; cy = r.top + r.height / 2; }
        const p = toMM(cx, cy), w = Math.min(D.w, Math.max(8, vb[2] * k)), h = w * D.h / D.w;
        vb = [p[0] - (p[0] - vb[0]) * w / vb[2], p[1] - (p[1] - vb[1]) * h / vb[3], w, h]; setVB(); redraw();
      }
      // 가장 가까운 선·원 찾기 (화면 9 px 안)
      function pick(p) {
        const tol = 9 * pxmm(); let best = null, bd = tol;
        for (const s of D.lines) { const d = segDist(p, s); if (d < bd) { bd = d; best = { t: 'L', s }; } }
        for (const c of D.circles) { const d = Math.abs(Math.hypot(p[0] - c[0], p[1] - c[1]) - c[2]); if (d < bd * 0.9) { bd = d; best = { t: 'C', c }; } }
        return best;
      }
      let sel = [], hov = null;
      function drawItem(g, it, col, wpx) {
        const w = wpx * pxmm();
        if (it.t === 'L') el('line', { x1: it.s[0], y1: it.s[1], x2: it.s[2], y2: it.s[3], stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', opacity: .85 }, g);
        else el('circle', { cx: it.c[0], cy: it.c[1], r: it.c[2], fill: 'none', stroke: col, 'stroke-width': w, opacity: .85 }, g);
      }
      function label(g, x, y, txt) {
        const fs = 13 * pxmm(), pad = 3 * pxmm();
        const t = el('text', { x, y, 'font-size': fs, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: '#fff', 'font-weight': 700 }, null);
        t.textContent = txt;
        const wbox = txt.length * fs * 0.6 + pad * 2;
        el('rect', { x: x - wbox / 2, y: y - fs * 0.7, width: wbox, height: fs * 1.4, rx: pad, fill: '#c8371e' }, g); g.appendChild(t);
      }
      function dimLine(g, a, b, txt) {
        const w = 1.6 * pxmm(), ah = 7 * pxmm();
        el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: '#c8371e', 'stroke-width': w }, g);
        const u = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(...u) || 1, ux = u[0] / L, uy = u[1] / L;
        for (const [p, s] of [[a, 1], [b, -1]]) {
          const q = [p[0] + s * ux * ah, p[1] + s * uy * ah];
          el('path', { d: `M${p[0]},${p[1]} L${q[0] - uy * ah * .35},${q[1] + ux * ah * .35} L${q[0] + uy * ah * .35},${q[1] - ux * ah * .35}Z`, fill: '#c8371e' }, g);
        }
        label(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, txt);
      }
      function describe() {
        gSel.innerHTML = '';
        sel.forEach((it, i) => drawItem(gSel, it, i ? '#1e6fd9' : '#c8371e', 4));
        if (!sel.length) { out.innerHTML = '선을 클릭하면 길이, <b>Ctrl</b>+클릭으로 두 번째 선을 고르면 사이 거리를 보여 줍니다.'; return; }
        const [A, B] = sel;
        if (!B) {
          if (A.t === 'L') {
            let d = (ang(A.s) * 180 / Math.PI + 360) % 180; const L = len(A.s);
            out.innerHTML = `<b>선 길이 ${I(L)} mm</b>${M(L)} · 기울기 ${I(d > 90 ? 180 - d : d)}°`;
            label(gSel, (A.s[0] + A.s[2]) / 2, (A.s[1] + A.s[3]) / 2, I(L));
          } else {
            const D2 = Math.round(A.c[2] * 2);
            out.innerHTML = `<b>원 지름 Ø${D2} mm</b>${M(A.c[2] * 2)} · 반지름 R${D2 / 2}`;
            dimLine(gSel, [A.c[0] - A.c[2], A.c[1]], [A.c[0] + A.c[2], A.c[1]], 'Ø' + D2);
          }
          return;
        }
        if (A.t === 'L' && B.t === 'L') {
          let da = Math.abs(ang(A.s) - ang(B.s)) * 180 / Math.PI % 180; da = Math.min(da, 180 - da);
          const mB = [(B.s[0] + B.s[2]) / 2, (B.s[1] + B.s[3]) / 2], fA = foot(mB, A.s), d = Math.hypot(mB[0] - fA[0], mB[1] - fA[1]);
          if (da < 2) { out.innerHTML = `<b>두 선 사이 거리 ${I(d)} mm</b>${M(d)} · 평행선 수직 거리`; dimLine(gSel, fA, mB, I(d)); }
          else { out.innerHTML = `<b>두 선 사이 각 ${I(da)}°</b> <small class="mv-raw">(실측 ${f1(da)}°)</small> · 보각 ${I(180 - da)}° · 평행하지 않아 거리 대신 각도`; label(gSel, mB[0], mB[1], I(da) + '°'); }
        } else if (A.t === 'C' && B.t === 'C') {
          const d = Math.hypot(B.c[0] - A.c[0], B.c[1] - A.c[1]);
          const gx = Math.abs(B.c[0] - A.c[0]), gy = Math.abs(B.c[1] - A.c[1]);
          out.innerHTML = `<b>중심거리 ${I(d)} mm</b>${M(d)} · 가로 ${I(gx)} · 세로 ${I(gy)}`;
          dimLine(gSel, [A.c[0], A.c[1]], [B.c[0], B.c[1]], I(d));
        } else {
          const C = A.t === 'C' ? A : B, Ln = A.t === 'L' ? A : B, p = [C.c[0], C.c[1]], fp = foot(p, Ln.s), d = Math.hypot(p[0] - fp[0], p[1] - fp[1]);
          out.innerHTML = `<b>원 중심 ↔ 선 거리 ${I(d)} mm</b>${M(d)}`;
          dimLine(gSel, p, fp, I(d));
        }
      }
      function redraw() { describe(); gHov.innerHTML = ''; if (hov) drawItem(gHov, hov, '#1e9bd9', 3); }

      // 마우스: 끌면 이동, 제자리 클릭이면 선택
      let drag = null;
      svg.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, vb: vb.slice(), moved: false }; try { svg.setPointerCapture(e.pointerId); } catch (_) { } });
      svg.addEventListener('pointermove', e => {
        if (drag && e.buttons) {
          const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
          if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
          if (drag.moved) { const k = pxmm(); vb = [drag.vb[0] - dx * k, drag.vb[1] - dy * k, vb[2], vb[3]]; setVB(); }
          return;
        }
        const h = pick(toMM(e.clientX, e.clientY)); if ((h && (h.s || h.c)) !== (hov && (hov.s || hov.c))) { hov = h; redraw(); }
        svg.style.cursor = h ? 'pointer' : 'grab';
      });
      svg.addEventListener('pointerup', e => {
        const d = drag; drag = null; if (!d || d.moved) return;
        const it = pick(toMM(e.clientX, e.clientY));
        if (!it) { if (!(e.ctrlKey || e.metaKey)) sel = []; }
        else if (e.ctrlKey || e.metaKey) { sel = sel.length >= 2 ? [sel[1], it] : sel.concat([it]); }
        else sel = [it];
        redraw();
      });
      svg.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.25 : 0.8, e.clientX, e.clientY); }, { passive: false });
      // 두 손가락 확대
      let pinch = null;
      svg.addEventListener('touchstart', e => { if (e.touches.length === 2) { const [a, b] = e.touches; pinch = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); } }, { passive: true });
      svg.addEventListener('touchmove', e => { if (pinch && e.touches.length === 2) { e.preventDefault(); const [a, b] = e.touches, d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); zoom(pinch / d, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2); pinch = d; } }, { passive: false });
      svg.addEventListener('touchend', () => { pinch = null; });
      box.querySelector('.mv-btns').addEventListener('click', e => {
        const z = e.target.dataset.z; if (!z) return;
        if (z === 'in') zoom(0.7); else if (z === 'out') zoom(1.4); else if (z === 'fit') { vb = [0, 0, D.w, D.h]; setVB(); redraw(); } else { sel = []; redraw(); }
      });
      svg.style.touchAction = 'none';
    }).catch(() => { out.textContent = '측정 데이터를 불러오지 못했습니다(로컬 파일로 열었다면 웹 서버로 열어 주세요).'; });
  }
  window.initMeasure = () => document.querySelectorAll('.mv:not([data-on])').forEach(b => { b.dataset.on = 1; init(b); });
})();
