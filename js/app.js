import { MODULES, DECISION_MAP, PDF_ERRATA } from './data/curriculum.js';
import { EXAMPLES } from './data/examples.js';
import { generateFreshProblem } from './data/quiz.js';
import { TOPICS, LESSONS } from './data/lessons.js';
import { BANK, TOPIC_NAMES, lessonFor, lessonsOf, questionsOf, startSession, validSession, sessionItems, secondsLeft, result, recordAnswer, finish, checkNumber, normalizeNumber } from './study.js';
import { buildCourseZTable, zTableInverseClosest } from './math.js';
import { mountGroupedLab } from './labs/lab-grouped.js';
import { mountVennLab, mountBayesLab } from './labs/lab-venn.js';
import { mountPmfPdfLab } from './labs/lab-pmf-pdf.js';
import { mountDiscreteLab } from './labs/lab-discrete.js';
import { mountNormalLab } from './labs/lab-normal.js';

const STORAGE_KEY = 'statready_state_v1';
const Z_TABLE = buildCourseZTable();
const main = document.querySelector('#main-content');
const state = readState();
const labList = {
  grouped:['Histogram & ogives',mountGroupedLab], venn:['Venn diagrams',mountVennLab],
  bayes:['Bayes tree',mountBayesLab], pmfpdf:['Probability mass & density',mountPmfPdfLab],
  discrete:['Three count models',mountDiscreteLab], normal:['Normal curve & Z-table',mountNormalLab]
};
const titles = {learn:'Learn',labs:'Labs',examples:'Examples',practice:'Practice',guide:'Guide'};
const text = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const arabic = value => `<p class="ar-box" lang="ar" dir="rtl">${value}</p>`;
const action = (id,label,style='soft') => `<button type="button" class="btn btn-${style}" data-action="${id}">${label}</button>`;
const options = (pairs,selected) => pairs.map(([key,label])=>`<option value="${key}" ${selected===key?'selected':''}>${text(label)}</option>`).join('');
const picker = (id,label,pairs,selected) => `<select class="picker" id="${id}" aria-label="${label}">${options(pairs,selected)}</select>`;
const progress = (n,total) => `<progress value="${n}" max="${total}" aria-label="Progress"></progress>`;
const groupTitle = id => TOPICS.find(t=>t.id===id).title;
const questionById = id => BANK.find(q=>q.id===id);
let hint = false, exampleShown = null, guideTab = 'formula', guideZQuery = '', lookupMode = 'z';
let decisionActive = DECISION_MAP[0].id;
let fresh = null, reveal = 0, freshTopic = 'any', draft = [], marks = [];
let examMenu = 'start';
let storageWarning = false;

function readState() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch {}
  const ids = (list,pool) => pool.filter(q=>Array.isArray(list) && list.includes(q.id)).map(q=>q.id);
  const completedModules = ids(saved.completedModules,TOPICS);
  return {
    theme:saved.theme==='dark'?'dark':'light', showAr:saved.showAr!==false,
    version:2, checking:saved.checking,
    tab:saved.version===2 && ['learn','labs','examples','practice','guide'].includes(saved.tab)?saved.tab:'learn',
    activeLab:saved.activeLab, activeModule:saved.version===2?saved.activeModule:null, step:saved.step||{},
    done:ids(saved.done,LESSONS), completedModules, mistakes:ids(saved.mistakes,BANK),
    lessonAnswers:saved.lessonAnswers||{}, last:saved.last, session:validSession(saved.session)?saved.session:null,
    exFilter:saved.exFilter||'all', exMode:saved.exMode||'step', example:saved.example,
    lastMock:saved.lastMock
  };
}

function save() {
  try { localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); }
  catch {
    if(!storageWarning) {
      storageWarning = true;
      const note = document.createElement('p');
      note.className='callout trap';
      note.textContent='Saving is unavailable here. Keep this page open to retain your progress.';
      main.before(note);
    }
  }
}

function preferences() {
  document.documentElement.dataset.theme = state.theme;
  document.body.classList.toggle('hide-ar', !state.showAr);
  const ar = document.querySelector('#btn-ar');
  ar.setAttribute('aria-pressed',String(state.showAr));
  ar.textContent=state.showAr?'EN + عربي':'EN only';
  document.querySelector('#btn-theme').textContent=state.theme==='dark'?'☼':'☾';
}

