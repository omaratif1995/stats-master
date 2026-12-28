import { paintLab } from './paint.js';
import { computeGroupedStats, fmt } from '../math.js';

const PRESETS = {
  fruits: {
    title: '2023 Mechatronics Final — 20 fruits (oz)',
    note: 'C = 0.3, k = 6, Range = 1.6 (notes table f = [2,2,9,4,2,1])',
    classes: [
      { label: '19.3–19.5', ll: 19.3, ul: 19.5, lb: 19.25, ub: 19.55, x: 19.4, f: 2 },
      { label: '19.6–19.8', ll: 19.6, ul: 19.8, lb: 19.55, ub: 19.85, x: 19.7, f: 2 },
      { label: '19.9–20.1', ll: 19.9, ul: 20.1, lb: 19.85, ub: 20.15, x: 20.0, f: 9 },
      { label: '20.2–20.4', ll: 20.2, ul: 20.4, lb: 20.15, ub: 20.45, x: 20.3, f: 4 },
      { label: '20.5–20.7', ll: 20.5, ul: 20.7, lb: 20.45, ub: 20.75, x: 20.6, f: 2 },
      { label: '20.8–21.0', ll: 20.8, ul: 21.0, lb: 20.75, ub: 21.05, x: 20.9, f: 1 },
    ],
  },
  lecture50: {
    title: 'Dr. Mustafa Lecture 2–3 — 50 Grouped Values',
    note: 'C = 10, k = 7, Range = 66 (start = 21, x₀ = 55.5)',
    classes: [
      { label: '21–30', ll: 21, ul: 30, lb: 20.5, ub: 30.5, x: 25.5, f: 3 },
      { label: '31–40', ll: 31, ul: 40, lb: 30.5, ub: 40.5, x: 35.5, f: 6 },
      { label: '41–50', ll: 41, ul: 50, lb: 40.5, ub: 50.5, x: 45.5, f: 9 },
      { label: '51–60', ll: 51, ul: 60, lb: 50.5, ub: 60.5, x: 55.5, f: 15 },
      { label: '61–70', ll: 61, ul: 70, lb: 60.5, ub: 70.5, x: 65.5, f: 8 },
      { label: '71–80', ll: 71, ul: 80, lb: 70.5, ub: 80.5, x: 75.5, f: 5 },
      { label: '81–90', ll: 81, ul: 90, lb: 80.5, ub: 90.5, x: 85.5, f: 4 },
    ],
  },
};

