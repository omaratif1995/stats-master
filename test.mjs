import assert from 'node:assert/strict';
import test from 'node:test';
import {generateFreshProblem} from './js/data/quiz.js';
import {TOPICS,LESSONS} from './js/data/lessons.js';
import {EXAMPLES} from './js/data/examples.js';
import {BANK, TOPIC_NAMES, lessonFor, questionsOf, startSession, validSession, sessionItems, secondsLeft, result, recordAnswer, finish, checkNumber} from './js/study.js';
import {computeGroupedStats, hypergeomPMF, binomialPMF, poissonPMF, zTableLookup, buildCourseZTable, zTableInverseClosest} from './js/math.js';

const close=(v,w)=>assert.ok(Math.abs(v-w)<1e-10,`${v} differs from ${w}`);
test('Course and answer-key integrity',()=>{
  assert.equal(LESSONS.length,36);
  assert.equal(EXAMPLES.length,19);
  assert.equal(new Set(BANK.map(q=>q.id)).size,60);
  assert.equal(TOPICS.flatMap(t=>questionsOf(t.id)).length,BANK.length);
  for(const t of TOPICS) assert.ok(EXAMPLES.some(ex=>ex.id===t.example && ex.cat===t.ch));
  for(const q of BANK) {
    assert.equal(q.options.length,new Set(q.options).size);
    assert.ok(q.options[q.correct] && q.ar && q.explain && q.hint);
    assert.equal(lessonFor(q).ch,q.ch);
  }
  assert.deepEqual(LESSONS.map(q=>q.options[q.correct]),[
    '12','Time between stops','144°','£3','3','3',
    '0.5','2.45','9','35','25','48',
    '1/3','10','24','0.3','0.25','Independent','6%','30%',
    '0.9','0.25','2','0','1/5','9/16',
    '6/15','6/16','0.5','e⁻²','3',
    '−2','1.3 and 0.06','0.6915','0.6826','112.8'
  ]);
});
test('500 mixed papers and quick rounds cover all five exam areas',()=>{
  for(let n=0;n<500;n++) for(const mode of ['mock','quick']) {
    const s=startSession(mode), paper=sessionItems(s);
    assert.ok(validSession(s));
    assert.equal(new Set(s.ids).size,mode==='mock'?15:5);
    for(const ch of Object.keys(TOPIC_NAMES)) assert.equal(paper.filter(q=>q.ch===ch).length,mode==='mock'?3:1);
    if(mode==='mock') for(const id of ['m1','m2']) assert.ok(paper.some(q=>lessonFor(q).module===id));
  }
});
test('Reload, timer, blanks, retry and grading exactly once',()=>{
  const attempt=startSession('mock',BANK,100);
  attempt.idx=4;
  const items=sessionItems(attempt);
  items.slice(0,12).forEach(q=>attempt.answers[q.id]=q.correct);
  attempt.answers[items[12].id]=(items[12].correct+1)%items[12].options.length;
  const state={session:JSON.parse(JSON.stringify(attempt)),mistakes:[]};
  const s=state.session;
  assert.ok(validSession(s));
  assert.equal(s.idx,4);assert.deepEqual(s.order,attempt.order);
  assert.equal(secondsLeft(s,100),1800);
  assert.equal(secondsLeft(s,1800099),1);
  assert.equal(secondsLeft(s,2000000),0);
  finish(state);
  assert.deepEqual(state.lastMock,{right:12,total:15});
  assert.equal(result(s).skipped.length,2);
  assert.deepEqual(state.mistakes,s.ids.slice(12));
  recordAnswer(state,items[12],items[12].correct);
  finish(state);
  assert.equal(state.mistakes.length,2);
  assert.ok(!validSession({...s,ids:['unknown']}));
});
test('Each random generator accepts rounded responses, rejects blanks and wrong answers',()=>{
  for(const type of ['raw_stats','counting','bayes','pmf_k','pdf_clamp','hyper','binom','poisson','normal_fwd','normal_inv']){
    for(let i=0;i<100;i++){
      const p=generateFreshProblem(type);
      assert.ok(p.hint1&&p.hint2&&p.solution&&p.ar);
      for(const [,value,places=4] of p.fields) {
        assert.ok(Number.isFinite(value));
        assert.equal(checkNumber(value.toFixed(places),value,places),true);
        assert.equal(checkNumber(String(value+1),value,places),false);
        assert.equal(checkNumber('',value,places),null);
      }
    }
  }
  assert.equal(checkNumber('٠٫١٢٥',0.125,4),true);
  assert.equal(checkNumber('0,25',0.25,4),true);
  assert.equal(checkNumber('1a',1,0),null);
});
test('Grouped frequencies, sample variance and ties',()=>{
  const data=fs=>fs.map((f,i)=>({f,lb:19.25+i*.3,ub:19.55+i*.3,x:19.4+i*.3}));
  const g=computeGroupedStats(data([2,2,9,4,2,1]));
  close(g.mean,20.075);close(g.median,20.05);close(g.mode,20.025);
  close(g.variance,.09*29.75/19);close(g.variance,g.varianceShort);close(g.mean,g.meanShort);
  assert.equal(g.sd.toFixed(4),'0.3754');
  assert.equal(g.cv.toFixed(2),'1.87');
  assert.equal(computeGroupedStats(data([1,1,1])).tiedMode,true);
  assert.ok(Number.isNaN(computeGroupedStats(data([1])).sd));
});
test('Discrete examples and normal table',()=>{
  close(hypergeomPMF(0,18,6,4),495/3060);
  close(hypergeomPMF(1,18,6,4),1320/3060);
  close(binomialPMF(3,5,.5),10/32);
  close(poissonPMF(2,12),72*Math.exp(-12));
  for(const [z,p] of [[0,.5],[1.25,.8944],[1.36,.9131],[1.5,.9332],[1.32,.9066],[2.15,.9842],[3.09,.999]]) close(zTableLookup(z),p);
  const cells=buildCourseZTable().flatMap(r=>r.cells);
  assert.equal(cells.length,310);
  for(const c of cells) assert.equal(zTableLookup(c.zNum),Number(c.str));
  for(const [area,z] of [[.6,.25],[.9,1.28],[.9075,1.33]])close(zTableInverseClosest(area).z,z);
});
