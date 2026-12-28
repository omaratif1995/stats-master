import { paintLab } from './paint.js';
import { fmt } from '../math.js';

const VENN_PRESETS = {
  tests: {
    name: 'Quality Tests A & B (Ch. 2 Ex 2.4)',
    aOnly: 0.08, both: 0.72, bOnly: 0.18,
  },
  students: {
    name: '500 Students (Ch. 2 Ex 2.3)',
    aOnly: 0.30, both: 0.10, bOnly: 0.50,
  },
  rev5: {
    name: 'Exam Revision Q5 (P(A\')=0.2, Indep)',
    aOnly: 0.40, both: 0.40, bOnly: 0.10,
  },
};

const PHRASES = [
  { id: 'both', en: 'And / Both', ar: 'و / كلاهما', sym: 'P(A ∩ B)', regions: ['both'], formula: () => 'P(A ∩ B)' },
  { id: 'union', en: 'OR / At least one', ar: 'أو / على الأقل واحد', sym: 'P(A ∪ B)', regions: ['aOnly', 'both', 'bOnly'], formula: () => 'P(A) + P(B) − P(A ∩ B)' },
  { id: 'aOnly', en: 'Only A', ar: 'A فقط', sym: 'P(A − B) = P(A ∩ B\')', regions: ['aOnly'], formula: () => 'P(A) − P(A ∩ B)' },
  { id: 'bOnly', en: 'Only B', ar: 'B فقط', sym: 'P(B − A) = P(A\' ∩ B)', regions: ['bOnly'], formula: () => 'P(B) − P(A ∩ B)' },
  { id: 'xor', en: 'Only A or B (exactly 1)', ar: 'واحد فقط منهم', sym: 'P(A ∪ B) − P(A ∩ B)', regions: ['aOnly', 'bOnly'], formula: () => 'P(A − B) + P(B − A)' },
  { id: 'neither', en: 'Neither / None', ar: 'ولا واحد منهم', sym: 'P((A ∪ B)\') = P(A\' ∩ B\')', regions: ['out'], formula: () => '1 − P(A ∪ B)  [De Morgan]' },
  { id: 'atMostOne', en: 'At most one', ar: 'على الأكثر واحد', sym: 'P((A ∩ B)\') = P(A\' ∪ B\')', regions: ['aOnly', 'bOnly', 'out'], formula: () => '1 − P(A ∩ B)  [De Morgan]' },
  { id: 'condBA', en: 'B given A', ar: 'B بشرط حدوث A', sym: 'P(B / A)', regions: ['both'], formula: () => 'P(A ∩ B) / P(A)' },
];