export function mountGroupedLab(container) {
  let presetKey = 'fruits';
  let classes = PRESETS[presetKey].classes.map(c => ({ ...c }));
  let viewMode = 'histogram'; // 'histogram' | 'ogive'
  let showPoly = true;
  let showModeX = true;
  let probeRatio = 0.45; // 0..1 along LB..UB span for ogive lookup

  function render(sliding = false) {
    const st = computeGroupedStats(classes);
    const minLB = classes[0].lb;
    const maxUB = classes[classes.length - 1].ub;
    const probeX = minLB + probeRatio * (maxUB - minLB);

    // Compute exact interpolated less-than / more-than at probeX
    let lessAtProbe = 0;
    for (const r of st.rows) {
      if (probeX >= r.ub) {
        lessAtProbe = r.F;
      } else if (probeX > r.lb) {
        lessAtProbe = r.lessThan + r.f * ((probeX - r.lb) / (r.ub - r.lb));
        break;
      } else {
        break;
      }
    }
    const moreAtProbe = st.n - lessAtProbe;

    paintLab(container, `
      <div class="lab-box">
        <div class="lab-head">
          <div>
            <span class="badge badge-blue">Interactive Lab 1 &middot; Ch. 1</span>
            <h3 style="margin-top:4px;">Explore grouped data</h3>
          </div>
          <div class="chip-row" style="margin:0;">
            <button class="chip ${presetKey === 'fruits' ? 'active' : ''}" data-preset="fruits" type="button">20 fruits</button>
            <button class="chip ${presetKey === 'lecture50' ? 'active' : ''}" data-preset="lecture50" type="button">50 values</button>
          </div>
        </div>

        <div class="chip-row">
          <button class="chip ${viewMode === 'histogram' ? 'active' : ''}" data-view="histogram" type="button">Histogram</button>
          <button class="chip ${viewMode === 'ogive' ? 'active' : ''}" data-view="ogive" type="button">Ogives</button>
          ${viewMode === 'histogram' ? `
            <button class="chip ${showPoly ? 'active' : ''}" data-toggle="poly" type="button">Polygon</button>
            <button class="chip ${showModeX ? 'active' : ''}" data-toggle="modex" type="button">Mode lines</button>
          ` : ''}
        </div>

        <div class="svg-stage">
          ${viewMode === 'histogram' ? renderHistogramSVG(st, showPoly, showModeX) : renderOgiveSVG(st, probeX, lessAtProbe, moreAtProbe)}
        </div>

        ${viewMode === 'ogive' ? `
          <div class="lab-controls mt-12">
            <div class="ctrl-group" style="grid-column:1 / -1;">
              <label>Move the probe <span>X = ${fmt(probeX, 2)}</span></label>
              <input type="range" min="0" max="1" step="0.005" value="${probeRatio}" id="ogive-probe" />
            </div>
            <div class="kpi"><div class="kpi-lbl">Count &lt; ${fmt(probeX, 2)}</div><div class="kpi-val">${fmt(lessAtProbe, 1)} / ${st.n}</div></div>
            <div class="kpi teal"><div class="kpi-lbl">Count &gt; ${fmt(probeX, 2)}</div><div class="kpi-val">${fmt(moreAtProbe, 1)} / ${st.n}</div></div>
          </div>
        ` : ''}

        <div class="lab-controls mt-12">
          ${classes.map((c, idx) => `
            <div class="ctrl-group">
              <label>f(${c.label}) <span>${c.f}</span></label>
              <input type="range" min="0" max="20" step="1" value="${c.f}" data-fidx="${idx}" />
            </div>
          `).join('')}
        </div>

        <div class="kpi-strip">
          <div class="kpi"><div class="kpi-lbl">Mean x&#772;</div><div class="kpi-val">${fmt(st.mean, 3)}</div></div>
          <div class="kpi green"><div class="kpi-lbl">Mode x&#770;</div><div class="kpi-val">${st.tiedMode?'Tie':fmt(st.mode, 3)}</div></div>
          <div class="kpi teal"><div class="kpi-lbl">Median x&#771;</div><div class="kpi-val">${fmt(st.median, 3)}</div></div>
          <div class="kpi"><div class="kpi-lbl">Variance s&sup2;</div><div class="kpi-val">${fmt(st.variance, 3)}</div></div>
          <div class="kpi"><div class="kpi-lbl">Std Dev s</div><div class="kpi-val">${fmt(st.sd, 3)}</div></div>
          <div class="kpi amber"><div class="kpi-lbl">CV %</div><div class="kpi-val">${fmt(st.cv, 2)}%</div></div>
        </div>

        <div class="eq-box mt-12">
          <div>
            <div class="eq-label">Working from the bin midpoints</div>
            <div class="eq-math" style="margin-top:4px;">
              ${st.tiedMode ? 'Several bins share the maximum frequency. There is no unique modal class.' : `Mode = <span class="hl-a">${fmt(st.rows[st.modalIdx].lb, 2)}</span> + <span class="hl-b">${fmt(st.width, 2)}</span> &middot; (<span class="hl-c">${st.d1}</span> / (${st.d1} + ${st.d2})) = <span class="hl-ans">${fmt(st.mode, 3)}</span>`}
            </div>
            <div class="eq-math" style="margin-top:5px;">
              Median = <span class="hl-a">${fmt(st.rows[st.medIdx].lb, 2)}</span> + <span class="hl-b">${fmt(st.width, 2)}</span> &middot; ((${fmt(st.halfN, 1)} &minus; ${st.fMedPrev}) / ${st.fMed}) = <span class="hl-ans">${fmt(st.median, 3)}</span>
            </div>
            <div class="eq-math" style="margin-top:5px;">
              Short Method: x&#772; = ${fmt(st.x0, 2)} + ${fmt(st.width, 2)}(${st.sumFd}/${st.n}) = <span class="hl-ans">${fmt(st.meanShort, 3)}</span> &nbsp;|&nbsp; &sum;fd = ${st.sumFd}, &sum;fd&sup2; = ${st.sumFd2}
            </div>
          </div>
        </div>

        <div class="ar-box">
          <strong>خدعة الامتحان:</strong> في قانون الـ Mode والـ Median دايماً نستخدم الـ <strong>LB (الحد الحقيقي الأدنى)</strong> مش الـ LL! وفي الـ Ogive لازم منحنى الـ Less-than والـ More-than يتقاطعوا بالظبط عند ارتفاع <strong>n/2 = ${fmt(st.halfN, 1)}</strong>.
        </div>
      </div>
    `, sliding, viewMode === 'histogram' ? 'Median ≈ ' + fmt(st.median,3) : 'Below X ≈ ' + fmt(lessAtProbe,1) + ' of ' + st.n);
    if (sliding) return;

    container.querySelectorAll('[data-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        presetKey = btn.dataset.preset;
        classes = PRESETS[presetKey].classes.map(c => ({ ...c }));
        render();
      });
    });
    container.querySelectorAll('[data-view]').forEach(btn => {
      btn.addEventListener('click', () => { viewMode = btn.dataset.view; render(); });
    });
    container.querySelectorAll('[data-toggle]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.dataset.toggle === 'poly') showPoly = !showPoly;
        if (btn.dataset.toggle === 'modex') showModeX = !showModeX;
        render();
      });
    });
    container.querySelectorAll('[data-fidx]').forEach(inp => {
      inp.addEventListener('input', () => {
        classes[Number(inp.dataset.fidx)].f = Number(inp.value);
        if (classes.every(c => c.f === 0)) classes[Number(inp.dataset.fidx)].f = 1;
        render(true);
      });
    });
    const probeEl = container.querySelector('#ogive-probe');
    if (probeEl) {
      probeEl.addEventListener('input', () => { probeRatio = Number(probeEl.value); render(true); });
    }
  }

  render();
}

