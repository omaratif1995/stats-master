import { MODULES, DECISION_MAP, PDF_ERRATA } from './data/curriculum.js';
import { EXAMPLES } from './data/examples.js';
import { EXAM_QUESTIONS, generateFreshProblem } from './data/quiz.js';
import { buildCourseZTable, zTableInverseClosest } from './math.js';
import { mountGroupedLab } from './labs/lab-grouped.js';
import { mountVennLab, mountBayesLab } from './labs/lab-venn.js';
import { mountPmfPdfLab } from './labs/lab-pmf-pdf.js';
import { mountDiscreteLab } from './labs/lab-discrete.js';
import { mountNormalLab } from './labs/lab-normal.js';

const STORAGE_KEY = 'statready_state_v1';
const Z_TABLE = buildCourseZTable();

const state = loadState();

function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return {
      tab: raw.tab || 'learn',
      activeModule: raw.activeModule || null,
      activeLab: raw.activeLab || 'normal',
      exFilter: raw.exFilter || 'all',
      exMode: raw.exMode || 'step', // 'step' | 'solved' | 'quiz'
      completedModules: Array.isArray(raw.completedModules) ? raw.completedModules : [],
      mistakes: Array.isArray(raw.mistakes) ? raw.mistakes : [],
      theme: raw.theme || 'light',
      showAr: raw.showAr !== undefined ? raw.showAr : true,
    };
  } catch {
    return { tab: 'learn', activeModule: null, activeLab: 'normal', exFilter: 'all', exMode: 'step', completedModules: [], mistakes: [], theme: 'light', showAr: true };
  }
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* ignore */ }
}

function toast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.add('hidden'), 2400);
}

// Runtime session states (not persisted)
const exRevealStep = {}; // exId -> number of revealed steps
let quizSession = null;  // { mode, items, idx, answers, submitted, startTs, timerId }
let freshProb = generateFreshProblem('any');
let freshTopic = 'any';
let freshHintStage = 0; // 0=none, 1=hint1, 2=hint2, 3=solution
let decisionActive = DECISION_MAP[0].id;
let guideZQuery = '';

function applyChromePrefs() {
  document.documentElement.setAttribute('data-theme', state.theme);
  document.body.classList.toggle('hide-ar', !state.showAr);
  const arBtn = document.getElementById('btn-ar');
  if (arBtn) {
    arBtn.textContent = state.showAr ? 'EN + عربي' : 'EN Only';
    arBtn.className = state.showAr ? 'pill pill-primary' : 'pill pill-muted';
  }
  const themeBtn = document.getElementById('btn-theme');
  if (themeBtn) themeBtn.textContent = state.theme === 'dark' ? '☀' : '🌙';
}

function setTab(tab) {
  state.tab = tab;
  if (tab !== 'learn') state.activeModule = null;
  saveState();
  document.querySelectorAll('[data-tab]').forEach(el => {
    el.classList.toggle('active', el.dataset.tab === tab);
  });
  window.scrollTo({ top: 0, behavior: 'instant' });
  render();
}

function render() {
  applyChromePrefs();
  const main = document.getElementById('main-content');
  if (!main) return;
  if (state.tab === 'learn') renderLearn(main);
  else if (state.tab === 'labs') renderLabs(main);
  else if (state.tab === 'examples') renderExamples(main);
  else if (state.tab === 'practice') renderPractice(main);
  else if (state.tab === 'guide') renderGuide(main);
}

// ==================== TAB 1: LEARN ====================
function renderLearn(main) {
  if (state.activeModule) {
    renderModuleDetail(main, state.activeModule);
    return;
  }
  const doneCount = state.completedModules.length;
  const pct = Math.round((doneCount / MODULES.length) * 100);

  main.innerHTML = `
    <section class="hero-card">
      <div class="hero-top">
        <div>
          <div class="hero-eyebrow">Exam-Ready Guided Roadmap &middot; Ch. 1&ndash;3</div>
          <h1>See Statistics Visually, Step by Step</h1>
          <p class="hero-sub">Every concept, formula, Casio calculator shortcut, interactive curve &amp; table, worked example, and revision exam question — verified and typo-checked from your entire course material.</p>
          <div class="ar-box" style="margin-top:12px;">
            <strong>خطة ليلة الامتحان:</strong> امشي على الـ 6 وحدات دول بالترتيب، جرّب المعامل التفاعلية بعينك، راجع الـ 14 سؤال بتوع مذكرة الامتحانات (بالأخطاء المتصلحة)، واختبر نفسك في الـ Mock Exam!
          </div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:4px;">
          <button class="btn btn-primary" id="hero-start" type="button">▶ ${doneCount === 0 ? 'Start Module 1' : doneCount < MODULES.length ? `Continue Module ${doneCount + 1}` : 'Review Module 1'}</button>
          <button class="btn btn-soft" id="hero-exam" type="button">⚡ Jump to Exam Simulator</button>
        </div>
      </div>
      <div class="progress-strip">
        <div class="prog-bar-wrap">
          <div class="prog-meta"><span>Course Roadmap Progress</span><span>${doneCount} / ${MODULES.length} modules (${pct}%)</span></div>
          <div class="prog-track"><div class="prog-fill" style="width:${pct}%"></div></div>
        </div>
        <span class="badge badge-teal">6 Interactive Labs</span>
        <span class="badge badge-green">All 14 Revision Qs</span>
        <span class="badge badge-amber">12 PDF Errata Fixed</span>
      </div>
    </section>

    <div class="grid-2">
      ${MODULES.map(m => {
        const isDone = state.completedModules.includes(m.id);
        return `
          <button class="module-card ${isDone ? 'done' : ''}" data-open-mod="${m.id}" type="button">
            <div class="flex-between">
              <div style="display:flex;align-items:center;gap:10px;">
                <span class="mod-num">${isDone ? '✓' : m.num}</span>
                <span class="badge badge-blue">${m.chapter}</span>
              </div>
              ${m.labId ? '<span class="badge badge-teal">Interactive Lab</span>' : '<span class="badge badge-amber">Casio 1-VAR</span>'}
            </div>
            <div class="mod-title">${m.title}</div>
            <div class="ar-inline" style="font-size:13px;margin:0;">${m.arTitle}</div>
            <div class="mod-desc">${m.summary}</div>
            <div class="mod-foot">
              <span>${isDone ? 'Completed — review anytime' : 'Open step-by-step lesson'}</span>
              <span>&rarr;</span>
            </div>
          </button>
        `;
      }).join('')}
    </div>
  `;

  main.querySelector('#hero-start').addEventListener('click', () => {
    const next = MODULES.find(m => !state.completedModules.includes(m.id)) || MODULES[0];
    state.activeModule = next.id;
    saveState();
    render();
  });
  main.querySelector('#hero-exam').addEventListener('click', () => setTab('practice'));
  main.querySelectorAll('[data-open-mod]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeModule = btn.dataset.openMod;
      saveState();
      window.scrollTo({ top: 0, behavior: 'instant' });
      render();
    });
  });
}

