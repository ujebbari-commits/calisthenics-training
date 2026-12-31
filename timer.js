// Training timer.
(() => {
  const PREF_KEY='training.restTimer.v3';

  const readPrefs=()=>{
    try{
      const raw=JSON.parse(localStorage.getItem(PREF_KEY)||'null')||{};
      return {
        duration:Math.max(1,Math.min(3600,Number(raw.duration)||90)),
        quickSingle:Math.max(1,Math.min(3600,Number(raw.quickSingle)||35)),
        quickDouble:Math.max(1,Math.min(3600,Number(raw.quickDouble)||65)),
        intervalChimes:raw.intervalChimes!==false,
        vibrateOnly:raw.vibrateOnly===true,
        sinkId:String(raw.sinkId||''),
        sinkLabel:String(raw.sinkLabel||'')
      };
    }catch{
      return {duration:90,quickSingle:35,quickDouble:65,intervalChimes:true,vibrateOnly:false,sinkId:'',sinkLabel:''};
    }
  };

  const prefs=readPrefs();
  const savePrefs=()=>localStorage.setItem(PREF_KEY,JSON.stringify(prefs));

  let duration=prefs.duration;
  let remaining=duration;
  let running=false;
  let endAt=0;
  let tickId=null;
  let wakeLock=null;
  let quickTapTimer=null;
  const AudioEngine=window.AudioContext||window.webkitAudioContext;
  let context=null;
  let audioDeadline=null;
  const timerTones=new Set();
  const testTones=new Set();

  const supportsExplicitAudioOutput=()=>(
    window.isSecureContext &&
    typeof navigator.mediaDevices?.selectAudioOutput==='function' &&
    typeof AudioEngine?.prototype.setSinkId==='function'
  );

  const formatTime=seconds=>{
    seconds=Math.max(0,Math.ceil(Number(seconds)||0));
    return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
  };

  const applyOutput=async()=>{
    if(!context||!supportsExplicitAudioOutput()||context.sinkId===prefs.sinkId)return;
    try{
      await context.setSinkId(prefs.sinkId);
    }catch{
      prefs.sinkId='';
      prefs.sinkLabel='';
      savePrefs();
      try{await context.setSinkId('');}catch{}
      render();
    }
  };

  // Use short Web Audio cues. Playing a countdown as a media file can pause music.
  const enableAudio=()=>{
    if(prefs.vibrateOnly||!AudioEngine)return null;
    try{
      if(!context||context.state==='closed'){
        try{if(navigator.audioSession)navigator.audioSession.type='ambient';}catch{}
        context=new AudioEngine();
        context.onstatechange=()=>{
          if(running&&context.state==='running')sync();
        };
        void applyOutput();
      }
      if(context.state!=='running')context.resume().catch(()=>{});
      return context;
    }catch{return null;}
  };

  const stopTones=tones=>{
    for(const oscillator of tones){
      try{oscillator.stop();}catch{}
      oscillator.disconnect();
    }
    tones.clear();
  };

  const cancelTimerAudio=()=>{
    audioDeadline=null;
    stopTones(timerTones);
  };

  const tone=(tones,when,length,frequency,volume)=>{
    const oscillator=context.createOscillator();
    const envelope=context.createGain();
    oscillator.frequency.value=frequency;
    envelope.gain.setValueAtTime(0,when);
    envelope.gain.linearRampToValueAtTime(volume,when+.012);
    envelope.gain.setValueAtTime(volume,when+length-.05);
    envelope.gain.linearRampToValueAtTime(0,when+length);
    oscillator.connect(envelope);
    envelope.connect(context.destination);
    tones.add(oscillator);
    oscillator.onended=()=>{
      tones.delete(oscillator);
      oscillator.disconnect();
      envelope.disconnect();
    };
    oscillator.start(when);
    oscillator.stop(when+length);
  };

  const completionTones=(tones,when)=>{
    tone(tones,when,.28,660,.34);
    tone(tones,when+.40,.28,880,.34);
    tone(tones,when+.80,.42,1100,.36);
  };

  // Schedule against the audio clock so throttled JS ticks need not trigger each cue.
  const scheduleAudio=()=>{
    cancelTimerAudio();
    const ctx=enableAudio();
    if(!ctx)return;
    const seconds=Math.max(0,(endAt-Date.now())/1000);
    audioDeadline=ctx.currentTime+seconds;
    if(prefs.intervalChimes){
      for(let marker=Math.floor((seconds-.001)/10)*10;marker>=10;marker-=10){
        tone(timerTones,audioDeadline-marker,.24,880,.30);
      }
    }
    completionTones(timerTones,audioDeadline);
  };

  const statusText=()=>{
    if(prefs.vibrateOnly||!AudioEngine){
      return typeof navigator.vibrate==='function'?'終了時に振動します。':'この端末では振動を利用できません。';
    }
    if(prefs.sinkId&&supportsExplicitAudioOutput())return '出力先は'+(prefs.sinkLabel||'選択したデバイス')+'です。';
    return '音楽と一緒に短い通知音を鳴らします。';
  };

  const style=document.createElement('style');
  style.textContent=`
    .topbar-actions{display:flex;gap:8px;align-items:center}
    .quick-timer-btn{touch-action:manipulation;position:relative}
    .quick-timer-btn::after{content:attr(data-quick-label);position:absolute;left:50%;bottom:-16px;transform:translateX(-50%);font-size:.52rem;font-weight:850;color:var(--muted);white-space:nowrap;pointer-events:none}
    .timer-card{max-width:680px;width:100%;justify-self:center}
    .timer-card .section-head{margin-bottom:2px}
    .timer-display{font-size:clamp(4rem,16vw,7rem);font-weight:950;letter-spacing:.03em;line-height:1;text-align:center;padding:26px 8px;color:var(--accent);font-variant-numeric:tabular-nums}
    .timer-presets{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}
    .timer-presets button{border:1px solid var(--line);background:var(--surface2);color:var(--text);border-radius:12px;padding:10px 8px;font:inherit;font-weight:800;cursor:pointer}
    .timer-presets button.active{border-color:var(--accent);color:var(--accent);background:var(--surface3)}
    .timer-actions{display:grid;grid-template-columns:2fr 1fr;gap:10px;margin-top:12px}
    .timer-actions button{min-height:52px;font-size:1rem}
    .timer-custom{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:end;margin-top:12px;padding-top:12px;border-top:1px solid var(--line)}
    .timer-custom label{display:grid;gap:5px;color:var(--muted);font-size:.76rem}
    .timer-custom input{width:100%}
    .timer-audio-box{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:14px;align-items:center;margin-top:18px;padding:14px;background:var(--surface2);border:1px solid var(--line);border-radius:14px}
    .timer-audio-box p{margin:5px 0 0;font-size:.78rem}
    .timer-chimes{display:flex;align-items:center;gap:10px;min-height:44px;font-size:.9rem;font-weight:700;cursor:pointer}
    .timer-chimes input{margin:0;padding:0;width:20px;height:20px;accent-color:var(--accent);cursor:pointer}
    .timer-audio-note{color:var(--muted);opacity:.9}
    .timer-audio-actions{display:grid;gap:6px}
    .timer-audio-actions button{white-space:nowrap}.quick-timer-settings{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;gap:10px;align-items:end;margin-top:14px;padding:14px;border:1px solid var(--line);border-radius:14px;background:var(--surface2)}.quick-timer-settings label{display:grid;gap:5px;color:var(--muted);font-size:.76rem}.quick-timer-settings input{width:100%}.quick-timer-settings-status{grid-column:1/-1;color:var(--accent);font-size:.76rem;min-height:1em}
    @media(max-width:700px){
      .timer-presets{grid-template-columns:repeat(3,1fr)}
      .timer-audio-box{grid-template-columns:1fr}
      .timer-audio-actions{grid-template-columns:1fr 1fr}.quick-timer-settings{grid-template-columns:1fr 1fr}.quick-timer-settings button{grid-column:1/-1}
    }
  `;
  document.head.appendChild(style);

  const shell=document.querySelector('.shell');
  const nav=document.querySelector('#simpleTabs');
  const themeBtn=document.querySelector('#themeBtn');
  if(!shell||!nav||!themeBtn)return;

  const card=document.createElement('section');
  card.className='card timer-card app-section-hidden';
  card.dataset.appSection='timer';
  card.innerHTML=`
    <div class="section-head simple-head">
      <div><h2>タイマー</h2></div>
    </div>
    <div id="restTimerDisplay" class="timer-display">01:30</div>
    <div class="timer-presets">
      <button type="button" data-timer-seconds="30">30秒</button>
      <button type="button" data-timer-seconds="60">60秒</button>
      <button type="button" data-timer-seconds="90">90秒</button>
      <button type="button" data-timer-seconds="120">2分</button>
      <button type="button" data-timer-seconds="180">3分</button>
      <button type="button" data-timer-seconds="240">4分</button>
    </div>
    <div class="timer-actions">
      <button type="button" id="restTimerStartBtn" class="primary">開始</button>
      <button type="button" id="restTimerResetBtn" class="secondary">リセット</button>
    </div>
    <div class="timer-custom">
      <label><span>秒数</span><input id="restTimerCustomSeconds" type="number" min="1" max="3600" step="1" inputmode="numeric"></label>
      <button type="button" id="restTimerSetBtn" class="secondary">設定</button>
    </div>
    <div class="timer-audio-box">
      <div>
        <strong>タイマー音</strong>
        <label class="timer-chimes"><input id="restTimerChimes" type="checkbox">10秒ごとの経過音</label>
        <label class="timer-chimes"><input id="restTimerVibrateOnly" type="checkbox">振動のみ</label>
        <p id="restTimerAudioStatus" class="muted"></p>
        <p class="timer-audio-note">画面をロックしたり、他のアプリに切り替えたりすると、音や振動が遅れる場合や作動しない場合があります。</p>
      </div>
      <div class="timer-audio-actions">
        <button type="button" id="restTimerOutputBtn" class="secondary">出力先を固定</button>
        <button type="button" id="restTimerTestBtn" class="text-btn">終了音・振動テスト</button>
      </div>
    </div>
  `;
  shell.appendChild(card);

  const tab=document.createElement('button');
  tab.type='button';
  tab.dataset.simpleTab='timer';
  tab.textContent='タイマー';
  const exercisesTab=nav.querySelector('[data-simple-tab="exercises"]');
  nav.insertBefore(tab,exercisesTab||null);

  const topbar=themeBtn.parentElement;
  let actions=topbar.querySelector('.topbar-actions');
  if(!actions){
    actions=document.createElement('div');
    actions.className='topbar-actions';
    topbar.insertBefore(actions,themeBtn);
    actions.appendChild(themeBtn);
  }

  const quickBtn=document.createElement('button');
  quickBtn.type='button';
  quickBtn.className='icon-btn quick-timer-btn';
  const syncQuickButtonLabel=()=>{
    quickBtn.dataset.quickLabel=prefs.quickSingle+'/'+prefs.quickDouble;
    quickBtn.setAttribute('aria-label','タイマー。1タップで'+prefs.quickSingle+'秒、2連続タップで'+prefs.quickDouble+'秒');
    quickBtn.title='1タップ: '+prefs.quickSingle+'秒 / 2タップ: '+prefs.quickDouble+'秒';
  };
  syncQuickButtonLabel();
  quickBtn.textContent='⏱';
  actions.insertBefore(quickBtn,themeBtn);

  const settingsCard=document.querySelector('.app-settings-card');
  if(settingsCard&&!settingsCard.querySelector('#quickTimerSettings')){
    const quickSettings=document.createElement('div');
    quickSettings.id='quickTimerSettings';
    quickSettings.className='quick-timer-settings';
    quickSettings.innerHTML='<label><span>1タップ</span><input id="quickTimerSingleInput" type="number" min="1" max="3600" step="1" inputmode="numeric"></label>'+
      '<label><span>2タップ</span><input id="quickTimerDoubleInput" type="number" min="1" max="3600" step="1" inputmode="numeric"></label>'+
      '<button type="button" id="saveQuickTimerBtn" class="primary">保存</button><span id="quickTimerSettingsStatus" class="quick-timer-settings-status"></span>';
    settingsCard.appendChild(quickSettings);
    const single=quickSettings.querySelector('#quickTimerSingleInput');
    const double=quickSettings.querySelector('#quickTimerDoubleInput');
    const status=quickSettings.querySelector('#quickTimerSettingsStatus');
    single.value=String(prefs.quickSingle);
    double.value=String(prefs.quickDouble);
    quickSettings.querySelector('#saveQuickTimerBtn').onclick=()=>{
      const a=Math.round(Number(single.value)),b=Math.round(Number(double.value));
      if(!Number.isFinite(a)||!Number.isFinite(b)||a<1||b<1||a>3600||b>3600){
        status.textContent='1〜3600秒で入力してください。';
        return;
      }
      prefs.quickSingle=a;
      prefs.quickDouble=b;
      savePrefs();
      syncQuickButtonLabel();
      status.textContent='保存しました。';
    };
  }

  const display=card.querySelector('#restTimerDisplay');
  const startBtn=card.querySelector('#restTimerStartBtn');
  const resetBtn=card.querySelector('#restTimerResetBtn');
  const customInput=card.querySelector('#restTimerCustomSeconds');
  const setBtn=card.querySelector('#restTimerSetBtn');
  const outputBtn=card.querySelector('#restTimerOutputBtn');
  const testBtn=card.querySelector('#restTimerTestBtn');
  const chimes=card.querySelector('#restTimerChimes');
  chimes.checked=prefs.intervalChimes;
  const vibrateOnly=card.querySelector('#restTimerVibrateOnly');
  vibrateOnly.checked=prefs.vibrateOnly;
  const audioStatus=card.querySelector('#restTimerAudioStatus');

  const render=()=>{
    display.textContent=formatTime(remaining);
    startBtn.textContent=running?'一時停止':'開始';

    if(document.activeElement!==customInput)customInput.value=String(duration);

    card.querySelectorAll('[data-timer-seconds]').forEach(btn=>{
      btn.classList.toggle('active',Number(btn.dataset.timerSeconds)===duration);
    });

    audioStatus.textContent=statusText();
    chimes.disabled=prefs.vibrateOnly||!AudioEngine;
    outputBtn.hidden=chimes.disabled||!supportsExplicitAudioOutput();
    testBtn.textContent=chimes.disabled?'振動テスト':'終了音・振動テスト';
  };

  const releaseWakeLock=async()=>{
    if(!wakeLock)return;
    try{await wakeLock.release();}catch{}
    wakeLock=null;
  };

  const requestWakeLock=async()=>{
    if(!running||document.visibilityState!=='visible'||!('wakeLock'in navigator))return;
    try{
      wakeLock=await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release',()=>{wakeLock=null;});
    }catch{}
  };

  const stopTick=()=>{
    if(tickId){
      clearInterval(tickId);
      tickId=null;
    }
  };

  // Vibration requires a supported browser/device and may be blocked in the background.
  const vibrateCompletion=()=>{
    if(typeof navigator.vibrate!=='function')return false;
    try{return navigator.vibrate([300,140,300,140,500]);}
    catch{return false;}
  };

  const finishTimer=()=>{
    if(!running)return;
    remaining=0;
    running=false;
    endAt=0;
    stopTick();
    releaseWakeLock();
    render();
    vibrateCompletion();
    audioDeadline=null;
  };

  const sync=()=>{
    if(!running)return;
    const seconds=(endAt-Date.now())/1000;
    remaining=Math.max(0,Math.ceil(seconds));

    // Resync after the OS freezes the audio clock, skipping missed interval cues.
    if(audioDeadline!==null&&(context.state==='running'||seconds<=0)&&
       audioDeadline-context.currentTime-Math.max(0,seconds)>.4){
      scheduleAudio();
    }
    if(remaining<=0){
      finishTimer();
      return;
    }
    render();
  };

  const startTick=()=>{
    stopTick();
    tickId=setInterval(sync,250);
  };

  const startTimer=()=>{
    if(running)return;
    if(remaining<=0)remaining=duration;
    endAt=Date.now()+remaining*1000;
    running=true;
    startTick();
    requestWakeLock();
    render();
    scheduleAudio();
  };

  const pauseTimer=()=>{
    remaining=Math.max(0,Math.ceil((endAt-Date.now())/1000));
    running=false;
    endAt=0;
    stopTick();
    releaseWakeLock();
    cancelTimerAudio();
    render();
  };

  const startOrPause=()=>{
    if(running){
      pauseTimer();
      return;
    }
    startTimer();
  };

  const reset=()=>{
    running=false;
    endAt=0;
    stopTick();
    releaseWakeLock();
    cancelTimerAudio();
    remaining=duration;
    render();
  };

  const setDuration=seconds=>{
    seconds=Math.round(Number(seconds));
    if(!Number.isFinite(seconds)||seconds<1)return;

    duration=Math.max(1,Math.min(3600,seconds));
    prefs.duration=duration;
    savePrefs();

    reset();
  };

  const showTimerTab=()=>{
    document.querySelectorAll('[data-app-section]').forEach(el=>{
      el.classList.toggle('app-section-hidden',el!==card);
    });
    document.querySelectorAll('[data-simple-tab]').forEach(btn=>{
      btn.classList.toggle('active',btn===tab);
    });
    window.scrollTo(0,0);
  };

  const quickStart=seconds=>{
    setDuration(seconds);
    showTimerTab();
    startTimer();
  };

  const configureOutput=async()=>{
    if(!supportsExplicitAudioOutput())return;

    try{
      const device=await navigator.mediaDevices.selectAudioOutput();
      if(!device||!device.deviceId||device.deviceId==='default'){
        prefs.sinkId='';
        prefs.sinkLabel='';
      }else{
        prefs.sinkId=device.deviceId;
        prefs.sinkLabel=device.label||'選択済みの音声出力';
      }

      savePrefs();
      await applyOutput();
      render();
    }catch(error){
      if(error?.name==='AbortError')return;
      prefs.sinkId='';
      prefs.sinkLabel='';
      savePrefs();
      render();
    }
  };

  const testFinal=()=>{
    vibrateCompletion();
    stopTones(testTones);
    const ctx=enableAudio();
    if(ctx)completionTones(testTones,ctx.currentTime);
  };

  card.querySelectorAll('[data-timer-seconds]').forEach(btn=>{
    btn.addEventListener('click',()=>{
      setDuration(btn.dataset.timerSeconds);
      startTimer();
    });
  });

  startBtn.addEventListener('click',startOrPause);
  resetBtn.addEventListener('click',reset);
  setBtn.addEventListener('click',()=>setDuration(customInput.value));
  customInput.addEventListener('keydown',event=>{
    if(event.key==='Enter')setDuration(customInput.value);
  });
  outputBtn.addEventListener('click',configureOutput);
  testBtn.addEventListener('click',testFinal);
  chimes.addEventListener('change',()=>{
    prefs.intervalChimes=chimes.checked;
    savePrefs();
    if(running&&endAt>Date.now())scheduleAudio();
  });
  vibrateOnly.addEventListener('change',()=>{
    prefs.vibrateOnly=vibrateOnly.checked;
    savePrefs();
    if(prefs.vibrateOnly){
      cancelTimerAudio();
      stopTones(testTones);
      if(context)context.suspend().catch(()=>{});
    }else if(running&&endAt>Date.now()){
      scheduleAudio();
    }
    render();
  });

  tab.addEventListener('click',event=>{
    event.preventDefault();
    event.stopPropagation();
    showTimerTab();
  });

  quickBtn.addEventListener('click',event=>{
    event.preventDefault();

    // Unlock Web Audio during the tap, before the double-tap delay. No sound is played.
    enableAudio();

    if(quickTapTimer){
      clearTimeout(quickTapTimer);
      quickTapTimer=null;
      quickStart(prefs.quickDouble);
      return;
    }

    quickTapTimer=setTimeout(()=>{
      quickTapTimer=null;
      quickStart(prefs.quickSingle);
    },280);
  });

  document.addEventListener('visibilitychange',()=>{
    if(!running)return;
    sync();
    if(running&&document.visibilityState==='visible'){
      requestWakeLock();
      enableAudio();
    }
  });

  window.addEventListener('beforeunload',()=>{
    stopTick();
    releaseWakeLock();
    cancelTimerAudio();
    stopTones(testTones);
    if(context)context.close().catch(()=>{});
    if(quickTapTimer)clearTimeout(quickTapTimer);
  });

  render();
})();