function render(top=true) {
  save();
  preferences();
  document.querySelectorAll('[data-tab]').forEach(b=>{
    b.classList.toggle('active',b.dataset.tab===state.tab);
    if(b.dataset.tab===state.tab) b.setAttribute('aria-current','page');
    else b.removeAttribute('aria-current');
  });
  const screens = {learn:learn,labs:labs,practice:practice,guide:guide,examples:examples};
  screens[state.tab]();
  document.title=`${titles[state.tab]} · StatReady`;
  if(top) window.scrollTo({top:0,behavior:'instant'});
}

function go(tab) {
  state.tab=tab;
  hint=false;
  examMenu='start';
  render();
}
function openLesson(l) {
  state.checking=null;
  state.activeModule=l.module;
  state.step[l.module]=l.id;
  state.last=l.id;
  go('learn');
}
function currentLesson(id) {
  const list=lessonsOf(id);
  return list.find(l=>l.id===state.step[id]) || list.find(l=>!state.done.includes(l.id)) || list[0];
}
function nextLesson() {
  const left=LESSONS.filter(l=>!state.done.includes(l.id));
  const last=LESSONS.find(l=>l.id===state.last);
  if(last && !state.done.includes(last.id)) return last;
  return left.find(l=>l.module===last?.module) || left[0] || LESSONS[0];
}
function learn() {
  if(TOPICS.some(t=>t.id===state.activeModule)) return lesson(currentLesson(state.activeModule));
  const next=nextLesson();
  const finished=state.done.length===LESSONS.length;
  const s=state.session;
  main.innerHTML=`
    <section class="study-home">
      <div class="overline">Engineering statistics · Chapters 1–3</div>
      <h1>${finished?'Review your course':state.done.length?'Continue learning':'Start with the basics'}</h1>
      <div class="start-box">
        <div class="flex-between"><strong>${next.title}</strong><span class="meter">${state.done.length} / ${LESSONS.length} steps</span></div>
        ${progress(state.done.length,LESSONS.length)}
        <div class="main-actions">${action('resume',finished?'Review lessons →':state.done.length?'Continue →':'Start learning →','primary')}
          ${action('practice',s?(s.finished?'See results':'Resume quiz'):state.mistakes.length?'Review mistakes':'Try 5 questions')}</div>
      </div>
      <h2 class="section-label">Choose a topic</h2>
      <div class="topic-list">${TOPICS.map((t,i)=>{
        const list=lessonsOf(t.id);
        const n=list.filter(l=>state.done.includes(l.id)).length;
        return `<button class="topic-row" data-action="topic/${t.id}">
          <span class="number">${n===list.length?'✓':'0'+(i+1)}</span>
          <span><strong>${t.title}</strong><span class="ar-inline" lang="ar">${t.ar}</span></span>
          <span class="meter">${n}/${list.length}</span><span class="chevron">›</span></button>`;
      }).join('')}</div>
    </section>`;
}

