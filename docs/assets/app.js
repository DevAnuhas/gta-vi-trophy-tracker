
import { trophies, grades, groups, sets, tasks, goals, links } from './trophies.js';
import { createSync } from './sync.js';
import { inferredChapter, rankRemaining } from './guide.js';
import { icon, mountIcons, medal } from './icons.js';
import { pages, stages, home, base, reading, structuredData } from './site.js';

const badges = trophies.map(({id}) => base + 'assets/trophies/' + id + '.png');
const $=s=>document.querySelector(s);
const all=s=>Array.from(document.querySelectorAll(s));
const dialog=$('#modal'), search=$('#query'), mainList=$('#rows');
const localKey="grand-theft-auto-vi.platinum.v1";
const today=()=>{let d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
const fmtDate=d=>d==='unknown'?'Date unknown':new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
const fresh=()=>({version:1,dates:{},notes:{},counts:{},pins:[],spoilers:false});
let page=document.documentElement.dataset.view, state=fresh(), status='all', grade='', category='', order='psn', asc=true, remainingOnly=false, saved=true;
let pendingImport, toastTimer, undo, revealed=new Set(), detailId=null, corrupt=false;
const isDate=s=>typeof s==='string' && /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0,10)===s && s<=today();
const isId=id=>Number.isInteger(id)&&id>=0&&id<trophies.length;
const escaped=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const isObject=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
function validate(raw){
  const assert=ok=>{if(!ok)throw new Error('Unrecognized or damaged backup')};
  assert(isObject(raw)&&raw.version===1&&[raw.notes,raw.dates,raw.counts].every(isObject)&&Array.isArray(raw.pins)&&typeof raw.spoilers==='boolean');
  const clean=fresh();
  for(const [key,map] of [['notes',raw.notes],['dates',raw.dates]]){
    for(const [id,value] of Object.entries(map)){
      assert(String(+id)===id&&isId(+id));
      if(key==='dates') assert(+id>0&&(isDate(value)||value==='unknown'));
      else assert(typeof value==='string'&&value.length<=4000);
      clean[key][id]=value;
    }
  }
  assert(raw.pins.every(isId)&&new Set(raw.pins).size===raw.pins.length);
  clean.pins=raw.pins.slice();
  clean.spoilers=raw.spoilers;
  for(const [key,n] of Object.entries(raw.counts)){
    assert(Object.hasOwn(goals,key)&&Number.isInteger(n)&&n>=0&&n<=goals[key]);
    clean.counts[key]=n;
  }
  return clean;
}
function load(){
  let raw;
  try{raw=localStorage.getItem(localKey);localStorage.setItem(localKey+'.test','1');localStorage.removeItem(localKey+'.test')}catch{saved=false}
  if(raw)try{state=validate(JSON.parse(raw))}catch{saved=false;corrupt=true}
}
function saveLabel(){
  $('#saved').innerHTML=icon(saved?'verified':'info',16)+'<span>'+(saved?'Saved locally':'Session only')+'</span>';
  $('#saved').classList.toggle('warning',!saved);
  $('#saved').title=saved?'Saved in this browser. Open settings to back up progress.':'Local save unavailable. Export a backup before closing.';
}
function save(){
  try{
    if(corrupt)throw new Error('Original save preserved');
    localStorage.setItem(localKey,JSON.stringify(state)); saved=true;
  }catch{saved=false}
  saveLabel();
}
function toast(msg,revert){
  const box=$('#toast');
  clearTimeout(toastTimer);undo=revert;
  box.innerHTML=icon('verified',18)+'<span>'+escaped(msg)+'</span>'+(revert?'<button data-action="undo">Undo</button>':'');
  box.hidden=false;toastTimer=setTimeout(closeToast,4200);
}
function closeToast(){$('#toast').hidden=true;undo=null;clearTimeout(toastTimer)}
const sync = createSync({
  popup,dialog,toast,manual:()=>state,
  isEditing:()=>Boolean(document.activeElement?.matches('input,textarea,select')),
  snapshotChanged:()=>{
    closeToast();
    render();
    return complete();
  }
});
const synced=id=>sync.current()?.dates[id];
function allDates(){
  const dates={...state.dates};
  for(const [id,date] of Object.entries(sync.current()?.dates||{})){
    if(!dates[id]||date!=='unknown')dates[id]=date;
  }
  return dates;
}
const complete=()=>Object.keys(allDates()).length===54;
const earned=id=>id===0?complete():Boolean(state.dates[id]||synced(id));
function dateOf(id){
  if(id===0){
    if(!complete())return '';
    const dates=Object.values(allDates());
    return dates.includes('unknown')?'unknown':dates.sort().at(-1);
  }
  return synced(id)==='unknown'?(state.dates[id]||'unknown'):synced(id)||state.dates[id]||'';
}
const total=()=>complete()?55:Object.keys(allDates()).length;
// A confirmed trophy implies a lower bound, without overwriting manual progress.
const linked=new Map(trophies.filter(t=>t.key).map(t=>[t.key,t]));
const checklistKeys=new Set(tasks.map(([key])=>key));
function floorFor(key){
  if(earned(13)&&checklistKeys.has(key))return goals[key];
  if(key==='story'&&earned(6))return 1;
  const t=linked.get(key);
  return Math.max(t&&earned(t.id)?t.goal:0,sync.current()?.counts[key]||0);
}
const tally=key=>Math.max(state.counts[key]||0,floorFor(key));
const pinned=id=>state.pins.includes(id);
const hidden=t=>state.spoilers && t.secret && !earned(t.id) && !revealed.has(t.id);
const titleOf=t=>hidden(t)?'Hidden trophy #'+(t.id+1):t.name;
const taskCount=(list=tasks)=>list.filter(([key,,goal])=>tally(key)>=goal).length;
const fmt=(key,n)=>(goals[key]>=100000?'$':'')+n.toLocaleString('en-US');
const bar=p=>`<div class="meter small"><div style="width:${p}%"></div></div>`;
function summary(){
  const n=total(),pct=Math.round(100*n/55);
  $('#headline').innerHTML=complete() && page==='trophies'?'<span>Platinum</span> unlocked':pages[page].heading;
  $('#summary').innerHTML=`<b>${n}</b> <span class="slash">/</span> <b>55</b> trophies earned`;
  $('#pct').textContent=pct+'%';
  $('#progress').setAttribute('aria-valuenow',n);
  $('#progress div').style.width=(100*n/55)+'%';
  $('#medals').innerHTML=grades.map((g,i)=>{
    const list=trophies.filter(t=>t.grade===i);
    const have=list.filter(t=>earned(t.id)).length;
    return `<button type="button" data-grade="${i}" title="${g} · ${have} of ${list.length} earned" aria-label="Filter by ${g}, ${have} of ${list.length} earned" aria-pressed="${page==='trophies'&&grade===String(i)}">${medal(i,26)}<b>${have}</b><span>/</span>${list.length}</button>`;
  }).join('');
}
function setStatus(){
  $('#status').innerHTML=[['all','All',55],['locked','Locked',55-total()],['earned','Earned',total()],['pins','Saved',state.pins.length]].map(([key,label,n])=>
    `<button data-status="${key}" aria-pressed="${status===key}" ${key==='pins'?'aria-label="Bookmarked trophies, '+n+'" title="Bookmarks"':''}>${key==='pins'?icon('bookmark',16):''}${label}<span>${n}</span></button>`).join('');
}
const gradeLabel=g=>`<span class="grade g${g}">${medal(g,20)}${grades[g]}</span>`;
const sortLabels={easy:'Easiest first',psn:'PS5 order',name:'Trophy name',grade:'Grade',category:'Category',rarity:'Rarity',date:'Date earned'};
function matching(){
  const q=search.value.trim().toLowerCase().replace(/[‘’]/g,"'");
  const ranks=order==='easy'?new Map(guideEntries('easy').map(({t},i)=>[t.id,i])):null;
  return trophies.filter(t=>{
    if(scope && (t.id===0||scope==='cleanup'&&(t.id===13||t.category==='Story')))return false;
    if(status==='locked' && earned(t.id) || status==='earned' && !earned(t.id)||status==='pins'&&!pinned(t.id))return false;
    if(grade!==''&&t.grade!==Number(grade)||category&&t.category!==category)return false;
    if(!q)return true;
    const text=[titleOf(t),t.category,grades[t.grade],hidden(t)?'':[t.objective,state.notes[t.id]].join(' ')].join(' ');
    return text.toLowerCase().replace(/[‘’]/g,"'").includes(q);
  }).sort((a,b)=>{
    if(ranks)return (ranks.get(a.id)??(a.id?101:100))-(ranks.get(b.id)??(b.id?101:100));
    const value=t=>order==='psn'?t.id:order==='name'?titleOf(t):order==='date'?dateOf(t.id):t[order];
    let x=value(a),y=value(b);
    if(order==='date'&&(!x||!y))return Number(!x)-Number(!y)||a.id-b.id;
    return (asc?1:-1)*(typeof x==='number'?x-y:x.localeCompare(y))||a.id-b.id;
  });
}
function row(t){
  const {id,grade:g,rarity,key,goal}=t;
  const done=earned(id),mask=hidden(t),name=titleOf(t),value=id===13?taskCount():tally(key),max=id===13?35:goal;
  const label=escaped(name);
  const btnLabel=synced(id)?'Synced from PSRay · '+label:id===0?'View platinum requirements':`${done?'Unmark':'Mark earned'} ${label}`;
  const count=value&&!done&&!mask?`<span class="mini">${fmt(key,Math.min(value,max))} / ${fmt(key,max)}</span>`:'';
  return `<div class="row row-grid${done?' done':''}" role="listitem" data-item="${id}">
    <button class="mark" ${id===0||synced(id)?`data-detail="${id}"`:`data-toggle="${id}" aria-pressed="${done}"`} aria-label="${btnLabel}" title="${btnLabel}">${id===0&&!done?icon('lock',20):`<span class="box">${icon('check',16)}</span>`}</button>
    <button class="identity" data-detail="${id}" title="${mask?'Reveal this trophy':'Details, progress and notes'}">
      ${mask?`<span class="cover hidden-art">${icon('eyeoff',21)}</span>`:`<img class="cover" loading="lazy" width="52" height="52" src="${badges[id]}" alt="">`}
      <span class="copy">
        <span class="t-name">${label}${synced(id)?'<span class="sync-badge" title="Synced from PSRay">'+icon('cloud',15)+'</span>':''}${state.notes[id]&&!mask?icon('note',14):''}${count}</span>
        <span class="objective">${mask?'Open to reveal this trophy.':escaped(t.objective)}</span>
        <span class="mobile-grade">${gradeLabel(g)}${done?' · '+fmtDate(dateOf(id)):''}</span>
      </span>
    </button>
    <div class="grade-col">${gradeLabel(g)}</div><div class="cat-col"><span class="tag">${t.category}</span></div>
    <div class="rarity-col" title="${rarity.toFixed(2)}% of tracked Exophase players earned this trophy">${icon('diamond',16)}${rarity.toFixed(2)}%</div>
    <button data-pin="${id}" class="pin iconbutton" aria-label="Bookmark ${label}" aria-pressed="${pinned(id)}" title="${pinned(id)?'Remove bookmark':'Bookmark'}">${icon('bookmark',19)}</button>
    <button class="more iconbutton" aria-label="Open ${label}" data-detail="${id}">${icon('chevron',17)}</button>
  </div>`;
}
function renderRows(){
  renderNext();
  setStatus();
  const list=matching();
  const filters=[scope&&['scope',scope==='cleanup'?'Side objectives':'Required for platinum'],grade!==''&&['grade',grades[+grade]],category&&['category',category],order!=='psn'&&['sort',sortLabels[order]+(order==='easy'?'':asc?' ↑':' ↓')]].filter(Boolean);
  $('#nfilters').hidden=!filters.some(([k])=>k==='grade'||k==='category');
  $('#nfilters').textContent=filters.filter(([k])=>k==='grade'||k==='category').length;
  $('#applied').hidden=!filters.length;
  $('#applied').innerHTML=filters.map(([key,label])=>`<button data-clear="${key}" class="chip">${label}${icon('x',14)}</button>`).join('')+(filters.length>1?'<button class="link" data-action="clear">Clear all</button>':'');
  all('[data-sort]').forEach(b=>{
    const active=order===b.dataset.sort;
    b.classList.toggle('active',active);
    b.innerHTML=(b.dataset.sort==='name'?'Trophy':sortLabels[b.dataset.sort])+(active?(asc?' ↑':' ↓'):icon('sort',12));
  });
  mainList.innerHTML=list.length?list.map(row).join(''):`<div class="empty">${icon(status==='pins'?'bookmark':'search',27)}<h3>${status==='pins'&&!state.pins.length?'No bookmarks yet':'No matching trophies'}</h3><p>${status==='pins'&&!state.pins.length?'Use the bookmark beside a trophy to keep it here.':'Try a different search or change your filters.'}</p><button class="outline" data-action="clear">Show all trophies</button></div>`;
  $('#resultCount').textContent=`Showing ${list.length} of 55 trophies`;
}
function resetFilters(){
  scope='';status='all';grade=category=search.value='';order='psn';asc=true;
}
function render(){
  summary();
  for(const name of ['trophies','checklist','roadmap']){
    $('#'+name).hidden=page!==name;
    const nav=$(`[data-page="${name}"]`);
    if(page===name)nav.setAttribute('aria-current','page');else nav.removeAttribute('aria-current');
  }
  if(page==='trophies')renderRows();
  else if(page==='checklist')renderChecklist();
  else renderRoadmap();
}
function go(name, push=true){
  if(dialog.open)dialog.close();
  const next=pages[name];
  const url=base+next.path;
  if(push && location.pathname!==url) history.pushState(null,'',url);
  if(name!==page){
    page=name;
    document.documentElement.dataset.view=name;
    document.title=next.title;
    $('link[rel=canonical]').href=home+next.path;
    $('meta[property="og:url"]').content=home+next.path;
    all('meta[property="og:title"],meta[name="twitter:title"]').forEach(el=>el.content=next.title);
    all('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"]').forEach(el=>el.content=next.description);
    $('#structured').textContent=structuredData(name);
    $('#reading').innerHTML=reading(name);
  }
  render();
  if(push)window.scrollTo({top:0,behavior:'instant'});
}
window.addEventListener('popstate',()=>{
  const name=Object.keys(pages).find(key=>location.pathname===base+pages[key].path);
  if(name)go(name,false);
});
function toggleTrophy(id){
  if(id===0||synced(id))return;
  const before=state.dates[id];
  const previous=total();
  if(before)delete state.dates[id];
  else state.dates[id]=today();
  if(dialog.open)dialog.close();
  save();render();
  const revert=()=>{
    if(before)state.dates[id]=before;
    else delete state.dates[id];
    save();render();
  };
  if(complete()&&previous<55)showWin(id);
  else toast(before?'Trophy marked locked':'Trophy earned · '+total()+' / 55',revert);
}
function togglePin(id){
  if(pinned(id))state.pins.splice(state.pins.indexOf(id),1);else state.pins.push(id);
  save();
  if(page==='trophies')renderRows();
  if(dialog.open){
    const b=dialog.querySelector('[data-pin]');
    if(b)b.setAttribute('aria-pressed',String(pinned(id)));
  }
}


