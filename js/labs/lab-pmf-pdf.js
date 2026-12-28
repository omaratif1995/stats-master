import { paintLab } from './paint.js';
import { fmt } from '../math.js';

const MODELS = {
  pmf_valid: {
    type: 'discrete',
    title: 'Ex 1.1: f(x) = x/10, x = 1,2,3,4 (Valid PMF)',
    points: [
      { x: 1, p: 0.1 }, { x: 2, p: 0.2 }, { x: 3, p: 0.3 }, { x: 4, p: 0.4 },
    ],
    sum: 1.0, valid: true, mu: 3, varX: 1, sd: 1,
    formulaText: 'f(x) = x / 10,  x ∈ {1, 2, 3, 4}',
  },
  pmf_invalid: {
    type: 'discrete',
    title: 'Ex 1.2: f(x) = 1/3, x = 1,2,3,4 (NOT a PMF!)',
    points: [
      { x: 1, p: 1 / 3 }, { x: 2, p: 1 / 3 }, { x: 3, p: 1 / 3 }, { x: 4, p: 1 / 3 },
    ],
    sum: 4 / 3, valid: false,
    formulaText: 'f(x) = 1/3,  x ∈ {1, 2, 3, 4}  →  ∑f(x) = 4/3 ≠ 1',
  },
  pdf_uniform: {
    type: 'continuous',
    title: 'Ex 2.1: f(x) = 1/3 on [1, 4] (Valid PDF)',
    a: 1, b: 4, valid: true, areaTotal: 1, mu: 2.5, varX: 0.75, sd: Math.sqrt(0.75),
    fn: () => 1 / 3,
    cdf: (lo, hi) => (hi - lo) / 3,
    minSlider: 0, maxSlider: 5, step: 0.25, defLo: 1, defHi: 2,
    formulaText: 'f(x) = 1/3,  1 ≤ x ≤ 4',
  },
  pdf_x2: {
    type: 'continuous',
    title: 'Ex 2.3: f(x) = 3x² on [0, 1] (Valid PDF, k=2)',
    a: 0, b: 1, valid: true, areaTotal: 1, mu: 0.75, varX: 3 / 80, sd: Math.sqrt(3 / 80),
    fn: x => 3 * x * x,
    cdf: (lo, hi) => hi ** 3 - lo ** 3,
    minSlider: 0, maxSlider: 1.2, step: 0.05, defLo: 0.4, defHi: 0.6,
    formulaText: 'f(x) = 3x²,  0 ≤ x ≤ 1',
  },
  pdf_rev10: {
    type: 'continuous',
    title: 'Exam Rev Q10: f(x) = x/8 on (3, 5) (Domain Clamping!)',
    a: 3, b: 5, valid: true, areaTotal: 1, mu: 98 / 24, varX: (5 ** 4 - 3 ** 4) / 32 - (98 / 24) ** 2, sd: Math.sqrt((5 ** 4 - 3 ** 4) / 32 - (98 / 24) ** 2),
    fn: x => x / 8,
    cdf: (lo, hi) => (hi * hi - lo * lo) / 16,
    minSlider: 2, maxSlider: 7, step: 0.5, defLo: 2, defHi: 3.5,
    formulaText: 'f(x) = x/8,  3 < x < 5  (0 outside!)',
  },
};