function choices(q,picked,feedback,order=q.options.map((_,i)=>i),compact=false) {
  return `<div class="option-list ${compact && q.options.every(o=>o.length<=8)?'short-options':''}">${order.map((i,n)=>{
    const status = feedback ? (i===q.correct?'correct':picked===i?'wrong':'') : picked===i?'selected':'';
    return `<button class="opt-btn ${status}" data-action="pick/${i}" aria-pressed="${picked===i}" ${feedback?'disabled':''}>
      <span class="opt-key">${status==='correct'?'✓':status==='wrong'?'×':String.fromCharCode(65+n)}</span>
      <span>${text(q.options[i])}</span></button>`;
  }).join('')}</div>`;
}
function explanation(q,picked) {
  return `<div class="feedback ${picked===q.correct?'right':'miss'}" role="status">
    <strong>${picked===q.correct?'Correct.':'Answer · '+text(q.options[q.correct])}</strong> ${text(q.explain)}
    ${arabic(text(q.ar))}</div>`;
}
function lesson(l) {
  const mod=MODULES.find(m=>m.id===l.module);
  const list=lessonsOf(mod.id), i=list.indexOf(l);
  const picked=state.lessonAnswers[l.id], answered=picked!==undefined;
  const unseen=list.find(q=>!state.done.includes(q.id));
  const onLast=i===list.length-1;
  const checking=state.checking===l.id;
  const lab=l.id==='m3-bayes'||l.id==='m3-total'?'bayes':mod.labId;
  main.innerHTML=`<section class="study">
    <div class="step-head">${action('topics','‹ Topics','link')}
      <label class="step-picker">Step ${i+1} of ${list.length} ⌄
        ${picker('step-choice','Jump to step',list.map((q,n)=>[q.id,`${n+1}. ${q.title}`]),l.id)}
      </label>
    </div>
    <div class="card lesson">
      <div class="flex-between overline"><span>${groupTitle(l.module)}</span><span>${checking ? "Quick check" : mod.chapter.split(" · ")[0]}</span></div>
      ${progress(i+1,list.length)}
      ${!checking ? `<h1>${l.title}</h1><p>${text(l.idea)}</p>
      <div class="illustration">${l.example.split('|').map(v=>`<span>${text(v)}</span>`).join('')}</div>
      ${arabic(l.tip)}
      <div class="step-actions">
        ${i?action('prev','← Back'):action('topics','All topics')}
        ${action('check',answered?'Review question →':'Try a question →','primary')}
      </div>` : `<div class="check">
        <div class="flex-between">${action('reread','‹ Read again','link')}${answered?'':action('hint',hint?'Hide hint':'Hint','link')}</div>
        <h2>${text(l.q)}</h2>
        ${hint && !answered?`<p class="callout">${text(l.hint)}</p>`:''}
        ${choices(l,picked,answered,undefined,true)}
        ${answered?explanation(l,picked):''}
      </div>
      <div class="step-actions">
        ${answered?action('again','Try again'):'<span></span>'}
        ${action('next',!onLast?(answered?'Next step →':'Skip for now →'):unseen?(list.some(x=>x!==l&&!state.done.includes(x.id))?'Unanswered steps':'All topics'):'Finish topic →',answered?'primary':'soft')}
      </div>`}
    </div>
    <div class="study-tools">${action('worked','Worked example') }${lab?action('lab/'+lab,'Open lab'):''}${action('moduleQuiz',state.session?'My quiz':'Topic quiz')}</div>
    <details class="card reference"><summary>Formulas &amp; full notes</summary>
      ${mod.sections.map(sec=>`<h2>${sec.heading}</h2>${arabic(sec.ar)}${sec.html}`).join('')}
    </details></section>`;
}
function endTopic(mod) {
  const list=lessonsOf(mod);
  const next=LESSONS.find(l=>!state.done.includes(l.id));
  const missed=list.filter(l=>state.mistakes.includes(l.id));
  main.innerHTML=`<section class="study card"><div class="overline">${groupTitle(mod)}</div>
    <h1>${list.length} checks completed</h1>
    <p>${missed.length?`Review ${missed.length} missed ${missed.length===1?'question':'questions'} while the method is fresh.`:'You answered every check correctly.'}</p>
    <div class="study-tools">${missed.length && !state.session?action('topicRetry','Review mistakes','primary'):''}
      ${action('moduleQuiz',state.session?'My quiz':'Topic quiz')}
      ${next?action('resume','Continue learning →','primary'):action('exam','Exam practice →','primary')}
      ${action('topics','All topics')}</div></section>`;
  window.scrollTo(0,0);
}

