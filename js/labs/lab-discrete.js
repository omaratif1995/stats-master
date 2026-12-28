import { paintLab } from './paint.js';
import { hypergeomPMF, binomialPMF, poissonPMF, fmt } from '../math.js';

const PRESETS = [
  { id: 'buildings', label: '18 Buildings (Hyper)', dist: 'hyper', N: 18, Np: 6, n: 4, op: '>=', k: 2 },
  { id: 'batteries', label: '24 Batteries (Hyper)', dist: 'hyper', N: 24, Np: 6, n: 3, op: '>=', k: 2 },
  { id: 'balls', label: '12 Balls (Hyper)', dist: 'hyper', N: 12, Np: 7, n: 5, op: '>=', k: 2 },
  { id: 'missiles', label: '10 Missiles HW (Hyper)', dist: 'hyper', N: 10, Np: 3, n: 4, op: '<=', k: 2 },
  { id: 'shots', label: '4 Shots (Binom)', dist: 'binom', n: 4, p: 0.30, op: '>=', k: 3 },
  { id: 'coin', label: '5 Coins (Binom)', dist: 'binom', n: 5, p: 0.50, op: '=', k: 3 },
  { id: 'shafts1000', label: '1000 Shafts (H→B)', dist: 'binom', n: 20, p: 0.15, op: '<=', k: 1 },
  { id: 'zagazig', label: 'Zagazig Cars HW (Binom)', dist: 'binom', n: 5, p: 0.75, op: '<=', k: 3 },
  { id: 'pump1', label: 'Gas Pump 1hr (Pois)', dist: 'poisson', lamBase: 6, t1: 1, t2: 1, op: '<=', k: 3 },
  { id: 'pump2', label: 'Gas Pump 2hr (Pois)', dist: 'poisson', lamBase: 6, t1: 1, t2: 2, op: '=', k: 2 },
  { id: 'shaftsPois', label: '2% Shafts HW (B→P)', dist: 'poisson', lamBase: 2, t1: 1, t2: 1, op: '<=', k: 1 },
];

