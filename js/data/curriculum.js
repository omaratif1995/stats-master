// Complete curriculum modules, formula decision map, Casio shortcuts, and PDF errata

export const MODULES = [
  {
    id: 'm1',
    num: 1,
    chapter: 'Ch. 1 · Part 1',
    title: 'Data Types & Ungrouped Statistics',
    arTitle: 'أنواع البيانات والإحصاء للبيانات غير المبوبة',
    summary: 'Population vs. Sample, Qualitative vs. Quantitative, Bar & Pie angles, Frequency invariants, Central Tendency & Dispersion + Casio 1-VAR.',
    labId: null,
    sections: [
      {
        heading: '1. Data Classification Tree',
        ar: 'قبل ما تعمل أي جدول لازم تحدد نوع البيانات: <strong>وصفية (Qualitative)</strong> زي الألوان والتقديرات، ولا <strong>كمية (Quantitative)</strong> أرقام — والأرقام نوعين: <strong>Ungrouped</strong> (أرقام قليلة ومكررة كتير) و <strong>Grouped</strong> (أرقام كتيرة ومختلفة بنقسمها فترات).',
        html: `
          <div class="grid-2 mt-8">
            <div class="callout">
              <strong>Qualitative (بيانات وصفية)</strong> — words/attributes<br/>
              &bull; <strong>Ordinal</strong> (can be ordered): grades (A+, A, B+, Good, Very Good)<br/>
              &bull; <strong>Non-ordinal</strong> (any row order is valid!): colors, car brands, engineering disciplines<br/>
              &bull; <strong>Charts:</strong> Bar diagram (separated bars) &amp; Pie diagram (&theta; = f/N &times; 360&deg;)
            </div>
            <div class="callout ok">
              <strong>Quantitative (بيانات كمية)</strong> — numbers (always sort ascending!)<br/>
              &bull; <strong>Discrete:</strong> separate countable values, such as counts<br/>
              &bull; <strong>Continuous:</strong> intervals (1 &lt; x &lt; 3)<br/>
              &bull; <strong>Population size = N</strong> (all elements) vs. <strong>Sample size = n</strong> (tested subset)
            </div>
          </div>
        `,
      },
      {
        heading: '2. Frequency Table 5 Invariants (Always Check!)',
        ar: 'دول 5 علامات أمان تتأكد بيهم إن جدولك صح 100% في الامتحان: مجموع f يساوي n، مجموع fr يساوي 1، مجموع النسب 100%، وآخر خانة في التراكمي F تساوي n.',
        html: `
          <div class="grid-4 mt-8">
            <div class="kpi"><div class="kpi-lbl">&sum; f</div><div class="kpi-val">= n</div></div>
            <div class="kpi teal"><div class="kpi-lbl">&sum; f<sub>r</sub></div><div class="kpi-val">= 1</div></div>
            <div class="kpi green"><div class="kpi-lbl">&sum; %f</div><div class="kpi-val">= 100%</div></div>
            <div class="kpi amber"><div class="kpi-lbl">Last F<sub>cum</sub></div><div class="kpi-val">= n (F<sub>r</sub>=1)</div></div>
          </div>
          <div class="eq-box mt-12">
            <span class="eq-label">Pie Angle</span>
            <span class="eq-math">&theta; = (<span class="frac"><span class="num">f</span><span class="den">N</span></span>) &times; 360&deg;</span>
            <span class="eq-note">Sum of all sector angles = 360&deg;</span>
          </div>
        `,
      },
      {
        heading: '3. Central Tendency & Variability (Ungrouped)',
        ar: 'القيمة الكبيرة جدًا ممكن ترفع المتوسط من غير ما تغيّر الوسيط أو المنوال. لو العدد زوجي خد متوسط القيمتين اللي في النص بعد الترتيب.',
        html: `
          <div class="eq-box"><span class="eq-label">Mean</span><span class="eq-math">x&#772; = <span class="frac"><span class="num">&sum; fx</span><span class="den">n</span></span></span><span class="eq-note">Raw list: &sum;x / n (never average distinct x without f!)</span></div>
          <div class="eq-box"><span class="eq-label">Mode</span><span class="eq-math">x&#770; = x with highest f</span><span class="eq-note">Unimodal / Bimodal / Multimodal / No unique mode if frequencies tie</span></div>
          <div class="eq-box"><span class="eq-label">Median</span><span class="eq-math">Middle value after sorting</span><span class="eq-note">For even n, average positions n/2 and n/2 + 1. Use cumulative counts to locate each position.</span></div>
          <div class="eq-box"><span class="eq-label">Variance</span><span class="eq-math">s&sup2; = <span class="frac"><span class="num">&sum; f(x &minus; x&#772;)&sup2;</span><span class="den">n &minus; 1</span></span></span><span class="eq-note">Sample variance ALWAYS divides by (n &minus; 1)!</span></div>
          <div class="eq-box"><span class="eq-label">SD &amp; CV &amp; MD</span><span class="eq-math">s = &radic;s&sup2; &nbsp;|&nbsp; C<sub>v</sub> = (s / x&#772;)&times;100% &nbsp;|&nbsp; MD = &sum;f|x &minus; x&#772;| / n</span><span class="eq-note">Use CV for positive means on scales with a meaningful zero. MD averages absolute distances from the mean.</span></div>
          <div class="casio-card">
            <div class="casio-title">🧮 Casio fx-991ES / fx-570ES Instant Mean &amp; SD Shortcut (PDF Ch. 1 &amp; Rev Q4)</div>
            <div class="casio-seq">
              <span class="ckey">MODE</span><span class="casio-arrow">&rarr;</span>
              <span class="ckey">3: STAT</span><span class="casio-arrow">&rarr;</span>
              <span class="ckey">1: 1-VAR</span><span class="casio-arrow">&rarr;</span>
              <span class="ckey">Enter x + =</span><span class="casio-arrow">&rarr;</span>
              <span class="ckey">AC</span><span class="casio-arrow">&rarr;</span>
              <span class="ckey shift">SHIFT</span>+<span class="ckey">1</span><span class="casio-arrow">&rarr;</span>
              <span class="ckey">4: Var</span><span class="casio-arrow">&rarr;</span>
              <span class="ckey good">2: x&#772;</span> &amp; <span class="ckey good">4: sx</span>
            </div>
            <div class="casio-note"><strong>TRAP:</strong> Always choose <strong>4: sx</strong> (sample SD, divides by n&minus;1), NEVER 3: &sigma;x! Square sx to get Variance s&sup2;.</div>
          </div>
        `,
      },
    ],
  },
  {
    id: 'm2',
    num: 2,
    chapter: 'Ch. 1 · Part 2',
    title: 'Grouped Data, Histogram, Ogive & Coding Method',
    arTitle: 'البيانات المبوبة: الفئات، الهيستوجرام، الأوجيف والطريقة المختصرة',
    summary: 'Sturges Law (memorize!), Class Boundaries (LB/UB), Histogram X-crossing Mode, Less/More Ogive Median, and Short/Coding Method shortcuts.',
    labId: 'grouped',
    sections: [
      {
        heading: '1. Building Classes in 3 Strict Steps',
        ar: 'قانون ستيرجس <strong>حفظ</strong>! وفي خطوة 2 وخطوة 3 لازم دايماً نقرب <strong>بالزيادة (Round UP)</strong> حتى لو طلع 5.1 نقربه لـ 6 علشان أكبر رقم يدخل جوه آخر فئة.',
        html: `
          <div class="eq-box"><span class="eq-label">Step 1 · Range</span><span class="eq-math">R = x<sub>max</sub> &minus; x<sub>min</sub></span><span class="eq-note">e.g., 20.9 &minus; 19.3 = 1.6</span></div>
          <div class="eq-box"><span class="eq-label">Step 2 · Classes (حفظ!)</span><span class="eq-math">k = 1 + 3.3 log<sub>10</sub>(n)</span><span class="eq-note"><strong>ALWAYS round UP</strong> (5.29 &rarr; 6)</span></div>
          <div class="eq-box"><span class="eq-label">Step 3 · Width</span><span class="eq-math">C = R / k</span><span class="eq-note"><strong>ALWAYS round UP</strong> to data decimal precision (0.266 &rarr; 0.3)</span></div>
          <div class="callout trap">
            <strong>Class Boundaries (LB &amp; UB) vs Limits (LL &amp; UL):</strong><br/>
            &bull; Integer data (gap 1): <span class="mono">LB = LL &minus; 0.5</span>, <span class="mono">UB = UL + 0.5</span> (e.g., 51&ndash;60 &rarr; LB = 50.5)<br/>
            &bull; Tenths data (gap 0.1): <span class="mono">LB = LL &minus; 0.05</span>, <span class="mono">UB = UL + 0.05</span> (e.g., 19.9&ndash;20.1 &rarr; LB = 19.85)<br/>
            &bull; <strong>Midpoint:</strong> <span class="mono">x = (LL + UL) / 2</span> &nbsp;|&nbsp; Every class's LB equals the previous class's UB!
          </div>
        `,
      },
      {
        heading: '2. Analytical Mode, Median & Short (Coding) Method',
        ar: 'في الـ Short Method حط <strong>d = 0</strong> قدام فئة الوسيط (x₀)، لفوق (&minus;1, &minus;2) ولتحت (+1, +2). اوعى تنسى الـ <strong>c²</strong> بره قوس التباين، واوعى تختصر الـ n من البسط والمقام!',
        html: `
          <div class="eq-box"><span class="eq-label">Mode</span><span class="eq-math">x&#770; = L<sub>mode</sub> + C &middot; <span class="frac"><span class="num">&Delta;<sub>1</sub></span><span class="den">&Delta;<sub>1</sub> + &Delta;<sub>2</sub></span></span></span><span class="eq-note">L<sub>mode</sub> = LB of tallest bar; &Delta;<sub>1</sub> = f<sub>m</sub>&minus;f<sub>prev</sub>, &Delta;<sub>2</sub> = f<sub>m</sub>&minus;f<sub>next</sub></span></div>
          <div class="eq-box"><span class="eq-label">Median</span><span class="eq-math">x&#771; = L<sub>med</sub> + C &middot; <span class="frac"><span class="num">n/2 &minus; F<sub>med&minus;1</sub></span><span class="den">f<sub>med</sub></span></span></span><span class="eq-note">Median class: first F &ge; n/2; F<sub>med&minus;1</sub> = previous row F</span></div>
          <div class="eq-box"><span class="eq-label">Short Mean</span><span class="eq-math">x&#772; = x<sub>0</sub> + C &middot; (<span class="frac"><span class="num">&sum;fd</span><span class="den">n</span></span>)</span><span class="eq-note">Exact match with Long Method &sum;fx / n</span></div>
          <div class="eq-box"><span class="eq-label">Short Variance</span><span class="eq-math">s&sup2; = C&sup2; &middot; [ <span class="frac"><span class="num">&sum;fd&sup2;</span><span class="den">n&minus;1</span></span> &minus; <span class="frac"><span class="num">(&sum;fd)&sup2;</span><span class="den">n(n&minus;1)</span></span> ]</span><span class="eq-note">Equivalently C&sup2; &middot; (n&sum;fd&sup2; &minus; (&sum;fd)&sup2;) / (n(n&minus;1))</span></div>
          <div class="callout ok">
            <strong>Graphing Rules on Exam:</strong> Draw Histogram &amp; Polygon <strong>to scale with ruler &amp; pencil</strong> (Polygon needs <strong>2 extra zero anchors</strong> at x<sub>1</sub>&minus;C and x<sub>k</sub>+C). Draw Ogives <strong>smoothly by hand</strong> against LB (+ final UB) — Less-than rises 0 &rarr; n, More-than falls n &rarr; 0, crossing at <strong>y = n/2</strong>!
          </div>
        `,
      },
    ],
  },
  {
    id: 'm3',
    num: 3,
    chapter: 'Ch. 2 · Parts 1 & 2',
    title: 'Sets, Counting (nPr / nCr), Venn & Bayes Trees',
    arTitle: 'المجموعات، طرق العد (التباديل والتوافيق)، الاحتمالات وقانون باي',
    summary: '5 counting rules, keyword-to-formula translation, De Morgan laws, Independence vs. Mutually Exclusive, Conditional Probability, Trees & Bayes.',
    labId: 'venn',
    sections: [
      {
        heading: '1. The 5 Counting Methods (Sample Space Size)',
        ar: 'من الآخر في طرق العد: لو أعداد لكل نوع &larr; <strong>ضرب</strong>. لو فيه أدوار مختلفة (الترتيب مهم) &larr; <strong>تباديل nPr</strong>. لو كلمة <strong>committee (لجنة)</strong> بدون ترتيب &larr; <strong>توافيق nCr</strong>. اضرب عدد الاختيارات المتتالية واجمع الحالات المنفصلة.',
        html: `
          <div class="grid-3 mt-8">
            <div class="callout"><strong>1. Multiplication</strong><br/><span class="mono">N = n₁ &times; n₂ &times; n₃</span><br/>Given counts for each category (e.g. 4&times;5&times;2 = 40).</div>
            <div class="callout trap"><strong>2. Permutation (<sup>n</sup>P<sub>r</sub>)</strong><br/><span class="mono">n! / (n&minus;r)!</span><br/>Order matters! Swapping two roles changes the result.</div>
            <div class="callout ok"><strong>3. Combination (<sup>n</sup>C<sub>r</sub>)</strong><br/><span class="mono">n! / (r!(n&minus;r)!)</span><br/>No order! Keyword: <strong>committee</strong>.</div>
          </div>
          <div class="casio-card">
            <div class="casio-title">🧮 Casio Keys for Counting (Ch. 2 Part 1 pp. 11, 14)</div>
            <div class="casio-seq">
              <span class="ckey">n</span><span class="casio-arrow">&rarr;</span><span class="ckey shift">SHIFT</span><span class="casio-arrow">&rarr;</span><span class="ckey good">&times; (nPr)</span><span class="casio-arrow">&rarr;</span><span class="ckey">r</span>
              &nbsp;&nbsp;|&nbsp;&nbsp;
              <span class="ckey">n</span><span class="casio-arrow">&rarr;</span><span class="ckey shift">SHIFT</span><span class="casio-arrow">&rarr;</span><span class="ckey good">&divide; (nCr)</span><span class="casio-arrow">&rarr;</span><span class="ckey">r</span>
            </div>
            <div class="casio-note">Plus Tree Diagram (small branching experiments, e.g., Coin then Coin/Die = 8) &amp; Lattice Grid (2 stages, e.g., Coin &times; Die = 12).</div>
          </div>
        `,
      },
      {
        heading: '2. Essential Probability Rules & Exam Trap Distinction',
        ar: 'احذر الخلط بين الاثنين دول: <strong>المتنافية (Mutually Exclusive)</strong> معناها التقاطع = 0. إنما <strong>المستقلة (Independent)</strong> معناها التقاطع = حاصل الضرب P(A)&times;P(B) ومن أمثلتها السحب العشوائي مع الإرجاع.',
        html: `
          <div class="eq-box"><span class="eq-label">Addition</span><span class="eq-math">P(A &cup; B) = P(A) + P(B) &minus; P(A &cap; B)</span><span class="eq-note">Mutually exclusive: P(A&cap;B) = 0</span></div>
          <div class="eq-box"><span class="eq-label">De Morgan</span><span class="eq-math">P(A' &cap; B') = 1 &minus; P(A &cup; B) &nbsp;|&nbsp; P(A' &cup; B') = 1 &minus; P(A &cap; B)</span><span class="eq-note">Prime enters bracket &rarr; flip &cap; &harr; &cup;</span></div>
          <div class="eq-box"><span class="eq-label">Conditional</span><span class="eq-math">P(A / B) = <span class="frac"><span class="num">P(A &cap; B)</span><span class="den">P(B)</span></span></span><span class="eq-note">The condition must have P(B) &gt; 0. P(A / B) also means P(A | B).</span></div>
          <div class="eq-box"><span class="eq-label">Independent</span><span class="eq-math">P(A &cap; B) = P(A) &middot; P(B) &nbsp;&hArr;&nbsp; P(A / B) = P(A)</span><span class="eq-note">With replacement</span></div>
          <div class="eq-box"><span class="eq-label">Bayes' Rule</span><span class="eq-math">P(A / B) = <span class="frac"><span class="num">P(A) &middot; P(B / A)</span><span class="den">P(B)</span></span></span><span class="eq-note">Use with Tree Diagram &amp; Total Probability</span></div>
        `,
      },
    ],
  },
  {
    id: 'm4',
    num: 4,
    chapter: 'Ch. 3 · Part 1',
    title: 'General Probability Distributions: PMF vs. PDF',
    arTitle: 'التوزيعات الاحتمالية العامة: المنفصل (PMF) والمتصل (PDF)',
    summary: 'Validity checks, finding constant k, Mean/Variance/SD, Discrete vs. Continuous inequality traps, CDF→PMF zig-zag, and domain clamping.',
    labId: 'pmfpdf',
    sections: [
      {
        heading: '1. Side-by-Side Comparison: Discrete PMF vs. Continuous PDF',
        ar: 'أول ما تبص على المسألة: لو قيم X أرقام صحيحة (1,2,3,4) تبقى <strong>PMF</strong> (جدول وجمع). لو قيم X فترة (a &lt; x &lt; b) تبقى <strong>PDF</strong> (تكامل). لو الشرط مش متحقق <strong>اقف فوراً ومتحسبش أي خواص</strong>!',
        html: `
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Property</th><th>Discrete (PMF)</th><th>Continuous (PDF)</th></tr></thead>
              <tbody>
                <tr><td><strong>Values of X</strong></td><td>Separate points (e.g. 1, 2, 3, 4)</td><td>Interval (e.g. 1 &le; x &le; 4)</td></tr>
                <tr><td><strong>Condition(s)</strong></td><td><span class="mono">0 &le; f(x) &le; 1</span> AND <span class="mono">&sum; f(x) = 1</span></td><td><span class="mono">&int;<sub>a</sub><sup>b</sup> f(x) dx = 1</span> (and f(x) &ge; 0)</td></tr>
                <tr><td><strong>Mean &mu; = E(X)</strong></td><td><span class="mono">&sum; x f(x)</span></td><td><span class="mono">&int;<sub>a</sub><sup>b</sup> x f(x) dx</span></td></tr>
                <tr><td><strong>Variance &sigma;&sup2;</strong></td><td><span class="mono">&sum; x&sup2; f(x) &minus; &mu;&sup2;</span></td><td><span class="mono">&int;<sub>a</sub><sup>b</sup> x&sup2; f(x) dx &minus; &mu;&sup2;</span></td></tr>
                <tr><td><strong>&lt; vs &le;</strong></td><td><strong>DIFFERENT!</strong> Include/exclude endpoint</td><td><strong>IDENTICAL!</strong> P(X = c) = 0 always!</td></tr>
                <tr><td><strong>Find k</strong></td><td>Set <span class="mono">&sum; f(x) = 1</span>, solve for k, rewrite f(x)</td><td>Set <span class="mono">&int;<sub>a</sub><sup>b</sup> f(x) dx = 1</span>, solve for k, rewrite f(x)</td></tr>
              </tbody>
            </table>
          </div>
          <div class="callout trap mt-8">
            <strong>Exam Traps (Revision Q8–Q10):</strong><br/>
            1) <strong>CDF F(x) &rarr; PMF f(x):</strong> Subtract consecutive cumulative values (<span class="mono">f<sub>i</sub> = F<sub>i</sub> &minus; F<sub>i&minus;1</sub></span>).<br/>
            2) <strong>Continuous Single Point (حفظ!):</strong> <span class="mono">P(X = c) = 0</span> ALWAYS!<br/>
            3) <strong>Domain Clamping:</strong> If <span class="mono">3 &lt; x &lt; 5</span> and question asks <span class="mono">P(2 &lt; X &lt; 3.5)</span>, clamp lower limit to <strong>3</strong>!
          </div>
        `,
      },
    ],
  },
  {
    id: 'm5',
    num: 5,
    chapter: 'Ch. 3 · Part 2',
    title: 'Hypergeometric, Binomial & Poisson Distributions',
    arTitle: 'التوزيعات المنفصلة الخاصة: فوق الهندسي، ذو الحدين وبواسون',
    summary: '3-way instant recognition map, exact tree-diagram PMFs, approximations (N>30 and small p), rate scaling, swapped-category (n−X) algebra.',
    labId: 'discrete',
    sections: [
      {
        heading: '1. Instant 3-Way Recognition Map & Approximation Bridges',
        ar: 'إزاي تفرّق بينهم في ثانية؟ <strong>أعداد بدون إرجاع</strong> &larr; Hypergeometric (المذكرة بتستخدم تقريب ذي الحدين لو N أكبر من ٣٠، ودقته بتعتمد على نسبة العينة). <strong>نسب / احتمالات مع إرجاع</strong> &larr; Binomial (ولو n كبير و p صغير جداً حوّلها Poisson!). <strong>معدلات في الساعة أو الصفحة</strong> &larr; Poisson (واعمل مقص لو الفترة اتغيرت!).',
        html: `
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Distribution</th><th>Cue in Problem</th><th>PMF f(x)</th><th>Mean &mu;</th><th>Variance &sigma;&sup2;</th></tr></thead>
              <tbody>
                <tr>
                  <td><strong>Hypergeometric</strong><br/><span class="ar-cue">أعداد · بدون إرجاع</span></td>
                  <td>All counts: N, N<sub>p</sub>, n</td>
                  <td class="mono">(<sup>N<sub>p</sub></sup>C<sub>x</sub> &middot; <sup>N<sub>q</sub></sup>C<sub>n&minus;x</sub>) / <sup>N</sup>C<sub>n</sub></td>
                  <td class="mono">n &middot; (N<sub>p</sub>/N)</td>
                  <td class="mono">npq &middot; (N&minus;n)/(N&minus;1)</td>
                </tr>
                <tr>
                  <td><strong>Binomial</strong><br/><span class="ar-cue">نسب · مع إرجاع</span></td>
                  <td>% / prob p, or fair coin (p=0.5)</td>
                  <td class="mono"><sup>n</sup>C<sub>x</sub> &middot; p<sup>x</sup> &middot; q<sup>n&minus;x</sup></td>
                  <td class="mono">np</td>
                  <td class="mono">npq</td>
                </tr>
                <tr>
                  <td><strong>Poisson</strong><br/><span class="ar-cue">معدلات / وقت</span></td>
                  <td>Rate &lambda; per hr / page / unit</td>
                  <td class="mono">e<sup>&minus;&lambda;</sup> &lambda;<sup>x</sup> / x!</td>
                  <td class="mono">&lambda;</td>
                  <td class="mono">&lambda;</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="callout erratum mt-8">
            <strong>Watch Out — 2 Critical Rules:</strong><br/>
            1) <strong>Course shortcut (N &gt; 30)</strong> The exact model without replacement is hypergeometric. A binomial approximation is most useful for a small sampling fraction. Use <span class="mono">p = N<sub>p</sub>/N</span>.<br/>
            2) <strong>Bridge 2 (large n, tiny p):</strong> Binomial &rarr; Poisson using <span class="mono">&lambda; = np</span>. <strong>Don't drop the minus sign in e<sup>&minus;&lambda;</sup>!</strong> (PDF p. 40 accidentally wrote e<sup>2</sup> instead of e<sup>&minus;2</sup>!)
          </div>
          <div class="casio-card">
            <div class="casio-title">🧮 Casio Keys for Poisson &amp; Combinations (Ch. 3 Part 2 pp. 6, 37)</div>
            <div class="casio-seq">
              <span class="ckey">x!</span> = <span class="ckey shift">SHIFT</span>+<span class="ckey">x<sup>&minus;1</sup></span>
              &nbsp;&nbsp;|&nbsp;&nbsp;
              <span class="ckey">e<sup>x</sup></span> = <span class="ckey shift">SHIFT</span>+<span class="ckey">ln</span>
              &nbsp;(or <span class="ckey alpha">ALPHA</span>+<span class="ckey">&times;10<sup>x</sup></span>)
              &nbsp;&nbsp;|&nbsp;&nbsp;
              <span class="ckey">nCr</span> = <span class="ckey shift">SHIFT</span>+<span class="ckey">&divide;</span>
            </div>
          </div>
        `,
      },
    ],
  },
  {
    id: 'm6',
    num: 6,
    chapter: 'Ch. 3 · Part 3',
    title: 'Normal Distribution & Z-Table Mastery',
    arTitle: 'التوزيع الطبيعي وجدول Z (المباشر والعكسي)',
    summary: 'Bell curve properties, Z = (X − μ)/σ standardization, all 7 mirror/symmetry lookup cases for the positive left-tail Z-table, and Inverse Z problems.',
    labId: 'normal',
    sections: [
      {
        heading: '1. Standardization & The 7 Mirror Patterns',
        ar: 'لو المسألة بتقول إن التوزيع طبيعي: حوّل X إلى Z بالقانون <strong>Z = (X &minus; &mu;) / &sigma;</strong>. وتذكّر دايماً إن جدول الامتحان يحسب <strong>المساحة اللي على شمال Z الموجبة فقط</strong>!',
        html: `
          <div class="eq-box">
            <span class="eq-label">Transform Law</span>
            <span class="eq-math">Z = <span class="frac"><span class="num">X &minus; &mu;</span><span class="den">&sigma;</span></span></span>
            <span class="eq-note">Center &mu; = Mode = Median; inflection points at &mu; &plusmn; &sigma;; P(X = c) = 0</span>
          </div>
          <div class="table-wrap mt-8">
            <table class="data-table">
              <thead><tr><th>Case</th><th>Problem</th><th>Positive Left-Tail Table Formula (&Phi;(a) = P(Z &le; a), a &ge; 0)</th></tr></thead>
              <tbody>
                <tr><td>1. Positive left</td><td class="mono">P(Z &le; a)</td><td class="mono"><strong>&Phi;(a)</strong> &nbsp;(direct lookup)</td></tr>
                <tr><td>2. Positive right</td><td class="mono">P(Z &ge; a)</td><td class="mono"><strong>1 &minus; &Phi;(a)</strong></td></tr>
                <tr><td>3. Negative left</td><td class="mono">P(Z &le; &minus;a)</td><td class="mono">Mirror &rarr; P(Z &ge; a) = <strong>1 &minus; &Phi;(a)</strong></td></tr>
                <tr><td>4. Negative right</td><td class="mono">P(Z &ge; &minus;a)</td><td class="mono">Mirror &rarr; <strong>&Phi;(a)</strong></td></tr>
                <tr><td>5. Both positive</td><td class="mono">P(a &le; Z &le; b)</td><td class="mono"><strong>&Phi;(b) &minus; &Phi;(a)</strong></td></tr>
                <tr><td>6. Both negative</td><td class="mono">P(&minus;b &le; Z &le; &minus;a)</td><td class="mono">Mirror &rarr; <strong>&Phi;(b) &minus; &Phi;(a)</strong></td></tr>
                <tr><td>7. Straddling 0</td><td class="mono">P(&minus;a &le; Z &le; b)</td><td class="mono"><strong>&Phi;(a) + &Phi;(b) &minus; 1</strong></td></tr>
              </tbody>
            </table>
          </div>
        `,
      },
    ],
  },
];