function renderHistogramSVG(st, showPoly, showModeX) {
  const W = 680, H = 290;
  const padL = 52, padR = 24, padT = 32, padB = 52;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const k = st.k;
  const totalSlots = k + 2; // 1 extra anchor left, 1 right
  const slotW = plotW / totalSlots;
  const maxF = Math.max(4, ...st.rows.map(r => r.f)) * 1.15;

  const yOf = f => padT + plotH - (f / maxF) * plotH;
  const barX = i => padL + (i + 1) * slotW;
  const centerX = i => barX(i) + slotW / 2;

  // Grid ticks
  const stepY = maxF <= 12 ? 2 : maxF <= 20 ? 3 : 5;
  let grid = '';
  for (let v = 0; v <= Math.ceil(maxF); v += stepY) {
    const y = yOf(v);
    if (y < padT - 4) continue;
    grid += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--svg-grid)" stroke-width="1"/>`;
    grid += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" class="tick">${v}</text>`;
  }

  // Bars
  let bars = '';
  st.rows.forEach((r, i) => {
    const x = barX(i);
    const y = yOf(r.f);
    const h = padT + plotH - y;
    const isModal = r.f === st.fMode;
    bars += `
      <rect x="${x}" y="${y}" width="${slotW}" height="${h}"
        fill="${isModal ? 'var(--bg-soft-blue)' : 'var(--svg-bar-muted)'}"
        stroke="${isModal ? 'var(--primary)' : 'var(--svg-bar-stroke)'}"
        stroke-width="${isModal ? 2 : 1}"/>
      <text x="${x + slotW / 2}" y="${y - 6}" text-anchor="middle" class="tick" style="font-weight:700;fill:${isModal ? 'var(--primary)' : 'var(--text-muted)'}">${r.f}</text>
      <text x="${x + slotW / 2}" y="${padT + plotH + 18}" text-anchor="middle" class="tick" style="${isModal ? 'fill:var(--primary);font-weight:700;' : ''}">${fmt(r.x, 1)}</text>
    `;
  });

  // Extra zero anchors
  const leftAnchorX = padL + slotW / 2;
  const rightAnchorX = padL + (k + 1) * slotW + slotW / 2;
  const leftAnchorVal = fmt(st.rows[0].x - st.width, 1);
  const rightAnchorVal = fmt(st.rows[k - 1].x + st.width, 1);

  let poly = '';
  if (showPoly) {
    const pts = [
      `${leftAnchorX},${yOf(0)}`,
      ...st.rows.map((r, i) => `${centerX(i)},${yOf(r.f)}`),
      `${rightAnchorX},${yOf(0)}`
    ].join(' ');
    poly = `
      <polyline points="${pts}" fill="none" stroke="var(--teal)" stroke-width="2.4" stroke-dasharray="6 3"/>
      <circle cx="${leftAnchorX}" cy="${yOf(0)}" r="3.5" fill="var(--teal)"/>
      <circle cx="${rightAnchorX}" cy="${yOf(0)}" r="3.5" fill="var(--teal)"/>
      <text x="${leftAnchorX}" y="${padT + plotH + 18}" text-anchor="middle" class="tick" opacity="0.65">(${leftAnchorVal})</text>
      <text x="${rightAnchorX}" y="${padT + plotH + 18}" text-anchor="middle" class="tick" opacity="0.65">(${rightAnchorVal})</text>
    `;
  }

  let modeOverlay = '';
  if (showModeX && !st.tiedMode && st.fMode > 0) {
    const m = st.modalIdx;
    const xL = barX(m);
    const xR = xL + slotW;
    const yTop = yOf(st.fMode);
    const yPrev = yOf(st.fPrev);
    const yNext = yOf(st.fNext);
    const frac = (st.d1 + st.d2) > 0 ? st.d1 / (st.d1 + st.d2) : 0.5;
    const xInt = xL + slotW * frac;
    const yInt = yTop + (yNext - yTop) * frac;
    modeOverlay = `
      <line x1="${xL}" y1="${yTop}" x2="${xR}" y2="${yNext}" stroke="var(--red)" stroke-width="2"/>
      <line x1="${xR}" y1="${yTop}" x2="${xL}" y2="${yPrev}" stroke="var(--red)" stroke-width="2"/>
      <line x1="${xInt}" y1="${yInt}" x2="${xInt}" y2="${yOf(0)}" stroke="var(--red)" stroke-width="1.8" stroke-dasharray="4 3"/>
      <circle cx="${xInt}" cy="${yInt}" r="4.5" fill="var(--red)"/>
      <text x="${xInt}" y="18" text-anchor="middle" style="fill:var(--red);font-size:12.5px;font-weight:700;font-family:var(--font-mono);">Mode x&#770; = ${fmt(st.mode, 3)}</text>
    `;
  }

  return `
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Interactive frequency histogram with polygon and mode X crossing">
      ${grid}
      <line x1="${padL}" y1="${yOf(0)}" x2="${W - padR}" y2="${yOf(0)}" stroke="var(--svg-axis)" stroke-width="1.6"/>
      <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${yOf(0)}" stroke="var(--svg-axis)" stroke-width="1.6"/>
      ${bars}
      ${poly}
      ${modeOverlay}
      <text x="${W / 2}" y="${H - 8}" text-anchor="middle" class="tick">Class Midpoints (x) &middot; Modal class highlighted in blue</text>
    </svg>
  `;
}