export function mountPmfPdfLab(container) {
  let key = 'pdf_rev10';
  let discOp = '<='; // '<=', '<', '>=', '>'
  let discK = 3;
  let lo = MODELS[key].defLo;
  let hi = MODELS[key].defHi;

  function render(sliding = false) {
    const m = MODELS[key];
    let stageHTML = '';
    let answer;
    let resultHTML = '';

    if (m.type === 'discrete') {
      const matched = m.points.filter(pt => {
        if (discOp === '<=') return pt.x <= discK;
        if (discOp === '<') return pt.x < discK;
        if (discOp === '>=') return pt.x >= discK;
        return pt.x > discK;
      });
      const prob = matched.reduce((s, p) => s + p.p, 0);
      answer = m.valid ? `P(X ${discOp.replace('<=','≤').replace('>=','≥')} ${discK}) = ${fmt(prob,4)}` : 'Invalid PMF · sum = 4/3';
      const maxP = 0.5;
      const W = 580, H = 220, padL = 48, padB = 38, padT = 24, plotH = H - padT - padB;
      const barW = 70, gap = 46;

      stageHTML = `
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Discrete PMF bar chart">
          <line x1="${padL}" y1="${padT + plotH}" x2="${W - 24}" y2="${padT + plotH}" stroke="var(--svg-axis)" stroke-width="1.6"/>
          ${m.points.map((pt, idx) => {
            const isHi = m.valid && matched.some(mp => mp.x === pt.x);
            const x = padL + 42 + idx * (barW + gap);
            const h = (pt.p / maxP) * plotH;
            const y = padT + plotH - h;
            return `
              <rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="6"
                fill="${!m.valid ? 'var(--red-dim)' : isHi ? 'var(--primary)' : 'var(--svg-bar-muted)'}"
                stroke="${!m.valid ? 'var(--red)' : isHi ? 'var(--primary-dark)' : 'var(--svg-bar-stroke)'}" stroke-width="1.6"/>
              <text x="${x + barW / 2}" y="${y - 7}" text-anchor="middle" class="tick" style="font-weight:700;fill:var(--text);">${fmt(pt.p, 3)}</text>
              <text x="${x + barW / 2}" y="${padT + plotH + 20}" text-anchor="middle" class="lbl">x = ${pt.x}</text>
            `;
          }).join('')}
        </svg>
      `;

      resultHTML = m.valid ? `
        <div class="lab-controls mt-12">
          <div class="ctrl-group">
            <label>Inequality (Strict vs Inclusive MATTERS!)</label>
            <select id="d-op">
              <option value="<=" ${discOp === '<=' ? 'selected' : ''}>P(X ≤ k)</option>
              <option value="<" ${discOp === '<' ? 'selected' : ''}>P(X < k)</option>
              <option value=">=" ${discOp === '>=' ? 'selected' : ''}>P(X ≥ k)</option>
              <option value=">" ${discOp === '>' ? 'selected' : ''}>P(X > k)</option>
            </select>
          </div>
          <div class="ctrl-group">
            <label>Threshold k <span>${discK}</span></label>
            <input type="range" min="1" max="4" step="1" value="${discK}" id="d-k"/>
          </div>
        </div>
        <div class="eq-box">
          <div>
            <div class="eq-label">Valid PMF (&sum; f(x) = 1.00)</div>
            <div class="eq-math" style="margin-top:4px;">
              P(X ${discOp} ${discK}) = ${matched.length ? matched.map(p => `f(${p.x})`).join(' + ') : '0'} = <span class="hl-ans">${fmt(prob, 4)}</span>
            </div>
          </div>
          <span class="badge badge-green">&mu; = ${fmt(m.mu, 2)} &middot; &sigma;&sup2; = ${fmt(m.varX, 3)} &middot; &sigma; = ${fmt(m.sd, 3)}</span>
        </div>
      ` : `
        <div class="callout erratum mt-12">
          <strong>STOP! Not a valid PMF:</strong> &sum; f(x) = 1/3 + 1/3 + 1/3 + 1/3 = <strong>4/3 &ne; 1</strong>. Do NOT compute &mu; or &sigma;&sup2; when Condition 2 fails!
        </div>
      `;
    } else {
      const clampLo = Math.max(m.a, Math.min(m.b, lo));
      const clampHi = Math.max(m.a, Math.min(m.b, hi));
      const area = clampHi > clampLo ? m.cdf(clampLo, clampHi) : 0;
      answer = 'Area = ' + fmt(area, 4);
      const clamped = lo < m.a || hi > m.b;

      const W = 580, H = 225, padL = 48, padR = 24, padT = 24, padB = 42;
      const plotW = W - padL - padR, plotH = H - padT - padB;
      const xMin = m.minSlider, xMax = m.maxSlider;
      const maxY = Math.max(m.fn(m.a), m.fn(m.b)) * 1.2;
      const xOf = v => padL + ((v - xMin) / (xMax - xMin)) * plotW;
      const yOf = v => padT + plotH - (v / maxY) * plotH;

      // Full PDF curve path on [a, b]
      const steps = 60;
      const curvePts = [];
      for (let i = 0; i <= steps; i++) {
        const xv = m.a + (i / steps) * (m.b - m.a);
        curvePts.push(`${xOf(xv)},${yOf(m.fn(xv))}`);
      }
      // Shaded area polygon on [clampLo, clampHi]
      let shadePath = '';
      if (clampHi > clampLo) {
        const sPts = [`${xOf(clampLo)},${yOf(0)}`];
        for (let i = 0; i <= 40; i++) {
          const xv = clampLo + (i / 40) * (clampHi - clampLo);
          sPts.push(`${xOf(xv)},${yOf(m.fn(xv))}`);
        }
        sPts.push(`${xOf(clampHi)},${yOf(0)}`);
        shadePath = `<polygon points="${sPts.join(' ')}" fill="var(--svg-curve-fill)" stroke="var(--primary)" stroke-width="1.4"/>`;
      }

      stageHTML = `
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Continuous PDF area under curve with domain clamping">
          <line x1="${padL}" y1="${yOf(0)}" x2="${W - padR}" y2="${yOf(0)}" stroke="var(--svg-axis)" stroke-width="1.6"/>
          <!-- Active domain markers -->
          <line x1="${xOf(m.a)}" y1="${padT}" x2="${xOf(m.a)}" y2="${yOf(0)}" stroke="var(--teal)" stroke-width="1.4" stroke-dasharray="4 3"/>
          <line x1="${xOf(m.b)}" y1="${padT}" x2="${xOf(m.b)}" y2="${yOf(0)}" stroke="var(--teal)" stroke-width="1.4" stroke-dasharray="4 3"/>
          ${shadePath}
          <polyline points="${curvePts.join(' ')}" fill="none" stroke="var(--primary)" stroke-width="2.6"/>
          <!-- Requested bounds -->
          <line x1="${xOf(lo)}" y1="${padT + 10}" x2="${xOf(lo)}" y2="${yOf(0)}" stroke="var(--amber)" stroke-width="1.8"/>
          <line x1="${xOf(hi)}" y1="${padT + 10}" x2="${xOf(hi)}" y2="${yOf(0)}" stroke="var(--amber)" stroke-width="1.8"/>
          <text x="${xOf(m.a)}" y="${yOf(0) + 18}" text-anchor="middle" class="tick" style="fill:var(--teal);font-weight:700;">a=${m.a}</text>
          <text x="${xOf(m.b)}" y="${yOf(0) + 18}" text-anchor="middle" class="tick" style="fill:var(--teal);font-weight:700;">b=${m.b}</text>
          <text x="${W / 2}" y="${H - 6}" text-anchor="middle" class="tick">${m.formulaText.replaceAll('<','&lt;')}</text>
        </svg>
      `;

      resultHTML = `
        <div class="lab-controls mt-12">
          <div class="ctrl-group">
            <label>Lower limit <span>${fmt(lo, 2)}</span></label>
            <input type="range" min="${m.minSlider}" max="${m.maxSlider}" step="${m.step}" value="${lo}" id="c-lo"/>
          </div>
          <div class="ctrl-group">
            <label>Upper limit <span>${fmt(hi, 2)}</span></label>
            <input type="range" min="${m.minSlider}" max="${m.maxSlider}" step="${m.step}" value="${hi}" id="c-hi"/>
          </div>
        </div>
        <div class="eq-box">
          <div>
            <div class="eq-label">Continuous Area = Definite Integral ( &lt; equals &le; , and P(X=c) = 0 )</div>
            <div class="eq-math" style="margin-top:4px;">
              P(${fmt(lo, 2)} &lt; X &lt; ${fmt(hi, 2)}) = &int;<sub>${fmt(clampLo, 2)}</sub><sup>${fmt(clampHi, 2)}</sup> f(x) dx = <span class="hl-ans">${fmt(area, 4)}</span>
            </div>
          </div>
          <span class="badge badge-green">&mu; = ${fmt(m.mu, 3)} &middot; &sigma;&sup2; = ${fmt(m.varX, 4)} &middot; &sigma; = ${fmt(m.sd, 4)}</span>
        </div>
        ${clamped ? `<div class="callout trap mt-8"><strong>Domain Clamped!</strong> Outside [${m.a}, ${m.b}], f(x) = 0, so the integral automatically clamps to [${fmt(clampLo, 2)}, ${fmt(clampHi, 2)}]. (Just like Revision Q10: P(2 &lt; X &lt; 3.5) &rarr; &int;<sub>3</sub><sup>3.5</sup>!)</div>` : ''}
      `;
    }

    paintLab(container, `
      <div class="lab-box">
        <div class="lab-head">
          <div>
            <span class="badge badge-blue">Interactive Lab 4 &middot; Ch. 3 Part 1</span>
            <h3 style="margin-top:4px;">Discrete PMF vs. Continuous PDF Area Explorer</h3>
          </div>
        </div>
        <div class="chip-row">
          ${Object.entries(MODELS).map(([k, v]) => `
            <button class="chip ${key === k ? 'active' : ''}" data-mk="${k}" type="button">${v.title.replace(/^.*?: /,'').replace(/ \([^()]*\)$/,'')}</button>
          `).join('')}
        </div>
        <div class="svg-stage">${stageHTML}</div>
        ${resultHTML}
        <div class="ar-box">
          <strong>الفرق الجوهري:</strong> في الـ <strong>Discrete</strong> العلامة (&lt; ولا &le;) بتفرق جداً وبنجمع نقط صحيحة. في الـ <strong>Continuous</strong> علامة &lt; زي &le; بالظبط، واحتمال أي نقطة واحدة <strong>P(X = c) = 0</strong>، ولو حدود التكامل طلعت بره الفترة الأصلية بنقصها عند حدود الفترة!
        </div>
      </div>
    `, sliding, answer);
    if (sliding) return;

    container.querySelectorAll('[data-mk]').forEach(b => {
      b.addEventListener('click', () => {
        key = b.dataset.mk;
        const nm = MODELS[key];
        if (nm.type === 'continuous') { lo = nm.defLo; hi = nm.defHi; }
        render();
      });
    });
    const dOp = container.querySelector('#d-op');
    if (dOp) dOp.addEventListener('change', () => { discOp = dOp.value; render(); });
    const dK = container.querySelector('#d-k');
    if (dK) dK.addEventListener('input', () => { discK = Number(dK.value); render(true); });
    const cLo = container.querySelector('#c-lo');
    if (cLo) cLo.addEventListener('input', () => { lo = Number(cLo.value); if (lo > hi) hi = lo; render(true); });
    const cHi = container.querySelector('#c-hi');
    if (cHi) cHi.addEventListener('input', () => { hi = Number(cHi.value); if (hi < lo) lo = hi; render(true); });
  }

  render();
}