export function mountDiscreteLab(container) {
  let dist = 'hyper';
  let N = 18, Np = 6, n = 4;
  let p = 0.3;
  let lamBase = 6, t1 = 1, t2 = 1;
  let op = '>=';
  let k = 2;
  let activePreset = 'buildings';

  function render(sliding = false) {
    let bars = [];
    let mu = 0, varX = 0, sd = 0, formulaHTML = '', hintHTML = '';
    const lam = lamBase * t2 / t1;

    if (dist === 'hyper') {
      Np = Math.min(Np, N);
      n = Math.min(n, N, 15);
      k = Math.min(k, n);
      const Nq = N - Np;
      const pEq = Np / N, qEq = Nq / N;
      mu = n * pEq;
      varX = N > 1 ? n * pEq * qEq * ((N - n) / (N - 1)) : 0;
      sd = Math.sqrt(Math.max(0, varX));
      for (let x = 0; x <= n; x++) bars.push({ x, prob: hypergeomPMF(x, N, Np, n) });
      formulaHTML = `f(x) = (<sup>${Np}</sup>C<sub>x</sub> &middot; <sup>${Nq}</sup>C<sub>${n}&minus;x</sub>) / <sup>${N}</sup>C<sub>${n}</sub>`;
      if (N > 30) hintHTML = `<div class="callout trap mt-8"><strong>N &gt; 30 Course Rule:</strong> The exact calculation above uses the hypergeometric model. For a small sampling fraction, the course approximates it with a binomial model using p = ${Np}/${N} = ${fmt(pEq, 3)}, q = ${fmt(qEq, 3)}!</div>`;
    } else if (dist === 'binom') {
      k = Math.min(k, n);
      const q = +(1 - p).toFixed(4);
      mu = n * p;
      varX = n * p * q;
      sd = Math.sqrt(Math.max(0, varX));
      for (let x = 0; x <= n; x++) bars.push({ x, prob: binomialPMF(x, n, p) });
      formulaHTML = `f(x) = <sup>${n}</sup>C<sub>x</sub> (${fmt(p, 2)})<sup>x</sup> (${fmt(q, 2)})<sup>${n}&minus;x</sup>`;
      if (n >= 20 && p <= 0.05) hintHTML = `<div class="callout trap mt-8"><strong>Binomial &rarr; Poisson Bridge:</strong> Large n &amp; tiny p &rArr; approximate with Poisson &lambda; = np = ${fmt(n * p, 2)}!</div>`;
    } else {
      const maxPlot = Math.max(12, Math.ceil(lam + 4 * Math.sqrt(Math.max(1, lam))));
      k = Math.min(k, maxPlot);
      mu = lam; varX = lam; sd = Math.sqrt(lam);
      for (let x = 0; x <= maxPlot; x++) bars.push({ x, prob: poissonPMF(x, lam) });
      formulaHTML = `f(x) = (e<sup>&minus;${fmt(lam, 2)}</sup> &middot; ${fmt(lam, 2)}<sup>x</sup>) / x!`;
      if (t1 !== t2) hintHTML = `<div class="callout ok mt-8"><strong>Rate Scaled (&lambda;<sub>new</sub>):</strong> (${lamBase} &times; ${t2}) / ${t1} = <strong>${fmt(lam, 2)}</strong>! Always rewrite f(x) with the new &lambda; before plugging in x.</div>`;
    }

    const match = x => (op === '=' ? x === k : op === '<=' ? x <= k : x >= k);
    let totalProb = 0;
    if (dist === 'poisson' && op === '>=') {
      let below = 0;
      for (let x = 0; x < k; x++) below += poissonPMF(x, lam);
      totalProb = Math.max(0, 1 - below);
    } else {
      totalProb = bars.filter(b => match(b.x)).reduce((s, b) => s + b.prob, 0);
    }

    // SVG bars
    const W = 660, H = 225, padL = 48, padR = 16, padT = 24, padB = 38;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const maxP = Math.max(0.1, ...bars.map(b => b.prob)) * 1.15;
    const stepW = plotW / bars.length;
    const bw = Math.max(6, Math.min(44, stepW * 0.72));

    const barSVG = bars.map((b, i) => {
      const cx = padL + (i + 0.5) * stepW;
      const bh = (b.prob / maxP) * plotH;
      const y = padT + plotH - bh;
      const isHi = match(b.x);
      return `
        <rect x="${cx - bw / 2}" y="${y}" width="${bw}" height="${bh}" rx="4"
          fill="${isHi ? 'var(--primary)' : 'var(--svg-bar-muted)'}"
          stroke="${isHi ? 'var(--primary-dark)' : 'var(--svg-bar-stroke)'}" stroke-width="1"/>
        ${bars.length <= 9 ? `<text x="${cx}" y="${y - 5}" text-anchor="middle" class="tick" style="font-size:10px;fill:${isHi ? 'var(--primary)' : 'var(--text-muted)'};">${b.prob >= 0.001 ? b.prob.toFixed(3) : b.prob.toExponential(1)}</text>` : ''}
        ${i % Math.ceil(bars.length / 14) === 0 ? `<text x="${cx}" y="${padT + plotH + 17}" text-anchor="middle" class="tick" style="${isHi ? 'fill:var(--primary);font-weight:700;' : ''}">${b.x}</text>` : ''}
      `;
    }).join('');

    const opText = op === '=' ? `P(X = ${k})` : op === '<=' ? `P(X ≤ ${k})` : `P(X ≥ ${k})`;

    paintLab(container, `
      <div class="lab-box">
        <div class="lab-head">
          <div>
            <span class="badge badge-blue">Interactive Lab 5 &middot; Ch. 3 Part 2</span>
            <h3 style="margin-top:4px;">Hypergeometric, Binomial &amp; Poisson Live Lab</h3>
          </div>
          <div class="chip-row" style="margin:0;">
            <button class="chip ${dist === 'hyper' ? 'active' : ''}" data-dist="hyper" type="button">Hypergeometric</button>
            <button class="chip ${dist === 'binom' ? 'active' : ''}" data-dist="binom" type="button">Binomial</button>
            <button class="chip ${dist === 'poisson' ? 'active' : ''}" data-dist="poisson" type="button">Poisson</button>
          </div>
        </div>

        <div class="chip-row">
          ${PRESETS.map(pr => `<button class="chip ${activePreset === pr.id ? 'active' : ''}" data-pr="${pr.id}" type="button">${pr.label}</button>`).join('')}
        </div>

        <div class="svg-stage">
          <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Discrete probability distribution bar chart">
            <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="var(--svg-axis)" stroke-width="1.6"/>
            <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="var(--svg-axis)" stroke-width="1.6"/>
            ${barSVG}
            <text x="${W / 2}" y="${H - 5}" text-anchor="middle" class="tick">Highlighted bars = ${opText}</text>
          </svg>
        </div>

        <div class="lab-controls mt-12">
          ${dist === 'hyper' ? `
            <div class="ctrl-group"><label>Population N <span>${N}</span></label><input type="range" min="4" max="40" step="1" value="${N}" id="h-N"/></div>
            <div class="ctrl-group"><label>Type 1 N<sub>p</sub> <span>${Np}</span></label><input type="range" min="1" max="${N}" step="1" value="${Np}" id="h-Np"/></div>
            <div class="ctrl-group"><label>Sample n <span>${n}</span></label><input type="range" min="1" max="${Math.min(15, N)}" step="1" value="${n}" id="h-n"/></div>
          ` : dist === 'binom' ? `
            <div class="ctrl-group"><label>Trials n <span>${n}</span></label><input type="range" min="1" max="25" step="1" value="${n}" id="b-n"/></div>
            <div class="ctrl-group"><label>Probability p <span>${fmt(p, 2)}</span></label><input type="range" min="0.02" max="0.95" step="0.01" value="${p}" id="b-p"/></div>
          ` : `
            <div class="ctrl-group"><label>Given Rate &lambda; <span>${lamBase}</span></label><input type="range" min="0.5" max="12" step="0.5" value="${lamBase}" id="p-lam"/></div>
            <div class="ctrl-group"><label>Given Period t<sub>1</sub> <span>${t1}</span></label><input type="range" min="1" max="4" step="1" value="${t1}" id="p-t1"/></div>
            <div class="ctrl-group"><label>Asked Period t<sub>2</sub> <span>${t2}</span></label><input type="range" min="1" max="4" step="1" value="${t2}" id="p-t2"/></div>
          `}
          <div class="ctrl-group">
            <label>Event Type</label>
            <select id="d-op">
              <option value="=" ${op === '=' ? 'selected' : ''}>Exactly (X = k)</option>
              <option value="<=" ${op === '<=' ? 'selected' : ''}>At most (X ≤ k)</option>
              <option value=">=" ${op === '>=' ? 'selected' : ''}>At least (X ≥ k)</option>
            </select>
          </div>
          <div class="ctrl-group">
            <label>Value k <span>${k}</span></label>
            <input type="range" min="0" max="${bars.length - 1}" step="1" value="${k}" id="d-k"/>
          </div>
        </div>

        <div class="eq-box">
          <div>
            <div class="eq-label">Active PMF Formula</div>
            <div class="eq-math" style="margin-top:4px;">${formulaHTML}</div>
            <div class="eq-math" style="margin-top:6px;">${opText} = <span class="hl-ans">${totalProb >= 0.001 ? totalProb.toFixed(4) : totalProb.toExponential(3)}</span></div>
          </div>
        </div>

        ${hintHTML}

        <div class="kpi-strip">
          <div class="kpi green"><div class="kpi-lbl">${opText}</div><div class="kpi-val">${totalProb >= 0.001 ? totalProb.toFixed(4) : totalProb.toExponential(2)}</div></div>
          <div class="kpi"><div class="kpi-lbl">Mean &mu;</div><div class="kpi-val">${fmt(mu, 3)}</div></div>
          <div class="kpi teal"><div class="kpi-lbl">Variance &sigma;&sup2;</div><div class="kpi-val">${fmt(varX, 4)}</div></div>
          <div class="kpi amber"><div class="kpi-lbl">Std Dev &sigma;</div><div class="kpi-val">${fmt(sd, 4)}</div></div>
        </div>

        <div class="ar-box">
          <strong>تذكّر دايماً:</strong> اتأكد من القيم الممكنة. أحيانًا في السحب بدون إرجاع بيكون الصفر مستحيل. ولو المسألة سألت على النوع التاني (n &minus; X)، اعكس علامة المتباينة لما تضرب في (&minus;1).
        </div>
      </div>
    `, sliding, opText + ' ≈ ' + (totalProb >= 0.001 ? totalProb.toFixed(4) : totalProb.toExponential(3)));
    if (sliding) return;

    container.querySelectorAll('[data-dist]').forEach(b => b.addEventListener('click', () => { dist = b.dataset.dist; activePreset = ''; render(); }));
    container.querySelectorAll('[data-pr]').forEach(b => {
      b.addEventListener('click', () => {
        const pr = PRESETS.find(x => x.id === b.dataset.pr);
        activePreset = pr.id; dist = pr.dist; op = pr.op; k = pr.k;
        if (pr.dist === 'hyper') { N = pr.N; Np = pr.Np; n = pr.n; }
        if (pr.dist === 'binom') { n = pr.n; p = pr.p; }
        if (pr.dist === 'poisson') { lamBase = pr.lamBase; t1 = pr.t1; t2 = pr.t2; }
        render();
      });
    });

    const bind = (id, fn) => { const el = container.querySelector(id); if (el) el.addEventListener('input', e => { activePreset = ''; fn(e.target.value); render(true); }); };
    bind('#h-N', v => { N = Number(v); });
    bind('#h-Np', v => { Np = Number(v); });
    bind('#h-n', v => { n = Number(v); });
    bind('#b-n', v => { n = Number(v); });
    bind('#b-p', v => { p = Number(v); });
    bind('#p-lam', v => { lamBase = Number(v); });
    bind('#p-t1', v => { t1 = Number(v); });
    bind('#p-t2', v => { t2 = Number(v); });
    bind('#d-k', v => { k = Number(v); });
    const opEl = container.querySelector('#d-op');
    if (opEl) opEl.addEventListener('change', e => { activePreset = ''; op = e.target.value; render(); });
  }

  render();
}