function renderOgiveSVG(st, probeX, lessAtProbe, moreAtProbe) {
  const W = 680, H = 290;
  const padL = 52, padR = 28, padT = 30, padB = 52;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const bounds = [...st.rows.map(r => r.lb), st.rows[st.k - 1].ub];
  const lessVals = [...st.rows.map(r => r.lessThan), st.n];
  const moreVals = [...st.rows.map(r => r.moreThan), 0];

  const minB = bounds[0], maxB = bounds[bounds.length - 1];
  const xOf = val => padL + ((val - minB) / (maxB - minB)) * plotW;
  const yOf = f => padT + plotH - (f / st.n) * plotH;

  // Grid
  let grid = '';
  for (let i = 0; i <= 4; i++) {
    const v = (st.n * i) / 4;
    const y = yOf(v);
    grid += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--svg-grid)" stroke-width="1"/>`;
    grid += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" class="tick">${fmt(v, 1)}</text>`;
  }

  const lessPts = bounds.map((b, i) => `${xOf(b)},${yOf(lessVals[i])}`).join(' ');
  const morePts = bounds.map((b, i) => `${xOf(b)},${yOf(moreVals[i])}`).join(' ');

  const medX = xOf(st.median);
  const medY = yOf(st.halfN);
  const pX = xOf(probeX);

  const ticks = bounds.map(b => `<text x="${xOf(b)}" y="${padT + plotH + 18}" text-anchor="middle" class="tick">${fmt(b, 2)}</text>`).join('');
  const dots = bounds.map((b, i) => `
    <circle cx="${xOf(b)}" cy="${yOf(lessVals[i])}" r="3.5" fill="var(--primary)"/>
    <circle cx="${xOf(b)}" cy="${yOf(moreVals[i])}" r="3.5" fill="var(--teal)"/>
  `).join('');

  return `
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Interactive less-than and more-than ogive curves intersecting at median">
      ${grid}
      <line x1="${padL}" y1="${yOf(0)}" x2="${W - padR}" y2="${yOf(0)}" stroke="var(--svg-axis)" stroke-width="1.6"/>
      <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${yOf(0)}" stroke="var(--svg-axis)" stroke-width="1.6"/>

      <polyline points="${lessPts}" fill="none" stroke="var(--primary)" stroke-width="2.6"/>
      <polyline points="${morePts}" fill="none" stroke="var(--teal)" stroke-width="2.6"/>
      ${dots}

      <!-- Median intersection -->
      <line x1="${padL}" y1="${medY}" x2="${medX}" y2="${medY}" stroke="var(--red)" stroke-width="1.5" stroke-dasharray="4 3"/>
      <line x1="${medX}" y1="${medY}" x2="${medX}" y2="${yOf(0)}" stroke="var(--red)" stroke-width="1.5" stroke-dasharray="4 3"/>
      <circle cx="${medX}" cy="${medY}" r="5" fill="var(--red)"/>
      <text x="${medX}" y="18" text-anchor="middle" style="fill:var(--red);font-size:12px;font-weight:700;font-family:var(--font-mono);">Intersection at n/2=${fmt(st.halfN, 1)} &rarr; Median = ${fmt(st.median, 3)}</text>

      <!-- Live probe -->
      <line x1="${pX}" y1="${padT}" x2="${pX}" y2="${yOf(0)}" stroke="var(--amber)" stroke-width="1.6" stroke-dasharray="3 3"/>
      <circle cx="${pX}" cy="${yOf(lessAtProbe)}" r="4.5" fill="var(--amber)"/>
      <circle cx="${pX}" cy="${yOf(moreAtProbe)}" r="4.5" fill="var(--amber)"/>

      <text x="${W - padR - 4}" y="${padT + 14}" text-anchor="end" style="fill:var(--primary);font-size:12px;font-weight:700;">Less-than (&lt;)</text>
      <text x="${W - padR - 4}" y="${yOf(0) - 10}" text-anchor="end" style="fill:var(--teal);font-size:12px;font-weight:700;">More-than (&gt;)</text>
      ${ticks}
      <text x="${W / 2}" y="${H - 8}" text-anchor="middle" class="tick">Lower Boundaries (LB) + final Upper Boundary (UB)</text>
    </svg>
  `;
}
