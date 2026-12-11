import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rankRemaining, inferredChapter } from '../docs/assets/guide.js';
import { trophies } from '../docs/assets/trophies.js';

function guide({ unlocked=[], counts={}, completedGoals=0, ...settings }={}) {
  return rankRemaining(trophies, {
    earned: id => unlocked.includes(id),
    tally: key => counts[key] ?? 0,
    completedGoals, ...settings
  });
}

test('the guide covers exactly the remaining requirements, through platinum', () => {
  const ids = trophies.slice(1).map(t => t.id);
  for (let n=0; n<=54; n++) {
    const list = guide({unlocked:ids.slice(0,n)});
    assert.deepEqual(list.map(e=>e.t.id).sort((a,b)=>a-b), ids.slice(n));
    assert.ok(list.every(e=>e.diff && e.duration && e.why && Number.isFinite(e.score)));
  }
});

test('new players start at the opener and later chapters are deferred', () => {
  const [first, ...later] = guide();
  assert.equal(first.t.id,1);
  assert.ok(later.every(e=>e.stage));
  const after = guide({unlocked:[1]});
  assert.equal(after[0].diff,'Easy');
  assert.equal(after[0].start,1);
  assert.equal(after.find(e=>e.t.id===2).next,true);
  assert.equal(after.find(e=>e.t.id===7).stage,'Later story');
  assert.equal(after.find(e=>e.t.id===40).stage,'Chapter 4+');
  assert.equal(guide({unlocked:[1],chapter:4}).find(e=>e.t.id===40).stage,'');
  assert.equal(inferredChapter(id=>id===6),6);
  assert.equal(inferredChapter(id=>id===7),2);
});

test('easy mode favors a short objective, closest mode favors the largest completed share', () => {
  const state = {unlocked:[1], counts:{stunts:125, range:10}};
  const quick = guide(state)[0];
  assert.equal(quick.diff,'Easy');
  assert.equal(quick.duration,'One objective');
  assert.equal(guide({...state,mode:'closest'})[0].t.key,'stunts');
  for (const mode of ['easy','closest']) {
    const [near] = guide({unlocked:[1],counts:{stunts:249},mode});
    assert.equal(near.t.key,'stunts');
    assert.match(near.why,/1 left/);
    const [met] = guide({unlocked:[1],counts:{stunts:300},mode});
    assert.equal(met.t.id,14);
    assert.equal(met.n,250);
    assert.equal(met.met,true);
  }
});

test('game completion helps ranking but does not fill checklist rows', () => {
  const [first] = guide({unlocked:[1], completedGoals:12, gamePercent:99});
  assert.equal(first.t.id,13);
  assert.equal(first.n,12);
  assert.equal(first.progress,0.99);
  assert.equal(first.met,false);
  assert.match(first.why,/99%/);
});