export function mountVennLab(container) {
  let presetKey = 'tests';
  let { aOnly, both, bOnly } = VENN_PRESETS[presetKey];
  let phraseId = 'atMostOne';

  function render(sliding = false) {
    const out = Math.max(0, +(1 - aOnly - both - bOnly).toFixed(4));
    const pA = +(aOnly + both).toFixed(4);
    const pB = +(bOnly + both).toFixed(4);
    const pUnion = +(aOnly + both + bOnly).toFixed(4);
    const indepProd = +(pA * pB).toFixed(4);
    const isIndep = indepProd === both;
    const isMutEx = both === 0;

    const ph = PHRASES.find(p => p.id === phraseId);
    let val = 0;
    let calc = '';
    if (phraseId === 'both') { val = both; calc = `${fmt(both, 3)}`; }
    if (phraseId === 'union') { val = pUnion; calc = `${fmt(pA, 3)} + ${fmt(pB, 3)} − ${fmt(both, 3)} = ${fmt(val, 3)}`; }
    if (phraseId === 'aOnly') { val = aOnly; calc = `${fmt(pA, 3)} − ${fmt(both, 3)} = ${fmt(val, 3)}`; }
    if (phraseId === 'bOnly') { val = bOnly; calc = `${fmt(pB, 3)} − ${fmt(both, 3)} = ${fmt(val, 3)}`; }
    if (phraseId === 'xor') { val = aOnly + bOnly; calc = `${fmt(pUnion, 3)} − ${fmt(both, 3)} = ${fmt(val, 3)}`; }
    if (phraseId === 'neither') { val = out; calc = `1 − ${fmt(pUnion, 3)} = ${fmt(val, 3)}`; }
    if (phraseId === 'atMostOne') { val = 1 - both; calc = `1 − ${fmt(both, 3)} = ${fmt(val, 3)}`; }
    if (phraseId === 'condBA') { val = pA > 0 ? both / pA : 0; calc = `${fmt(both, 3)} / ${fmt(pA, 3)} = ${fmt(val, 4)}`; }

    if (phraseId === 'condBA' && pA === 0) calc = 'Undefined because P(A) = 0';
    const active = r => ph.regions.includes(r);

    paintLab(container, `
      <div class="lab-box">
        <div class="lab-head">
          <div>
            <span class="badge badge-teal">Interactive Lab 2 &middot; Ch. 2</span>
            <h3 style="margin-top:4px;">Venn Diagram &amp; Exam Keyword Highlighter</h3>
          </div>
          <div class="chip-row" style="margin:0;">
            ${Object.entries(VENN_PRESETS).map(([k, v]) => `
              <button class="chip ${presetKey === k ? 'active' : ''}" data-vp="${k}" type="button">${v.name.split('(')[0].trim()}</button>
            `).join('')}
          </div>
        </div>

        <div class="chip-row">
          ${PHRASES.map(p => `
            <button class="chip ${phraseId === p.id ? 'active' : ''}" data-ph="${p.id}" type="button">
              ${p.en} <span class="ar-inline">(${p.ar})</span>
            </button>
          `).join('')}
        </div>

        <div class="svg-stage">
          <svg viewBox="0 0 600 260" role="img" aria-label="Interactive Venn Diagram highlighting selected probability region">
            <defs>
              <clipPath id="clipA"><circle cx="240" cy="130" r="88"/></clipPath>
              <clipPath id="clipB"><circle cx="360" cy="130" r="88"/></clipPath>
              <mask id="onlyAMask">
                <rect width="600" height="260" fill="white"/>
                <circle cx="360" cy="130" r="88" fill="black"/>
              </mask>
              <mask id="onlyBMask">
                <rect width="600" height="260" fill="white"/>
                <circle cx="240" cy="130" r="88" fill="black"/>
              </mask>
              <mask id="outMask">
                <rect width="600" height="260" fill="white"/>
                <circle cx="240" cy="130" r="88" fill="black"/>
                <circle cx="360" cy="130" r="88" fill="black"/>
              </mask>
            </defs>

            <!-- Universal rectangle U -->
            <rect x="24" y="18" width="552" height="224" rx="14"
              fill="${active('out') ? 'rgba(29,78,216,0.18)' : 'var(--bg-card)'}"
              stroke="var(--svg-axis)" stroke-width="2" mask="${active('out') ? 'url(#outMask)' : ''}"/>
            <rect x="24" y="18" width="552" height="224" rx="14" fill="none" stroke="var(--svg-axis)" stroke-width="2"/>
            <text x="42" y="42" class="lbl" style="font-family:var(--font-mono);font-size:15px;">U (total = 1.00)</text>

            <!-- A-only crescent -->
            <circle cx="240" cy="130" r="88" mask="url(#onlyAMask)"
              fill="${active('aOnly') ? 'rgba(29,78,216,0.34)' : 'rgba(148,163,184,0.10)'}"/>
            <!-- B-only crescent -->
            <circle cx="360" cy="130" r="88" mask="url(#onlyBMask)"
              fill="${active('bOnly') ? 'rgba(15,118,110,0.34)' : 'rgba(148,163,184,0.10)'}"/>
            <!-- Overlap A cap B -->
            <g clip-path="url(#clipA)">
              <circle cx="360" cy="130" r="88"
                fill="${active('both') ? 'rgba(217,119,6,0.45)' : 'rgba(148,163,184,0.16)'}"/>
            </g>

            <!-- Circle borders -->
            <circle cx="240" cy="130" r="88" fill="none" stroke="${phraseId === 'condBA' ? 'var(--red)' : 'var(--primary)'}" stroke-width="${phraseId === 'condBA' ? 3 : 2.2}"/>
            <circle cx="360" cy="130" r="88" fill="none" stroke="var(--teal)" stroke-width="2.2"/>

            <!-- Region labels & values -->
            <text x="195" y="114" text-anchor="middle" class="lbl" style="fill:var(--primary);">A only</text>
            <text x="195" y="138" text-anchor="middle" style="font-family:var(--font-mono);font-size:18px;font-weight:700;fill:var(--text);">${fmt(aOnly, 2)}</text>

            <text x="300" y="114" text-anchor="middle" class="lbl" style="fill:var(--amber);">A &cap; B</text>
            <text x="300" y="138" text-anchor="middle" style="font-family:var(--font-mono);font-size:18px;font-weight:700;fill:var(--text);">${fmt(both, 2)}</text>

            <text x="405" y="114" text-anchor="middle" class="lbl" style="fill:var(--teal);">B only</text>
            <text x="405" y="138" text-anchor="middle" style="font-family:var(--font-mono);font-size:18px;font-weight:700;fill:var(--text);">${fmt(bOnly, 2)}</text>

            <text x="512" y="218" text-anchor="middle" class="lbl" style="fill:var(--text-muted);">Outside (A&cup;B)'</text>
            <text x="512" y="234" text-anchor="middle" style="font-family:var(--font-mono);font-size:15px;font-weight:700;fill:var(--text);">${fmt(out, 2)}</text>
          </svg>
        </div>

        <div class="eq-box mt-12">
          <div>
            <div class="eq-label">${ph.en} &middot; ${ph.sym}</div>
            <div class="eq-math" style="margin-top:4px;">${ph.formula()} = <span class="hl-ans">${calc}</span></div>
          </div>
          <div>
            <span class="badge ${isIndep ? 'badge-green' : 'badge-amber'}">
              ${isIndep ? '✓ Independent' : '✗ Dependent'}: P(A)&middot;P(B) = ${fmt(indepProd, 4)} vs P(A&cap;B) = ${fmt(both, 3)}
            </span>
            ${isMutEx ? '<span class="badge badge-blue" style="margin-left:6px;">Mutually Exclusive</span>' : ''}
          </div>
        </div>

        <div class="lab-controls mt-12">
          <div class="ctrl-group">
            <label>A only <span>${fmt(aOnly, 2)}</span></label>
            <input type="range" min="0" max="0.9" step="0.01" value="${aOnly}" id="v-a" />
          </div>
          <div class="ctrl-group">
            <label>Overlap P(A &cap; B) <span>${fmt(both, 2)}</span></label>
            <input type="range" min="0" max="0.9" step="0.01" value="${both}" id="v-both" />
          </div>
          <div class="ctrl-group">
            <label>B only <span>${fmt(bOnly, 2)}</span></label>
            <input type="range" min="0" max="0.9" step="0.01" value="${bOnly}" id="v-b" />
          </div>
        </div>
      </div>
    `, sliding, ph.sym.split(' = ')[0] + ' = ' + (phraseId === 'condBA' && !pA ? 'undefined' : fmt(val,4)));
    if (sliding) return;

    container.querySelectorAll('[data-vp]').forEach(btn => {
      btn.addEventListener('click', () => {
        presetKey = btn.dataset.vp;
        ({ aOnly, both, bOnly } = VENN_PRESETS[presetKey]);
        render();
      });
    });
    container.querySelectorAll('[data-ph]').forEach(btn => {
      btn.addEventListener('click', () => { phraseId = btn.dataset.ph; render(); });
    });

    const clampUpdate = (field, val) => {
      let next = { aOnly, both, bOnly, [field]: val };
      const sum = next.aOnly + next.both + next.bOnly;
      if (sum > 1) next[field] = Math.max(0, +(val - (sum - 1)).toFixed(2));
      ({ aOnly, both, bOnly } = next);
      render(true);
    };
    container.querySelector('#v-a').addEventListener('input', e => clampUpdate('aOnly', Number(e.target.value)));
    container.querySelector('#v-both').addEventListener('input', e => clampUpdate('both', Number(e.target.value)));
    container.querySelector('#v-b').addEventListener('input', e => clampUpdate('bOnly', Number(e.target.value)));
  }

  render();
}

