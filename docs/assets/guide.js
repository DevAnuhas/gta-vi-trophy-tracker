// Editorial estimates for this tracker. Challenge and amount of work are separate.
// [earliest suggested chapter, challenge (1–3), work (1–5)].
// Story milestones are sequenced separately so a later chapter never jumps the line.
const requirements = {
  13:[5,3,5], 14:[1,2,5], 15:[1,1,3], 16:[1,3,4], 17:[1,3,4], 18:[1,2,4],
  19:[1,1,1], 20:[1,2,2], 21:[3,1,3], 22:[1,1,4], 23:[2,1,3], 24:[1,2,5],
  25:[3,2,4], 26:[3,2,3], 27:[2,1,4], 28:[2,2,3], 29:[1,1,4], 30:[1,1,5],
  31:[1,2,5], 32:[2,2,1], 33:[2,2,2], 34:[1,1,3], 35:[1,2,2], 36:[1,2,1],
  37:[1,2,2], 38:[3,2,2], 39:[4,2,3], 40:[4,1,1], 41:[1,1,4], 42:[1,2,4],
  43:[1,1,1], 44:[3,1,1], 45:[2,1,1], 46:[2,1,3], 47:[1,1,5], 48:[3,2,2],
  49:[1,1,2], 50:[1,2,2], 51:[3,1,4], 52:[1,1,3], 53:[2,1,3], 54:[2,1,2]
};
const story = [1,2,7,3,8,4,9,10,11,5,12,6];
const milestones = {1:1,2:2,7:2,3:3,8:3,4:4,9:4,10:4,11:4,5:5,12:5,6:6};
const labels = ['','Easy','Moderate','Hard'];
const workLabels = ['','One objective','Short task','Several steps','Long task','Long grind'];

function inferredChapter(earned) {
  return story.reduce((n,id) => earned(id) ? Math.max(n, milestones[id]) : n, 1);
}

function rankRemaining(catalog, {earned, tally, completedGoals, chapter, mode='easy', gamePercent=0}) {
  const current = chapter || inferredChapter(earned);
  const nextStory = story.find(id => !earned(id));
  const opening = current === 1 && !earned(1) && !catalog.some(t => earned(t.id));
  const result = [];
  for (const t of catalog) {
    if (t.id === 0 || earned(t.id)) continue;
    const id=t.id, step=story.indexOf(id);
    const isStory=step>=0;
    const [start,skill,work] = isStory ? [Math.min(5,milestones[id]),1,2] : requirements[id];
    const max=id===13 ? 35 : t.goal;
    const n=id===13 ? completedGoals : t.key ? Math.min(tally(t.key),max) : 0;
    const fraction=max ? n/max : 0;
    // Do not equate the game's weighted completion percentage to checklist rows.
    const progress=id===13 ? Math.max(fraction,gamePercent/100) : fraction;
    const met=progress===1;
    const gated=!n && !progress && (isStory ? id!==nextStory : (start>current || opening));
    const next=id===nextStory;
    const late=isStory && id!==nextStory;
    const remaining=max ? max-n : null;
    const almost=progress>=0.8 || (remaining===1 && n>0);
    const time=Math.max(1,Math.ceil(work*(1-progress)));
    const effort=skill+time;
    const tier=met ? 0 : gated ? 4 : almost ? 1 : 2;
    const diff=isStory?'Story':labels[skill];
    const duration=isStory?'Main mission':workLabels[work];
    const stage=late?'Later story':gated?(opening && start===1?'After the opener':('Chapter '+start+'+')):'';
    let why;
    if (met) why='Target reached. Check your PS5 for the unlock.';
    else if (isStory) why=next?'Next unchecked story milestone.':'Follow the main story in order.';
    else if (stage) why='Plan for '+stage.toLowerCase()+'.';
    else if (id===13 && gamePercent) why=gamePercent+'% game completion reported by PSRay.';
    else if (n) {
      const amount=(max>=100000?'$':'')+remaining.toLocaleString('en-US');
      why=(id===13?'Checklist goals':t.unit)+' · '+amount+' left';
    } else if (skill===1 && work===1) why='One objective, no long collection to finish.';
    else if (work>=4) why='Make progress while working on other trophies.';
    else if (skill===3) why='Allow time to practise this challenge.';
    else why=duration+' · '+diff.toLowerCase()+' difficulty.';
    const score = (next && id===1 && opening ? -1 : effort) - progress;
    result.push({t, tier, next, step, start, skill, score, progress, diff, duration, why, stage, met, n, max});
  }
  return result.sort((a,b)=>{
    if (a.tier!==b.tier) return a.tier-b.tier;
    if (a.tier===4) {
      if (a.start!==b.start) return a.start-b.start;
      if (a.step!==b.step) return a.step-b.step;
    }
    if (mode==='closest' && a.progress!==b.progress) return b.progress-a.progress;
    return a.score-b.score || a.skill-b.skill || b.t.rarity-a.t.rarity || a.t.id-b.t.id;
  });
}

export { inferredChapter, rankRemaining };