// "Which Formula Do I Use?" Interactive Exam Decision Map
export const DECISION_MAP = [
  {
    id: 'raw',
    cue: 'Individual measurements or a frequency table of distinct values',
    arCue: 'مجموعة أرقام خام قليلة',
    chapter: 'Ch. 1 · Part 1',
    formula: 'Sort for Median; Mean = ∑x/n; Range = max−min; Casio MODE→STAT→1-VAR → 2:x̄ and 4:sx',
    trap: 'Always pick 4:sx (sample SD), NEVER 3:σx! Square sx for Variance.',
  },
  {
    id: 'grouped',
    cue: 'Values grouped into class intervals',
    arCue: 'بيانات كثيرة أو جدول فئات (Classes)',
    chapter: 'Ch. 1 · Part 2',
    formula: 'k = 1+3.3log(n) [round UP], C = R/k [round UP]; Mode = L_mode + C·Δ₁/(Δ₁+Δ₂); Median = L_med + C·(n/2 − F_prev)/f_med; Short Mean = x₀ + C·∑fd/n',
    trap: 'Use Lower Boundary (LB), NOT Lower Limit (LL)! For Variance s² don’t drop C² or cancel n.',
  },
  {
    id: 'counting',
    cue: '"How many ways..." — Arrange / Committee / Menu',
    arCue: 'بكم طريقة — ترتيب / أي مكان / لجنة',
    chapter: 'Ch. 2 · Part 1',
    formula: 'Categories → Multiply (n₁×n₂×n₃); distinct roles → nPr (SHIFT ×); "committee" → nCr (SHIFT ÷). Multiply successive choices and add disjoint cases.',
    trap: 'For "at least k" committees, add cases (e.g., 5 & 1 + 6 & 0). Watch the Basketball PDF typo (9P5 = 15,120)!',
  },
  {
    id: 'venn',
    cue: 'Two events A, B — "at least one / at most one / neither / given that / independent?"',
    arCue: 'حدثين A و B — على الأقل / على الأكثر / بشرط / مستقلين؟',
    chapter: 'Ch. 2 · Part 2',
    formula: 'Draw 4-region Venn (sum=1)! Union=A+B−A∩B; Neither=1−P(A∪B); At most one=1−P(A∩B); P(A/B)=P(A∩B)/P(B); Indep check: P(A∩B) = P(A)·P(B)?',
    trap: 'Mutually exclusive means P(A∩B)=0; Independent means P(A∩B)=P(A)·P(B). Totally different!',
  },
  {
    id: 'bayes',
    cue: 'Multiple plants/machines/boxes + defective rates → "selected Good, prob from Plant 3?"',
    arCue: 'مصانع أو ماكينات بنسب إنتاج ونسب عيوب ← عكسي (قانون باي)',
    chapter: 'Ch. 2 · Part 2',
    formula: 'Draw Tree (branches from same node sum to 1). P(D) = ∑ P(plant)·P(D/plant). Bayes: P(C/G) = [P(C)·P(G/C)] / P(G).',
    trap: 'Remember P(G) = 1 − P(D), and multiply along branches before summing across branches.',
  },
  {
    id: 'pmf',
    cue: 'Function f(x) or Table with separate points (e.g., x = 1,2,3,4) or Step CDF F(x)',
    arCue: 'دالة أو جدول بقيم X صحيحة (أو دالة تراكمية F)',
    chapter: 'Ch. 3 · Part 1',
    formula: 'Check 0≤f(x)≤1 & ∑f(x)=1. μ=∑xf(x), σ²=∑x²f(x)−μ². From CDF F(x): subtract consecutive jumps fᵢ = Fᵢ − Fᵢ₋₁.',
    trap: 'Strict < vs ≤ MATTERS! If ∑f(x) ≠ 1, STOP immediately (not a PMF).',
  },
  {
    id: 'pdf',
    cue: 'Function f(x) on an INTERVAL (e.g., 3 < x < 5 or 0 ≤ x ≤ 1)',
    arCue: 'دالة معرفة على فترة (a < x < b)',
    chapter: 'Ch. 3 · Part 1',
    formula: 'Check f(x) ≥ 0 and ∫f(x)dx = 1 (or solve for constant k). μ = ∫xf(x)dx, σ² = ∫x²f(x)dx − μ². P(c < X < d) = ∫_c^d f(x)dx.',
    trap: 'P(X = exact number) = 0 ALWAYS! Clamp out-of-range integration limits to the original domain [a, b].',
  },
  {
    id: 'hyper',
    cue: 'Word problem with ALL COUNTS (lot of N, Np defectives, sample n) — without replacement',
    arCue: 'مسألة كلامية كلها أعداد بدون إرجاع',
    chapter: 'Ch. 3 · Part 2',
    formula: 'f(x) = (NpCx · NqC(n−x)) / NCn. μ = n(Np/N), σ² = npq·(N−n)/(N−1). For a small sampling fraction, Binomial(p = Np/N) is an approximation.',
    trap: 'Possible counts run from max(0, n−Nq) to min(n, Np). If asked about Type 2 (n−X), flip inequality when multiplying by −1.',
  },
  {
    id: 'binom',
    cue: 'Percentage / constant probability p (or fair coin p=0.5), n independent trials',
    arCue: 'نسبة مئوية أو احتمال ثابت (أو عملة معدنية) مع الإرجاع',
    chapter: 'Ch. 3 · Part 2',
    formula: 'f(x) = nCx · p^x · q^(n−x), q = 1−p. μ = np, σ² = npq. For large n and tiny p, approximate with Poisson (λ = np)!',
    trap: 'Don’t forget f(0) in "at most k", and use complement 1 − [f(0)+f(1)] to save time.',
  },
  {
    id: 'poisson',
    cue: 'Average RATE per hour / per page / per unit (λ)',
    arCue: 'معدل حدوث في الساعة أو الصفحة (λ)',
    chapter: 'Ch. 3 · Part 2',
    formula: 'f(x) = (e^(−λ) · λ^x) / x!. μ = λ, σ² = λ, σ = √λ. If interval changes, scale λ via cross-multiplication!',
    trap: 'NEVER drop the minus sign in e^(−λ)! Always rewrite f(x) with λ_new when time doubles/halves.',
  },
  {
    id: 'normal',
    cue: 'Normal distribution — Lifetimes (أعمار), Weights (أوزان), μ and σ given, or Z-table',
    arCue: 'توزيع طبيعي (أعمار / أوزان) أو مسائل جدول Z مباشرة/عكسية',
    chapter: 'Ch. 3 · Part 3',
    formula: 'Convert Z = (X − μ)/σ. Use 0.00–3.09 positive left-tail table Φ(z) + Mirror rules. Inverse: find area inside table → read row + col.',
    trap: 'Table ONLY accepts positive Z & gives LEFT area! Mirror negatives/right tails; P(X = c) = 0.',
  },
];