function labs() {
  const lab=Object.hasOwn(labList,state.activeLab)?state.activeLab:'grouped';
  main.innerHTML=`<section class="study wide"><div class="toolbar"><h1>Visual labs</h1>
    ${picker('lab-choice','Choose a lab',Object.entries(labList).map(([id,[label]])=>[id,label]),lab)}</div>
    <div id="lab"></div></section>`;
  const container=document.querySelector('#lab');
  labList[lab][1](container);
  container.addEventListener('click',e=>{
    if(e.target.closest('.chart-size')){
      const big=container.classList.toggle('zoom-chart');
      e.target.textContent=big?'Fit chart':'Enlarge chart';
      const stage=container.querySelector('.svg-stage');
      stage.scrollLeft=(stage.scrollWidth-stage.clientWidth)/2;
    }
  });
}
function exampleList() {
  return EXAMPLES.filter(ex=> state.exFilter==='all'||(state.exFilter==='errata'&&ex.erratum)||ex.cat===state.exFilter||ex.chapterTag===state.exFilter);
}
function examples() {
  const list=exampleList(),ex=list.find(x=>x.id===state.example)||list[0],i=list.indexOf(ex);
  const count=state.exMode==='solved'?ex.steps.length:exampleShown??(state.exMode==='step'?1:0);
  const full=count===ex.steps.length;
  main.innerHTML=`<section class="study">
    <div class="toolbar"><h1>Worked examples</h1>
      ${picker('filter','Example group',[['all','All examples'],['rev','Revision Q1–14'],...Object.entries(TOPIC_NAMES),['errata','Notes corrections']],state.exFilter)}</div>
    ${picker('example','Choose a problem',list.map((x,j)=>[x.id,(j+1)+'. '+x.title]),ex.id)}
    <div class="seg">${[['step','Step by step'],['quiz','Quiz me'],['solved','Full solution']].map(([key,title])=>action('mode/'+key,title,state.exMode===key?'primary':'soft')).join('')}</div>
    <article class="ex-card">
      <span class="overline">${ex.source}</span><h2>${ex.title}</h2>
      <div class="ex-prompt">${ex.prompt}</div>
      ${count && ex.ar?arabic(ex.ar):''}
      <div class="step-list">${ex.steps.slice(0,count).map(st=>`<div class="step-item"><div class="step-tag">${st.tag}</div><div class="step-body">${st.html}</div></div>`).join('')}</div>
      ${full?`<div class="callout ok"><strong>Answer</strong><br>${text(ex.answer)}</div>${ex.erratum?`<div class="callout trap">${text(ex.erratum)}</div>`:''}`:''}
      <div class="ex-actions">
        ${full?action('hide','Hide & retry'):action('reveal',`Show step ${count+1} of ${ex.steps.length}`,'primary')}
        ${full?'':action('all','Show answer')}
      </div>
    </article>
    <div class="flex-between">${i?action('before','← Previous'):''}<span>${i+1} of ${list.length}</span>${i+1<list.length?action('after','Next example →'):''}</div>
  </section>`;
}
function launch(mode,pool=BANK) {
  if(!state.session && pool.length) state.session=startSession(mode,pool);
  go('practice');
}
function clockLabel(s) {
  const left=secondsLeft(s);
  return [Math.floor(left/60),left%60].map(x=>String(x).padStart(2,'0')).join(':');
}
function updateClock() {
  const s=state.session;
  if(s?.mode!=='mock'||s.finished) return false;
  const clock=document.querySelector('#clock');
  if(clock) clock.textContent=clockLabel(s);
  if(secondsLeft(s)) return false;
  finish(state);
  s.expired=true;
  render();
  return true;
}
function practice() {
  if(state.session) return quiz(state.session);
  if(examMenu==='numbers') return numbers();
  const last=state.lastMock;
  const traps=BANK.filter(q=>q.trap);
  main.innerHTML=`<section class="study">
    <h1>Practice &amp; exams</h1>
    <div class="card exam-panel">
      <h2>Quick practice</h2><p>Five questions, one per topic. Get a hint or check the reasoning after each answer.</p>
      ${action('quick','Start 5 questions →','primary')}
    </div>
    <div class="card exam-panel">
      <h2>Timed mock exam</h2><p>15 mixed questions · 30 minutes. Review answers before grading. The timer keeps running if you leave.</p>
      ${last?`<p>Last score <strong>${Number(last.right)} / ${Number(last.total)}</strong></p>`:''}
      ${action('mock','Start exam')}
    </div>
    <div class="card exam-panel">
      <h2>Choose what to practise</h2>
      <div class="study-tools">${state.mistakes.length?action('mistakes','My mistakes ('+state.mistakes.length+')','primary'):'<span class="muted">No mistakes to retry yet</span>'}
        ${action('numbers','New numbers') }${action('traps','Tricky questions ('+traps.length+')')}</div>
      ${picker('practice-group','Choose a topic',[['all',`All ${BANK.length} questions`],...TOPICS.map(t=>[t.id,t.title+' ('+questionsOf(t.id).length+')']),['ch1','All chapter 1 ('+BANK.filter(q=>q.ch==='ch1').length+')'],['ch3','All chapter 3 ('+BANK.filter(q=>q.ch.startsWith('ch3')).length+')']],'all')}
      ${action('groupQuiz','Start topic practice')}
    </div>
  </section>`;
}
const problemTypes={any:'Mixed practice',raw_stats:'Range, median & mean',counting:'Counting',bayes:'Bayes’ rule',pmf_k:'Find k and the mean',pdf_clamp:'Density & limits',hyper:'Hypergeometric',binom:'Binomial',poisson:'Poisson',normal_fwd:'Normal · find area',normal_inv:'Normal · find Z'};
function newProblem(){
  fresh=generateFreshProblem(freshTopic);
  draft=[];marks=[];reveal=0;
  examMenu='numbers';render();
}
function numbers() {
  main.innerHTML=`<section class="study">
    <div class="toolbar">${action('exit','‹ Practice','link')}${picker('problem-type','Problem type',Object.entries(problemTypes),freshTopic)}</div>
    <div class="card"><span class="overline">${fresh.tag}</span>
      <h2>${fresh.prompt}</h2>
      <form id="calculate">
        ${fresh.fields.map(([label,expected,places=4],i)=>`<label class="answer-row">${label}
          <input type="text" inputmode="decimal" autocomplete="off" name="ans${i}" placeholder="${places?'To '+places+' decimals':'Whole number'}" value="${text(draft[i]??'')}">
          ${marks.length?`<small class="${marks[i]?'good':'retry'}">${marks[i]?'Correct':marks[i]===null?'Enter a number':'Try again'}</small>`:''}</label>`).join('')}
        <div class="ex-actions"><button class="btn btn-primary" type="submit">Check answer</button>${action('fresh','New numbers')}</div>
      </form>
      ${reveal>0?`<div class="callout">${fresh.hint1}</div>`:''}
      ${reveal>1?`<div class="callout">${fresh.hint2}</div>`:''}
      ${reveal===3?`<div class="callout ok">${fresh.solution}</div>${arabic(fresh.ar)}`:`<div class="ex-actions">${reveal<2?action('more',reveal?'Show setup':'Get a hint'):''}${action('solution','Show solution')}</div>`}
    </div></section>`;
}
function quiz(s) {
  if(s.finished) return results(s);
  const items=sessionItems(s),q=items[s.idx], picked=s.answers[q.id], exam=s.mode==='mock';
  const feedback=!exam && picked!==undefined;
  const {skipped}=result(s);
  main.innerHTML=`<section class="study">
    <div class="toolbar">
      ${action('quit','‹ Exit','link')}
      <strong>${s.review?'Review':`Question ${s.idx+1} of ${items.length}`}</strong>
      ${exam?`<strong id="clock">${clockLabel(s)}</strong>`:action('review','Overview','link')}
    </div>
    ${s.confirmExit?`<div class="card"><h2>End this attempt?</h2>
      <p>Leaving here discards this attempt. To keep it, use the other tabs or close the page.${exam?' The timer will continue.':''}</p>
      <div class="ex-actions">${action('keep','Keep going','primary')}${action('exit','Discard attempt')}</div></div>`:
    s.review?`<div class="card"><h1>${skipped.length?'Check before grading':'All questions answered'}</h1>
      <p>${skipped.length?`${skipped.length} unanswered. Blanks count as missed.`:'Tap a number to revisit it.'}</p>
      <div class="jump-grid">${items.map((item,i)=>`<button data-action="jump/${i}" class="btn ${s.answers[item.id]===undefined?'blank':'btn-soft'}" aria-label="Question ${i+1}, ${s.answers[item.id]===undefined?'unanswered':'answered'}">${i+1}${s.answers[item.id]===undefined?' ·':' ✓'}</button>`).join('')}</div>
      <div class="ex-actions">${skipped.length?action('jump/'+items.indexOf(skipped[0]),'First unanswered','primary'):action('jump/'+s.idx,'Back')}
        ${action('grade',skipped.length?'Grade with blanks':'Grade answers',skipped.length?'soft':'primary')}</div></div>`:
    `<div class="card question">
      ${progress(s.idx+1,items.length)}
      <span class="overline">${TOPIC_NAMES[q.ch]}</span>
      <h2>${text(q.q)}</h2>
      ${choices(q,picked,feedback,s.order[q.id])}
      ${feedback?explanation(q,picked):!exam && s.hints[q.id]?`<div class="callout">${text(q.hint)}</div>`:''}
      <div class="step-actions">
        ${s.idx?action('jump/'+(s.idx-1),'← Back'):''}
        ${exam?action('review','Review','link'):!feedback?action('quizHint',s.hints[q.id]?'Hide hint':'Hint','link'):''}
        ${s.idx+1<items.length?action('jump/'+(s.idx+1),picked===undefined?'Skip →':'Next →','primary'):action('review','Review & finish','primary')}
      </div>
      ${feedback?action('recap/'+q.id,'Review the idea','link'):''}
    </div>`}</section>`;
}
function results(s) {
  const {missed,skipped,scores,right,total}=result(s);
  main.innerHTML=`<section class="study">
    <div class="card">
      <div class="overline">${s.expired?'Time is up':s.mode==='mock'?'Mock exam':'Practice'} · Results</div>
      <h1>${right} / ${total} correct</h1>
      <p>${missed.length?`${missed.length} to review, including ${skipped.length} unanswered.`:'All correct. Try new numbers to check the method.'}</p>
      <div class="score-list">${Object.entries(scores).map(([id,v])=>`<div class="flex-between"><span>${TOPIC_NAMES[id]}</span><strong>${v.right} / ${v.total}</strong></div>`).join('')}</div>
      <div class="ex-actions">${missed.length?action('retry','Retry these '+missed.length,'primary'):''}${action('exit','Back to practice')}</div>
    </div>
    ${[...missed,...sessionItems(s).filter(q=>!missed.includes(q))].map(q=>{
      const a=s.answers[q.id], ok=q.correct===a;
      return `<details class="card" ${ok?'':'open'}><summary>${ok?'✓':'Review'} · Q${s.ids.indexOf(q.id)+1} · ${text(q.q)}</summary>
        ${ok?'':`<p>Your answer · ${text(q.options[a]??'Unanswered')}</p>`}
        <p><strong>Answer · ${text(q.options[q.correct])}</strong></p><p>${text(q.explain)}</p>${arabic(text(q.ar))}
        ${action('recap/'+q.id,'Review · '+lessonFor(q).title,'link')}</details>`;
    }).join('')}</section>`;
}
function guide() {
  const d=DECISION_MAP.find(item=>item.id===decisionActive);
  main.innerHTML=`<section class="study">
    <div class="toolbar"><h1>Exam guide</h1>${action('print','Print','link')}</div>
    <div class="seg">${[['formula','Formulas'],['casio','Casio'],['z','Z-table'],['fix','Notes']].map(([key,title])=>action('guide/'+key,title,guideTab===key?'primary':'soft')).join('')}</div>
    ${guideTab==='formula'?`<div class="card">
      <h2>Which formula fits?</h2>
      ${picker('decision','Question type',DECISION_MAP.map((v,i)=>[v.id,['Raw data','Grouped data','Counting','Events & sets','Bayes’ rule','Discrete PMF','Continuous PDF','Hypergeometric','Binomial','Poisson','Normal'][i]]),decisionActive)}
      <p>${text(d.cue)}</p>${arabic(text(d.arCue))}
      <div class="illustration">${text(d.formula)}</div><p>${text(d.trap)}</p>
    </div>`:guideTab==='z'?`<div class="card">
      <h2>Find a table entry</h2>
      <div class="lookup">${picker('lookup','Look up by',[['z','Z score'],['area','Left area']],lookupMode)}
      <input id="lookup-value" type="text" inputmode="decimal" aria-label="Table value" placeholder="${lookupMode==='z'?'1.25':'0.9000'}" value="${text(guideZQuery)}">
      ${lookupMode==='z'?'<button type="button" class="btn btn-soft" aria-label="Change sign" data-action="sign">±</button>':''}</div>
      <p id="lookup-result" aria-live="polite"></p>
      <div class="ztable-wrap"><table class="ztable">
        <thead><tr><th>Z</th>${Z_TABLE[0].cells.map((_,i)=>`<th>.0${i}</th>`).join('')}</tr></thead>
        <tbody>${Z_TABLE.map(r=>`<tr><td class="z-row-hdr">${r.rowLabel}</td>${r.cells.map(c=>`<td data-z="${c.z}">${c.str}</td>`).join('')}</tr>`).join('')}</tbody>
      </table></div></div>`:guideTab==='fix'?`<h2>Check the handwritten notes</h2>${PDF_ERRATA.map(e=>`<details class="card"><summary>${text(e.topic)}</summary><small>${e.where}</small><p>In the notes · ${text(e.pdfWrote)}</p><div class="callout ok">${text(e.verifiedFix)}</div></details>`).join('')}`:calculator()}
  </section>`;
  if(guideTab==='z') lookup();
}
function lookup() {
  const output=main.querySelector('#lookup-result'), raw=normalizeNumber(guideZQuery);
  const num=Number(raw), area=lookupMode==='area';
  main.querySelector('.z-hi-cell')?.classList.remove('z-hi-cell');
  if(!raw || !/^[-+]?(?:\d+\.?\d*|\.\d+)$/.test(raw) || (area ? num<0.001||num>0.999 : Math.abs(num)>3.09)) {
    output.textContent=area?'Enter a left area from 0.001 to 0.999.':'Enter Z from −3.09 to 3.09. The table shows positive Z.';
    return;
  }
  const negative=area?num<0.5:num<0;
  const z=area?zTableInverseClosest(negative?1-num:num).zStr:Math.abs(num).toFixed(2);
  const el=main.querySelector(`[data-z="${z}"]`);
  el.classList.add('z-hi-cell');
  output.textContent=`Z ≈ ${negative?'−':''}${z} · Left area ≈ ${negative?'1 − '+el.textContent+' = '+(1-Number(el.textContent)).toFixed(4):el.textContent}. Row ${z.slice(0,3)}, column 0.0${z.at(-1)}.`;
  const wrap=main.querySelector('.ztable-wrap');
  wrap.scrollTop=el.offsetTop-90;
  wrap.scrollLeft=el.offsetLeft-wrap.clientWidth/2;
}
function calculator(){
  return `<div class="card"><h2>Casio fx-991ES / fx-570ES</h2>
    <h3>Mean and sample spread</h3>
    <ol><li>Choose MODE → STAT → 1-VAR.</li><li>Enter each reading with =, then AC.</li><li>SHIFT → 1 → Var. Choose x̄ for the mean or sx for the sample standard deviation. Square sx for sample variance.</li></ol>
    <p>σx gives the population standard deviation. Check the labels if your menu numbers differ.</p>
    <h3>Counting and distributions</h3>
    <div class="illustration"><span>nPr → n SHIFT × r</span><span>nCr → n SHIFT ÷ r</span><span>x! → x SHIFT x⁻¹</span><span>eˣ → SHIFT ln</span></div>
    <p>For a continuous density, check the area using the definite integral key and the limits inside the support.</p>
  </div>`;
}