function popup(title,body,style=''){
  closeToast();
  dialog.className=style;
  dialog.innerHTML=`<div class="dialog-inner"><header class="dialog-top"><h2 id="modalTitle">${title}</h2><button aria-label="Close" class="iconbutton" data-action="close">${icon('x',22)}</button></header>${body}</div>`;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function stepper(key,label){
  const max=goals[key],n=tally(key),inc=max>=100000?1000:1,min=floorFor(key);
  if(min===max)return '<span class="confirmed">'+icon('verified',16)+'Earned</span>';
  return `<div class="stepper">
    <button data-change="${-inc}" data-key="${key}" aria-label="Subtract ${inc} from ${escaped(label)}" ${n<=min?'disabled':''}>${icon('minus',16)}</button>
    <input type="number" data-count="${key}" min="${min}" max="${max}" step="1" value="${n}" aria-label="${escaped(label)}" inputmode="numeric">
    <button data-change="${inc}" data-key="${key}" aria-label="Add ${inc} to ${escaped(label)}" ${n>=max?'disabled':''}>${icon('plus',16)}</button>
  </div>`;
}
function progressDetail(t){
  if(!t.key&&t.id!==0&&t.id!==13)return '';
  const {key,id}=t;
  const n=id===0?Math.min(total(),54):id===13?taskCount():tally(key),max=id===0?54:id===13?35:t.goal;
  const shared=tasks.find(([k])=>k===key);
  const unit=id===0?'Required trophies':id===13?'Checklist goals':t.unit;
  return `<div id="detail-progress" class="subpanel">
    <div class="between"><b>${unit}</b><strong>${fmt(key,Math.min(n,max))} / ${fmt(key,max)}</strong></div>${bar(100*Math.min(n,max)/max)}
    ${key?`<div class="between counterline">${stepper(key,unit)}<span>${earned(id)?'Trophy confirmed':n>=max?'Target met. Confirm the unlock on PS5.':fmt(key,max-n)+' to go'}</span></div>`:''}
    ${shared?`<button class="link" data-goal="${key}">100% checklist · ${fmt(key,n)} / ${fmt(key,shared[2])} ${icon('arrow',15)}</button>`:''}
    ${id===13?`<button class="link" data-go="checklist">Open 100% checklist ${icon('arrow',15)}</button>`:''}
    ${id===0&&!complete()?`<button class="link" data-action="needed">Show ${54-n} remaining ${icon('arrow',15)}</button>`:''}
  </div>`;
}
function showDetails(id){
  const t=trophies[id];
  detailId=id;
  if(hidden(t)){
    popup('Hidden trophy',`<p>Spoiler protection is on. Reveal this trophy’s name, artwork and objective for this session?</p><button class="primary full" data-reveal="${id}">Reveal trophy</button>`);
    return;
  }
  const date=dateOf(id);
  popup(`${gradeLabel(t.grade)}<span class="dot">·</span>${t.category}`,
  `<div class="detail-title"><img class="cover" alt="" src="${badges[id]}"><div><h3>${escaped(t.name)}</h3><p>${escaped(t.objective)}</p></div></div>
  <div class="tip">${escaped(t.tip)}</div>
  ${!date&&id?detailEffort(id):''}
  ${id===13&&sync.current()?.gamePercent&&!date?`<p class="game-progress">PSRay reports ${sync.current().gamePercent}% in-game completion.</p>`:''}
  ${progressDetail(t)}
  <div class="detail-meta"><span>${icon('diamond',16)} ${t.rarity.toFixed(2)}% earned on Exophase</span>${date?id===0||synced(id)?`<span>${fmtDate(date)}</span>`:`<label>Earned <input type="date" max="${today()}" data-date="${id}" value="${date==='unknown'?'':date}"></label>`:''}</div>
  <label class="notes">Notes<textarea placeholder="Where you left off, what to try next…" rows="3" data-note="${id}" maxlength="4000">${escaped(state.notes[id]||'')}</textarea></label>
  <div class="actions">
  <button class="outline pin square" data-pin="${id}" aria-label="Bookmark trophy" title="Bookmark trophy" aria-pressed="${pinned(id)}">${icon('bookmark',20)}</button>
  ${synced(id)?`<button class="outline" data-action="sync">${icon('cloud')}Synced from PSRay</button>`:id===0?`<button class="primary" data-action="close">${complete()?'Platinum unlocked':'Got it'}</button>`:`<button class="${date?'outline':'primary'}" data-toggle="${id}">${icon(date?'x':'check')}${date?'Mark as locked':'Mark as earned'}</button>`}</div>`,'details');
}
function showWin(last){
  popup('Platinum unlocked',`<div class="victory"><img src="${badges[0]}" alt=""><h3>Vice Got a Price!</h3>
  <p>55 out of 55 trophies earned on your tracker.<br>${fmtDate(dateOf(0))}</p>
  <button class="primary full" data-action="export">${icon('download')}Back up your progress</button>
  <button class="link" data-toggle="${last}">Undo last unlock</button></div>`,'won');
}
function taskRow([key,label,goal,available]){
  const value=tally(key),done=value>=goal;
  return `<div class="task${done?' achieved':''}" id="task-${key}">
  <button class="mark" data-finish="${key}" ${floorFor(key)===goal?'disabled title="Confirmed by an earned trophy"':''} aria-label="${label} complete" aria-pressed="${done}"><span class="box">${icon('check',16)}</span></button>
  <div class="task-label"><strong>${label}</strong>${available?`<small>Any ${goal} of ${available}</small>`:''}</div>
  <div class="task-progress">${goal===1?(done?'Finished':'Unfinished'):`${fmt(key,value)} <span>/ ${fmt(key,goal)}</span>${bar(100*value/goal)}`}</div>
  ${goal===1&&floorFor(key)===0?`<button class="outline finish" data-finish="${key}">${done?'Reopen':'Finish'}</button>`:stepper(key,label)}
  </div>`;
}
function renderChecklist(){
  const done=taskCount(),ready=done===tasks.length;
  $('#checklist').innerHTML=`<div class="section-head">
    <div><h2>A Long Road <span>${done} / 35</span></h2>
    <p>${synced(13)?'Your synced gold confirms all 35 goals.':earned(13)?'Your gold confirms all 35 goals. Mark A Long Road as locked to return to your earlier totals.':'Match your totals in Progress → Stats → 100% Completion. Trophy unlocks and synced progress set minimum counts.'}</p></div>
    <button class="${ready&&!earned(13)?'primary':'outline'}" data-detail="13">${medal(1,21)} ${earned(13)?'Gold earned':ready?'Confirm gold':'View trophy'}</button></div>
    <div class="checklist-top"><span>${done===35?'All goals met':(35-done)+' goals remaining'}</span><label class="switch"><input type="checkbox" id="remaining" ${remainingOnly?'checked':''}>Hide completed</label></div>
    ${sets.map(([label,list],i)=>{
      const shown=list.filter(([key,,goal])=>!remainingOnly||tally(key)<goal);
      if(!shown.length)return '';
      return `<section class="listbox task-group"><h3>${label}<span>${taskCount(list)} / ${list.length}</span></h3>${shown.map(taskRow).join('')}</section>`;
    }).join('')}
`;
}
function setCount(key,raw){
  closeToast();
  const n=Math.max(floorFor(key),Math.min(goals[key],Math.trunc(Number(raw))||0));
  state.counts[key]=n;save();
  if(page==='checklist')renderChecklist();
  if(page==='trophies')renderRows();
  if(page==='roadmap')renderRoadmap();
  if(dialog.open&&detailId!==null&&$('#detail-progress'))$('#detail-progress').outerHTML=progressDetail(trophies[detailId]);
}
let chapterChoice=0, guideMode='easy';
function guideEntries(mode=guideMode){
  return rankRemaining(trophies,{
    earned, tally, completedGoals:taskCount(), chapter:chapterChoice, mode,
    gamePercent:sync.current()?.gamePercent || 0
  });
}
function detailEffort(id){
  const entry=guideEntries().find(e=>e.t.id===id);
  if(!entry)return '';
  return `<div class="effort-line"><b>${entry.diff}</b><span>${entry.duration}</span>${entry.stage?`<span>${entry.stage}</span>`:''}</div>`;
}
function renderNext(){
  const e=guideEntries()[0];
  const title=e?escaped(titleOf(e.t)):'All trophies earned';
  $('#next-up').innerHTML=`<button class="next-strip" data-action="guide">
    ${icon(e?'map':'verified',17)}<b>${e?'Up next':'Complete'}</b>
    <strong>${title}</strong>${e&&!hidden(e.t)?`<span class="strip-hint">${e.met?'Check unlock':e.diff+' · '+e.duration}</span>`:''}
    <span class="guide-link">My guide ${icon('arrow',16)}</span>
  </button>`;
}
function chapterName(n){return n===6?'Postgame':'Chapter '+n}
function showReason(entry){
  if(hidden(entry.t))return 'Reveal this trophy to see the next step.';
  if(entry.met)return entry.why;
  if(entry.t.id===13 && sync.current()?.gamePercent)return entry.why;
  if(entry.n)return entry.why;
  return entry.stage?entry.stage:entry.duration;
}
function guideEntry(entry,position){
  const {t,diff,n,max}=entry;
  const masked=hidden(t), title=escaped(titleOf(t)), id=t.id;
  return `<div class="guide-entry" role="listitem" data-item="${id}">
    <span class="rank">${String(position).padStart(2,'0')}</span>
    <button class="identity" data-detail="${id}">
      ${masked?`<span class="cover hidden-art">${icon('eyeoff',20)}</span>`:`<img class="cover" loading="lazy" src="${badges[id]}" alt="">`}
      <span class="copy">
        <span class="t-name">${title}${!masked&&n?`<span class="mini">${fmt(t.key,n)} / ${fmt(t.key,max)}</span>`:''}</span>
        <span class="objective">${masked?'Open to reveal the objective.':escaped(t.objective)}</span>
        <span class="effort-mobile">${masked?'Hidden':diff+' · '+escaped(showReason(entry))}</span>
      </span>
    </button>
    <div class="guide-effort">${masked?'Hidden':`<b class="level level-${entry.skill}">${diff}</b><small>${escaped(showReason(entry))}</small>`}</div>
    <button class="pin iconbutton" data-pin="${id}" aria-pressed="${pinned(id)}" aria-label="Bookmark ${title}">${icon('bookmark',18)}</button>
    <button class="more iconbutton" data-detail="${id}" aria-label="Guide for ${title}">${icon('chevron',18)}</button>
  </div>`;
}
function nextChecklistTask(){
  const remaining=tasks.filter(([key,,goal])=>tally(key)<goal);
  remaining.sort(([a,,aGoal],[b,,bGoal])=>tally(b)/bGoal-tally(a)/aGoal);
  const task=remaining[0];
  if(!task)return '';
  const [k,name,goal]=task;
  return `<button data-goal="${k}" class="link">Next goal · ${escaped(name)} (${fmt(k,tally(k))}/${fmt(k,goal)}) ${icon('arrow',14)}</button>`;
}
function guideMarkup(){
  const list=guideEntries(), first=list[0];
  if(!first)return `<section class="focus-card finished">${medal(0,56)}<div><h2>Platinum unlocked</h2><p>All 54 requirements are complete. Back up your progress to keep your unlock history.</p></div><button data-action="export" class="outline">${icon('download')}Export backup</button></section>`;
  const {t,diff,duration,why}=first;
  const masked=hidden(t), id=t.id;
  const inferred=inferredChapter(earned);
  const waiting=list.slice(1).findIndex(e=>e.tier===4);
  return `<div class="guide-head">
    <div><h2>Your next trophy</h2><p>${list.length} of 54 left for platinum</p></div>
    <div class="guide-controls">
      <label>Story progress<select id="chapter-select" aria-label="Story progress">
        ${[0,1,2,3,4,5,6].map(n=>`<option value="${n}" ${chapterChoice===n?'selected':''}>${n?chapterName(n):'Auto · '+chapterName(inferred)}</option>`).join('')}
      </select></label>
      <label>Prioritize<select id="guide-sort" aria-label="Prioritize">
        <option value="easy" ${guideMode==='easy'?'selected':''}>Easiest first</option>
        <option value="closest" ${guideMode==='closest'?'selected':''}>Closest first</option>
      </select></label>
    </div>
  </div>
  <section class="focus-card">
    ${masked?`<span class="cover hidden-art">${icon('eyeoff',25)}</span>`:`<img class="cover" src="${badges[id]}" alt="">`}
    <div class="focus-title">
      <span class="focus-grade">${gradeLabel(t.grade)} ${masked?'':`<span>${diff}</span><span>${duration}</span>`}</span>
      <h3>${escaped(titleOf(t))}</h3>
    </div>
    <div class="focus-body">
      ${masked?'<p>Spoilers are hidden. Reveal this trophy to see the objective and guide.</p>':`<b>${escaped(t.objective)}</b>
      <p>${escaped(t.tip)}</p>
      <div class="focus-reason">${icon('info',15)}${escaped(why)}</div>
      ${first.n?bar(Math.min(100,first.n/first.max*100)):''}
      ${id===13?nextChecklistTask():''}`}
    </div>
    <div class="focus-buttons">
      <button class="primary" data-detail="${id}">${masked?'Reveal trophy':'Open guide'} ${icon('arrow',16)}</button>
      ${masked?'':`<button class="outline" data-toggle="${id}">${icon('check',16)}Mark earned</button>`}
    </div>
  </section>
  <details class="method"><summary>How are these ranked?</summary>
    <p>These are estimates. Easiest first weighs difficulty and the work left. Closest first favors the highest share completed. Both prioritize nearly finished counters and put later chapters last. More common trophies win ties.</p>
    <p>Auto estimates your chapter from story unlocks. Change it for this session if you’re further along. Some activities may require a particular mission within a chapter.</p>
  </details>
  ${list.length>1?`<div class="guide-list" role="list" aria-label="Remaining trophies">
    ${list.slice(1).map((item,i)=>
      (i===waiting?'<h3 class="guide-divider">Plan for later</h3>':i===0?'<h3 class="guide-divider">Then work on</h3>':'')+guideEntry(item,i+2)
    ).join('')}
  </div>`:''}`;
}

function renderRoadmap(){
  const list=state.pins.filter(id=>!earned(id)&&id!==0).map(id=>trophies[id]);
  $('#roadmap').innerHTML=`${guideMarkup()}<details class="overview"><summary>Full platinum roadmap</summary>
    <div class="section-head"><div><h2>Three stages</h2><p>One single-player run. No online or DLC trophies required.</p></div><button class="outline" data-action="needed">${icon('lock',16)}${54-Math.min(54,total())} remaining</button></div>
    <div class="listbox routes">${stages.map(([name,test,copy,link,action],i)=>{
      const list=trophies.filter(test);
      const n=i===1?taskCount():list.filter(t=>earned(t.id)).length;
      const max=i===1?35:list.length;
      return `<div class="route"><span class="num">${n===max?icon('check',24):String(i+1).padStart(2,'0')}</span><div><h3>${name}</h3><p>${copy}</p><button class="link" data-route="${action}">${link} ${icon('arrow',16)}</button></div><div class="route-count">${n} / ${max} ${i===1?'goals':'trophies'}${bar(n*100/max)}</div></div>`;
    }).join('')}</div>
    </details><div class="section-head"><div><h2>Saved for later <span>${list.length}</span></h2></div><button class="link" data-action="allpins">View saved ${icon('arrow',16)}</button></div>
    <div class="listbox">${list.length?list.map(row).join(''):'<div class="empty">'+icon('bookmark',22)+'<p>Bookmark trophies to plan your next session.</p></div>'}</div>`;
}
function showFilters(){
  popup('Filter trophies',`<form id="filter-form">
    <fieldset><legend>Grade</legend><div class="choices">${['All grades',...grades].map((g,i)=>`<label><input type="radio" name="grade" value="${i?i-1:''}" ${grade===(i?String(i-1):'')?'checked':''}>${i?medal(i-1,18):''}${g}</label>`).join('')}</div></fieldset>
    <fieldset><legend>Category</legend><div class="choices">${['',...groups].map(g=>`<label><input type="radio" name="cat" value="${g}" ${category===g?'checked':''}>${g||'All categories'}</label>`).join('')}</div></fieldset>
    <div class="between"><label class="switch"><input type="checkbox" name="spoilers" ${state.spoilers?'checked':''}>Hide unearned secret trophies</label></div>
    <div class="actions"><button type="button" class="outline" data-action="resetFilter">Reset filters</button><button type="submit" class="primary">Apply filters</button></div>
  </form>`);
}
function showSorting(){
  const choices=[['psn',true,'PS5 order'],['easy',true,'Easiest remaining first'],['rarity',true,'Rarest first'],['rarity',false,'Most common first'],['grade',true,'Platinum to bronze'],['grade',false,'Bronze to platinum'],['name',true,'Name · A to Z'],['name',false,'Name · Z to A'],['category',true,'Category · A to Z'],['category',false,'Category · Z to A'],['date',false,'Recently earned']];
  popup('Sort trophies',`<div class="menu">${choices.map(([key,up,title])=>`<button class="${order===key&&asc===up?'active':''}" data-order="${key}" data-up="${up}">${title}${order===key&&asc===up?icon('check'):''}</button>`).join('')}</div>`);
}


function showSettings(){
  popup('Settings & backups',`
  <div class="setting"><button class="link" data-action="sync">${icon('ps',20)}${sync.current()?'Manage PSN sync':'Sync PSN trophies'} ${icon('arrow',16)}</button></div>
  <div class="setting"><label class="switch"><input type="checkbox" id="spoiler" ${state.spoilers?'checked':''}>Hide spoilers</label><p>Conceal the 28 secret trophies until you earn them or reveal them individually.</p></div>
  <div class="setting"><b>${saved?'Saved in this browser':corrupt?'Unreadable local save':'Session only'}</b>
  <p>${saved?'Progress stays in this browser. Export a backup before clearing your browser data or switching devices. You can import a backup from the offline tracker here.':corrupt?'The original data has been preserved. Restore a valid backup to replace it, or reset to start fresh.':'This view blocks local storage. Export a backup before you close it.'}</p>
  <div class="backup-actions"><button class="outline" data-action="export">${icon('download',17)}Export backup</button><button class="outline" data-action="import">${icon('upload',17)}Import backup</button></div></div>
  <div class="setting"><button class="link" data-action="help">${icon('info',16)}How it works & sources</button></div>
  <button class="link danger" data-action="reset">Reset progress</button>`);
}
function help(){
  const link=(url,label)=>`<a target="_blank" rel="noopener noreferrer" href="${url}">${label} ↗</a>`;
  popup('How it works',`
  <div class="setting"><b>Check off your PS5 unlocks</b><p>Use Sync PSN to import public unlocks via PSRay, or tick trophies manually. Synced trophies stay checked while connected. Platinum follows the other 54 automatically. The percentage counts trophies equally.</p></div>
  <div class="setting"><b>Keep your place</b><p>Open a trophy for tips, notes, counters and dates. A bookmark adds it to Saved. Use / to search and Escape to close a panel.</p>
  <p>Shared totals carry over to the 100% checklist. Marking a trophy earned sets a minimum for related counters. Undo the unlock to see your own entries again. Reaching a number alone never confirms a PS5 unlock.</p></div>
  <div class="setting"><b>Sources</b><p>Names and a December 2026 snapshot of player unlock rates come from ${link(links.list,'Exophase')}. Rarity is the share of tracked players who earned each trophy. It is not live.</p>
  <p>Grades, trophy artwork and objectives via ${link(links.guide,'PowerPyx')}. Checklist targets via ${link(links.requirements,'PowerPyx')} and ${link(links.checklist,'GTABase')}.</p>
  <p>Game and artwork © ${link(links.game,'Rockstar Games')}. Key art via ${link(links.art,'iGrandTheftAuto')}. Unofficial personal tracker.</p></div>
  <button class="outline full" data-action="settings">Settings & backups</button>`);
}
function download(){
  const progress={...state,dates:allDates(),counts:{...state.counts}};
  for(const [k,n] of Object.entries(sync.current()?.counts||{}))progress.counts[k]=Math.max(n,progress.counts[k]||0);
  const url=URL.createObjectURL(new Blob([JSON.stringify(progress,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download=`GTA-VI-backup-${today()}.json`;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),10000);
}
$('#file').addEventListener('change',async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
    if(f.size>1500000)throw new Error('Too large');
    pendingImport=validate(JSON.parse(await f.text()));
    let n=Object.keys(pendingImport.dates).length;
    popup('Restore backup?',`<p>This backup has ${n===54?55:n} trophies earned, ${pendingImport.pins.length} bookmarks and ${Object.keys(pendingImport.notes).length} notes. Restoring disconnects PSRay and replaces your current progress and preferences.</p><div class="actions"><button class="outline" data-action="settings">Cancel</button><button class="primary" data-action="restore">Restore backup</button></div>`);
  }catch{
    pendingImport=null;
    popup('Backup not recognized','<p>Choose a JSON backup exported from this tracker. Your current progress is unchanged.</p><button class="outline full" data-action="settings">Back to settings</button>');
  }
});
function replaceData(next){
  sync.forget();chapterChoice=0;guideMode='easy';state=next;pendingImport=null;corrupt=false;revealed.clear();resetFilters();remainingOnly=false;save();go('trophies');
}
function showRemaining(skipStory=false){
  resetFilters();status='locked';order='easy';scope=skipStory?'cleanup':'needed';go('trophies');
}
let scope='';
const actions={
  sync:()=>sync.open(),
  guide:()=>go('roadmap'),
  filters:showFilters,sorting:showSorting,settings:showSettings,help,export:download,
  import:()=>$('#file').click(),
  close:()=>dialog.close(),
  reset:()=>popup('Reset progress?',`<p>This disconnects PSRay and clears your trophy history, saved notes, checklist and bookmarks in this browser. Export a backup first if you want to keep them.</p><div class="actions"><button class="outline" data-action="settings">Cancel</button><button class="primary destructive" data-action="erase">Reset everything</button></div>`),
  erase:()=>{replaceData(fresh());toast('Progress reset')},
  restore:()=>{if(pendingImport){replaceData(pendingImport);toast('Backup restored')}},
  undo:()=>{const fn=undo;closeToast();if(fn)fn()},
  needed:()=>showRemaining(),
  allpins:()=>{resetFilters();status='pins';go('trophies')},
  clear:()=>{resetFilters();render()},
  resetFilter:()=>{grade=category='';dialog.close();render()}
};
function syncSpoilers(enabled){
  state.spoilers=enabled;revealed.clear();save();render();
}
function changeOrder(key,direction){
  order=key;asc=direction;if(dialog.open)dialog.close();renderRows();
}
document.addEventListener('submit',e=>{
  if(e.target.id!=='filter-form')return;
  e.preventDefault();const form=new FormData(e.target);
  grade=form.get('grade');category=form.get('cat');
  syncSpoilers(form.has('spoilers'));dialog.close();
});
document.addEventListener('click',e=>{
  const tab=e.target.closest('nav a[data-page]');
  if(tab){
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
    e.preventDefault();go(tab.dataset.page);return;
  }
  const el=e.target.closest('button');
  if(!el){
    if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();return}
    const item=e.target.closest('[data-item]');
    if(item)showDetails(+item.dataset.item);
    return;
  }
  const d=el.dataset;
  if(d.action)actions[d.action]();
  if(d.status){status=d.status;scope='';renderRows()}
  if(d.grade){const g=grade===d.grade&&page==='trophies'?'':d.grade;resetFilters();grade=g;go('trophies')}
  if(d.sort)changeOrder(d.sort,d.sort===order?!asc:true);
  if(d.order)changeOrder(d.order,d.up==='true');
  if(d.clear){if(d.clear==='sort'){order='psn';asc=true}else if(d.clear==='scope'){scope=''}else if(d.clear==='grade')grade='';else category='';render()}
  if(d.toggle)toggleTrophy(+d.toggle);
  if(d.pin){togglePin(+d.pin);if(page==='roadmap')renderRoadmap()}
  if(d.detail)showDetails(+d.detail);
  if(d.reveal){revealed.add(+d.reveal);showDetails(+d.reveal)}
  if(d.go)go(d.go);
  if(d.goal){
    remainingOnly=false;go('checklist');
    const goal=$('#task-'+d.goal);
    goal.scrollIntoView({block:'center'});goal.classList.add('highlight');
  }
  if(d.route){
    if(d.route==='story'){resetFilters();category='Story';go('trophies')}
    if(d.route==='checklist')go('checklist');
    if(d.route==='cleanup')showRemaining(true);
  }
  if(d.change){const k=d.key;setCount(k,tally(k)+Number(d.change))}
  if(d.finish){
    const k=d.finish,n=tally(k),now=n===goals[k]?floorFor(k):goals[k];
    setCount(k,now);toast(now===goals[k]?'Goal completed':'Goal reopened',()=>setCount(k,n));
  }
});
document.addEventListener('input',e=>{
  const el=e.target;
  if(el===search){renderRows();return}
  if(el.dataset.count)closeToast();
  if(el.dataset.count && el.value!=='' && Number.isFinite(el.valueAsNumber)){
    const k=el.dataset.count;
    state.counts[k]=Math.max(floorFor(k),Math.min(goals[k],Math.trunc(el.valueAsNumber)));
    save();
  }
  if(el.dataset.note){
    if(el.value)state.notes[el.dataset.note]=el.value;else delete state.notes[el.dataset.note];save();
  }
});
document.addEventListener('change',e=>{
  const el=e.target,d=el.dataset;
  if(el.id==='guide-sort'){guideMode=el.value;renderRoadmap()}
  if(el.id==='chapter-select'){chapterChoice=Number(el.value);renderRoadmap()}
  if(el.id==='spoiler')syncSpoilers(el.checked);
  if(el.id==='remaining'){remainingOnly=el.checked;renderChecklist()}
  if(d.count){
    const val=tally(d.count);
    el.value=val;
    const area=el.closest('.task, #detail-progress');
    if(area){
      const freshArea=document.createElement('template');
      const inTask=area.classList.contains('task');
      freshArea.innerHTML=inTask?taskRow(tasks.find(([k])=>k===d.count)):progressDetail(trophies[detailId]);
      const next=freshArea.content.firstElementChild;
      for(let i=0;i<area.children.length;i++){
        const child=area.children[i],after=next.children[i];
        if(child.contains(el)){
          const updated=after.querySelectorAll('button');
          child.querySelectorAll('button').forEach((b,j)=>b.disabled=updated[j].disabled);
          if(child.classList.contains('counterline'))child.lastElementChild.innerHTML=after.lastElementChild.innerHTML;
        }else if(child.tagName==='BUTTON'){
          child.setAttribute('aria-pressed',after.getAttribute('aria-pressed'));
          if(child.dataset.goal)child.innerHTML=after.innerHTML;
        }else child.innerHTML=after.innerHTML;
      }
      if(inTask){
        area.className=next.className;
        const done=taskCount();
        $('#checklist .section-head h2 span').textContent=done+' / 35';
        $('.checklist-top>span').textContent=done===35?'All goals met':(35-done)+' goals remaining';
        all('.task-group').forEach(group=>{
          const list=sets.find(([label])=>group.querySelector('h3').textContent.startsWith(label))[1];
          group.querySelector('h3 span').textContent=taskCount(list)+' / '+list.length;
        });
        const btn=$('#checklist .section-head button');
        if(!earned(13)){
          btn.className=done===35?'primary':'outline';
          btn.innerHTML=medal(1,21)+(done===35?' Confirm gold':' View trophy');
        }
        if(remainingOnly&&val===goals[d.count])renderChecklist();
      }
    }
  }
  if(d.date){
    if(isDate(el.value)){state.dates[d.date]=el.value;save()}
    else el.value=state.dates[d.date];
  }
});
document.addEventListener('keydown',e=>{
  const input=e.target.closest('input,textarea');
  if(e.key==='Enter'&&input?.dataset.count){e.preventDefault();input.blur();return}
  if(e.key==='Escape'&&!dialog.open&&document.activeElement===search){search.value='';renderRows();search.blur()}
  if(e.key==='/'&&!input&&!dialog.open&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();if(page!=='trophies')go('trophies');search.focus()}
});
dialog.addEventListener('close',()=>{detailId=null;render()});
window.addEventListener('storage',event=>{
  if(event.key!==localKey||!event.newValue)return;
  try{state=validate(JSON.parse(event.newValue));if(dialog.open)dialog.close();render();toast('Loaded progress from another tab')}catch{}
});
load();mountIcons();saveLabel();render();
$('#reference').remove();
$('#views').hidden=false;
document.documentElement.classList.add('interactive');
if(!saved)toast('Session only · export a backup before closing');
sync.run();

const up=document.createElement('button');
up.id='up';up.className='outline square';up.innerHTML=icon('arrow');
up.setAttribute('aria-label','Back to top');up.title='Back to top';
document.body.append(up);
up.addEventListener('click',()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
window.addEventListener('scroll',()=>up.classList.toggle('visible',window.scrollY>600),{passive:true});