function renderModuleDetail(main, modId) {
  const idx = MODULES.findIndex(m => m.id === modId);
  const mod = MODULES[idx] || MODULES[0];
  const isDone = state.completedModules.includes(mod.id);
  const nextMod = MODULES[idx + 1];

  main.innerHTML = `
    <div class="flex-between mb-8">
      <button class="btn btn-soft btn-sm" id="btn-back-mod" type="button">&larr; All 6 Modules</button>
      <span class="badge badge-blue">${mod.chapter} &middot; Module ${mod.num} of ${MODULES.length}</span>
    </div>

    <div class="card">
      <h1 style="font-size:24px;">${mod.title}</h1>
      <div class="ar-inline" style="display:block;margin-top:4px;font-size:14.5px;">${mod.arTitle}</div>
      <p class="muted mt-8">${mod.summary}</p>
    </div>

    ${mod.sections.map(s => `
      <div class="card">
        <h2>${s.heading}</h2>
        ${s.ar ? `<div class="ar-box">${s.ar}</div>` : ''}
        <div class="mt-8">${s.html}</div>
      </div>
    `).join('')}

    ${mod.labId ? '<div id="mod-lab-mount"></div>' : ''}
    ${mod.labId === 'venn' ? '<div id="mod-bayes-mount"></div>' : ''}

    <div class="card flex-between">
      <button class="btn ${isDone ? 'btn-soft' : 'btn-green'}" id="btn-toggle-done" type="button">
        ${isDone ? '✓ Marked Complete (Undo)' : '✓ Mark Module Complete'}
      </button>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-soft" id="btn-mod-examples" type="button">See Worked Examples</button>
        ${nextMod
          ? `<button class="btn btn-primary" id="btn-next-mod" type="button">Next: Module ${nextMod.num} &rarr;</button>`
          : `<button class="btn btn-primary" id="btn-go-exam" type="button">Take Full Mock Exam &rarr;</button>`}
      </div>
    </div>
  `;

  // Mount interactive lab(s) for this module
  const mount = main.querySelector('#mod-lab-mount');
  if (mount) {
    if (mod.labId === 'grouped') mountGroupedLab(mount);
    else if (mod.labId === 'venn') {
      mountVennLab(mount);
      mountBayesLab(main.querySelector('#mod-bayes-mount'));
    }
    else if (mod.labId === 'pmfpdf') mountPmfPdfLab(mount);
    else if (mod.labId === 'discrete') mountDiscreteLab(mount);
    else if (mod.labId === 'normal') mountNormalLab(mount);
  }

  main.querySelector('#btn-back-mod').addEventListener('click', () => { state.activeModule = null; saveState(); render(); });
  main.querySelector('#btn-toggle-done').addEventListener('click', () => {
    if (isDone) state.completedModules = state.completedModules.filter(id => id !== mod.id);
    else { state.completedModules.push(mod.id); toast(`Module ${mod.num} completed!`); }
    saveState();
    render();
  });
  main.querySelector('#btn-mod-examples').addEventListener('click', () => {
    const map = { m1: 'ch1', m2: 'ch1', m3: 'ch2', m4: 'ch3p1', m5: 'ch3p2', m6: 'ch3p3' };
    state.exFilter = map[mod.id] || 'all';
    setTab('examples');
  });
  const nextBtn = main.querySelector('#btn-next-mod');
  if (nextBtn) nextBtn.addEventListener('click', () => {
    if (!state.completedModules.includes(mod.id)) state.completedModules.push(mod.id);
    state.activeModule = nextMod.id;
    saveState();
    window.scrollTo({ top: 0, behavior: 'instant' });
    render();
  });
  const goExam = main.querySelector('#btn-go-exam');
  if (goExam) goExam.addEventListener('click', () => {
    if (!state.completedModules.includes(mod.id)) state.completedModules.push(mod.id);
    saveState();
    setTab('practice');
  });
}

