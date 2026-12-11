import { onlineId, fetchProfile, combine } from "./psray.js";
import { trophies, goals } from "./trophies.js";
import { icon } from "./icons.js";

const key = 'grand-theft-auto-vi.psray.v1';
const interval = 15*60*1000;
const isMap = value => value && typeof value==='object' && !Array.isArray(value);
function sameProgress(a,b){
  return a?.gamePercent===b?.gamePercent &&
    JSON.stringify(a?.dates)===JSON.stringify(b?.dates) &&
    JSON.stringify(a?.counts)===JSON.stringify(b?.counts);
}
const psray = '<a href="https://psray.net/?lang=en" target="_blank" rel="noopener noreferrer">Update on PSRay ↗</a>';
const consent = 'Only your online ID goes to PSRay. Your notes and manual progress stay in this browser. Never enter a password.';
const autoText = 'Check on open and every 15 minutes while visible';
const countText = profile => {
  const count=Object.keys(profile.dates).length;
  return (count===54?55:count)+' / 55';
};

function createSync({popup, dialog, toast, snapshotChanged, manual, isEditing}) {
  const button=document.querySelector('#sync');
  let profile=read(), preview=null, failure='', request=null, lastTry=0;
  function read(){
    try {
      const stored=JSON.parse(localStorage.getItem(key));
      if (!stored || typeof stored.id!=='string'|| !onlineId.test(stored.id) ||
        !isMap(stored.dates)||!isMap(stored.counts)||
        !Number.isSafeInteger(stored.checked) || !Number.isInteger(stored.gamePercent) ||
        stored.gamePercent<0 || stored.gamePercent>100 || typeof stored.auto!=='boolean')return null;
      for(const [id,stamp] of Object.entries(stored.dates)){
        if(!/^[1-9][0-9]?$/.test(id)||Number(id)>54||typeof stamp!=='string'||
           !(stamp==='unknown'||(/^\d{4}-\d\d-\d\d$/.test(stamp)&&Number.isFinite(Date.parse(stamp)))))return null;
      }
      for(const [k,n] of Object.entries(stored.counts)){
        if(!Object.hasOwn(goals,k)||!Number.isInteger(n)||n<0||n>goals[k])return null;
      }
      return stored;
    } catch { return null; }
  }
  function updateButton(){
    const label = profile ? profile.id : 'Sync PSN';
    const status = request?'Checking…':failure?'Last check failed':profile?'PSRay · '+lastChecked():'Sync public trophies via PSRay';
    button.innerHTML=icon(request?'sync':'ps',18)+'<span>'+label+'</span>'+(profile?'<i></i>':'');
    button.classList.toggle('busy',!!request);
    button.classList.toggle('failed',!!failure);
    button.title=status;
    button.setAttribute('aria-label',label+' · '+status);
  }
  function lastChecked(){
    return new Date(profile.checked).toLocaleString(undefined,{month:'short', day:'numeric',hour:'numeric',minute:'2-digit'});
  }
  function persist(value){
    profile=value;
    try {
      if(value)localStorage.setItem(key,JSON.stringify(value));
      else localStorage.removeItem(key);
    } catch {failure='Browser storage is unavailable. This connection is temporary.'}
    updateButton();
  }
  function stop(){
    request?.abort();request=null;preview=null;
  }
  function forget(){
    stop();failure='';lastTry=0;persist(null);
  }
  function show(){
    const error=failure?'<p class="sync-alert" role="alert"></p>':'';
    if(profile){
      popup('PSN trophy sync',`
        <div class="sync-profile">${icon('ps',30)}<div><b>${profile.id}</b><p>PSRay · ${countText(profile)} trophies</p></div></div>
        ${error}
        <p class="checked-time">Last successful check · ${lastChecked()}</p>
        <p>PSRay can lag behind your PS5. If a trophy is missing, update your profile there, then check again here.</p>
        <div class="sync-options"><label class="switch"><input type="checkbox" id="auto-sync" ${profile.auto?'checked':''}>${autoText}</label></div>
        <div class="actions"><button class="outline" data-sync="refresh" ${request?'disabled':''}>${icon('sync',16)}${request?'Checking…':'Refresh now'}</button><button class="primary" data-sync="guide">My guide ${icon('arrow',15)}</button></div>
        <div class="sync-bottom">${psray}<button class="link danger" data-sync="disconnect">Disconnect</button></div>
        <p class="sync-fine">Disconnect to remove the synced data from this browser. Your manual entries stay intact.</p>`, 'sync-dialog');
      if(failure)dialog.querySelector('.sync-alert').textContent=failure;
      return;
    }
    if (preview){
      const added=Object.keys(preview.dates).filter(id=>!manual().dates[id]).length;
      const local=Object.keys(manual().dates).filter(id=>!preview.dates[id]).length;
      popup('Check your profile',`
        <div class="sync-profile">${icon('ps',30)}<div><b>${preview.id}</b><p>PSRay · ${countText(preview)} trophies</p></div></div>
        <p>${added} new unlocks and ${Object.keys(preview.counts).length} partial counters found. ${local?local+' manual unlocks aren’t on PSRay yet. ':''}Your manual entries stay separate and count alongside this profile.</p>
        <div class="sync-options"><label class="switch"><input type="checkbox" id="enable-auto" checked>${autoText}</label></div>
        <p class="sync-fine">Connecting saves this ID and its progress on this device. You can disconnect at any time.</p>
        <div class="actions"><button class="outline" data-sync="back">Back</button><button class="primary" data-sync="confirm">Connect & sync</button></div>`, 'sync-dialog');
      return;
    }
    popup('Sync PSN trophies',`
      <p>Look up your public GTA VI trophies on <a href="https://psray.net/docs/api?lang=en" target="_blank" rel="noopener noreferrer">PSRay ↗</a>. Select the right profile before adding its unlocks.</p>
      <form id="sync-form">
        <label class="sync-label" for="online-id">PSN online ID</label>
        <div class="sync-input">${icon('ps',22)}<input id="online-id" type="text" placeholder="Your online ID" required autocomplete="off" autocapitalize="none" spellcheck="false"></div>
        <p class="sync-fine">${consent}</p>
        <p class="sync-alert" role="alert" id="lookup-error" hidden></p>
        <button class="primary full" type="submit">${icon('search',16)}Find my trophies</button>
      </form>
      <div class="sync-help"><p>First time using PSRay? Make sure your activity is public and sync your ID there first.</p>${psray}</div>`, 'sync-dialog');
    document.querySelector('#online-id').focus();
  }
  function isOpen(){return dialog.open&&dialog.classList.contains('sync-dialog')}
  async function check(id, initial=false){
    if(request)return;
    const controller = new AbortController();
    request=controller;
    lastTry=Date.now();
    failure='';
    updateButton();
    if(initial){
      const submit=dialog.querySelector('[type=submit]');
      submit.disabled=true;submit.textContent='Looking up trophies…';
      dialog.querySelector('#online-id').readOnly=true;
      dialog.querySelector('#lookup-error').hidden=true;
    }else if(isOpen())show();
    const timeout=setTimeout(()=>controller.abort(),15000);
    try {
      const next=await fetchProfile(id,trophies,controller.signal);
      if(request!==controller)return;
      if(initial){
        if(isOpen()){preview=next;show()}
      }else if(profile?.id===id){
        const previous=profile;
        persist({...combine(previous,next),auto:previous.auto});
        // A routine check should not collapse the guide or interrupt an edit.
        if(sameProgress(profile,previous))return;
        const added=Object.keys(profile.dates).length-Object.keys(previous.dates).length;
        const finished=snapshotChanged();
        if(added&&!dialog.open)toast(finished?'Platinum unlocked · all 55 trophies earned':added+' new '+(added===1?'trophy':'trophies')+' from PSRay');
      }
    }catch(error){
      if(request!==controller)return;
      if(initial&&isOpen()){
        const message=dialog.querySelector('#lookup-error');
        message.hidden=false;message.textContent=error.message;
        const submit=dialog.querySelector('[type=submit]');
        submit.disabled=false;submit.textContent='Try again';
        dialog.querySelector('#online-id').readOnly=false;
      }else if(!initial){
        failure=error.message;
      }
    }finally{
      clearTimeout(timeout);
      if(request===controller){
        request=null;updateButton();
        if(!initial && isOpen())show();
      }
    }
  }
  function open(){
    if(!profile){stop();failure=''}
    show();
  }
  dialog.addEventListener('close',()=>{
    if(!profile)stop();
  });
  dialog.addEventListener('submit',event=>{
    if(event.target.id!=='sync-form')return;
    event.preventDefault();
    check(document.querySelector('#online-id').value.trim(),true);
  });
  dialog.addEventListener('click',event=>{
    const action=event.target.closest('button')?.dataset.sync;
    if(action==='back')open();
    if(action==='refresh'&&profile)check(profile.id);
    if(action==='disconnect'){
      forget();dialog.close();snapshotChanged();toast('Disconnected · manual progress restored');
    }
    if(action==='confirm'&&preview){
      persist({...preview,auto:document.querySelector('#enable-auto').checked});
      preview=null;snapshotChanged();show();
    }
    if(action==='guide'){dialog.close();document.querySelector('nav [data-page=roadmap]').click()}
  });
  dialog.addEventListener('change',event=>{
    if(event.target.id==='auto-sync'&&profile)persist({...profile,auto:event.target.checked});
  });
  function refreshIfDue(opening=false){
    if(!profile?.auto||document.hidden||request||isEditing()||dialog.open)return;
    if(opening||Date.now()-Math.max(profile.checked,lastTry)>=interval) check(profile.id);
  }
  window.addEventListener('storage',event=>{
    if(event.key!==key&&event.key!==null)return;
    const previous=profile;
    stop();profile=read();failure='';updateButton();
    if(!sameProgress(profile,previous))snapshotChanged();
    if(isOpen())show();
  });
  document.addEventListener('visibilitychange',()=>refreshIfDue());
  setInterval(()=>refreshIfDue(),60_000);
  updateButton();
  return {open,forget,current:()=>profile,run:()=>refreshIfDue(true)};
}

export { createSync };
