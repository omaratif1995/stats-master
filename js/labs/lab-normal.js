import { paintLab } from './paint.js';
import { normalPDF, normalCDF, zTableLookup, buildCourseZTable, zTableInverseClosest, fmt } from '../math.js';

const Z_ROWS = buildCourseZTable();

const FORWARD_PRESETS = [
  { id: 'ex1_1', label: 'Z ≤ 1.25', isX: false, op: 'lt', a: 1.25, b: 2.75 },
  { id: 'ex1_2', label: 'Z ≥ 1.25', isX: false, op: 'gt', a: 1.25, b: 2.75 },
  { id: 'ex1_5', label: 'Z ≤ −1.25', isX: false, op: 'lt', a: -1.25, b: 1.25 },
  { id: 'ex1_6', label: 'Z ≥ −1.25', isX: false, op: 'gt', a: -1.25, b: 1.25 },
  { id: 'ex1_7', label: '1.25 ≤ Z ≤ 2.75', isX: false, op: 'between', a: 1.25, b: 2.75 },
  { id: 'ex1_9', label: '−2.75 ≤ Z ≤ 1.25', isX: false, op: 'between', a: -2.75, b: 1.25 },
  { id: 'mot_a', label: 'Motors X ≤ 7', isX: true, mu: 10, sig: 2, op: 'lt', a: 7, b: 13 },
  { id: 'mot_b', label: 'Motors X ≥ 11', isX: true, mu: 10, sig: 2, op: 'gt', a: 11, b: 13 },
  { id: 'mot_c', label: 'Motors 8 ≤ X ≤ 13', isX: true, mu: 10, sig: 2, op: 'between', a: 8, b: 13 },
  { id: 'rev14', label: 'Rev Q14: X < 13', isX: true, mu: 10, sig: 2, op: 'lt', a: 13, b: 14 },
];

const INVERSE_PRESETS = [
  { id: 'inv_ex', label: 'P(Z ≤ K) = 0.8944', invOp: 'lt', area: 0.8944 },
  { id: 'rev13a', label: 'Rev Q13a: P(Z < z₀) = 0.6', invOp: 'lt', area: 0.6000 },
  { id: 'rev13c', label: 'Rev Q13c: P(Z > z₀) = 0.1', invOp: 'gt', area: 0.1000 },
  { id: 'rev13d', label: 'Rev Q13d: P(−1.24 &lt; Z &lt; z₀)=0.8', invOp: 'fromNeg', area: 0.8000, leftNeg: -1.24 },
];

