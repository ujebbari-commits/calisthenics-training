// A wall-clock based workout session reminder. Unlike the short rest timer,
// this timer persists across reloads; notification delivery still requires
// the web app to be executing (a website cannot schedule OS alarms offline).
(() => {
  'use strict';
  const KEY='training.sessionReminder.v1';
  const MIN=1,MAX=600,DEFAULT=90;

  const parseMinutes=value=>{
    const n=Number(value);
    return Number.isInteger(n)&&n>=MIN&&n<=MAX?n:null;
  };
  const read=()=>{
    try{
      const obj=JSON.parse(localStorage.getItem(KEY)||'null');
      if(!obj||typeof obj!=='object'||Array.isArray(obj))return {durationMinutes:DEFAULT,active:null,lastCompleted:null};
      const durationMinutes=parseMinutes(obj.durationMinutes)||DEFAULT;
      const active=obj.active;
      const validActive=active&&typeof active.id==='string'&&
        Number.isFinite(active.startedAt)&&Number.isFinite(active.dueAt)&&
        active.dueAt>active.startedAt&&active.dueAt-active.startedAt<=MAX*60000;
      return {
        durationMinutes,
        active:validActive?{id:active.id,startedAt:active.startedAt,dueAt:active.dueAt,durationMinutes:parseMinutes(active.durationMinutes)||durationMinutes}:null,
        lastCompleted:obj.lastCompleted&&Number.isFinite(obj.lastCompleted.dueAt)?obj.lastCompleted:null
      };
    }catch{return {durationMinutes:DEFAULT,active:null,lastCompleted:null};}
  };
  let state=read();
  const save=()=>localStorage.setItem(KEY,JSON.stringify(state));
  const root=document.querySelector('.shell');
  const workout=root?.querySelector('.today-inline-workout-card');
  if(!root||!workout)return;
  const card=document.createElement('section');
  card.className='card session-reminder-card';
  card.classList.toggle('app-section-hidden',workout.classList.contains('app-section-hidden'));
  card.dataset.appSection='today';
  card.innerHTML='<div class="session-reminder-head">'+
      '<h2>セッション通知</h2><span class="pill" id="sessionReminderBadge" role="status">未開始</span>'+
      '<div class="session-reminder-clock" id="sessionReminderClock" aria-live="off">01:30:00</div>'+
    '</div>'+
    '<div class="session-reminder-controls">'+
      '<label class="session-reminder-duration"><input type="number" id="sessionReminderMinutes" aria-label="通知までの時間（分）" min="1" max="600" step="1" inputmode="numeric" value="90">分</label>'+
      '<button type="button" id="sessionReminderStart" class="primary">セッション開始</button>'+
      '<button type="button" id="sessionReminderCancel" class="secondary" hidden>中止</button>'+
    '</div>'+
    '<div class="session-reminder-progress"><span id="sessionReminderProgress"></span></div>'+
    '<p class="session-reminder-status" id="sessionReminderStatus" role="status" aria-live="polite"></p>';
  workout.parentNode.insertBefore(card,workout);

  const el=id=>card.querySelector('#'+id);
  const minutesInput=el('sessionReminderMinutes');
  const startButton=el('sessionReminderStart');
  const cancelButton=el('sessionReminderCancel');
  const badge=el('sessionReminderBadge');
  const clock=el('sessionReminderClock');
  const progress=el('sessionReminderProgress');
  const status=el('sessionReminderStatus');
  let lastShownSecond=null;
  let inFlightCompletion=false;
  const two=n=>String(n).padStart(2,'0');
  const clockLabel=milliseconds=>{
    const sec=Math.max(0,Math.ceil(milliseconds/1000));
    return two(Math.floor(sec/3600))+':'+two(Math.floor(sec%3600/60))+':'+two(sec%60);
  };
  const announce=message=>{status.textContent=message;};

  function render(){
    const current=state.active,now=Date.now();
    progress.parentElement.hidden=!current;
    minutesInput.disabled=!!current;
    if(document.activeElement!==minutesInput)minutesInput.value=String(state.durationMinutes);
    startButton.hidden=!!current;
    cancelButton.hidden=!current;
    if(current){
      const remaining=current.dueAt-now;
      if(badge.textContent!=='進行中')badge.textContent='進行中';
      clock.textContent=clockLabel(remaining);
      progress.style.width=Math.max(0,Math.min(100,(now-current.startedAt)/(current.dueAt-current.startedAt)*100))+'%';
      card.classList.toggle('session-reminder-done',remaining<=0);
    }else{
      badge.textContent=state.lastCompleted?'時間経過':'未開始';
      clock.textContent=state.lastCompleted?'00:00:00':clockLabel(state.durationMinutes*60000);
      progress.style.width=state.lastCompleted?'100%':'0%';
      card.classList.toggle('session-reminder-done',!!state.lastCompleted);
    }
  }

  async function sendNotification(session){
    if(typeof Notification==='undefined'||Notification.permission!=='granted'){
      announce('時間になりました。端末通知はオフです。');
      return;
    }
    const title='トレーニング開始から'+session.durationMinutes+'分です';
    const opts={
      body:'設定したセッション時間が経過しました。',
      tag:'training-session-'+session.id,
      icon:'./training-biceps-192.png?v=2',
      data:{url:'./'}
    };
    try{
      if('serviceWorker' in navigator && typeof navigator.serviceWorker.getRegistration==='function'){
        const registration=await navigator.serviceWorker.getRegistration();
        if(registration&&typeof registration.showNotification==='function'){
          await registration.showNotification(title,opts);
          return;
        }
      }
      // Fallback for desktop browsers without a registered service worker.
      if(typeof Notification==='function'){
        new Notification(title,opts);
        return;
      }
    }catch(err){
      console.warn('Workout session notification failed',err);
    }
    announce('時間になりました。端末通知を送れませんでした。');
  }

  function finishIfDue(){
    if(inFlightCompletion||!state.active||Date.now()<state.active.dueAt)return;
    const session=state.active;
    // Prevent a stale tab from completing a session cancelled elsewhere.
    const latest=read();
    if(!latest.active||latest.active.id!==session.id){state=latest;render();return;}
    inFlightCompletion=true;
    state={...latest,active:null,lastCompleted:{...session,finishedAt:Date.now()}};
    try{save();}catch(err){console.warn('Workout session reminder was not saved',err);}
    render();
    announce('');
    void sendNotification(session).finally(()=>{inFlightCompletion=false;});
  }

  function sync(){
    if(state.active&&Date.now()>=state.active.dueAt){finishIfDue();return;}
    const second=state.active?Math.max(0,Math.ceil((state.active.dueAt-Date.now())/1000)):-1;
    if(second!==lastShownSecond){
      lastShownSecond=second;
      render();
    }
  }

  function requestPermissionFromClick(){
    if(typeof Notification==='undefined'||typeof Notification.requestPermission!=='function'){
      announce('端末通知は利用できません。');
      return;
    }
    if(Notification.permission==='granted')return;
    if(Notification.permission==='denied'){
      announce('端末通知はブロックされています。');
      return;
    }
    // Must be initiated from the user's click, without awaiting anything first.
    try{
      Promise.resolve(Notification.requestPermission()).then(permission=>{
        if(state.active)announce(permission==='granted'?'':'端末通知が許可されていません。');
      }).catch(()=>announce('通知の許可を確認できませんでした。画面内タイマーは継続します。'));
    }catch{
      announce('通知の許可を確認できませんでした。画面内タイマーは継続します。');
    }
  }

  startButton.addEventListener('click',()=>{
    const value=parseMinutes(minutesInput.value);
    if(value===null){
      announce('通知までの時間は1〜600分の整数で入力してください。');
      minutesInput.focus();
      return;
    }
    const now=Date.now();
    const session={id:String(now)+'-'+Math.random().toString(36).slice(2,9),startedAt:now,dueAt:now+value*60000,durationMinutes:value};
    const next={durationMinutes:value,active:session,lastCompleted:null};
    try{
      localStorage.setItem(KEY,JSON.stringify(next));
    }catch{
      announce('セッションの保存に失敗したため開始しませんでした。');
      return;
    }
    state=next;
    lastShownSecond=null;
    render();
    announce('');
    requestPermissionFromClick();
  });
  cancelButton.addEventListener('click',()=>{
    const old=state;
    state={...state,active:null,lastCompleted:null};
    try{save();}catch{state=old;announce('中止の保存に失敗しました。');return;}
    render();
    announce('');
  });
  minutesInput.addEventListener('change',()=>{
    if(state.active)return;
    const value=parseMinutes(minutesInput.value);
    if(value===null){
      announce('通知までの時間は1〜600分の整数で入力してください。');
      return;
    }
    state.durationMinutes=value;
    try{save();}catch{announce('設定時間を保存できませんでした。');return;}
    render();
    announce('');
  });

  window.addEventListener('storage',event=>{
    if(event.key!==KEY)return;
    announce('');
    state=read();lastShownSecond=null;
    render();finishIfDue();
  });
  window.addEventListener('focus',()=>{state=read();sync();});
  window.addEventListener('pageshow',()=>{state=read();sync();});
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='visible'){state=read();sync();}
  });
  setInterval(sync,1000);
  render();
  finishIfDue();
})();