// ==================== TAB 2: INTERACTIVE LABS ====================
function renderLabs(main) {
  const labDefs = [
    { id: 'normal', label: '🔔 Normal Curve & Z-Table' },
    { id: 'discrete', label: '🎲 Hyper / Binom / Poisson' },
    { id: 'grouped', label: '📊 Histogram, Mode & Ogive' },
    { id: 'venn', label: '⭕ Venn Diagram & Phrases' },
    { id: 'bayes', label: '🌳 Bayes Tree (3 Plants)' },
    { id: 'pmfpdf', label: '📐 PMF vs PDF & Clamping' },
  ];

  main.innerHTML = `
    <div class="card">
      <div class="card-header" style="margin-bottom:8px;">
        <div>
          <span class="badge badge-teal">Visual Intuition Sandbox</span>
          <h1 style="font-size:22px;margin-top:4px;">Interactive Visual Labs (Ch. 1&ndash;3)</h1>
        </div>
      </div>
      <p class="muted">Touch sliders, load exact exam presets, and watch formulas, shaded areas, and the Z-table respond live.</p>
      <div class="chip-row mt-12" style="margin-bottom:0;">
        ${labDefs.map(l => `<button class="chip ${state.activeLab === l.id ? 'active' : ''}" data-pick-lab="${l.id}" type="button">${l.label}</button>`).join('')}
      </div>
    </div>
    <div id="standalone-lab"></div>
  `;

  const target = main.querySelector('#standalone-lab');
  if (state.activeLab === 'normal') mountNormalLab(target);
  else if (state.activeLab === 'discrete') mountDiscreteLab(target);
  else if (state.activeLab === 'grouped') mountGroupedLab(target);
  else if (state.activeLab === 'venn') mountVennLab(target);
  else if (state.activeLab === 'bayes') mountBayesLab(target);
  else if (state.activeLab === 'pmfpdf') mountPmfPdfLab(target);

  main.querySelectorAll('[data-pick-lab]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeLab = btn.dataset.pickLab;
      saveState();
      render();
    });
  });
}

// ==================== TAB 3: WORKED EXAMPLES ====================
function renderExamples(main) {
  const filters = [
    { id: 'all', label: `All (${EXAMPLES.length})` },
    { id: 'rev', label: '🔥 Exam Revision PDF (Q1–Q14)' },
    { id: 'ch1', label: 'Ch. 1 Data' },
    { id: 'ch2', label: 'Ch. 2 Sets & Prob' },
    { id: 'ch3p1', label: 'Ch. 3 PMF/PDF' },
    { id: 'ch3p2', label: 'Ch. 3 H/B/P' },
    { id: 'ch3p3', label: 'Ch. 3 Normal' },
    { id: 'errata', label: '⚠️ PDF Errata Fixes' },
  ];

  const list = EXAMPLES.filter(ex => {
    if (state.exFilter === 'all') return true;
    if (state.exFilter === 'errata') return Boolean(ex.erratum);
    if (state.exFilter === 'rev') return ex.cat === 'rev';
    return ex.cat === state.exFilter || ex.chapterTag === state.exFilter;
  });

  main.innerHTML = `
    <div class="card">
      <div class="flex-between">
        <div>
          <span class="badge badge-green">100% Verified Against All 8 PDFs</span>
          <h1 style="font-size:22px;margin-top:4px;">Step-by-Step Worked Examples &amp; Exam Revision</h1>
        </div>
        <div class="chip-row" style="margin:0;">
          <button class="chip ${state.exMode === 'step' ? 'active' : ''}" data-exm="step" type="button">👣 Step-by-Step</button>
          <button class="chip ${state.exMode === 'solved' ? 'active' : ''}" data-exm="solved" type="button">⚡ Speed-Read (All Solved)</button>
          <button class="chip ${state.exMode === 'quiz' ? 'active' : ''}" data-exm="quiz" type="button">🙈 Quiz Me (Hidden)</button>
        </div>
      </div>
      <div class="chip-row mt-12" style="margin-bottom:0;">
        ${filters.map(f => `<button class="chip ${f.id === 'errata' ? 'chip-amber' : ''} ${state.exFilter === f.id ? 'active' : ''}" data-exf="${f.id}" type="button">${f.label}</button>`).join('')}
      </div>
    </div>

    ${list.map(ex => {
      const shown = state.exMode === 'solved'
        ? ex.steps.length
        : (exRevealStep[ex.id] !== undefined ? exRevealStep[ex.id] : (state.exMode === 'step' ? 1 : 0));
      const allOpen = shown >= ex.steps.length;

      return `
        <article class="ex-card">
          <div class="flex-between">
            <div>
              <span class="badge ${ex.cat === 'rev' ? 'badge-red' : 'badge-blue'}">${ex.source}</span>
              ${ex.erratum ? '<span class="badge badge-amber" style="margin-left:5px;">⚠️ Notes Fix Inside</span>' : ''}
              <h3 style="margin-top:6px;">${ex.title}</h3>
            </div>
          </div>

          <div class="ex-prompt">${ex.prompt}</div>
          ${ex.ar ? `<div class="ar-box">${ex.ar}</div>` : ''}
          ${ex.erratum ? `<div class="callout erratum"><strong>⚠️ Handwritten Notes Correction:</strong> ${ex.erratum}</div>` : ''}

          <div class="step-list">
            ${ex.steps.map((st, idx) => `
              <div class="step-item ${idx >= shown ? 'hidden-step' : ''}">
                <div class="step-tag">${st.tag}</div>
                <div class="step-body">${st.html}</div>
              </div>
            `).join('')}
          </div>

          ${allOpen ? `<div class="callout ok mt-12"><strong>✓ Final Answer:</strong> <span class="mono">${ex.answer}</span></div>` : ''}

          ${state.exMode !== 'solved' ? `
            <div class="ex-actions">
              ${!allOpen
                ? `<button class="btn btn-primary btn-sm" data-next-step="${ex.id}" type="button">Reveal Next Step (${shown}/${ex.steps.length}) &rarr;</button>
                   <button class="btn btn-soft btn-sm" data-all-step="${ex.id}" type="button">Show Full Solution</button>`
                : `<button class="btn btn-soft btn-sm" data-reset-step="${ex.id}" type="button">↺ Hide Steps &amp; Retry</button>`}
            </div>
          ` : ''}
        </article>
      `;
    }).join('')}
  `;

  main.querySelectorAll('[data-exf]').forEach(b => b.addEventListener('click', () => { state.exFilter = b.dataset.exf; saveState(); render(); }));
  main.querySelectorAll('[data-exm]').forEach(b => b.addEventListener('click', () => { state.exMode = b.dataset.exm; saveState(); render(); }));
  main.querySelectorAll('[data-next-step]').forEach(b => {
    b.addEventListener('click', () => {
      const id = b.dataset.nextStep;
      const cur = exRevealStep[id] !== undefined ? exRevealStep[id] : (state.exMode === 'step' ? 1 : 0);
      exRevealStep[id] = cur + 1;
      render();
    });
  });
  main.querySelectorAll('[data-all-step]').forEach(b => {
    b.addEventListener('click', () => { exRevealStep[b.dataset.allStep] = 99; render(); });
  });
  main.querySelectorAll('[data-reset-step]').forEach(b => {
    b.addEventListener('click', () => { exRevealStep[b.dataset.resetStep] = 0; render(); });
  });
}

