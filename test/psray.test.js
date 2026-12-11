import { test } from 'node:test';
import assert from 'node:assert/strict';
import { combine, parseProfile, fetchProfile } from '../docs/assets/psray.js';
import { trophies, grades } from '../docs/assets/trophies.js';

const remoteId = id => 5000 + 2*id;
const communication = 'NPWR21085_00';
const id = 'Example_User';
const parse = body => parseProfile(body, id, trophies);

function fixture(unlocked = []) {
  const items = trophies.map(t => ({
    psn_trophy_id:t.id, id:remoteId(t.id), type:grades[t.grade].toLowerCase(),
    np_communication_id:communication
  })).reverse();
  const player = {
    psnid:id.toUpperCase(), earned_trophies:unlocked.map(remoteId),
    earned_trophies_at:{}, trophy_progress:{}
  };
  for (const [index,grade] of grades.entries()) {
    player['earned_' + grade.toLowerCase()] = unlocked.filter(n=>trophies[n].grade===index).length;
  }
  return {data:{
    trophy_set:{id:42972, np_communication_id:communication},
    groups:[{psn_group_id:'default', trophies:items}], viewer_progress:player
  }};
}

test('map PSRay IDs to PS5 order and only use supported, valid progress', () => {
  const body = fixture([1,4,15]);
  const player = body.data.viewer_progress;
  player.earned_trophies_at[remoteId(1)] = new Date(2020,1,1,12).toISOString();
  player.earned_trophies_at[remoteId(4)] = 'invalid';
  for (const [n,progress] of [[13,72],[14,17],[15,3],[16,43],[17,-1],[18,4.3],[21,2],[47,389]]) {
    player.trophy_progress[remoteId(n)] = {progress};
  }
  const snapshot = parse(body);
  assert.deepEqual(snapshot.dates, {1:'2020-02-01',4:'unknown',15:'unknown'});
  assert.deepEqual(snapshot.counts, {stunts:17,actions:389});
  assert.equal(snapshot.gamePercent,72);
  assert.deepEqual(parse(fixture()).dates,{});
  const complete = parse(fixture(trophies.map(t=>t.id)));
  assert.equal(Object.keys(complete.dates).length,54);
  assert.equal(complete.dates[0],undefined);
});

test('reject missing profiles, wrong sets, mixed players and incomplete or inconsistent data', () => {
  const missing = fixture();
  missing.data.viewer_progress = null;
  assert.throws(()=>parse(missing), /no public GTA VI/);
  for (const corrupt of [
    d=>d.trophy_set.np_communication_id='OTHER',
    d=>d.viewer_progress.psnid='Someone_Else',
    d=>d.groups[0].trophies.pop(),
    d=>d.groups[0].trophies[0].id=d.groups[0].trophies[1].id,
    d=>d.groups[0].trophies[0].type='platinum',
    d=>d.viewer_progress.earned_trophies.push(remoteId(1)),
    d=>d.viewer_progress.earned_trophies[0]=1,
    d=>d.viewer_progress.earned_bronze=10
  ]) {
    const body = fixture([1]);
    corrupt(body.data);
    assert.throws(()=>parse(body),/unexpected trophy set or player/);
  }
});

test('older snapshots cannot remove progress or replace a known date with unknown', () => {
  const old = {...parse(fixture([1,2])), dates:{1:'2020-04-12',2:'unknown'},counts:{stunts:12},gamePercent:54};
  const incoming = {...parse(fixture([1,3])),counts:{stunts:8,activities:3},gamePercent:50};
  const merged = combine(old,incoming);
  assert.deepEqual(merged.dates,{1:'2020-04-12',2:'unknown',3:'unknown'});
  assert.deepEqual(merged.counts,{stunts:12,activities:3});
  assert.equal(merged.gamePercent,54);
  const other = {...incoming,id:'Another_User'};
  assert.deepEqual(combine(old,other),other);
});

test('reject malformed IDs locally and perform only a public read without credentials', async t => {
  const fetch = t.mock.method(globalThis,'fetch',async () => Response.json(fixture()));
  for(const value of ['user@example.org','ab','A name','01ab','A'.repeat(17)]) {
    await assert.rejects(fetchProfile(value,trophies), /Enter a PSN online ID/);
  }
  assert.equal(fetch.mock.callCount(),0);
  await fetchProfile(id,trophies);
  const [url,opts] = fetch.mock.calls[0].arguments;
  assert.equal(url.href,'https://api.psray.net/trophies/42972?lang=en&psnid=Example_User');
  assert.equal(opts.credentials,'omit');
  assert.equal(opts.referrerPolicy,'no-referrer');
  assert.equal(opts.body,undefined);
  fetch.mock.mockImplementation(async()=>new Response('',{status:429}));
  await assert.rejects(fetchProfile(id,trophies),/Wait a few minutes/);
});