// Lab 3: Interactive 3-Plant Probability Tree & Bayes' Rule Explorer
export function mountBayesLab(container) {
  let pA = 0.30, pB = 0.20;
  let dA = 0.02, dB = 0.05, dC = 0.01;
  let targetOutcome = 'G'; // 'D' | 'G'
  let targetPlant = 'C';   // 'A' | 'B' | 'C'

  function render(sliding = false) {
    const pC = Math.max(0, +(1 - pA - pB).toFixed(2));
    const plants = [
      { id: 'A', label: 'Plant A (1)', p: pA, d: dA, g: +(1 - dA).toFixed(3) },
      { id: 'B', label: 'Plant B (2)', p: pB, d: dB, g: +(1 - dB).toFixed(3) },
      { id: 'C', label: 'Plant C (3)', p: pC, d: dC, g: +(1 - dC).toFixed(3) },
    ];
    const pD = plants.reduce((s, x) => s + x.p * x.d, 0);
    const pG = 1 - pD;
    const chosen = plants.find(x => x.id === targetPlant);
    const condProb = targetOutcome === 'D' ? chosen.d : chosen.g;
    const denom = targetOutcome === 'D' ? pD : pG;
    const bayes = denom > 0 ? (chosen.p * condProb) / denom : 0;

    paintLab(container, `
      <div class="lab-box">
        <div class="lab-head">
          <div>
            <span class="badge badge-teal">Interactive Lab 3 &middot; Ch. 2</span>
            <h3 style="margin-top:4px;">Probability Tree &amp; Bayes' Rule (Three Plants)</h3>
          </div>
          <div class="chip-row" style="margin:0;">
            <button class="chip ${targetOutcome === 'G' ? 'active' : ''}" data-out="G" type="button">Good (G)</button>
            <button class="chip ${targetOutcome === 'D' ? 'active' : ''}" data-out="D" type="button">Defective (D)</button>
            ${['A', 'B', 'C'].map(pl => `<button class="chip ${targetPlant === pl ? 'active' : ''}" data-pl="${pl}" type="button">From ${pl}</button>`).join('')}
          </div>
        </div>

        <div class="svg-stage">
          <svg viewBox="0 0 660 270" role="img" aria-label="Three-plant probability tree and Bayes rule spotlight">
            <!-- Root node -->
            <circle cx="48" cy="135" r="8" fill="var(--primary)"/>
            ${plants.map((pl, idx) => {
              const yMid = 48 + idx * 87;
              const yD = yMid - 20;
              const yG = yMid + 20;
              const hiRoot = pl.id === targetPlant;
              const hiD = hiRoot && targetOutcome === 'D';
              const hiG = hiRoot && targetOutcome === 'G';
              return `
                <line x1="56" y1="135" x2="215" y2="${yMid}" stroke="${hiRoot ? 'var(--primary)' : 'var(--svg-bar-stroke)'}" stroke-width="${hiRoot ? 3 : 1.6}"/>
                <text x="128" y="${(135 + yMid) / 2 - 5}" text-anchor="middle" class="tick" style="font-weight:700;fill:${hiRoot ? 'var(--primary)' : 'var(--text-muted)'};">${fmt(pl.p, 2)}</text>
                <rect x="215" y="${yMid - 15}" width="78" height="30" rx="8" fill="${hiRoot ? 'var(--bg-soft-blue)' : 'var(--bg-card)'}" stroke="${hiRoot ? 'var(--primary)' : 'var(--border-strong)'}" stroke-width="1.6"/>
                <text x="254" y="${yMid + 4}" text-anchor="middle" class="lbl">${pl.id}</text>

                <!-- Defective branch -->
                <line x1="293" y1="${yMid}" x2="430" y2="${yD}" stroke="${hiD ? 'var(--red)' : 'var(--svg-bar-stroke)'}" stroke-width="${hiD ? 3 : 1.4}"/>
                <text x="362" y="${(yMid + yD) / 2 - 4}" text-anchor="middle" class="tick" style="fill:${hiD ? 'var(--red)' : 'var(--text-muted)'};font-weight:700;">${fmt(pl.d, 2)}</text>
                <text x="440" y="${yD + 4}" class="tick" style="fill:${hiD ? 'var(--red)' : 'var(--text)'};font-weight:${hiD ? 700 : 500};">D &rarr; ${fmt(pl.p * pl.d, 4)}</text>

                <!-- Good branch -->
                <line x1="293" y1="${yMid}" x2="430" y2="${yG}" stroke="${hiG ? 'var(--green)' : 'var(--svg-bar-stroke)'}" stroke-width="${hiG ? 3 : 1.4}"/>
                <text x="362" y="${(yMid + yG) / 2 + 12}" text-anchor="middle" class="tick" style="fill:${hiG ? 'var(--green)' : 'var(--text-muted)'};font-weight:700;">${fmt(pl.g, 2)}</text>
                <text x="440" y="${yG + 4}" class="tick" style="fill:${hiG ? 'var(--green)' : 'var(--text)'};font-weight:${hiG ? 700 : 500};">G &rarr; ${fmt(pl.p * pl.g, 4)}</text>
              `;
            }).join('')}
          </svg>
        </div>

        <div class="kpi-strip">
          <div class="kpi"><div class="kpi-lbl">Total P(Defective)</div><div class="kpi-val">${fmt(pD, 4)}</div></div>
          <div class="kpi teal"><div class="kpi-lbl">Total P(Good) = 1&minus;P(D)</div><div class="kpi-val">${fmt(pG, 4)}</div></div>
          <div class="kpi green"><div class="kpi-lbl">Bayes P(${targetPlant} / ${targetOutcome})</div><div class="kpi-val">${fmt(bayes, 4)}</div></div>
        </div>

        <div class="eq-box mt-12">
          <div>
            <div class="eq-label">Bayes' Rule — Live Calculation</div>
            <div class="eq-math" style="margin-top:4px;">
              P(${targetPlant} / ${targetOutcome}) = (<span class="hl-a">${fmt(chosen.p, 2)}</span> &times; <span class="hl-b">${fmt(condProb, 2)}</span>) / <span class="hl-c">${fmt(denom, 4)}</span> = <span class="hl-ans">${fmt(bayes, 4)}</span>
            </div>
          </div>
        </div>

        <div class="lab-controls mt-12">
          <div class="ctrl-group"><label>P(A) <span>${fmt(pA, 2)}</span></label><input type="range" min="0.05" max="0.8" step="0.05" value="${pA}" id="b-pa"/></div>
          <div class="ctrl-group"><label>P(B) <span>${fmt(pB, 2)}</span></label><input type="range" min="0.05" max="${fmt(Math.max(0.05, 0.95 - pA), 2)}" step="0.05" value="${pB}" id="b-pb"/></div>
          <div class="ctrl-group"><label>P(D/A) <span>${fmt(dA, 2)}</span></label><input type="range" min="0.01" max="0.20" step="0.01" value="${dA}" id="b-da"/></div>
          <div class="ctrl-group"><label>P(D/B) <span>${fmt(dB, 2)}</span></label><input type="range" min="0.01" max="0.20" step="0.01" value="${dB}" id="b-db"/></div>
          <div class="ctrl-group"><label>P(D/C) <span>${fmt(dC, 2)}</span></label><input type="range" min="0.01" max="0.20" step="0.01" value="${dC}" id="b-dc"/></div>
        </div>

        <div class="ar-box">
          <strong>قاعدة الشجرة وقانون باي:</strong> كل الفروع الخارجة من نفس النقطة مجموعها <strong>1</strong>. نمشي على المسار بـ<strong>الضرب</strong>، ونجمع المسارات المختلفة بـ<strong>الجمع</strong>. وفي باي: المسار المطلوب فوق &divide; المجموع الكلي للنتيجة تحت!
        </div>
      </div>
    `, sliding, `P(${targetPlant} ∣ ${targetOutcome}) ≈ ${fmt(bayes,4)}`);
    if (sliding) return;

    container.querySelectorAll('[data-out]').forEach(b => b.addEventListener('click', () => { targetOutcome = b.dataset.out; render(); }));
    container.querySelectorAll('[data-pl]').forEach(b => b.addEventListener('click', () => { targetPlant = b.dataset.pl; render(); }));
    container.querySelector('#b-pa').addEventListener('input', e => {
      pA = Number(e.target.value);
      if (pA + pB > 0.95) pB = +(0.95 - pA).toFixed(2);
      render(true);
    });
    container.querySelector('#b-pb').addEventListener('input', e => { pB = Number(e.target.value); render(true); });
    container.querySelector('#b-da').addEventListener('input', e => { dA = Number(e.target.value); render(true); });
    container.querySelector('#b-db').addEventListener('input', e => { dB = Number(e.target.value); render(true); });
    container.querySelector('#b-dc').addEventListener('input', e => { dC = Number(e.target.value); render(true); });
  }

  render();
}