// ==================== TAB 4: PRACTICE & MOCK EXAM ====================
function startQuiz(mode, filterFn) {
  let pool = EXAM_QUESTIONS.filter(filterFn);
  if (pool.length === 0) {
    toast('No questions in that queue yet!');
    return;
  }
  pool = [...pool].sort(() => Math.random() - 0.5);
  if (mode === 'mock') pool = pool.slice(0, 15);
  if (quizSession && quizSession.timerId) clearInterval(quizSession.timerId);
  quizSession = {
    mode,
    items: pool,
    idx: 0,
    answers: {},
    showHint: {},
    finished: false,
    secondsLeft: mode === 'mock' ? 30 * 60 : null,
    timerId: null,
  };
  if (mode === 'mock') {
    quizSession.timerId = setInterval(() => {
      if (!quizSession || quizSession.finished) { clearInterval(quizSession?.timerId); return; }
      quizSession.secondsLeft = Math.max(0, quizSession.secondsLeft - 1);
      const tEl = document.getElementById('exam-timer');
      if (tEl) tEl.textContent = formatTime(quizSession.secondsLeft);
      if (quizSession.secondsLeft === 0) {
        quizSession.finished = true;
        clearInterval(quizSession.timerId);
        render();
      }
    }, 1000);
  }
  render();
}

