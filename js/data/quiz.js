import { nCr, nPr, hypergeomPMF, binomialPMF, poissonPMF, zTableLookup, zTableInverseClosest, fmt } from '../math.js';

// 24 High-Yield Exam-Accurate Multiple-Choice Questions across Chapters 1, 2, 3 & Revision
export const EXAM_QUESTIONS = [
  // Ch. 1 (6 Qs)
  {
    id: 'q1', ch: 'ch1', trap: false,
    q: 'For {2, 1, 3, 7, 5, 4, 6}, what is the Median?',
    options: ['3', '4', '5', '7'],
    correct: 1,
    hint: 'Always sort the numbers in ascending order first before picking the middle!',
    explain: 'Sorted: 1, 2, 3, [4], 5, 6, 7 (n = 7). The 4th element is 4.',
    ar: 'نرتب الأرقام تصاعدي الأول: 1,2,3,4,5,6,7 ← الرقم اللي في النص هو 4.',
  },
  {
    id: 'q2', ch: 'ch1', trap: true,
    q: 'When using Casio fx-991ES (STAT → 1-VAR → SHIFT+1 → Var) to find Sample Standard Deviation (s), which key do you press?',
    options: ['1: n', '2: x̄', '3: σx', '4: sx'],
    correct: 3,
    hint: 'Sample variance divides by (n − 1), not n!',
    explain: 'Always select 4: sx (divides by n − 1). 3: σx is the population SD dividing by n.',
    ar: 'دايماً نختار 4: sx لأنه بيقسم على (n−1) بتاعة العينة، مش σx!',
  },
  {
    id: 'q3', ch: 'ch1', trap: true,
    q: 'By Sturges’ Law k = 1 + 3.3 log₁₀(n) for n = 20 items, k = 5.29. Under the course rounding convention, how many classes do you use?',
    options: ['5 classes (round to nearest)', '6 classes (ALWAYS round UP)', '4 classes', '5.29 classes'],
    correct: 1,
    hint: 'Use the rounding convention from the grouped-data lesson.',
    explain: 'Both Sturges k and Class Width C = R/k are ALWAYS rounded UP (5.29 → 6 classes).',
    ar: 'عدد الفئات k وعرض الفئة C لازم دايماً نقربهم بالزيادة (Round UP)!',
  },
  {
    id: 'q4', ch: 'ch1', trap: true,
    q: 'In the analytical Mode formula x̂ = L_mode + C · Δ₁ / (Δ₁ + Δ₂) for modal class 51–60 (integer data), what is L_mode?',
    options: ['51 (Lower Limit)', '50.5 (Lower Boundary LB)', '55.5 (Class Midpoint)', '60.5 (Upper Boundary)'],
    correct: 1,
    hint: 'Both Mode and Median analytical formulas use real boundaries, never limits.',
    explain: 'L_mode and L_med ALWAYS use the Lower Boundary (LB = 51 − 0.5 = 50.5 for integer data).',
    ar: 'دايماً في الـ Mode والـ Median نستخدم الـ LB (الحد الحقيقي الأدنى = 50.5) مش الـ LL!',
  },
  {
    id: 'q5', ch: 'ch1', trap: false,
    q: 'When drawing the Less-Than and More-Than Ogive curves for n = 50 observations, at what vertical height MUST the two curves intersect?',
    options: ['y = 50', 'y = 25 (n/2)', 'y = 15 (max f)', 'y = 0'],
    correct: 1,
    hint: 'Their intersection locates the Median (50% mark of the data).',
    explain: 'The Less-than and More-than Ogives MUST cross at y = n/2 = 25; dropping down gives the Median.',
    ar: 'منحنى الأقل من والأكثر من لازم يتقاطعوا عند ارتفاع n/2 = 25 وتنزل منهم تجيب الوسيط.',
  },
  {
    id: 'q6', ch: 'ch1', trap: false,
    q: 'Which dispersion measure is BEST for comparing consistency across positive measurements with meaningful zero points and different means?',
    options: ['Range', 'Coefficient of Variation (CV = s/x̄ × 100%)', 'Sum of frequencies', 'Class width C'],
    correct: 1,
    hint: 'Lower relative spread % means better stability.',
    explain: 'CV is dimensionless and measures spread relative to the mean; lower CV means less relative variation.',
    ar: 'معامل الاختلاف CV هو أفضل مقياس للمقارنة وكل ما يقل يبقى التشتت أقل والبيانات أثبت.',
  },

  // Ch. 2 (6 Qs)
  {
    id: 'q7', ch: 'ch2', trap: true,
    q: 'How many ways can 5 distinct basketball positions be filled from 9 players who can play ANY position?',
    options: ['⁹C₅ = 126', '⁹P₃ = 504', '⁹P₅ = 15,120', '9 × 5 = 45'],
    correct: 2,
    hint: 'Distinct positions → order matters (Permutation nPr, with r = 5!).',
    explain: 'Order matters → ⁹P₅ = 9!/4! = 15,120. (Watch out: the handwritten PDF accidentally used r = 3 to get 504!)',
    ar: 'توزيع على 5 مراكز ← تباديل ⁹P₅ = 15,120 (احذر غلطة المذكرة اللي كتبت r=3!).',
  },
  {
    id: 'q8', ch: 'ch2', trap: false,
    q: 'How many ways to pick a committee of 6 from 8 Egyptians & 5 Americans containing AT LEAST 5 Egyptians?',
    options: ['⁸C₅ × ⁵C₁ = 280', '⁸C₅ × ⁵C₁ + ⁸C₆ × ⁵C₀ = 308', '¹³C₆ = 1,716', '⁸P₅ + ⁸P₆ = 26,880'],
    correct: 1,
    hint: '"Committee" → nCr; "AND (و)" = ×; "OR (أو)" = +.',
    explain: '(5 Egy AND 1 US) OR (6 Egy AND 0 US) = 56×5 + 28×1 = 280 + 28 = 308.',
    ar: 'لجنة ← توافيق: (5 مصريين و 1 أمريكي) أو (6 مصريين و 0 أمريكي) = 280 + 28 = 308.',
  },
  {
    id: 'q9', ch: 'ch2', trap: true,
    q: 'Given P(A\') = 0.2, P(A\' ∪ B\') = 0.6, and A, B are independent. What is P(A ∪ B)?',
    options: ['0.4', '0.8', '0.9', '0.6'],
    correct: 2,
    hint: 'Use De Morgan: P(A\' ∪ B\') = 1 − P(A ∩ B), then independence to get P(B).',
    explain: 'P(A)=0.8; P(A∩B)=1−0.6=0.4; Indep → P(B)=0.4/0.8=0.5; P(A∪B)=0.8+0.5−0.4 = 0.9.',
    ar: 'دي مورجان يجيب التقاطع 0.4 ← الاستقلال يجيب P(B)=0.5 ← الاتحاد = 0.8 + 0.5 − 0.4 = 0.9.',
  },
  {
    id: 'q10', ch: 'ch2', trap: true,
    q: 'In Venn problems, which formula represents "AT MOST ONE of A or B will occur"?',
    options: ['P(A ∪ B)', '1 − P(A ∪ B)', '1 − P(A ∩ B)', 'P(A) − P(A ∩ B)'],
    correct: 2,
    hint: '"At most one" means 0 or 1 — i.e., NOT both!',
    explain: 'At most one = everything EXCEPT both occurring = P((A ∩ B)\') = 1 − P(A ∩ B).',
    ar: 'على الأكثر واحد = يعني مش الاتنين سوا = 1 − P(A ∩ B)!',
  },
  {
    id: 'q11', ch: 'ch2', trap: true,
    q: 'If two events A and B (both with positive probability) are MUTUALLY EXCLUSIVE, then:',
    options: ['P(A ∩ B) = P(A)·P(B)', 'P(A ∩ B) = 0', 'P(A / B) = P(A)', 'P(A ∪ B) = 1'],
    correct: 1,
    hint: 'Mutually exclusive = disjoint circles that cannot happen together.',
    explain: 'Mutually exclusive means A ∩ B = ϕ → P(A ∩ B) = 0. (P(A∩B) = P(A)·P(B) is Independence!)',
    ar: 'الأحداث المتنافية لا تتقاطع أبداً ← P(A ∩ B) = 0.',
  },
  {
    id: 'q12', ch: 'ch2', trap: false,
    q: 'Plants A(30%), B(20%), C(50%) have defect rates 0.02, 0.05, 0.01. An item is GOOD. Probability it came from Plant C?',
    options: ['0.021', '0.500', '0.506', '0.979'],
    correct: 2,
    hint: 'First find P(D) = 0.021 → P(G) = 0.979, then apply Bayes P(C/G) = P(C)·P(G/C) / P(G).',
    explain: 'P(C/G) = (0.5 × 0.99) / 0.979 = 0.495 / 0.979 = 0.5056 ≈ 0.506.',
    ar: 'بقانون باي: مسار المصنع الثالث السليم (0.5×0.99) ÷ كل السليم (0.979) = 0.506.',
  },

  // Ch. 3 Part 1 (4 Qs)
  {
    id: 'q13', ch: 'ch3p1', trap: true,
    q: 'For continuous PDF f(x) = x/8 on 3 < x < 5, what are P(X = 4) and P(2 < X < 3.5)?',
    options: ['0.5 and 0.2031', '0 and 0.2031', '0 and 0.5156', '0.4375 and 0'],
    correct: 1,
    hint: 'Single point in continuous = 0 ALWAYS, and clamp lower limit 2 → 3!',
    explain: 'P(X = 4) = 0 (continuous point!). For P(2 < X < 3.5), clamp 2 to 3: ∫₃^3.5 (x/8)dx = (12.25−9)/16 = 13/64 = 0.2031.',
    ar: 'احتمال نقطة واحدة في المتصل = صفر دائماً! ونقص الحد 2 لـ 3 لأن الدالة صفر بره [3, 5].',
  },
  {
    id: 'q14', ch: 'ch3p1', trap: true,
    q: 'A discrete CDF table has F(x) = 0 (x<0), 0.886 (0≤x<1), 0.997 (1≤x<2), 1 (x≥2). What is P(X = 2)?',
    options: ['0.03', '0.003', '0.997', '1.000'],
    correct: 1,
    hint: 'Subtract the previous cumulative F from 1 — watch the decimal places!',
    explain: 'f(2) = F(2) − F(1) = 1 − 0.997 = 0.003. (Watch out: Revision PDF p. 12 boxed a typo 0.03!)',
    ar: 'اطرح التراكمي السابق من الحالي: 1 − 0.997 = 0.003 (خد بالك المذكرة نسيت صفر وكتبتها 0.03!).',
  },
  {
    id: 'q15', ch: 'ch3p1', trap: true,
    q: 'Given discrete PMF X={−3, −1, 0, 1, 3} with f={0.2, 0.4, 0.1, 0.1, 0.2}, what is P(−1 < X ≤ 1)?',
    options: ['0.2', '0.4', '0.6', '0.8'],
    correct: 0,
    hint: 'Strict −1 < X excludes −1; X ≤ 1 stops at 1 (does NOT include 3!).',
    explain: 'Only X = 0 and X = 1 satisfy −1 < X ≤ 1 → f(0) + f(1) = 0.1 + 0.1 = 0.2. (Revision PDF p. 7 mistakenly added f(3)!)',
    ar: 'القيم بين −1 (غير شامل) و 1 (شامل) هما 0 و 1 فقط ← 0.1 + 0.1 = 0.2.',
  },
  {
    id: 'q16', ch: 'ch3p1', trap: false,
    q: 'If f(x) = 3x^k on 0 ≤ x ≤ 1 is a valid PDF, what is the value of k?',
    options: ['k = 1', 'k = 2', 'k = 3', 'k = 0'],
    correct: 1,
    hint: 'Set ∫₀¹ 3x^k dx = 1 → 3/(k+1) = 1.',
    explain: '∫₀¹ 3x^k dx = 3/(k+1) = 1 → k + 1 = 3 → k = 2 (giving f(x) = 3x²).',
    ar: 'ساوي التكامل بـ 1: 3/(k+1) = 1 ← يبقى k = 2.',
  },

  // Ch. 3 Part 2 (4 Qs)
  {
    id: 'q17', ch: 'ch3p2', trap: true,
    q: 'From 1000 shafts (150 defective), 20 are sampled without replacement. Which model should you use per the course rule?',
    options: ['Exact Hypergeometric only', 'Convert to Binomial (p = 0.15, n = 20) since N > 30', 'Poisson with λ = 150', 'Normal distribution'],
    correct: 1,
    hint: 'Check the course threshold on population size N!',
    explain: 'The course uses a binomial approximation with p = 150/1000 = 0.15. Only 2% is sampled. The exact model is still hypergeometric.',
    ar: 'هنا العينة ٢٪ بس، فبنقرّب بذي الحدين. النموذج الدقيق يفضل فوق الهندسي.',
  },
  {
    id: 'q18', ch: 'ch3p2', trap: true,
    q: '2% of shafts are defective; 100 shafts are selected. Using Poisson approximation (λ = np = 2), what is P(X ≤ 1)?',
    options: ['3e² = 22.17', '3e⁻² = 0.4060', '2e⁻² = 0.2707', '1 − e⁻² = 0.8647'],
    correct: 1,
    hint: 'Don’t forget f(0) AND keep the MINUS sign in e^(−λ)!',
    explain: 'f(0) + f(1) = e⁻²(2⁰/0! + 2¹/1!) = 3e⁻² = 0.4060. (PDF p. 40 accidentally omitted the minus sign!)',
    ar: 'اوعى تنسى f(0) واوعى تنسى السالب في e^(−2)! الناتج = e⁻² + 2e⁻² = 0.4060.',
  },
  {
    id: 'q19', ch: 'ch3p2', trap: false,
    q: 'Customers arrive at a gas pump at an average rate of 6 per hour. What λ do you use for "in ANY TWO HOURS"?',
    options: ['λ = 3', 'λ = 6', 'λ = 12', 'λ = 36'],
    correct: 2,
    hint: 'Scale λ proportionally with time (cross-multiplication)!',
    explain: '6 customers / 1 hr → λ_new = (6 × 2) / 1 = 12 customers per 2 hours.',
    ar: 'اعمل مقص: 6 في الساعة ← يبقى 12 في الساعتين (λ = 12).',
  },
  {
    id: 'q20', ch: 'ch3p2', trap: true,
    q: 'A lot of 10 missiles has 3 defectives; 4 are fired. What is P(at most 3 are defective)?',
    options: ['0.1667', '0.9667', '1.0000', '0.7000'],
    correct: 2,
    hint: 'Can you EVER draw 4 defective missiles when only 3 exist in the whole lot?!',
    explain: 'Since Np = 3 < 4, drawing 4 defectives is impossible (f(4) = 0), so P(X ≤ 3) = 1!',
    ar: 'المخزن فيه 3 صواريخ بايظة فقط، فمستحيل تسحب 4 بايظين ← احتمال على الأكثر 3 بايظين = 1 (حدث مؤكد)!',
  },

  // Ch. 3 Part 3 Normal (4 Qs)
  {
    id: 'q21', ch: 'ch3p3', trap: false,
    q: 'Using the positive left-tail Z-table (Φ(1.25) = 0.8944), what is P(Z ≤ −1.25)?',
    options: ['0.8944', '0.1056', '0.3944', '−0.8944'],
    correct: 1,
    hint: 'Mirror negative left tail → positive right tail = 1 − Φ(1.25).',
    explain: 'By symmetry, P(Z ≤ −1.25) = P(Z ≥ 1.25) = 1 − 0.8944 = 0.1056.',
    ar: 'بالمراية: شمال −1.25 هي نفسها يمين +1.25 = 1 − 0.8944 = 0.1056.',
  },
  {
    id: 'q22', ch: 'ch3p3', trap: false,
    q: 'Using Φ(1.00) = 0.8413 and Φ(1.50) = 0.9332, what is P(−1.00 ≤ Z ≤ 1.50)?',
    options: ['0.0919', '0.7745', '0.9332', '1.7745'],
    correct: 1,
    hint: 'Straddling zero: Φ(a) + Φ(b) − 1.',
    explain: 'P(−1 ≤ Z ≤ 1.5) = (0.8413 − 0.5) + (0.9332 − 0.5) = 0.8413 + 0.9332 − 1 = 0.7745.',
    ar: 'لما الفترة تعدي على الصفر: Φ(1) + Φ(1.5) − 1 = 0.8413 + 0.9332 − 1 = 0.7745.',
  },
  {
    id: 'q23', ch: 'ch3p3', trap: true,
    q: 'Inverse Normal (Rev Q13c): If P(Z > z₀) = 0.10, what is the closest Z-table value for z₀?',
    options: ['1.28', '1.64', '0.25', '−1.28'],
    correct: 0,
    hint: 'Right tail 0.10 → Left tail P(Z < z₀) = 0.9000. Search inside table for 0.9000!',
    explain: 'P(Z < z₀) = 1 − 0.10 = 0.9000. In the Z-table, Φ(1.28) = 0.8997 (closest to 0.9000; 1.30 gives 0.9032).',
    ar: 'المساحة على اليمين 0.1 ← يبقى على الشمال 0.9000. جوه الجدول أقرب رقم هو 0.8997 عند z₀ = 1.28.',
  },
  {
    id: 'q24', ch: 'ch3p3', trap: false,
    q: 'Motor lifetimes follow Normal with μ = 10, σ = 2. What is P(X < 13)? (Φ(1.50) = 0.9332)',
    options: ['0.0668', '0.9332', '0.6915', '0.8413'],
    correct: 1,
    hint: 'Standardize first: Z = (X − μ) / σ.',
    explain: 'Z = (13 − 10) / 2 = 1.50 → P(Z < 1.50) = Φ(1.50) = 0.9332.',
    ar: 'حوّل لـ Z: (13−10)/2 = 1.5 ← من الجدول مباشرة 0.9332.',
  },
];