function exampleAt(index) {
  state.example=exampleList()[index]?.id;
  exampleShown=null;
  render();
}
function advance(l,dir) {
  const list=lessonsOf(l.module), next=list[list.indexOf(l)+dir]||list.find(x=>!state.done.includes(x.id));
  if(next) return openLesson(next);
  endTopic(l.module);
}
function pickAnswer(index) {
  if(state.tab==='learn') {
    const l=currentLesson(state.activeModule);
    state.lessonAnswers[l.id]=index;
    if(!state.done.includes(l.id)) state.done.push(l.id);
    if(lessonsOf(l.module).every(x=>state.done.includes(x.id)) && !state.completedModules.includes(l.module)) state.completedModules.push(l.module);
    recordAnswer(state,l,index);
  } else {
    const s=state.session, q=sessionItems(s)[s.idx];
    s.answers[q.id]=index;
    if(s.mode!=='mock') recordAnswer(state,q,index);
  }
  render(false);
  main.querySelector('.step-actions')?.scrollIntoView({block:'nearest'});
}
function handle(cmd,id) {
  if(updateClock()) return;
  const l=currentLesson(state.activeModule),s=state.session;
  const list=exampleList(),ex=list.find(x=>x.id===state.example)||list[0];
  switch(cmd){
    case 'topics': state.activeModule=null;return go('learn');
    case 'topic':return openLesson(currentLesson(id));
    case 'resume':return openLesson(nextLesson());
    case 'pick':return pickAnswer(Number(id));
    case 'prev':return advance(l,-1);
    case 'next':{
      const list=lessonsOf(l.module);
      if (list.at(-1)===l && list.filter(x=>!state.done.includes(x.id)).every(x=>x.id===l.id) && !state.done.includes(l.id)) return handle('topics');
      return advance(l,1);
    }
    case 'check':state.checking=l.id;return render();
    case 'reread':state.checking=null;hint=false;return render();
    case 'hint':hint=!hint;return render(false);
    case 'again':delete state.lessonAnswers[l.id];hint=false;return render();
    case 'moduleQuiz':return launch('drill',questionsOf(l.module));
    case 'topicRetry':return launch('retry',lessonsOf(l.module).filter(q=>state.mistakes.includes(q.id)));
    case 'lab':state.activeLab=id;return go('labs');
    case 'worked':{
      const example=TOPICS.find(t=>t.id===l.module).example;
      state.example=({
        'm1-frequency':'ex-ch1-balls','m1-middle':'rev-q1-q4','m2-running':'ex-ch1-puzzle90',
        'm3-complement':'rev-q5','m3-union':'ex-ch2-tests','m3-given':'ex-ch2-tests','m3-independent':'ex-ch2-tests',
        'm3-bayes':'ex-ch2-plants','m3-total':'ex-ch2-plants','m4-cdf':'rev-q8-q9','m4-integral':'rev-q10-q11',
        'm4-mass':'rev-q6-q7','m5-poisson':'ex-ch3p2-poisson','m5-approx':'ex-ch3p2-poisson',
        'm5-binomial':'ex-ch3p2-binom','m5-tail':'ex-ch3p2-binom','m6-inverse':'rev-q12-q14','m6-read':'rev-q12-q14'
      })[l.id]||example;
      state.exFilter=l.ch;state.exMode='step';exampleShown=null;return go('examples');
    }
    case 'after':return exampleAt(list.indexOf(ex)+1);
    case 'before':return exampleAt(list.indexOf(ex)-1);
    case 'mode':state.exMode=id;exampleShown=null;return render();
    case 'hide':state.exMode='quiz';exampleShown=0;return render();
    case 'reveal':case 'all':
      exampleShown=cmd==='all'?ex.steps.length:(exampleShown??(state.exMode==='step'?1:0))+1;
      render(false);
      main.querySelector('.step-item:last-child')?.scrollIntoView({block:'nearest'});return;
    case 'practice':return s?go('practice'):state.mistakes.length?handle('mistakes'):launch('quick');
    case 'exam':return go('practice');
    case 'quick':case 'mock':return launch(cmd);
    case 'mistakes':return launch('retry',BANK.filter(q=>state.mistakes.includes(q.id)));
    case 'traps':return launch('drill',BANK.filter(q=>q.trap));
    case 'groupQuiz':{
      const key=main.querySelector('#practice-group').value;
      return launch('drill',key==='all'?BANK:key.startsWith('ch')?BANK.filter(q=>q.ch.startsWith(key)):questionsOf(key));
    }
    case 'quit':s.confirmExit=true;return render();
    case 'keep':s.confirmExit=false;return render();
    case 'exit':state.session=null;return go('practice');
    case 'quizHint':{const k=s.ids[s.idx];s.hints[k]=!s.hints[k];return render(false);}
    case 'jump':s.idx=Number(id);s.review=false;return render();
    case 'review':s.review=true;return render();
    case 'grade':finish(state);return render();
    case 'retry':state.session=null;return launch('retry',result(s).missed);
    case 'recap':return openLesson(lessonFor(questionById(id)));
    case 'fresh':case 'numbers':return newProblem();
    case 'more':reveal++;return render(false);
    case 'solution':reveal=3;return render(false);
    case 'guide':guideTab=id;return render();
    case 'sign':{
      const raw=normalizeNumber(guideZQuery);
      guideZQuery=raw.startsWith('-')?raw.slice(1):'-'+raw.replace(/^\+/,'');
      const field=main.querySelector('#lookup-value');
      field.value=guideZQuery;
      field.focus();
      return lookup();
    }
    case 'print':return window.print();
  }
}
main.addEventListener('click',e=>{
  const button=e.target.closest('button[data-action]');
  if(button && !button.disabled) handle(...button.dataset.action.split('/'));
});
main.addEventListener('change',e=>{
  const value=e.target.value;
  switch(e.target.id){
    case 'step-choice':return openLesson(questionById(value));
    case 'lab-choice':state.activeLab=value;return render();
    case 'example':state.example=value;exampleShown=null;return render();
    case 'filter':state.exFilter=value;return exampleAt(0);
    case 'problem-type':freshTopic=value;return newProblem();
    case 'decision':decisionActive=value;return render();
    case 'lookup':lookupMode=value;guideZQuery='';return render();
  }
});
main.addEventListener('input',e=>{
  if(e.target.id==='lookup-value'){guideZQuery=e.target.value;lookup();}
  if(e.target.form?.id==='calculate'){
    draft=Array.from(new FormData(e.target.form).values());
    marks=[];main.querySelectorAll('.answer-row small').forEach(x=>x.remove());
  }
});
main.addEventListener('submit',e=>{
  e.preventDefault();
  draft=Array.from(new FormData(e.target).values());
  marks=fresh.fields.map(([,answer,places=4],i)=>checkNumber(draft[i],answer,places));
  if(marks.every(x=>x===true)) reveal=3;
  render(false);
});
document.querySelectorAll('[data-tab]').forEach(btn=>btn.addEventListener('click',()=>{
  if(btn.dataset.tab==='learn'&&state.tab==='learn') state.activeModule=null;
  go(btn.dataset.tab);
}));
document.querySelector('#btn-home').addEventListener('click',()=>handle('topics'));
document.querySelector('#btn-ar').addEventListener('click',()=>{state.showAr=!state.showAr;save();preferences();});
document.querySelector('#btn-theme').addEventListener('click',()=>{state.theme=state.theme==='dark'?'light':'dark';save();preferences();});
document.addEventListener('visibilitychange',updateClock);
window.addEventListener('pageshow',updateClock);
setInterval(updateClock,1000);
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !document.documentElement.hasAttribute('data-standalone')) {
  const previous = navigator.serviceWorker.controller;
  if(previous) navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});
  navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
if(!updateClock()) render();