function formatTime(sec) {
  const m = Math.floor(sec / 60), s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function renderPractice(main) {
  if (quizSession) {
    renderActiveQuiz(main);
    return;
  }
  const trapCount = EXAM_QUESTIONS.filter(q => q.trap).length;
  const misCount = state.mistakes.length;

  main.innerHTML = `
    <div class="card">
      <span class="badge badge-blue">Active Recall &amp; Timed Exam Prep</span>
      <h1 style="font-size:22px;margin-top:4px;">Exam Simulator &amp; Infinite Practice Generator</h1>
      <p class="muted mt-8">Test yourself with timed mixed exams, target exam traps, retry your mistakes, or generate unlimited fresh numbers.</p>

      <div class="grid-2 mt-16">
        <div class="callout" style="margin:0;">
          <strong>⏱ Timed Mock Exam (15 Mixed Questions · 30 min)</strong>
          <p class="muted mt-8" style="font-size:13px;">Balanced mix across Ch. 1, Ch. 2, Ch. 3 PMF/PDF, Hypergeometric/Binomial/Poisson, and Normal Z-table.</p>
          <button class="btn btn-primary mt-12" id="q-start-mock" type="button">Start Timed Mock Exam</button>
        </div>
        <div class="callout trap" style="margin:0;">
          <strong>⚠️ Exam Traps &amp; Errata Drill (${trapCount} Questions)</strong>
          <p class="muted mt-8" style="font-size:13px;">Drills every tricky question: LB vs LL, Casio sx vs σx, N&gt;30, e^(−λ), domain clamping, and PDF fixes.</p>
          <button class="btn btn-soft mt-12" id="q-start-traps" type="button">Drill Exam Traps</button>
        </div>
      </div>

      <div class="chip-row mt-16" style="margin-bottom:0;">
        <button class="chip" data-qch="all" type="button">All ${EXAM_QUESTIONS.length} Questions</button>
        <button class="chip" data-qch="ch1" type="button">Ch. 1 Only (6)</button>
        <button class="chip" data-qch="ch2" type="button">Ch. 2 Only (6)</button>
        <button class="chip" data-qch="ch3p1" type="button">Ch. 3 PMF/PDF (4)</button>
        <button class="chip" data-qch="ch3p2" type="button">Ch. 3 H/B/P (4)</button>
        <button class="chip" data-qch="ch3p3" type="button">Ch. 3 Normal (4)</button>
        <button class="chip chip-amber ${misCount > 0 ? 'active' : ''}" id="q-start-mistakes" type="button">🔁 My Mistakes (${misCount})</button>
      </div>
    </div>

    <!-- Infinite Number-Randomized Practice Generator -->
    <div class="card">
      <div class="flex-between">
        <div>
          <span class="badge badge-teal">♾️ Infinite Randomized Exam Drill</span>
          <h2 style="margin-top:4px;">Fresh-Numbers Problem Generator</h2>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <select id="fresh-topic" style="padding:7px 10px;border-radius:9px;border:1px solid var(--border-strong);background:var(--bg-card);font-size:13px;">
            <option value="any" ${freshTopic === 'any' ? 'selected' : ''}>Mix All 10 Problem Types</option>
            <option value="raw_stats" ${freshTopic === 'raw_stats' ? 'selected' : ''}>Ch. 1 · Raw Range/Median/Mean</option>
            <option value="counting" ${freshTopic === 'counting' ? 'selected' : ''}>Ch. 2 · nPr / nCr Counting</option>
            <option value="bayes" ${freshTopic === 'bayes' ? 'selected' : ''}>Ch. 2 · 3-Plant Bayes Tree</option>
            <option value="pmf_k" ${freshTopic === 'pmf_k' ? 'selected' : ''}>Ch. 3 · Discrete PMF Find k</option>
            <option value="pdf_clamp" ${freshTopic === 'pdf_clamp' ? 'selected' : ''}>Ch. 3 · Continuous PDF Clamping</option>
            <option value="hyper" ${freshTopic === 'hyper' ? 'selected' : ''}>Ch. 3 · Hypergeometric Lot</option>
            <option value="binom" ${freshTopic === 'binom' ? 'selected' : ''}>Ch. 3 · Binomial Trials</option>
            <option value="poisson" ${freshTopic === 'poisson' ? 'selected' : ''}>Ch. 3 · Poisson + Time Scale</option>
            <option value="normal_fwd" ${freshTopic === 'normal_fwd' ? 'selected' : ''}>Ch. 3 · Normal Forward (X → Z)</option>
            <option value="normal_inv" ${freshTopic === 'normal_inv' ? 'selected' : ''}>Ch. 3 · Normal Inverse (Area → z₀)</option>
          </select>
          <button class="btn btn-teal btn-sm" id="btn-new-fresh" type="button">🎲 New Numbers</button>
        </div>
      </div>

      <div class="mt-12">
        <span class="badge badge-blue">${freshProb.tag}</span>
        <div class="ex-prompt mt-8">${freshProb.prompt}</div>

        ${freshHintStage >= 1 ? `<div class="callout mt-8"><strong>💡 Hint 1 (Spot the Pattern):</strong> ${freshProb.hint1}</div>` : ''}
        ${freshHintStage >= 2 ? `<div class="callout trap mt-8"><strong>🧮 Hint 2 (Setup):</strong> ${freshProb.hint2}</div>` : ''}
        ${freshHintStage >= 3 ? `<div class="callout ok mt-8"><strong>✓ Full Answer:</strong> ${freshProb.solution}</div><div class="ar-box">${freshProb.ar}</div>` : ''}

        <div class="ex-actions">
          ${freshHintStage < 1 ? `<button class="btn btn-soft btn-sm" id="fh-1" type="button">💡 Hint 1: Which Rule?</button>` : ''}
          ${freshHintStage < 2 ? `<button class="btn btn-soft btn-sm" id="fh-2" type="button">🧮 Hint 2: Show Setup</button>` : ''}
          ${freshHintStage < 3 ? `<button class="btn btn-primary btn-sm" id="fh-3" type="button">✓ Reveal Answer</button>` : `<button class="btn btn-primary btn-sm" id="fh-next" type="button">🎲 Next Fresh Problem &rarr;</button>`}
        </div>
      </div>
    </div>
  `;

  main.querySelector('#q-start-mock').addEventListener('click', () => startQuiz('mock', () => true));
  main.querySelector('#q-start-traps').addEventListener('click', () => startQuiz('drill', q => q.trap));
  main.querySelector('#q-start-mistakes').addEventListener('click', () => startQuiz('mistakes', q => state.mistakes.includes(q.id)));
  main.querySelectorAll('[data-qch]').forEach(b => {
    b.addEventListener('click', () => {
      const ch = b.dataset.qch;
      startQuiz('drill', q => ch === 'all' || q.ch === ch);
    });
  });

  main.querySelector('#fresh-topic').addEventListener('change', e => {
    freshTopic = e.target.value;
    freshProb = generateFreshProblem(freshTopic);
    freshHintStage = 0;
    render();
  });
  const nextFresh = () => { freshProb = generateFreshProblem(freshTopic); freshHintStage = 0; render(); };
  main.querySelector('#btn-new-fresh').addEventListener('click', nextFresh);
  const fh1 = main.querySelector('#fh-1'); if (fh1) fh1.addEventListener('click', () => { freshHintStage = 1; render(); });
  const fh2 = main.querySelector('#fh-2'); if (fh2) fh2.addEventListener('click', () => { freshHintStage = 2; render(); });
  const fh3 = main.querySelector('#fh-3'); if (fh3) fh3.addEventListener('click', () => { freshHintStage = 3; render(); });
  const fhn = main.querySelector('#fh-next'); if (fhn) fhn.addEventListener('click', nextFresh);
}

function renderActiveQuiz(main) {
  const s = quizSession;
  if (s.finished) {
    let score = 0;
    const byCh = {};
    s.items.forEach(q => {
      const ok = s.answers[q.id] === q.correct;
      if (ok) {
        score++;
        state.mistakes = state.mistakes.filter(id => id !== q.id);
      } else {
        if (!state.mistakes.includes(q.id)) state.mistakes.push(q.id);
      }
      if (!byCh[q.ch]) byCh[q.ch] = { ok: 0, total: 0 };
      byCh[q.ch].total++;
      if (ok) byCh[q.ch].ok++;
    });
    saveState();
    const pct = Math.round((score / s.items.length) * 100);

    main.innerHTML = `
      <div class="hero-card">
        <div class="hero-eyebrow">Exam Results Summary</div>
        <h1>You Scored ${score} / ${s.items.length} (${pct}%)</h1>
        <p class="hero-sub">${pct >= 80 ? 'Awesome — you are exam-ready! Review any missed traps below.' : 'Great practice run! Any missed question is now saved in My Mistakes for 1-tap retry.'}</p>
        <div class="kpi-strip mt-12">
          ${Object.entries(byCh).map(([ch, v]) => `
            <div class="kpi ${v.ok === v.total ? 'green' : 'amber'}">
              <div class="kpi-lbl">${ch.toUpperCase()}</div>
              <div class="kpi-val">${v.ok}/${v.total}</div>
            </div>
          `).join('')}
        </div>
        <div class="ex-actions mt-16">
          <button class="btn btn-primary" id="qz-exit" type="button">Back to Practice Hub</button>
          ${score < s.items.length ? `<button class="btn btn-soft" id="qz-retry-wrong" type="button">🔁 Retry Missed Questions</button>` : ''}
        </div>
      </div>

      ${s.items.map((q, i) => {
        const picked = s.answers[q.id];
        const ok = picked === q.correct;
        return `
          <div class="ex-card">
            <div class="flex-between">
              <span class="badge ${ok ? 'badge-green' : 'badge-red'}">${ok ? '✓ Correct' : '✗ Missed'} &middot; Q${i + 1} (${q.ch.toUpperCase()})</span>
            </div>
            <p style="font-weight:600;margin-top:8px;">${q.q}</p>
            <p class="mt-8" style="font-size:13.5px;">
              Your answer: <strong>${picked !== undefined ? q.options[picked] : 'Unanswered'}</strong> &nbsp;|&nbsp;
              Correct: <span class="hl-ans">${q.options[q.correct]}</span>
            </p>
            <div class="callout ok mt-8">${q.explain}</div>
            <div class="ar-box">${q.ar}</div>
          </div>
        `;
      }).join('')}
    `;

    main.querySelector('#qz-exit').addEventListener('click', () => { quizSession = null; render(); });
    const retryBtn = main.querySelector('#qz-retry-wrong');
    if (retryBtn) retryBtn.addEventListener('click', () => startQuiz('mistakes', q => state.mistakes.includes(q.id)));
    return;
  }

  const q = s.items[s.idx];
  const picked = s.answers[q.id];
  const answered = picked !== undefined;
  const isMock = s.mode === 'mock';
  const showFeedback = answered && !isMock;

  main.innerHTML = `
    <div class="flex-between mb-8">
      <button class="btn btn-soft btn-sm" id="qz-quit" type="button">&larr; Exit</button>
      <div style="display:flex;gap:8px;align-items:center;">
        <span class="badge badge-blue">Question ${s.idx + 1} / ${s.items.length}</span>
        ${isMock ? `<span class="badge badge-red" id="exam-timer">⏱ ${formatTime(s.secondsLeft)}</span>` : ''}
      </div>
    </div>

    <div class="card">
      <div class="flex-between">
        <span class="badge badge-teal">${q.ch.toUpperCase()}</span>
        ${q.trap ? '<span class="badge badge-amber">⚠️ Classic Exam Trap</span>' : ''}
      </div>
      <h2 style="margin-top:10px;font-size:18px;line-height:1.45;">${q.q}</h2>

      <div class="option-list">
        ${q.options.map((opt, idx) => {
          let cls = 'opt-btn';
          if (showFeedback) {
            if (idx === q.correct) cls += ' correct';
            else if (idx === picked) cls += ' wrong';
          } else if (picked === idx) {
            cls += ' selected';
          }
          return `
            <button class="${cls}" data-pick="${idx}" ${showFeedback ? 'disabled' : ''} type="button">
              <span class="opt-key">${String.fromCharCode(65 + idx)}</span>
              <span>${opt}</span>
            </button>
          `;
        }).join('')}
      </div>

      ${!showFeedback && !isMock && s.showHint[q.id] ? `<div class="callout mt-12"><strong>💡 Hint:</strong> ${q.hint}</div>` : ''}

      ${showFeedback ? `
        <div class="callout ${picked === q.correct ? 'ok' : 'erratum'} mt-12">
          <strong>${picked === q.correct ? '✓ Correct!' : '✗ Not quite — here is how:'}</strong> ${q.explain}
        </div>
        <div class="ar-box">${q.ar}</div>
      ` : ''}

      <div class="flex-between mt-16">
        <div style="display:flex;gap:8px;">
          ${s.idx > 0 ? `<button class="btn btn-soft btn-sm" id="qz-prev" type="button">&larr; Prev</button>` : ''}
          ${!showFeedback && !isMock ? `<button class="btn btn-soft btn-sm" id="qz-hint" type="button">💡 Show Hint</button>` : ''}
        </div>
        <div style="display:flex;gap:8px;">
          ${s.idx < s.items.length - 1
            ? `<button class="btn btn-primary btn-sm" id="qz-next" type="button">Next &rarr;</button>`
            : `<button class="btn btn-green btn-sm" id="qz-finish" type="button">Finish &amp; Grade ✓</button>`}
        </div>
      </div>
    </div>
  `;

  main.querySelector('#qz-quit').addEventListener('click', () => {
    if (s.timerId) clearInterval(s.timerId);
    quizSession = null;
    render();
  });
  main.querySelectorAll('[data-pick]').forEach(btn => {
    btn.addEventListener('click', () => {
      s.answers[q.id] = Number(btn.dataset.pick);
      render();
    });
  });
  const hintBtn = main.querySelector('#qz-hint');
  if (hintBtn) hintBtn.addEventListener('click', () => { s.showHint[q.id] = true; render(); });
  const prevBtn = main.querySelector('#qz-prev');
  if (prevBtn) prevBtn.addEventListener('click', () => { s.idx--; render(); });
  const nextBtn = main.querySelector('#qz-next');
  if (nextBtn) nextBtn.addEventListener('click', () => { s.idx++; render(); });
  const finBtn = main.querySelector('#qz-finish');
  if (finBtn) finBtn.addEventListener('click', () => {
    if (s.timerId) clearInterval(s.timerId);
    s.finished = true;
    render();
  });
}

// ==================== TAB 5: EXAM GUIDE ====================
function renderGuide(main) {
  const activeDec = DECISION_MAP.find(d => d.id === decisionActive) || DECISION_MAP[0];

  // Quick Z-table search parser (either Z like 1.25 OR Area like 0.8944)
  let spotlightZ = null, zHintText = 'Type any Z (0.00–3.09) OR any left-tail area (0.5000–0.9990) to spotlight it!';
  const qNum = parseFloat(guideZQuery);
  if (!Number.isNaN(qNum)) {
    if (qNum >= 0.5 && qNum <= 0.9999 && guideZQuery.includes('.') && guideZQuery.split('.')[1].length >= 3) {
      const hit = zTableInverseClosest(qNum);
      spotlightZ = hit.zStr;
      zHintText = `Inverse lookup for Area ≈ ${qNum.toFixed(4)} → closest table entry ${hit.tableVal.toFixed(4)} at Z = ${hit.zStr}`;
    } else if (qNum >= 0 && qNum <= 3.09) {
      spotlightZ = (Math.round(qNum * 100) / 100).toFixed(2);
      const r = Z_TABLE.find(x => x.rowLabel === spotlightZ.slice(0, 3));
      const c = r && r.cells.find(x => x.z === spotlightZ);
      if (c) zHintText = `Forward lookup Z = ${spotlightZ} → Φ(${spotlightZ}) = P(Z ≤ ${spotlightZ}) = ${c.str}`;
    }
  }

  main.innerHTML = `
    <div class="card">
      <div class="flex-between">
        <div>
          <span class="badge badge-blue">Morning-Before-Exam Survival Kit</span>
          <h1 style="font-size:22px;margin-top:4px;">Exam Decision Map, Formulas, Casio &amp; Z-Table</h1>
        </div>
        <button class="btn btn-soft btn-sm no-print" id="btn-print" type="button">🖨 Print / Save PDF</button>
      </div>
    </div>

    <!-- 1. Decision Tree -->
    <div class="card">
      <h2>1. "Which Formula Do I Use?" Decision Map</h2>
      <p class="muted mt-8">Tap what the exam question gives you — see the exact formula and #1 trap instantly.</p>
      <div class="grid-3 mt-12">
        ${DECISION_MAP.map(d => `
          <button class="decision-btn ${d.id === decisionActive ? 'active' : ''}" data-dec="${d.id}" type="button">
            <div class="decision-title">${d.cue}</div>
            <div class="ar-inline" style="display:block;font-size:12px;margin:2px 0;">${d.arCue}</div>
            <div class="decision-sub">${d.chapter}</div>
          </button>
        `).join('')}
      </div>
      <div class="callout ok mt-12">
        <strong>${activeDec.chapter} — Use This:</strong><br/>
        <span class="mono" style="font-size:13.5px;">${activeDec.formula}</span>
      </div>
      <div class="callout trap" style="margin-top:8px;">
        <strong>⚠️ #1 Exam Trap to Avoid:</strong> ${activeDec.trap}
      </div>
    </div>

    <!-- 2. Casio Calculator Cheat Card -->
    <div class="card">
      <h2>2. Casio fx-991ES / fx-570ES Exam Cheat Card</h2>
      <div class="casio-card" style="margin-top:10px;">
        <div class="casio-title">Mean x&#772; &amp; Sample SD (sx)</div>
        <div class="casio-seq"><span class="ckey">MODE</span><span class="casio-arrow">&rarr;</span><span class="ckey">3: STAT</span><span class="casio-arrow">&rarr;</span><span class="ckey">1: 1-VAR</span><span class="casio-arrow">&rarr;</span><span class="ckey">Enter values</span><span class="casio-arrow">&rarr;</span><span class="ckey">AC</span><span class="casio-arrow">&rarr;</span><span class="ckey shift">SHIFT</span>+<span class="ckey">1</span><span class="casio-arrow">&rarr;</span><span class="ckey">4: Var</span><span class="casio-arrow">&rarr;</span><span class="ckey good">2: x&#772;</span> / <span class="ckey good">4: sx</span></div>
        <div class="casio-note">NEVER choose 3: &sigma;x! Square sx for sample variance s&sup2;.</div>
      </div>
      <div class="casio-card">
        <div class="casio-title">Permutations, Combinations, Factorials, Euler e &amp; Definite Integrals</div>
        <div class="casio-seq">
          <span class="ckey">nPr</span>: <span class="ckey shift">SHIFT</span>+<span class="ckey">&times;</span> &nbsp;|&nbsp;
          <span class="ckey">nCr</span>: <span class="ckey shift">SHIFT</span>+<span class="ckey">&divide;</span> &nbsp;|&nbsp;
          <span class="ckey">x!</span>: <span class="ckey shift">SHIFT</span>+<span class="ckey">x<sup>&minus;1</sup></span> &nbsp;|&nbsp;
          <span class="ckey">e<sup>x</sup></span>: <span class="ckey shift">SHIFT</span>+<span class="ckey">ln</span> &nbsp;|&nbsp;
          <span class="ckey">&int;<sub>a</sub><sup>b</sup></span>: verify Continuous PDF integrals!
        </div>
      </div>
    </div>

    <!-- 3. Searchable Course Z-Table -->
    <div class="card">
      <div class="flex-between">
        <div>
          <h2>3. Course Left-Tail Z-Table (&Phi;(z), 0.00&ndash;3.09)</h2>
          <p class="muted" style="font-size:13px;">${zHintText}</p>
        </div>
        <input id="guide-z-search" type="text" value="${guideZQuery}" placeholder="e.g. 1.25 or 0.9000" style="padding:8px 12px;border-radius:10px;border:1px solid var(--border-strong);background:var(--bg-inset);font-family:var(--font-mono);width:170px;" />
      </div>
      <div class="ztable-wrap" id="guide-z-wrap">
        <table class="ztable">
          <thead>
            <tr>
              <th class="z-corner">Z</th>
              ${Array.from({ length: 10 }, (_, c) => `<th>.0${c}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${Z_TABLE.map(row => `
              <tr data-grow="${row.rowLabel}" class="${spotlightZ && row.rowLabel === spotlightZ.slice(0, 3) ? 'z-hi-row' : ''}">
                <td class="z-row-hdr">${row.rowLabel}</td>
                ${row.cells.map(cell => `<td class="${spotlightZ === cell.z ? 'z-hi-cell' : ''}">${cell.str}</td>`).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <!-- 4. All 12 Handwritten Notes Errata -->
    <div class="card">
      <h2>4. All ${PDF_ERRATA.length} Handwritten Notes Typos &amp; Corrections</h2>
      <p class="muted mt-8">Every arithmetic slip, dropped minus sign, or omission caught across the 8 course PDFs so you don’t memorize an error before the exam.</p>
      <div class="table-wrap mt-12">
        <table class="data-table">
          <thead><tr><th>Source</th><th>Topic</th><th>What PDF Wrote</th><th>Verified Correction</th></tr></thead>
          <tbody>
            ${PDF_ERRATA.map(e => `
              <tr>
                <td class="mono" style="white-space:nowrap;">${e.where}</td>
                <td><strong>${e.topic}</strong></td>
                <td style="color:var(--red);">${e.pdfWrote}</td>
                <td style="color:var(--green);font-weight:600;">${e.verifiedFix}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  if (spotlightZ) {
    const wrap = main.querySelector('#guide-z-wrap');
    const rowEl = wrap && wrap.querySelector(`tr[data-grow="${spotlightZ.slice(0, 3)}"]`);
    if (wrap && rowEl) wrap.scrollTop = Math.max(0, rowEl.offsetTop - 90);
  }

  main.querySelector('#btn-print').addEventListener('click', () => window.print());
  main.querySelectorAll('[data-dec]').forEach(b => {
    b.addEventListener('click', () => { decisionActive = b.dataset.dec; render(); });
  });
  const zInput = main.querySelector('#guide-z-search');
  zInput.addEventListener('input', e => {
    guideZQuery = e.target.value;
    render();
    const again = document.getElementById('guide-z-search');
    if (again) { again.focus(); again.setSelectionRange(again.value.length, again.value.length); }
  });
}

// ==================== GLOBAL WIRE-UP ====================
document.querySelectorAll('[data-tab]').forEach(btn => {
  btn.addEventListener('click', () => setTab(btn.dataset.tab));
});
document.getElementById('btn-home').addEventListener('click', () => {
  state.activeModule = null;
  setTab('learn');
});
document.getElementById('btn-ar').addEventListener('click', () => {
  state.showAr = !state.showAr;
  saveState();
  applyChromePrefs();
  toast(state.showAr ? 'Arabic intuition ON (EN + عربي)' : 'English-only exam mode');
});
document.getElementById('btn-theme').addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  saveState();
  applyChromePrefs();
});

// Register offline service worker (safe on HTTPS / localhost)
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

// Initial paint
document.querySelectorAll('[data-tab]').forEach(el => el.classList.toggle('active', el.dataset.tab === state.tab));
render();
