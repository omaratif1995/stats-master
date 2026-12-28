// StatReady exact statistical math engine (verified against SciPy / course Z-table)

export function factorial(n) {
  if (n < 0 || !Number.isInteger(n)) return NaN;
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

export function logFactorial(n) {
  let s = 0;
  for (let i = 2; i <= n; i++) s += Math.log(i);
  return s;
}

export function nCr(n, r) {
  if (r < 0 || r > n || !Number.isInteger(n) || !Number.isInteger(r)) return 0;
  if (r === 0 || r === n) return 1;
  r = Math.min(r, n - r);
  let num = 1;
  for (let i = 1; i <= r; i++) {
    num = (num * (n - r + i)) / i;
  }
  return Math.round(num);
}

export function nPr(n, r) {
  if (r < 0 || r > n || !Number.isInteger(n) || !Number.isInteger(r)) return 0;
  let res = 1;
  for (let i = 0; i < r; i++) res *= (n - i);
  return res;
}

// High-precision erf (Abramowitz & Stegun 7.1.26, max error < 1.5e-7)
export function erf(x) {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-ax * ax);
  return sign * y;
}

export function normalPDF(z) {
  return Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
}

export function normalCDF(z) {
  return 0.5 * (1 + erf(z / Math.SQRT2));
}

// Course Z-table value: rounded to 4 decimals for z >= 0 (matches Ch3 Part 3 p. 17 table)
export function zTableLookup(zPos) {
  const z = Math.max(0, Math.round(zPos * 100) / 100);
  return Math.round(normalCDF(z) * 10000) / 10000;
}

// Build full course Z-table: rows 0.0..3.0, cols 0.00..0.09 (exact match to p. 17)
export function buildCourseZTable() {
  const rows = [];
  for (let r = 0; r <= 30; r++) {
    const rowLabel = (r / 10).toFixed(1);
    const cells = [];
    for (let c = 0; c <= 9; c++) {
      const z = (r * 10 + c) / 100;
      const val = normalCDF(z);
      cells.push({
        z: z.toFixed(2),
        zNum: z,
        val: val,
        str: val.toFixed(4),
      });
    }
    rows.push({ rowLabel, rowIdx: r, cells });
  }
  return rows;
}

// Exact inverse normal CDF (Acklam's rational approximation, precision ~1e-9)
export function normalInv(p) {
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  if (p === 0.5) return 0;
  const a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
  const b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
  const c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
  const d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
  const plow = 0.02425, phigh = 1 - plow;
  let q, r;
  if (p < plow) {
    q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) / ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);
  }
  if (p <= phigh) {
    q = p - 0.5; r = q * q;
    return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q / (((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1);
  }
  q = Math.sqrt(-2 * Math.log(1 - p));
  return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) / ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);
}

// Find closest 2-decimal Z in course table [0.00..3.09] for a given left-tail probability p >= 0.5
export function zTableInverseClosest(p) {
  let bestZ = 0, bestDiff = Infinity, bestVal = 0.5;
  for (let i = 0; i <= 309; i++) {
    const z = i / 100;
    const val = Math.round(normalCDF(z) * 10000) / 10000;
    const diff = Math.abs(val - p);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestZ = z;
      bestVal = val;
    }
  }
  return { z: bestZ, zStr: bestZ.toFixed(2), tableVal: bestVal, diff: bestDiff };
}

// Hypergeometric PMF using log-space for numerical stability on larger N
export function hypergeomPMF(x, N, Np, n) {
  const Nq = N - Np;
  if (x < 0 || x > n || x > Np || (n - x) > Nq) return 0;
  const logP =
    (logFactorial(Np) - logFactorial(x) - logFactorial(Np - x)) +
    (logFactorial(Nq) - logFactorial(n - x) - logFactorial(Nq - (n - x))) -
    (logFactorial(N) - logFactorial(n) - logFactorial(N - n));
  return Math.exp(logP);
}

export function binomialPMF(x, n, p) {
  if (x < 0 || x > n || p < 0 || p > 1) return 0;
  if (p === 0) return x === 0 ? 1 : 0;
  if (p === 1) return x === n ? 1 : 0;
  const logC = logFactorial(n) - logFactorial(x) - logFactorial(n - x);
  return Math.exp(logC + x * Math.log(p) + (n - x) * Math.log(1 - p));
}