// Points to check in the notes
export const PDF_ERRATA = [
  { where: 'Ch. 1 Part 2 · p. 3 vs p. 5', topic: 'Canned Fruits Tally', pdfWrote: 'Raw table has 20.8 & 20.9 (2 items in 20.8–21) and 19.4, but solution table uses f = [2, 2, 9, 4, 2, 1]', verifiedFix: 'Follow f = [2, 2, 9, 4, 2, 1] to reproduce the worked table. Always tally directly if given raw data.' },
  { where: 'Ch. 1 Part 2 · p. 14', topic: 'Short Method Row 5', pdfWrote: 'Class limit written "20.3 – 20.7"', verifiedFix: 'Typo for "20.5 – 20.7" (midpoint 20.6 and all calculations remain exact).' },
  { where: 'Ch. 2 Part 1 · p. 13', topic: 'Basketball Positions', pdfWrote: '5 positions from 9 men solved as ⁹P₃ = 504', verifiedFix: 'Used r = 3 by mistake! True answer for 5 positions is ⁹P₅ = 9!/4! = 15,120 ways.' },
  { where: 'Ch. 2 Part 2 · p. 20', topic: 'Three Plants Bayes', pdfWrote: 'P(C/G) = 0.495 / 0.979 boxed as 0.505', verifiedFix: 'Exact value is 0.505618… which properly rounds to 0.506 (notes truncated).' },
  { where: 'Ch. 3 Part 2 · p. 11', topic: 'Buildings Ex 1(iv)', pdfWrote: '1 − [0.075 + 0.0049] = 0.92', verifiedFix: 'Miscopied f(3)=0.078 from p. 10 as 0.075. Exact P(X ≤ 2) = 11/12 ≈ 0.9167.' },
  { where: 'Ch. 3 Part 2 · p. 40', topic: 'HW 3 Poisson PMF', pdfWrote: 'f(x) = e² · 2^x / x! (missing minus sign!)', verifiedFix: 'MUST be f(x) = e^(−2) · 2^x / x! → P(X ≤ 1) = 3e^(−2) = 0.4060.' },
  { where: 'Ch. 3 Part 3 · p. 16', topic: 'Motors P(X = 10)', pdfWrote: 'P(Z = 0) = "NO"', verifiedFix: 'Write P(X = 10) = 0 on exams (single point in a continuous distribution has probability 0).' },
  { where: 'Revision PDF · pp. 4–5', topic: 'Q5 Probability', pdfWrote: 'Asked for P(A ∪ B) but omitted it in solution', verifiedFix: 'P(A ∪ B) = 0.8 + 0.5 − 0.4 = 0.9.' },
  { where: 'Revision PDF · p. 7', topic: 'Q6 Part 3 PMF', pdfWrote: 'P(−1 < X ≤ 1) = f(0) + f(1) + f(3) = 0.4', verifiedFix: 'x = 3 is NOT ≤ 1! True P(−1 < X ≤ 1) = f(0)+f(1) = 0.2 (0.4 is for −1 < X ≤ 3).' },
  { where: 'Revision PDF · p. 12', topic: 'Q9 Part 2 CDF', pdfWrote: 'Boxed P(X = 2) = 0.03', verifiedFix: 'Dropped a zero! 1 − 0.997 = 0.003 (confirmed by bottom sum on same page).' },
  { where: 'Revision PDF · pp. 17–18', topic: 'Q11 f(x) = c/x²', pdfWrote: '∫₋₂¹ (c/x²)dx = 1 → c = −2/3 and stops', verifiedFix: 'Singularity at x=0 diverges and c = −2/3 makes f(x) < 0 (invalid PDF!). No constant works as written. A separate practice variant on 1 < x < 2 gives c = 2.' },
  { where: 'Revision PDF · pp. 20–21', topic: 'Q13a & Q13c Inverse Z', pdfWrote: 'P(Z < z₀)=0.6 → 0.26; P(Z>z₀)=0.1 → 1.3', verifiedFix: 'Closest Z-table values are z₀ = 0.25 (Φ=0.5987 vs 0.6026) and z₀ = 1.28 (Φ=0.8997 vs 0.9032).' },
];
