import { EXAM_QUESTIONS } from './data/quiz.js';
import { LESSONS, TOPICS } from './data/lessons.js';

export const BANK = [...EXAM_QUESTIONS, ...LESSONS];
export const TOPIC_NAMES = {ch1:'Data', ch2:'Probability', ch3p1:'PMF & PDF', ch3p2:'Count models', ch3p3:'Normal'};
const byId = new Map(BANK.map(q => [q.id,q]));
const steps = ['m1-middle','m1-spread','m2-width','m2-boundary','m2-running','m1-spread',
  'm3-ways','m3-ways','m3-complement','m3-complement','m3-independent','m3-bayes',
  'm4-integral','m4-cdf','m4-mass','m4-constant','m5-approx','m5-approx','m5-poisson',
  'm5-hyper','m6-tail','m6-between','m6-inverse','m6-z'];
export const lessonFor = q => q.module ? q : byId.get(steps[Number(q.id.slice(1)) - 1]);
export const lessonsOf = mod => LESSONS.filter(l => l.module === mod);
export const questionsOf = mod => BANK.filter(q => lessonFor(q).module === mod);

export function shuffle(items) {
  const copy = items.slice();
  for(let i=copy.length-1;i>0;i--) {
    const j = Math.floor(Math.random()*(i+1));
    [copy[i],copy[j]] = [copy[j],copy[i]];
  }
  return copy;
}

export function selection(mode, pool=BANK) {
  if (mode === 'mock' || mode === 'quick') {
    const n = mode === 'mock' ? 3 : 1;
    return shuffle(Object.keys(TOPIC_NAMES).flatMap(ch => {
      const group = BANK.filter(q => q.ch === ch);
      if (ch !== 'ch1' || n === 1) return shuffle(group).slice(0,n);
      // Include both raw and grouped data on every full paper.
      const pair = TOPICS.slice(0,2).map(t => shuffle(questionsOf(t.id))[0]);
      return [...pair,shuffle(group.filter(q=>!pair.includes(q)))[0]];
    }));
  }
  return shuffle(pool);
}

export function startSession(mode,pool,now=Date.now()) {
  const items = selection(mode,pool);
  const order = Object.fromEntries(items.map(q=>[q.id,shuffle(q.options.map((_,i)=>i))]));
  return {mode,ids:items.map(q=>q.id),order,idx:0,answers:{},hints:{},finished:false,
    deadline:mode==='mock' ? now + 1800000 : null};
}
export function validSession(s) {
  return s && s.ids?.length && s.ids[s.idx] && s.hints && s.answers &&
    ['mock','quick','drill','retry'].includes(s.mode) &&
    (s.mode!=='mock' || Number.isFinite(s.deadline)) &&
    s.ids.every(id => byId.has(id) && s.order?.[id]?.slice().sort().join() === byId.get(id).options.map((_,i)=>i).join());
}
export const sessionItems = s => s.ids.map(id=>byId.get(id));
export const secondsLeft = (s,now=Date.now()) => Math.max(0,Math.ceil((s.deadline-now)/1000));
export function result(s) {
  const items = sessionItems(s);
  const missed = items.filter(q=>s.answers[q.id] !== q.correct);
  const skipped = items.filter(q=>s.answers[q.id] === undefined);
  const scores = {};
  for(const q of items) {
    const row = scores[q.ch] ??= {right:0,total:0};
    row.total++;
    if(s.answers[q.id]===q.correct) row.right++;
  }
  return {missed,skipped,scores,right:items.length-missed.length,total:items.length};
}
export function recordAnswer(state,q,index) {
  const ids = new Set(state.mistakes);
  if(index===q.correct) ids.delete(q.id);
  else ids.add(q.id);
  state.mistakes = [...ids];
}
export function finish(state) {
  const s = state.session;
  if (!s || s.finished) return;
  s.finished = true;
  s.review = false;
  const {right,total} = result(s);
  for(const q of sessionItems(s)) if(s.mode==='mock' || s.answers[q.id]===undefined) recordAnswer(state,q,s.answers[q.id]);
  if(s.mode==='mock') state.lastMock = {right,total};
}
export function normalizeNumber(raw) {
  return raw.trim().replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[٫,]/g,'.').replace('−','-');
}
export function checkNumber(raw,expected,places) {
  const value = normalizeNumber(raw);
  if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value)) return null;
  return Math.abs(Number(value)-expected) <= (places ? 0.5*10**(-places)+1e-10 : 0);
}