export function poissonPMF(x, lambda) {
  if (x < 0 || lambda < 0) return 0;
  if (lambda === 0) return x === 0 ? 1 : 0;
  return Math.exp(-lambda + x * Math.log(lambda) - logFactorial(x));
}

// Grouped-data statistics engine (matches Ch1 Part 2 exact conventions)
export function computeGroupedStats(classes) {
  // classes: [{ ll, ul, lb, ub, x, f }]
  const k = classes.length;
  const n = classes.reduce((s, c) => s + c.f, 0);
  if (n <= 0 || k === 0) return null;
  const width = +(classes[0].ub - classes[0].lb).toFixed(6);

  let cum = 0;
  const rows = classes.map((c, idx) => {
    const prevCum = cum;
    cum += c.f;
    return {
      ...c,
      idx,
      F: cum,
      lessThan: prevCum,
      moreThan: n - prevCum,
      fr: c.f / n,
      pct: (c.f / n) * 100,
    };
  });

  // Modal class (first max f)
  let modalIdx = 0;
  for (let i = 1; i < k; i++) {
    if (rows[i].f > rows[modalIdx].f) modalIdx = i;
  }
  const fMode = rows[modalIdx].f;
  const fPrev = modalIdx > 0 ? rows[modalIdx - 1].f : 0;
  const fNext = modalIdx < k - 1 ? rows[modalIdx + 1].f : 0;
  const d1 = fMode - fPrev;
  const d2 = fMode - fNext;
  const tiedMode = rows.filter(r=>r.f===fMode).length>1;
  const mode = tiedMode ? NaN : (d1 + d2) > 0 ? rows[modalIdx].lb + width * (d1 / (d1 + d2)) : rows[modalIdx].x;

  // Median class (first F >= n/2)
  const halfN = n / 2;
  let medIdx = rows.findIndex(r => r.F >= halfN);
  if (medIdx < 0) medIdx = k - 1;
  const fMedPrev = medIdx > 0 ? rows[medIdx - 1].F : 0;
  const fMed = rows[medIdx].f;
  const median = fMed > 0 ? rows[medIdx].lb + width * ((halfN - fMedPrev) / fMed) : rows[medIdx].x;

  // Mean, Long & Coding Method
  const x0 = rows[medIdx].x;
  let sumFx = 0, sumFd = 0, sumFd2 = 0;
  const enriched = rows.map((r, i) => {
    const d = i - medIdx;
    const fx = r.f * r.x;
    const fd = r.f * d;
    const fd2 = r.f * d * d;
    sumFx += fx;
    sumFd += fd;
    sumFd2 += fd2;
    return { ...r, d, fx, fd, fd2 };
  });

  const mean = sumFx / n;
  const meanShort = x0 + width * (sumFd / n);
  let sumDev2 = 0, sumAbs = 0;
  enriched.forEach(r => {
    r.fDev2 = r.f * (r.x - mean) * (r.x - mean);
    r.fAbs = r.f * Math.abs(r.x - mean);
    sumDev2 += r.fDev2;
    sumAbs += r.fAbs;
  });

  const variance = n > 1 ? sumDev2 / (n - 1) : NaN;
  const varianceShort = n > 1 ? width * width * ((sumFd2 / (n - 1)) - (sumFd * sumFd) / (n * (n - 1))) : NaN;
  const sd = Math.sqrt(Math.max(0, variance));
  const cv = mean !== 0 ? (sd / mean) * 100 : NaN;
  const md = sumAbs / n;

  return {
    n, k, width, rows: enriched,
    modalIdx, fMode, fPrev, fNext, d1, d2, mode, tiedMode,
    medIdx, halfN, fMedPrev, fMed, median,
    x0, sumFx, sumFd, sumFd2, sumDev2, sumAbs,
    mean, meanShort, variance, varianceShort, sd, cv, md,
  };
}

export function fmt(val, digits = 4) {
  if (!Number.isFinite(val)) return '—';
  const rounded = Number(val.toFixed(digits));
  return rounded.toString();
}