// Infinite Number-Randomized Practice Problem Generator (10 problem types)
function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function pick(arr) { return arr[randInt(0, arr.length - 1)]; }

export function generateFreshProblem(topic = 'any') {
  const pool = topic === 'any'
    ? ['raw_stats', 'counting', 'bayes', 'pmf_k', 'pdf_clamp', 'hyper', 'binom', 'poisson', 'normal_fwd', 'normal_inv']
    : [topic];
  const kind = pick(pool);

  if (kind === 'raw_stats') {
    const arr = Array.from({ length: 7 }, () => randInt(2, 18));
    const sorted = [...arr].sort((a, b) => a - b);
    const range = sorted[6] - sorted[0];
    const median = sorted[3];
    const mean = arr.reduce((s, v) => s + v, 0) / 7;
    return {
      fields: [['Range',range,0],['Median',median,0],['Mean',mean,3]],
      tag: 'Ch. 1 · Raw data',
      prompt: `For the sample dataset { ${arr.join(', ')} }, find the <strong>Range</strong>, <strong>Median</strong>, and <strong>Mean</strong>.`,
      hint1: 'Sort the 7 numbers in ascending order first! Range = max − min; Median = 4th sorted value.',
      hint2: `Sorted: { ${sorted.join(', ')} }. Sum = ${arr.reduce((s, v) => s + v, 0)}, n = 7.`,
      solution: `Range = ${sorted[6]} − ${sorted[0]} = <strong>${range}</strong> &bull; Median = <strong>${median}</strong> &bull; Mean = ${arr.reduce((s, v) => s + v, 0)}/7 = <strong>${fmt(mean, 3)}</strong>.`,
      ar: 'رتّب تصاعدياً الأول، وبعدها Range = الكبير − الصغير، والـ Median هو الرقم الرابع في النص.',
    };
  }

  if (kind === 'counting') {
    const n = randInt(7, 10), r = randInt(3, 5);
    const isPerm = Math.random() < 0.5;
    const ans = isPerm ? nPr(n, r) : nCr(n, r);
    return {
      fields: [['Ways',ans,0]],
      tag: 'Ch. 2 · Counting',
      prompt: isPerm
        ? `How many ways can we select <strong>${r}</strong> books from <strong>${n}</strong> distinct books and <strong>arrange</strong> them on a shelf?`
        : `How many ways can we select a <strong>committee</strong> of <strong>${r}</strong> engineers from <strong>${n}</strong> engineers?`,
      hint1: isPerm ? 'Keyword "arrange" → order matters → Permutation nPr!' : 'Keyword "committee" → order does NOT matter → Combination nCr!',
      hint2: isPerm ? `Formula: ${n}P${r} = ${n}! / (${n}−${r})! (Casio: ${n} SHIFT × ${r})` : `Formula: ${n}C${r} = ${n}! / (${r}!(${n}−${r})!) (Casio: ${n} SHIFT ÷ ${r})`,
      solution: `<strong>${ans.toLocaleString()} ways</strong>.`,
      ar: isPerm ? 'كلمة arrange معناها الترتيب مهم ← تباديل nPr.' : 'كلمة committee (لجنة) بدون ترتيب ← توافيق nCr.',
    };
  }

  if (kind === 'bayes') {
    const pA = pick([0.2, 0.3, 0.4]), pB = pick([0.2, 0.3]);
    const pC = +(1 - pA - pB).toFixed(2);
    const dA = pick([0.02, 0.03, 0.04]), dB = pick([0.04, 0.05]), dC = pick([0.01, 0.02]);
    const pD = pA * dA + pB * dB + pC * dC;
    const pG = 1 - pD;
    const pCG = (pC * (1 - dC)) / pG;
    return {
      fields: [['P(defective)',pD],['P(C | good)',pCG]],
      tag: 'Ch. 2 · Bayes Tree',
      prompt: `Three plants A, B, C produce <strong>${Math.round(pA * 100)}%, ${Math.round(pB * 100)}%, ${Math.round(pC * 100)}%</strong> of items with defective rates <strong>${dA}, ${dB}, ${dC}</strong>. Find P(Defective) and P(Plant C | Good).`,
      hint1: 'Draw the 3-branch tree: multiply along each path and sum to get P(D), then P(Good) = 1 − P(D).',
      hint2: `P(D) = ${pA}(${dA}) + ${pB}(${dB}) + ${pC}(${dC}) = ${fmt(pD, 4)} → P(Good) = ${fmt(pG, 4)}. Now apply Bayes!`,
      solution: `P(D) = <strong>${fmt(pD, 4)}</strong> &bull; P(Good) = <strong>${fmt(pG, 4)}</strong> &bull; P(C / Good) = (${pC} × ${fmt(1 - dC, 2)}) / ${fmt(pG, 4)} = <strong>${fmt(pCG, 4)}</strong>.`,
      ar: 'احسب P(D) من الشجرة ثم P(Good) = 1 − P(D)، واقسم مسار المصنع C السليم على P(Good).',
    };
  }

  if (kind === 'pmf_k') {
    const m = pick([3, 4, 5]);
    const sumNum = (m * (m + 1)) / 2;
    const mu = (m * (m + 1) * (2 * m + 1)) / (6 * sumNum);
    return {
      fields: [['k',sumNum,0],['Mean',mu]],
      tag: 'Ch. 3 Part 1 · Discrete PMF',
      prompt: `Given discrete PMF <strong>f(x) = x / k</strong> for x = 1, 2, …, ${m}, find constant <strong>k</strong> and the mean <strong>μ = E(X)</strong>.`,
      hint1: 'Condition 2 of a PMF: ∑ f(x) = 1 → sum 1/k + 2/k + … + m/k = 1.',
      hint2: `(1 + 2 + … + ${m}) / k = ${sumNum} / k = 1 → k = ${sumNum}. Then μ = ∑ x · (x / ${sumNum}).`,
      solution: `k = <strong>${sumNum}</strong> &bull; μ = ∑ x² / ${sumNum} = <strong>${fmt(mu, 4)}</strong>.`,
      ar: 'ساوي مجموع الاحتمالات بـ 1 تطلعلك k، وبعدها عوض واحسب المتوسط ∑ x·f(x).',
    };
  }

  if (kind === 'pdf_clamp') {
    const a = pick([2, 3]), b = a + 2;
    const norm = (b * b - a * a) / 2; // integral of x from a to b
    const cut = a + 1;
    const pInside = (cut * cut - a * a) / (2 * norm);
    return {
      fields: [[`P(X = ${cut})`,0],['Interval probability',pInside]],
      tag: 'Ch. 3 Part 1 · Continuous PDF',
      prompt: `Given valid PDF <strong>f(x) = x / ${norm}</strong> on <strong>${a} &lt; x &lt; ${b}</strong>, find <strong>P(X = ${cut})</strong> and <strong>P(${a - 1} &lt; X &lt; ${cut})</strong>.`,
      hint1: 'Single point in continuous = 0 ALWAYS! And clamp the out-of-domain lower bound to a = ' + a + '!',
      hint2: `Clamp [${a - 1}, ${cut}] → [${a}, ${cut}]. Integrate ∫ x/${norm} dx = [x² / ${2 * norm}] from ${a} to ${cut}.`,
      solution: `P(X = ${cut}) = <strong>0</strong> &bull; P(${a - 1} &lt; X &lt; ${cut}) = (${cut * cut} − ${a * a}) / ${2 * norm} = <strong>${fmt(pInside, 4)}</strong>.`,
      ar: 'نقطة واحدة = صفر! وقص الحد السفلي عند بداية الفترة ' + a + ' قبل التكامل.',
    };
  }

  if (kind === 'hyper') {
    const N = pick([12, 15, 18, 20]), Np = randInt(4, 6), n = pick([3, 4]);
    const p0 = hypergeomPMF(0, N, Np, n);
    const p1 = hypergeomPMF(1, N, Np, n);
    const pGe2 = 1 - p0 - p1;
    return {
      fields: [['P(none)',p0],['P(at least 2)',pGe2]],
      tag: 'Ch. 3 Part 2 · Hypergeometric',
      prompt: `A lot of <strong>${N}</strong> parts contains <strong>${Np}</strong> defectives. A sample of <strong>${n}</strong> is drawn without replacement. Find <strong>P(none defective)</strong> and <strong>P(at least 2 defective)</strong>.`,
      hint1: 'All counts + without replacement → Hypergeometric! f(x) = (NpCx · NqC(n−x)) / NCn.',
      hint2: `N=${N}, Np=${Np}, Nq=${N - Np}, n=${n}. Use complement: P(X ≥ 2) = 1 − [f(0) + f(1)].`,
      solution: `f(0) = <strong>${fmt(p0, 4)}</strong> &bull; f(1) = ${fmt(p1, 4)} &bull; P(X ≥ 2) = 1 − (${fmt(p0, 4)} + ${fmt(p1, 4)}) = <strong>${fmt(pGe2, 4)}</strong>.`,
      ar: 'أعداد بدون إرجاع ← Hypergeometric! وعلى الأقل 2 = 1 − [f(0) + f(1)].',
    };
  }

  if (kind === 'binom') {
    const n = pick([4, 5, 6]), p = pick([0.2, 0.25, 0.3, 0.4]);
    const q = +(1 - p).toFixed(2);
    const pGe2 = 1 - binomialPMF(0, n, p) - binomialPMF(1, n, p);
    return {
      fields: [['P(at least 2)',pGe2],['Expected hits',n*p]],
      tag: 'Ch. 3 Part 2 · Binomial',
      prompt: `The probability of hitting a target on a single shot is <strong>${p}</strong>. In <strong>${n}</strong> independent shots, find <strong>P(at least 2 hits)</strong> and the expected hits <strong>μ</strong>.`,
      hint1: 'Constant probability p with independent trials → Binomial! Use complement 1 − [f(0) + f(1)].',
      hint2: `f(0) = (${q})^${n} = ${fmt(binomialPMF(0, n, p), 4)}, f(1) = ${n}(${p})(${q})^${n - 1} = ${fmt(binomialPMF(1, n, p), 4)}.`,
      solution: `P(X ≥ 2) = 1 − (${fmt(binomialPMF(0, n, p), 4)} + ${fmt(binomialPMF(1, n, p), 4)}) = <strong>${fmt(pGe2, 4)}</strong> &bull; μ = np = <strong>${fmt(n * p, 2)}</strong>.`,
      ar: 'نسبة ثابتة مع استقلالية ← Binomial! احسب المكملة 1 − [f(0) + f(1)] والمتوسط np.',
    };
  }

  if (kind === 'poisson') {
    const rate = pick([2, 3, 4, 5]), hrs = pick([1, 2]);
    const lam = rate * hrs;
    const k = pick([2, 3]);
    const ans = poissonPMF(k, lam);
    return {
      fields: [['Probability',ans]],
      tag: 'Ch. 3 Part 2 · Poisson',
      prompt: `Cars arrive at a toll booth according to a Poisson process at a rate of <strong>${rate} per hour</strong>. Find the probability of exactly <strong>${k}</strong> cars arriving in <strong>${hrs} hour(s)</strong>.`,
      hint1: 'Rate per hour → Poisson! Check if time changed and scale λ via cross-multiplication.',
      hint2: `λ = ${rate} × ${hrs} = ${lam}. Formula: f(${k}) = e^(−${lam}) · ${lam}^${k} / ${k}!`,
      solution: `f(${k}) = e<sup>&minus;${lam}</sup> &middot; ${lam}<sup>${k}</sup> / ${k}! = <strong>${fmt(ans, 4)}</strong>.`,
      ar: hrs > 1 ? `الوقت بقى ${hrs} ساعات ← نضرب المعدل في ${hrs} تبقى λ = ${lam} ونعوض في قانون بواسون بالسالب.` : `معدل في الساعة ← بواسون مباشر بـ λ = ${lam} واوعى تنسى السالب في الأس.`,
    };
  }

  if (kind === 'normal_fwd') {
    const mu = pick([10, 20, 50, 100]), sig = pick([2, 4, 5, 10]);
    const zSteps = pick([-1.5, -1.0, -0.5, 0.5, 1.0, 1.5, 2.0]);
    const xVal = mu + zSteps * sig;
    const isGt = Math.random() < 0.5;
    const az = Math.abs(zSteps);
    const phi = zTableLookup(az);
    const ans = isGt ? (zSteps >= 0 ? 1 - phi : phi) : (zSteps >= 0 ? phi : 1 - phi);
    return {
      fields: [['Probability',ans]],
      tag: 'Ch. 3 Part 3 · Normal (Forward)',
      prompt: `Measurements follow a normal distribution with <strong>μ = ${mu}</strong>, <strong>σ = ${sig}</strong>. Find <strong>P(X ${isGt ? '>' : '<'} ${xVal})</strong>.`,
      hint1: 'Standardize first: Z = (X − μ) / σ, then apply positive left-tail Z-table + mirror rule.',
      hint2: `Z = (${xVal} − ${mu}) / ${sig} = ${zSteps.toFixed(2)}. Table Φ(${az.toFixed(2)}) = ${phi.toFixed(4)}.`,
      solution: `P(Z ${isGt ? '>' : '<'} ${zSteps.toFixed(2)}) = <strong>${ans.toFixed(4)}</strong>.`,
      ar: `حوّل X لـ Z = ${zSteps.toFixed(2)}، ثم استخدم جدول المساحة على الشمال + المراية.`,
    };
  }

  // normal_inv
  const rightArea = pick([0.04, 0.10, 0.15, 0.20, 0.25]);
  const leftArea = +(1 - rightArea).toFixed(4);
  const hit = zTableInverseClosest(leftArea);
  return {
    fields: [['Z score',hit.z,2]],
    tag: 'Ch. 3 Part 3 · Normal (Inverse)',
    prompt: `Find <strong>z₀</strong> such that <strong>P(Z &gt; z₀) = ${rightArea.toFixed(2)}</strong> using the positive left-tail Z-table.`,
    hint1: 'Convert right tail to left tail first: P(Z < z₀) = 1 − right tail!',
    hint2: `P(Z < z₀) = 1 − ${rightArea.toFixed(2)} = ${leftArea.toFixed(4)}. Search inside the Z-table body for ${leftArea.toFixed(4)}.`,
    solution: `Closest Z-table entry is ${hit.tableVal.toFixed(4)} at <strong>z₀ = ${hit.zStr}</strong>.`,
    ar: `حوّل المساحة اللي على اليمين لمساحة على الشمال (1 − ${rightArea.toFixed(2)} = ${leftArea.toFixed(4)}) ودوّر عليها جوه الجدول!`,
  };
}