export function mountNormalLab(container) {
  let mode = 'forward'; // 'forward' | 'inverse'
  let isX = true;
  let mu = 10, sig = 2;
  let op = 'between'; // 'lt' | 'gt' | 'between'
  let valA = 8, valB = 13;

  let invOp = 'lt'; // 'lt' | 'gt' | 'fromNeg'
  let invArea = 0.8944;
  let invLeftNeg = -1.24;

  function render(sliding = false) {
    let z1 = 0, z2 = 0, prob = 0, mirrorSteps = '', hiZList = [];

    const maxArea = invOp==='fromNeg' ? +(zTableLookup(-invLeftNeg) - 0.001).toFixed(4) : 0.999;
    invArea = Math.min(maxArea, invArea);
    if (mode === 'forward') {
      const bound = value => Math.max(isX?mu-3*sig:-3.09, Math.min(isX?mu+3*sig:3.09,value));
      valA=bound(valA);
      valB=bound(valB);
      if(op==='between' && valA>valB) valB=valA;
      z1 = isX ? (valA - mu) / sig : valA;
      z2 = isX ? (valB - mu) / sig : valB;
      if (op === 'between' && z1 > z2) { const t = z1; z1 = z2; z2 = t; }
      const z1r = Math.sign(z1) * Math.round(Math.abs(z1) * 100) / 100;
      const z2r = Math.sign(z2) * Math.round(Math.abs(z2) * 100) / 100;

      const convStr = isX
        ? (op === 'between'
            ? `Z₁ = (${fmt(valA, 4)} − ${fmt(mu, 3)}) / ${fmt(sig, 3)} = <strong>${z1r.toFixed(2)}</strong> &nbsp;|&nbsp; Z₂ = (${fmt(valB, 4)} − ${fmt(mu, 3)}) / ${fmt(sig, 3)} = <strong>${z2r.toFixed(2)}</strong>`
            : `Z = (${fmt(valA, 4)} − ${fmt(mu, 3)}) / ${fmt(sig, 3)} = <strong>${z1r.toFixed(2)}</strong>`)
        : '';

      if (op === 'lt') {
        const az = Math.abs(z1r);
        hiZList = [az];
        const phi = zTableLookup(az);
        if (z1r >= 0) {
          prob = phi;
          mirrorSteps = `Direct positive left-tail lookup: &Phi;(${az.toFixed(2)}) = <span class="hl-ans">${prob.toFixed(4)}</span>`;
        } else {
          prob = +(1 - phi).toFixed(4);
          mirrorSteps = `Mirror negative left tail: P(Z &le; ${z1r.toFixed(2)}) = P(Z &ge; ${az.toFixed(2)}) = 1 &minus; &Phi;(${az.toFixed(2)}) = 1 &minus; ${phi.toFixed(4)} = <span class="hl-ans">${prob.toFixed(4)}</span>`;
        }
      } else if (op === 'gt') {
        const az = Math.abs(z1r);
        hiZList = [az];
        const phi = zTableLookup(az);
        if (z1r >= 0) {
          prob = +(1 - phi).toFixed(4);
          mirrorSteps = `Positive right tail: P(Z &ge; ${az.toFixed(2)}) = 1 &minus; &Phi;(${az.toFixed(2)}) = 1 &minus; ${phi.toFixed(4)} = <span class="hl-ans">${prob.toFixed(4)}</span>`;
        } else {
          prob = phi;
          mirrorSteps = `Mirror negative right tail: P(Z &ge; ${z1r.toFixed(2)}) = P(Z &le; ${az.toFixed(2)}) = &Phi;(${az.toFixed(2)}) = <span class="hl-ans">${prob.toFixed(4)}</span>`;
        }
      } else {
        const a1 = Math.abs(z1r), a2 = Math.abs(z2r);
        hiZList = [a1, a2];
        const p1 = zTableLookup(a1), p2 = zTableLookup(a2);
        if (z1r >= 0 && z2r >= 0) {
          prob = +(p2 - p1).toFixed(4);
          mirrorSteps = `Both positive: &Phi;(${z2r.toFixed(2)}) &minus; &Phi;(${z1r.toFixed(2)}) = ${p2.toFixed(4)} &minus; ${p1.toFixed(4)} = <span class="hl-ans">${prob.toFixed(4)}</span>`;
        } else if (z1r <= 0 && z2r <= 0) {
          prob = +(p1 - p2).toFixed(4);
          mirrorSteps = `Both negative (mirror both!): &Phi;(${a1.toFixed(2)}) &minus; &Phi;(${a2.toFixed(2)}) = ${p1.toFixed(4)} &minus; ${p2.toFixed(4)} = <span class="hl-ans">${prob.toFixed(4)}</span>`;
        } else {
          prob = +(p1 + p2 - 1).toFixed(4);
          mirrorSteps = `Straddles 0: [&Phi;(${a1.toFixed(2)}) &minus; 0.5] + [&Phi;(${a2.toFixed(2)}) &minus; 0.5] = ${p1.toFixed(4)} + ${p2.toFixed(4)} &minus; 1 = <span class="hl-ans">${prob.toFixed(4)}</span>`;
        }
      }
      if (convStr) mirrorSteps = `${convStr}<br/>${mirrorSteps}`;
    } else {
      // Inverse mode
      let leftTail = invArea;
      if (invOp === 'gt') {
        leftTail = +(1 - invArea).toFixed(4);
      } else if (invOp === 'fromNeg') {
        const phiNeg = +(1 - zTableLookup(Math.abs(invLeftNeg))).toFixed(4);
        leftTail = Math.min(0.9990, +(invArea + phiNeg).toFixed(4));
      }
      const isNegZ = leftTail < 0.5;
      const lookupP = isNegZ ? +(1 - leftTail).toFixed(4) : leftTail;
      const hit = zTableInverseClosest(lookupP);
      const foundZ = isNegZ ? -hit.z : hit.z;
      hiZList = [hit.z];
      z1 = invOp === 'fromNeg' ? invLeftNeg : foundZ;
      z2 = foundZ;
      prob = invArea;

      if (invOp === 'lt') {
        mirrorSteps = isNegZ
          ? `Left area ${leftTail.toFixed(4)} &lt; 0.5 &rArr; z₀ is negative! Search 1 &minus; ${leftTail.toFixed(4)} = <strong>${lookupP.toFixed(4)}</strong> inside table &rarr; z₀ = <span class="hl-ans">${foundZ.toFixed(2)}</span> (table ${hit.tableVal.toFixed(4)})`
          : `Search inside Z-table for <strong>${leftTail.toFixed(4)}</strong> &rarr; closest entry ${hit.tableVal.toFixed(4)} gives z₀ = <span class="hl-ans">${foundZ.toFixed(2)}</span>`;
      } else if (invOp === 'gt') {
        mirrorSteps = `Convert right tail to left tail: P(Z &lt; z₀) = 1 &minus; ${invArea.toFixed(4)} = <strong>${leftTail.toFixed(4)}</strong> &rarr; search table &rarr; z₀ = <span class="hl-ans">${foundZ.toFixed(2)}</span> (table ${hit.tableVal.toFixed(4)})`;
      } else {
        const lower = +(1-zTableLookup(-invLeftNeg)).toFixed(4);
        mirrorSteps = `Left area at ${invLeftNeg} = ${lower.toFixed(4)}. Add the requested area: ${lower.toFixed(4)} + ${invArea.toFixed(4)} = ${leftTail.toFixed(4)}. ${isNegZ?'Mirror to '+lookupP.toFixed(4)+' and use a negative Z.':''} Closest z₀ ≈ <strong>${foundZ.toFixed(2)}</strong>.`;
      }
    }

    const activeZStrs = hiZList.map(z => Math.min(3.09, Math.round(z * 100) / 100).toFixed(2));
    const primaryZStr = activeZStrs[activeZStrs.length - 1];
    const [hiRowLbl, hiColLbl] = [primaryZStr.slice(0, 3), '0.0' + primaryZStr.slice(3)];

    paintLab(container, `
      <div class="lab-box">
        <div class="lab-head">
          <div>
            <span class="badge badge-blue">Interactive Lab 6 &middot; Ch. 3 Part 3</span>
            <h3 style="margin-top:4px;">Normal curve &amp; Z-table</h3>
          </div>
          <div class="chip-row" style="margin:0;">
            <button class="chip ${mode === 'forward' ? 'active' : ''}" data-mode="forward" type="button">Find area</button>
            <button class="chip ${mode === 'inverse' ? 'active' : ''}" data-mode="inverse" type="button">Find Z</button>
          </div>
        </div>

        <div class="chip-row">
          ${mode === 'forward'
            ? FORWARD_PRESETS.map(p => `<button class="chip" data-fp="${p.id}" type="button">${p.label}</button>`).join('')
            : INVERSE_PRESETS.map(p => `<button class="chip" data-ip="${p.id}" type="button">${p.label}</button>`).join('')}
        </div>

        <div class="svg-stage">
          ${renderBellSVG(mode === 'forward' ? op : (invOp === 'fromNeg' ? 'between' : invOp), z1, z2, mode === 'forward' && isX ? { mu, sig } : null, prob)}
        </div>

        ${mode === 'forward' ? `
          <div class="lab-controls mt-12">
            <div class="ctrl-group">
              <label>Variable</label>
              <select id="n-var">
                <option value="Z" ${!isX ? 'selected' : ''}>Standard Normal Z ~ N(0, 1)</option>
                <option value="X" ${isX ? 'selected' : ''}>General Normal X ~ N(μ, σ)</option>
              </select>
            </div>
            <div class="ctrl-group">
              <label>Region</label>
              <select id="n-op">
                <option value="lt" ${op === 'lt' ? 'selected' : ''}>Left tail (&le; a)</option>
                <option value="gt" ${op === 'gt' ? 'selected' : ''}>Right tail (&ge; a)</option>
                <option value="between" ${op === 'between' ? 'selected' : ''}>Between (a &le; &middot; &le; b)</option>
              </select>
            </div>
            ${isX ? `
              <div class="ctrl-group"><label>Mean &mu; <span>${mu}</span></label><input type="number" step="0.5" value="${mu}" id="n-mu"/></div>
              <div class="ctrl-group"><label>Std Dev &sigma; <span>${sig}</span></label><input type="number" min="0.1" step="0.5" value="${sig}" id="n-sig"/></div>
            ` : ''}
            <div class="ctrl-group">
              <label>${op === 'between' ? 'Lower a' : 'Value a'} <span>${fmt(valA, 4)}</span></label>
              <input type="range" min="${isX ? mu - 3 * sig : -3.09}" max="${isX ? mu + 3 * sig : 3.09}" step="${isX ? sig * 0.01 : 0.01}" value="${valA}" id="n-a"/>
            </div>
            ${op === 'between' ? `
              <div class="ctrl-group">
                <label>Upper b <span>${fmt(valB, 4)}</span></label>
                <input type="range" min="${isX ? mu - 3 * sig : -3.09}" max="${isX ? mu + 3 * sig : 3.09}" step="${isX ? sig * 0.01 : 0.01}" value="${valB}" id="n-b"/>
              </div>
            ` : ''}
          </div>
        ` : `
          <div class="lab-controls mt-12">
            <div class="ctrl-group">
              <label>Inverse Problem Form</label>
              <select id="inv-op">
                <option value="lt" ${invOp === 'lt' ? 'selected' : ''}>P(Z &lt; z₀) = Area</option>
                <option value="gt" ${invOp === 'gt' ? 'selected' : ''}>P(Z &gt; z₀) = Area</option>
                <option value="fromNeg" ${invOp === 'fromNeg' ? 'selected' : ''}>P(−a &lt; Z &lt; z₀) = Area</option>
              </select>
            </div>
            <div class="ctrl-group">
              <label>Area <span>${invArea.toFixed(4)} (max ${maxArea})</span></label>
              <input type="range" min="0.001" max="${maxArea}" step="0.0001" value="${invArea}" id="inv-area"/>
            </div>
            ${invOp === 'fromNeg' ? `
              <div class="ctrl-group">
                <label>Left Negative Bound <span>${invLeftNeg.toFixed(2)}</span></label>
                <input type="range" min="-2.5" max="-0.2" step="0.02" value="${invLeftNeg}" id="inv-neg"/>
              </div>
            ` : ''}
          </div>
        `}

        <div class="eq-box mt-8">
          <div style="width:100%;">
            <div class="eq-label">Step-by-Step Mirror &amp; Table Lookup (Course Left-Tail Positive Z-Table)</div>
            <div class="eq-math" style="margin-top:6px;display:block;line-height:1.7;">${mirrorSteps}</div>
          </div>
        </div>

        <div class="mt-12">
          <div class="flex-between mb-8">
            <span style="font-size:13px;font-weight:700;">Interactive Course Z-Table (&Phi;(z) = P(Z &le; z), z &isin; [0.00, 3.09])</span>
            <span class="badge badge-blue">Spotlight: Row ${hiRowLbl} + Col ${hiColLbl} &rarr; z = ${primaryZStr}</span>
          </div>
          <div class="ztable-wrap" id="ztable-scroll">
            <table class="ztable">
              <thead>
                <tr>
                  <th class="z-corner">Z</th>
                  ${Array.from({ length: 10 }, (_, c) => `<th class="${hiColLbl === '0.0' + c ? 'z-hi-col' : ''}">.0${c}</th>`).join('')}
                </tr>
              </thead>
              <tbody>
                ${Z_ROWS.map(row => {
                  const isHiRow = row.rowLabel === hiRowLbl;
                  return `<tr class="${isHiRow ? 'z-hi-row' : ''}" data-zrow="${row.rowLabel}">
                    <td class="z-row-hdr">${row.rowLabel}</td>
                    ${row.cells.map((cell, cIdx) => {
                      const isCell = activeZStrs.includes(cell.z);
                      const isCol = hiColLbl === '0.0' + cIdx;
                      return `<td class="${isCell ? 'z-hi-cell' : isCol ? 'z-hi-col' : ''}" data-zpick="${cell.z}" title="Z = ${cell.z} → Φ = ${cell.str}">${cell.str}</td>`;
                    }).join('')}
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="ar-box">
          <strong>قاعدة المراية للجدول:</strong> جدول الامتحان بيدي <strong>المساحة اللي على شمال Z الموجبة فقط</strong> (من 0.5000 لحد 0.9990). لو Z سالب أو المساحة على اليمين: اقلبها بالمراية أو اطرح من 1! ولو المسألة عكسية: دوّر على المساحة جوه الجدول واقرأ الصف + العمود.
        </div>
      </div>
    `, sliding, mode === 'forward' ? 'Area ≈ ' + prob.toFixed(4) : 'Z ≈ ' + z2.toFixed(2));
    // Scroll highlighted row into view smoothly inside the table wrapper only
    const wrap = container.querySelector('#ztable-scroll');
    const hiRowEl = wrap && wrap.querySelector(`tr[data-zrow="${hiRowLbl}"]`);
    if (wrap && hiRowEl) {
      wrap.scrollTop = Math.max(0, hiRowEl.offsetTop - 90);
      const cell=wrap.querySelector(`[data-zpick="${primaryZStr}"]`);
      if(cell) wrap.scrollLeft=cell.offsetLeft-wrap.clientWidth/2;
    }

    if (sliding) return;
    container.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { mode = b.dataset.mode; render(); }));
    container.querySelectorAll('[data-fp]').forEach(b => {
      b.addEventListener('click', () => {
        const p = FORWARD_PRESETS.find(x => x.id === b.dataset.fp);
        mode = 'forward'; isX = p.isX; op = p.op; valA = p.a; valB = p.b;
        if (p.isX) { mu = p.mu; sig = p.sig; }
        render();
      });
    });
    container.querySelectorAll('[data-ip]').forEach(b => {
      b.addEventListener('click', () => {
        const p = INVERSE_PRESETS.find(x => x.id === b.dataset.ip);
        mode = 'inverse'; invOp = p.invOp; invArea = p.area;
        if (p.leftNeg !== undefined) invLeftNeg = p.leftNeg;
        render();
      });
    });
    container.querySelectorAll('[data-zpick]').forEach(td => {
      td.addEventListener('click', () => {
        mode = 'forward'; isX = false; op = 'lt'; valA = Number(td.dataset.zpick); render();
      });
    });

    const on = (id, ev, fn) => { const el = container.querySelector(id); if (el) el.addEventListener(ev, e => { fn(e.target.value); render(ev === 'input'); }); };
    on('#n-var', 'change', v => { isX = v === 'X'; valA = isX ? mu - sig : 1.25; valB = isX ? mu + 1.5 * sig : 2.75; });
    on('#n-op', 'change', v => { op = v; });
    on('#n-mu', 'change', v => { mu = Number(v) || 0; });
    on('#n-sig', 'change', v => { sig = Math.max(0.1, Number(v) || 1); });
    on('#n-a', 'input', v => { valA = Number(v); });
    on('#n-b', 'input', v => { valB = Number(v); if (valA>valB) valA=valB; });
    on('#inv-op', 'change', v => { invOp = v; });
    on('#inv-area', 'input', v => { invArea = Number(v); });
    on('#inv-neg', 'input', v => { invLeftNeg = Number(v); });
  }

  render();
}

function renderBellSVG(op, z1, z2, xParams, prob) {
  const W = 660, H = 236, padL = 36, padR = 36, padT = 38, padB = 46;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const zMin = -3.4, zMax = 3.4;
  const xOf = z => padL + ((z - zMin) / (zMax - zMin)) * plotW;
  const maxY = normalPDF(0) * 1.15;
  const yOf = y => padT + plotH - (y / maxY) * plotH;

  const curvePts = [];
  for (let i = 0; i <= 120; i++) {
    const z = zMin + (i / 120) * (zMax - zMin);
    curvePts.push(`${xOf(z)},${yOf(normalPDF(z))}`);
  }

  let loZ = zMin, hiZ = zMax;
  if (op === 'lt') { loZ = zMin; hiZ = Math.max(zMin, Math.min(zMax, z1)); }
  else if (op === 'gt') { loZ = Math.max(zMin, Math.min(zMax, z1)); hiZ = zMax; }
  else { loZ = Math.max(zMin, Math.min(zMax, Math.min(z1, z2))); hiZ = Math.max(zMin, Math.min(zMax, Math.max(z1, z2))); }

  const shadePts = [`${xOf(loZ)},${yOf(0)}`];
  for (let i = 0; i <= 70; i++) {
    const z = loZ + (i / 70) * (hiZ - loZ);
    shadePts.push(`${xOf(z)},${yOf(normalPDF(z))}`);
  }
  shadePts.push(`${xOf(hiZ)},${yOf(0)}`);

  const ticks = [-3, -2, -1, 0, 1, 2, 3].map(z => {
    const lx = xParams ? fmt(xParams.mu + z * xParams.sig, 1) : '';
    return `
      <line x1="${xOf(z)}" y1="${yOf(0)}" x2="${xOf(z)}" y2="${yOf(0) + 5}" stroke="var(--svg-axis)" stroke-width="1.2"/>
      <text x="${xOf(z)}" y="${yOf(0) + 18}" text-anchor="middle" class="tick">${z}</text>
      ${xParams ? `<text x="${xOf(z)}" y="${yOf(0) + 33}" text-anchor="middle" class="tick" style="fill:var(--teal);">${lx}</text>` : ''}
    `;
  }).join('');

  const markers = (op === 'between' ? [z1, z2] : [z1]).map(zv => {
    const cz = Math.max(zMin, Math.min(zMax, zv));
    const dx = op==='between' ? (zv===z1 ? -45 : 45) : 0;
    return `
      <line x1="${xOf(cz)}" y1="${yOf(normalPDF(cz))}" x2="${xOf(cz)}" y2="${yOf(0)}" stroke="var(--red)" stroke-width="2"/>
      <circle cx="${xOf(cz)}" cy="${yOf(normalPDF(cz))}" r="4.2" fill="var(--red)"/>
      <text x="${Math.max(46,Math.min(W-46,xOf(cz) + dx))}" y="${Math.max(18, yOf(normalPDF(cz)) - 11)}" text-anchor="middle" style="fill:var(--red);font-size:11.5px;font-weight:700;font-family:var(--font-mono);">Z=${zv.toFixed(2)}</text>
    `;
  }).join('');

  return `
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Standard Normal Bell Curve shaded area">
      <line x1="${xOf(0)}" y1="${padT}" x2="${xOf(0)}" y2="${yOf(0)}" stroke="var(--svg-grid)" stroke-width="1.5" stroke-dasharray="4 4"/>
      <polygon points="${shadePts.join(' ')}" fill="var(--svg-curve-fill)"/>
      <polyline points="${curvePts.join(' ')}" fill="none" stroke="var(--primary)" stroke-width="2.6"/>
      <line x1="${padL}" y1="${yOf(0)}" x2="${W - padR}" y2="${yOf(0)}" stroke="var(--svg-axis)" stroke-width="1.6"/>
      ${markers}
      ${ticks}
      <text x="${W - padR}" y="18" text-anchor="end" style="fill:var(--green);font-size:13px;font-weight:700;font-family:var(--font-mono);">Shaded Area = ${prob.toFixed(4)} (${(prob * 100).toFixed(2)}%)</text>
      ${xParams ? `<text x="${padL}" y="${yOf(0) + 33}" class="tick" style="fill:var(--teal);font-weight:700;">X:</text>` : ''}
    </svg>
  `;
}
