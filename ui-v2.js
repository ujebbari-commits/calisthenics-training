// Training UI v2: simple tabs + compact exercise editor.
(() => {
  if (typeof state === 'undefined') return;

  const TARGET_KEY='training.exerciseTargets.v2';
  const UI_KEY='training.ui.v2';
  const EXERCISE_HISTORY_KEY='training.exerciseHistory.v1';
  const EXERCISE_NOTES_KEY='training.exerciseNotes.v1';
  const WEIGHT_GOAL_KEY='training.weightGoals.v1';
  const WEIGHT_ACHIEVEMENT_KEY='training.weightAchievements.v1';
  const EXERCISE_MODE_KEY='training.exerciseModes.v1';
  const TODAY_ADJUSTMENTS_KEY='training.todayAdjustments.v1';
  const BUFFET_DRAFTS_KEY='training.strengthBuffetDrafts.v1';
  const PROGRAM_PREF_VERSION_KEY='training.strengthBuffetProgramVersion';
  const FLEX_PLAN_PREF_KEY='training.flexStrengthPlan.v1';
  const LEVEL_CALIBRATION_VERSION_KEY='training.levelCalibration.v2';

  const exercises=[
    {id:'seated_leg_press',goalKg:120,name:'シーテッド・レッグプレス',desc:'座ってプレートを押し、椅子側が動くタイプ。市ヶ谷店マシンエリア。',muscle:'legs',label:'脚',weight:true,reps:'8'},
    {id:'linear_leg_press',goalKg:160,name:'リニアレッグプレス',desc:'プレートロード式のレッグプレス。市ヶ谷店フリーウェイトエリア。',muscle:'legs',label:'脚',weight:true,reps:'8'},
    {id:'barbell_squat',goalKg:105,name:'スクワット',desc:'バーベルを担いでしゃがみ、脚と臀部を鍛える。腹圧を保ち、セーフティを設定して8回×3セットを目指す。',muscle:'legs',label:'脚・臀部',weight:true,reps:'8',defaultSets:3,defaultWeightKg:50,qualifyReps:8,qualifySets:3},
    {id:'smith_machine_squat',goalKg:105,name:'スミスマシンスクワット',desc:'スミスマシンのレールに沿ってしゃがむ。通常のバーベルスクワットとは別に記録する。重量は使用機種の実効バー重量を含めた総重量で入力する。',muscle:'legs',label:'脚・臀部',weight:true,reps:'8',defaultSets:3,qualifyReps:8,qualifySets:3},
    {id:'leg_press_calf_raise',goalKg:170,name:'レッグプレス・カーフレイズ',desc:'レッグプレスで膝をほぼ固定し、足首だけを動かしてふくらはぎを鍛える。足の前半分をプレートに置き、かかとを下げてからつま先で押す。',muscle:'legs',label:'ふくらはぎ',weight:true,reps:'8'},
    {id:'leg_extension',goalKg:60,name:'レッグ・エクステンション',desc:'膝を伸ばして太ももの前側を鍛える。',muscle:'legs',label:'太もも',weight:true,reps:'8'},
    {id:'seated_leg_curl',goalKg:75,name:'シーテッド・レッグ・カール',desc:'座って膝を曲げ、太ももの裏側を鍛える。',muscle:'legs',label:'ハム',weight:true,reps:'8'},
    {id:'hip_abductor',goalKg:70,name:'ヒップアブダクター',desc:'脚を外側へ開いてお尻の横側を鍛える。',muscle:'legs',label:'臀部',weight:true,reps:'8'},
    {id:'hip_adductor',goalKg:70,name:'ヒップアダクター',desc:'脚を内側へ閉じて内ももを鍛える。',muscle:'legs',label:'内もも',weight:true,reps:'8'},
    {id:'ab_crunch',goalKg:80,name:'アブドミナル',desc:'座って上体を丸め、腹筋を鍛えるマシン。',muscle:'core',label:'腹',weight:true,reps:'8'},
    {id:'ab_roller',levelType:'reps',goalMetric:20,unit:'回',name:'アブローラー',desc:'膝コロを基本に、腹筋で体幹を固定しながらローラーを前へ転がして戻す。腰が反らない範囲で行う。',muscle:'core',label:'腹',weight:false,reps:'8',defaultSets:3},
    {id:'rotary_torso',goalKg:120,name:'トーソ・ローテーション',desc:'体幹を固定しながら左右へ回旋して脇腹を鍛える。',muscle:'obliques',label:'脇腹',weight:true,reps:'8'},
    {id:'lat_pulldown',goalKg:60,name:'ラットプルダウン',desc:'頭上のバーを胸方向へ引いて背中を鍛える。',muscle:'back',label:'背中',weight:true,reps:'8'},
    {id:'dead_hang',goalMetric:60,name:'デッドハング',desc:'バーにぶら下がって保持。',muscle:'grip',label:'握力',weight:false,metricLabel:'時間',unit:'秒',reps:'20–40秒'},
    {id:'pec_fly',goalKg:50,name:'ペクトラル・フライ',desc:'腕を開いた位置から前へ閉じて胸を鍛える。',muscle:'chest',label:'胸',weight:true,reps:'8'},
    {id:'rear_delt',goalKg:40,name:'リア・デルトイド',desc:'腕を後方へ開いて肩の後ろ側を鍛える。同じ複合マシンの逆向き動作。',muscle:'shoulders',label:'肩後部',weight:true,reps:'8'},
    {id:'chest_press',goalKg:60,name:'チェスト・プレス',desc:'座って前へ押して胸を鍛える。',muscle:'chest',label:'胸',weight:true,reps:'8'},
    {id:'heavy_bench_press',goalKg:80,name:'ベンチプレス',desc:'週5回。Day 1〜4はアップ1＋4×5、Day 5はアップ1＋3×5。休憩4分。セーフティを使い、フォームを優先する。',muscle:'chest',label:'胸・三頭',weight:true,reps:'5',defaultSets:4,qualifyReps:5,qualifySets:3},
    {id:'incline_bench_press',goalKg:60,name:'インクラインベンチプレス',aliases:'Incline Bench Press インクライン・ベンチプレス',desc:'背もたれを起こしたベンチに仰向けになり、胸の上部に向けてバーを下ろして押し上げる。大胸筋上部を中心に鍛える。重量はバー込みの総重量を入力する。',muscle:'chest',label:'胸上部・三頭',weight:true,weightLabel:'総重量（バー込み）',reps:'8',defaultSets:3,hasWarmup:true},
    {id:'shoulder_press',goalKg:40,name:'ショルダー・プレス',desc:'座って頭上へ押して肩を鍛える。',muscle:'shoulders',label:'肩',weight:true,reps:'8'},
    {id:'seated_row',goalKg:60,name:'シーテッド・ロー',desc:'座ってハンドルを身体へ引き、背中を鍛える。',muscle:'back',label:'背中',weight:true,reps:'8'},
    {id:'chest_supported_row',goalKg:70,name:'アイソラテラル・ロー',desc:'左右独立のレバーを後方へ引くロー。',muscle:'back',label:'背中',weight:true,reps:'8'},
    {id:'high_row_machine',goalKg:70,name:'アイソラテラル・ハイロー',desc:'左右独立の頭上レバーを下方向へ引くハイロー。',muscle:'back',label:'背中',weight:true,reps:'8'},
    {id:'lateral_raise',goalKg:30,name:'ラテラルレイズ',desc:'腕を横へ上げて肩の横側を鍛えるマシン。',muscle:'shoulders',label:'肩',weight:true,reps:'8'},
    {id:'assisted_dip',name:'アシスト・ディップ',desc:'補助付きディップ。胸・三頭筋を鍛える。補助重量は大きいほど軽くなる。',muscle:'chest',label:'胸・三頭',weight:true,weightLabel:'補助重量',goalDirection:'down',goalKg:0,reps:'8'},
    {id:'assisted_chin',name:'アシスト・チンニング',desc:'補助付き懸垂。背中・二頭筋を鍛える。補助重量は大きいほど軽くなる。',muscle:'back',label:'背中・二頭',weight:true,weightLabel:'補助重量',goalDirection:'down',goalKg:0,reps:'8'},
    {id:'assisted_pull_up',name:'アシストプルアップ',desc:'補助付きのプルアップ（順手）。背中・上腕二頭筋を使い、補助重量を徐々に下げて自重懸垂を目指す。重量欄にはマシンの補助重量を入力する。',muscle:'back',label:'背中・二頭',weight:true,weightLabel:'補助重量',goalDirection:'down',goalKg:0,reps:'8',defaultSets:3,qualifyReps:8,qualifySets:3},
    {id:'biceps_machine',goalKg:47.5,name:'バイセップス',desc:'肘を曲げて上腕二頭筋を鍛えるマシン。',muscle:'arms',label:'二頭',weight:true,reps:'8'},
    {id:'hammer_curl',goalKg:47.5,levelStepKg:2.5,name:'ハンマーカール',desc:'プリーチャーカールマシンで上腕をパッドに乗せ、手のひらを向かい合わせて両手で同時に引き上げる。マシンの表示重量をそのまま入力し、両手で1往復を1回と数える。',muscle:'arms',label:'上腕・前腕',weight:true,weightLabel:'表示重量（両手）',reps:'8',defaultSets:3},
    {id:'wrist_curl',goalKg:62.5,levelStepKg:2.5,name:'リストカール',aliases:'Wrist Curl',desc:'手のひらを上に向け、前腕を台に固定して手首を曲げる。前腕の屈筋群を鍛える。バーベルならバー込みの総重量を左右に分けて入力する。',muscle:'arms',label:'前腕・屈筋',weight:true,sideWeight:'sum',reps:'8',defaultSets:3},
    {id:'wrist_extension',goalKg:10,levelStepKg:1,name:'リストエクステンション',aliases:'Wrist Extension リバースリストカール',desc:'前腕を台に置き、手のひらを下に向けて手の甲を持ち上げる。前腕の伸筋群を鍛える。',muscle:'arms',label:'前腕・伸筋',weight:true,sideWeight:'min',reps:'8',defaultSets:3},
    {id:'triceps_machine',goalKg:40,name:'トライセップス',desc:'肘を伸ばして上腕三頭筋を鍛えるマシン。',muscle:'arms',label:'三頭',weight:true,reps:'8'},
    {id:'triceps_pushdown',goalKg:40,levelStepKg:2.5,name:'トライセプスプッシュダウン',desc:'ケーブルを使い、肘を体側近くに保って前腕を下へ伸ばす。上腕三頭筋を鍛える。',muscle:'arms',label:'三頭',weight:true,reps:'8',defaultSets:3,qualifyReps:8,qualifySets:3},
    {id:'overhead_triceps_extension',goalKg:30,levelStepKg:2.5,name:'オーバーヘッド・トライセプスエクステンション',desc:'ケーブルを使い、腕を頭上に上げて肘を曲げ伸ばしする。上腕三頭筋の長頭を主に鍛える。',muscle:'arms',label:'三頭',weight:true,reps:'8',defaultSets:3,qualifyReps:8,qualifySets:3},
    {id:'treadmill',goalMetric:30,name:'トレッドミル',desc:'ランニング／ウォーキング用。有酸素マシン。市ヶ谷店は8台。',muscle:'cardio',label:'有酸素',weight:false,loadLabel:'—',metricLabel:'時間',unit:'分',reps:'10',defaultSets:1},
    {id:'cross_trainer',goalMetric:30,name:'クロストレーナー',desc:'腕と脚を連動させる低衝撃の有酸素マシン。市ヶ谷店は2台。',muscle:'cardio',label:'有酸素',weight:false,loadLabel:'—',metricLabel:'時間',unit:'分',reps:'10',defaultSets:1},
    {id:'recumbent_bike',goalMetric:30,name:'リカンベントバイク',desc:'背もたれ付きの座位バイク。市ヶ谷店は2台。',muscle:'cardio',label:'有酸素',weight:false,loadLabel:'—',metricLabel:'時間',unit:'分',reps:'10',defaultSets:1},
    {id:'upright_bike',goalMetric:30,name:'アップライトバイク',desc:'一般的な直立姿勢のエアロバイク。市ヶ谷店は2台。',muscle:'cardio',label:'有酸素',weight:false,loadLabel:'—',metricLabel:'時間',unit:'分',reps:'10',defaultSets:1},
    {id:'back_extension',levelType:'reps',goalMetric:20,unit:'回',name:'バックエクステンション',desc:'背面を伸展して脊柱起立筋を中心に鍛える。市ヶ谷店フリーウェイトエリア。',muscle:'back',label:'腰背部',weight:false,reps:'8'},
    {id:'deadlift',goalKg:150,name:'デッドリフト',desc:'床からバーベルを持ち上げる全身の高負荷種目。脚・臀部・ハムストリング・背中・握力を使う。重量Lvは5回×3セットの達成で判定。フォームを優先し、失敗レップまで追い込まない。',muscle:'back',label:'背面・脚',weight:true,reps:'5',defaultSets:3,qualifyReps:5,qualifySets:3},
    {id:'vertical_jump',levelType:'days',goalMetric:10,unit:'回',name:'垂直ジャンプ',desc:'バスケ・バレー復帰に向けた低回数の跳躍練習。各レップを全力に近い質で行い、着地を静かに安定させる。高さや着地の質が落ちたらそのセットを終了する。',muscle:'legs',label:'脚・跳躍',weight:false,reps:'5',defaultSets:3}
  ];

  const FLEX_STRENGTH_PLAN={
    name:'Flex Strength Plan',
    defaultDailyCount:6,
    defaultDaysPerWeek:5,
    benchWeekly:3,
    baseQuotas:{
      heavy_bench_press:3,
      linear_leg_press:2,
      barbell_squat:1,
      seated_leg_curl:2,
      leg_extension:1,
      leg_press_calf_raise:2,
      lat_pulldown:2,
      chest_supported_row:2,
      biceps_machine:2,
      dead_hang:2,
      ab_crunch:2,
      ab_roller:2,
      rotary_torso:1,
      back_extension:1,
      deadlift:1,
      lateral_raise:1,
      rear_delt:1,
      pec_fly:1,
      chest_press:1,
      shoulder_press:1
    }
  };

  // Fixed Day 1-5 prescription transcribed from the user's weekly program.
  // [exerciseId, role, workingSets, plannedReps|null, restMinutes, warmup]
  const FIXED_FIVE_DAY_PLAN=[
    {key:'A',code:'DAY 1',title:'Day 1 · ベンチ＋スクワット',minutes:'約2時間6分',desc:'ベンチ→スクワット→水平ロー→補助→腹筋・カーフ',items:[
      ['heavy_bench_press','main',4,5,4,true],['barbell_squat','main',3,8,4,true],
      ['seated_row','secondary',3,null,2,false],['lateral_raise','accessory',3,null,2,false],
      ['leg_extension','accessory',3,null,2,false],['biceps_machine','accessory',3,null,2,false],
      ['ab_crunch','core',3,null,2,false],['leg_press_calf_raise','accessory',3,null,2,false]
    ]},
    {key:'B',code:'DAY 2',title:'Day 2 · ベンチ＋デッドリフト',minutes:'約2時間6分',desc:'デッドの日は縦引き（ラットプルダウン）',items:[
      ['heavy_bench_press','main',4,5,4,true],['deadlift','main',3,5,4,true],
      ['lat_pulldown','secondary',3,null,2,false],['lateral_raise','accessory',3,null,2,false],
      ['leg_extension','accessory',3,null,2,false],['pec_fly','accessory',3,null,2,false],
      ['ab_crunch','core',3,null,2,false],['leg_press_calf_raise','accessory',3,null,2,false]
    ]},
    {key:'C',code:'DAY 3',title:'Day 3 · ベンチ＋スクワット',minutes:'約2時間6分',desc:'ベンチ→スクワット→水平ロー→補助→腹筋・カーフ',items:[
      ['heavy_bench_press','main',4,5,4,true],['barbell_squat','main',3,8,4,true],
      ['seated_row','secondary',3,null,2,false],['lateral_raise','accessory',3,null,2,false],
      ['leg_extension','accessory',3,null,2,false],['pec_fly','accessory',3,null,2,false],
      ['ab_crunch','core',3,null,2,false],['leg_press_calf_raise','accessory',3,null,2,false]
    ]},
    {key:'D',code:'DAY 4',title:'Day 4 · ベンチ＋デッドリフト',minutes:'約2時間6分',desc:'デッドの日は腰を支えられるアイソラテラルロー（水平タイプ）',items:[
      ['heavy_bench_press','main',4,5,4,true],['deadlift','main',3,5,4,true],
      ['chest_supported_row','secondary',3,null,2,false],['lateral_raise','accessory',3,null,2,false],
      ['seated_leg_curl','accessory',3,null,2,false],['biceps_machine','accessory',3,null,2,false],
      ['ab_crunch','core',3,null,2,false],['leg_press_calf_raise','accessory',3,null,2,false]
    ]},
    {key:'E',code:'DAY 5',title:'Day 5 · BIG3 3種目',minutes:'約2時間3分',desc:'ベンチ3×5。スクワットをデッドより先に行い、休養日前を推奨',items:[
      ['heavy_bench_press','main',3,5,4,true],['barbell_squat','main',3,8,4,true],
      ['deadlift','main',3,5,4,true],['lat_pulldown','secondary',3,null,2,false],
      ['pec_fly','accessory',3,null,2,false],['ab_crunch','core',3,null,2,false],
      ['leg_press_calf_raise','accessory',3,null,2,false]
    ]}
  ];
  const BIG3_IDS=new Set(['heavy_bench_press','barbell_squat','deadlift']);
  function fixedDayByKey(key){return FIXED_FIVE_DAY_PLAN.find(d=>d.key===key)||FIXED_FIVE_DAY_PLAN[0];}
  function fixedPrescription(item){
    return (item[5]?'アップ1＋':'')+item[2]+(item[3]?'×'+item[3]:'セット');
  }
  function fixedRest(item){return (item[1]==='core'||item[0]==='leg_press_calf_raise')?'2分以下':item[4]+'分';}
  function fixedExerciseName(id){
    if(id==='seated_row')return 'ロー（水平）';
    return exerciseById(id)?.name||id;
  }

  function makeFlexSlots(count){
    return Array.from({length:count},(_,i)=>({
      key:String.fromCharCode(65+i),
      code:'FLEX '+(i+1),
      title:FLEX_STRENGTH_PLAN.name,
      desc:'体調を見て週間の残り枠から種目を選ぶ筋力・筋肥大プラン。',
      items:[]
    }));
  }

  function exerciseById(id){return exercises.find(e=>e.id===id)}
  function activeCatalogProgram(){return FIXED_FIVE_DAY_PLAN}
  const exercisePartFilters=[
    ['all','すべて'],
    ['chest','胸'],
    ['back','背中'],
    ['shoulders','肩'],
    ['arms','腕'],
    ['core','腹'],
    ['legs','脚'],
    ['grip','握力'],
    ['cardio','有酸素']
  ];
  function matchesExercisePart(e,part){
    if(!part||part==='all')return true;
    if(part==='core')return e.muscle==='core'||e.muscle==='obliques';
    return e.muscle===part;
  }

  function applyCatalogTemplates(){
    if(typeof templates==='undefined')return;
    const defs=activeCatalogProgram();
    ['A','B','C','D','E','F','G'].forEach(k=>{if(templates[k])delete templates[k];});
    for(const day of defs){
      templates[day.key]={
        code:day.code,
        title:day.title,
        desc:day.desc,
        items:day.items.map(([id,role])=>{
          const e=exerciseById(id);
          return [e?e.name:id,role];
        })
      };
    }

  }

  function read(key,fallback){try{return JSON.parse(localStorage.getItem(key)||'null')||fallback}catch{return fallback}}
  const legacy=read('trainingQuest.exerciseTargets.v1',{});
  const targets=read(TARGET_KEY,{});
  const ui=read(UI_KEY,{tab:'today',openExercise:null,openTodayExercise:null,openProgramDay:null,openProgramExercise:null,trainingMode:1,progressExercise:null,exerciseSearch:'',exercisePart:'all',todayMenuKey:null});
  ui.trainingMode=Math.max(1,Math.min(4,Number(ui.trainingMode||1)));
  ui.openProgramDay=null;
  let exerciseHistory=read(EXERCISE_HISTORY_KEY,[]);
  if(!Array.isArray(exerciseHistory)) exerciseHistory=[];
  const storedExerciseNotes=read(EXERCISE_NOTES_KEY,{});
  const exerciseNotes=storedExerciseNotes&&typeof storedExerciseNotes==='object'&&!Array.isArray(storedExerciseNotes)?storedExerciseNotes:{};
  const weightGoals=read(WEIGHT_GOAL_KEY,{});
  const weightAchievements=read(WEIGHT_ACHIEVEMENT_KEY,{});
  const exerciseModes=read(EXERCISE_MODE_KEY,{});
  const todayAdjustments=read(TODAY_ADJUSTMENTS_KEY,{});
  const buffetDrafts=read(BUFFET_DRAFTS_KEY,{});
  const rawFlexPlanPrefs=read(FLEX_PLAN_PREF_KEY,{});
  const flexPlanPrefs={
    dailyCount:Math.max(1,Math.min(12,Number(rawFlexPlanPrefs.dailyCount)||FLEX_STRENGTH_PLAN.defaultDailyCount)),
    daysPerWeek:Math.max(3,Math.min(7,Number(rawFlexPlanPrefs.daysPerWeek)||FLEX_STRENGTH_PLAN.defaultDaysPerWeek))
  };

  const weightSides=[['weightRight','右'],['weightLeft','左']];
  // Keep the existing single value for levels and charts. Never infer sides from a legacy weight.
  function sideLoad(def,source){
    const {weightRight,weightLeft}=source;
    if(!validWeight(def,weightRight)||!validWeight(def,weightLeft))return null;
    const right=Number(weightRight),left=Number(weightLeft);
    const weight=def.sideWeight==='sum'?Number((right+left).toFixed(6)):Math.min(right,left);
    return {weightRight:right,weightLeft:left,weight};
  }
  function weightText(def,source){
    if(!def.weight)return def.loadLabel||'自重';
    if(!def.sideWeight)return source.weight==null||source.weight===''?'未設定':source.weight+' kg';
    if(weightSides.some(([key])=>validWeight(def,source[key]))){
      return weightSides.map(([key,label])=>label+' '+(validWeight(def,source[key])?Number(source[key])+' kg':'—')).join(' / ');
    }
    return validWeight(def,source.weight)?'旧記録 '+Number(source.weight)+' kg':'未設定';
  }
  function sideBasis(def){
    return def.sideWeight==='sum'?'左右の合計':'左右の軽い方';
  }
  function updateSideTarget(def){
    if(def.sideWeight){
      const target=targets[def.id];
      target.weight=sideLoad(def,target)?.weight??'';
    }
  }

  for(const e of exercises){
    const old=targets[e.id]||legacy[e.id]||{};
    const migratedReps=(old.reps==='8–12'||old.reps==='8-12')?e.reps:(old.reps||e.reps); targets[e.id]={weight:old.weight??e.defaultWeightKg??'',reps:migratedReps,sets:Math.max(1,Number(old.sets||e.defaultSets||3))};
    if(e.sideWeight){
      for(const [key] of weightSides)targets[e.id][key]=old[key]??'';
    }
  }
  const saveTargets=()=>localStorage.setItem(TARGET_KEY,JSON.stringify(targets));
  const saveUi=()=>localStorage.setItem(UI_KEY,JSON.stringify(ui));
  const saveExerciseHistory=()=>localStorage.setItem(EXERCISE_HISTORY_KEY,JSON.stringify(exerciseHistory));
  const saveExerciseNotes=()=>localStorage.setItem(EXERCISE_NOTES_KEY,JSON.stringify(exerciseNotes));
  const saveWeightGoals=()=>localStorage.setItem(WEIGHT_GOAL_KEY,JSON.stringify(weightGoals));
  const saveWeightAchievements=()=>localStorage.setItem(WEIGHT_ACHIEVEMENT_KEY,JSON.stringify(weightAchievements));
  const saveExerciseModes=()=>localStorage.setItem(EXERCISE_MODE_KEY,JSON.stringify(exerciseModes));
  const saveTodayAdjustments=()=>localStorage.setItem(TODAY_ADJUSTMENTS_KEY,JSON.stringify(todayAdjustments));
  const saveBuffetDrafts=()=>localStorage.setItem(BUFFET_DRAFTS_KEY,JSON.stringify(buffetDrafts));
  const saveFlexPlanPrefs=()=>localStorage.setItem(FLEX_PLAN_PREF_KEY,JSON.stringify(flexPlanPrefs));
  const calibrationVersion=Number(localStorage.getItem(LEVEL_CALIBRATION_VERSION_KEY)||0);
  if(calibrationVersion<3){
    // Recalculate barbell wrist curls from recorded weights, including earlier mode completions.
    const recalibratedIds=['wrist_curl'];
    if(calibrationVersion<2)recalibratedIds.push('leg_press_calf_raise','seated_leg_curl','ab_crunch','rotary_torso','biceps_machine');
    recalibratedIds.forEach(id=>{
      exerciseModes[id]=1;
      delete weightGoals[id];
      Object.keys(weightAchievements).forEach(key=>{if(key===id||key.startsWith(id+':m'))delete weightAchievements[key];});
    });
    saveExerciseModes();
    saveWeightGoals();
    saveWeightAchievements();
    localStorage.setItem(LEVEL_CALIBRATION_VERSION_KEY,'3');
  }
  if(Number(localStorage.getItem(PROGRAM_PREF_VERSION_KEY)||0)<1){
    const quotaIds=new Set(Object.keys(FLEX_STRENGTH_PLAN.baseQuotas));
    quotaIds.forEach(id=>{
      const def=exerciseById(id),target=targets[id];
      if(!def||!target)return;
      if(id==='heavy_bench_press'){target.reps='5';target.sets=5;}
      else if(id==='vertical_jump'){target.reps='5';target.sets=3;}
      else if(id==='dead_hang'){target.sets=3;}
      else{target.reps=def.reps;target.sets=3;}
    });
    localStorage.setItem(PROGRAM_PREF_VERSION_KEY,'1');
  }
  if(Number(localStorage.getItem('training.fixedFiveDayPreset.v1')||0)<1){
    targets.heavy_bench_press.sets=4;
    targets.heavy_bench_press.reps='5';
    targets.barbell_squat.sets=3;
    targets.barbell_squat.reps='8';
    targets.deadlift.sets=3;
    targets.deadlift.reps='5';
    localStorage.setItem('training.fixedFiveDayPreset.v1','1');
  }
  // Migrate saved rep targets once. Keep timed values, logged sets and future edits intact.
  const repMigrationKey='training.eightRepTargets.v1';
  const migrateReps=!localStorage.getItem(repMigrationKey);
  if(migrateReps){
    for(const def of exercises){
      const target=targets[def.id];
      if(def.metricLabel!=='時間' && /^12(?:\.0+)?\s*回?$/.test(String(target.reps).trim())){
        target.reps='8';
      }
    }
  }
  saveTargets();
  if(migrateReps)localStorage.setItem(repMigrationKey,'1');

  const automaticRecommendedKey=typeof recommendedKey==='function'?recommendedKey:null;
  recommendedKey=function(){
    const keys=activeCatalogProgram().map(x=>x.key);
    if(ui.fixedDayKey&&keys.includes(ui.fixedDayKey))return ui.fixedDayKey;
    const auto=automaticRecommendedKey?automaticRecommendedKey():keys[0];
    return keys.includes(auto)?auto:keys[0];
  };

  function esc(s){return String(s??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))}
  function googleImageUrl(name){
    return 'https://www.google.com/search?tbm=isch&q='+encodeURIComponent(String(name||'')+' exercise machine');
  }
  function googleImageName(def){
    return '<span class="google-image-name" role="link" tabindex="0" data-google-image="'+esc(def.name)+'" title="Google画像検索で見る">'+esc(def.name)+'</span>';
  }
  function icon(type){
    const c='viewBox="0 0 24 24" aria-hidden="true"';
    const m={
      chest:'<svg '+c+'><path d="M8 3.5 5.5 6.5 6.5 18h11l1-11.5L16 3.5l-4 2-4-2Z"/><path class="muscle-mark" d="M8.2 8.5c1.4-1 2.6-1 3.8.1 1.2-1.1 2.4-1.1 3.8-.1v3c-1.5.8-2.7.8-3.8-.1-1.1.9-2.3.9-3.8.1v-3Z"/></svg>',
      back:'<svg '+c+'><path d="M8 3.5 5.5 6.5 6.5 18h11l1-11.5L16 3.5l-4 2-4-2Z"/><path class="muscle-mark" d="M8 7.5 11 10v5l-3.2-2.2L8 7.5Zm8 0-3 2.5v5l3.2-2.2L16 7.5Z"/></svg>',
      shoulders:'<svg '+c+'><path d="M8 4 5 7l1.3 11h11.4L19 7l-3-3-4 2-4-2Z"/><circle class="muscle-mark" cx="6.8" cy="7.2" r="2.2"/><circle class="muscle-mark" cx="17.2" cy="7.2" r="2.2"/></svg>',
      core:'<svg '+c+'><path d="M8 3.5 6 7l1 11h10l1-11-2-3.5-4 2-4-2Z"/><path class="muscle-mark" d="M9.2 8.2h2.1v2.5H9.2zm3.5 0h2.1v2.5h-2.1zm-3.5 3.4h2.1v2.5H9.2zm3.5 0h2.1v2.5h-2.1z"/></svg>',
      obliques:'<svg '+c+'><path d="M8 3.5 6 7l1 11h10l1-11-2-3.5-4 2-4-2Z"/><path class="muscle-mark" d="m8.4 8 2 2.3-1.8 5H7.2L7 10zm7.2 0-2 2.3 1.8 5h1.4L17 10z"/></svg>',
      legs:'<svg '+c+'><path d="M9 3h6l.7 7-1.2 11h-3l.5-8-.5 8h-3L7.8 10 9 3Z"/><path class="muscle-mark" d="M8.7 7.2h2.7l.1 5.8H9.1zm3.9 0h2.7l-.4 5.8h-2.4z"/></svg>',
      grip:'<svg '+c+'><path d="M4 7h16v2H4z"/><path d="M7 9v5.5c0 2 1.4 3.5 3.2 3.5H12v-7H9.8v-2Zm10 0v5.5c0 2-1.4 3.5-3.2 3.5H12v-7h2.2v-2Z"/><path class="muscle-mark" d="M7 10h4v3H7zm6 0h4v3h-4z"/></svg>',
      arms:'<svg '+c+'><path d="M7 5c1.5 0 2.5 1 2.8 2.4L10.5 10H13l.7-2.6C14 6 15 5 16.5 5H18v4h-1.2l-.6 4.5c-.2 2-1.8 3.5-3.8 3.5h-.8c-2 0-3.6-1.5-3.8-3.5L7.2 9H6V5h1Z"/><path class="muscle-mark" d="M7.5 7.2h2.2l.8 3.3H8zm6.8 0h2.2l-.5 3.3h-2.5z"/></svg>',
      cardio:'<svg '+c+'><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z"/><path class="muscle-mark" d="m7.5 11 2.2 0 1-2.3 2.1 5 1.1-2.7h2.6v1.8h-1.4l-2.2 4.2-2.2-5.1-.4.9H7.5z"/></svg>'
    };
    return m[type]||m.core;
  }
  function badge(e){return '<span class="muscle-badge">'+icon(e.muscle)+'<span>'+esc(e.label)+'</span></span>'}

  function buffetQuotaMap(){
    const totalSlots=flexPlanPrefs.dailyCount*flexPlanPrefs.daysPerWeek;
    const days=flexPlanPrefs.daysPerWeek;
    const base=FLEX_STRENGTH_PLAN.baseQuotas;
    const quotas={};
    const bench=Math.min(FLEX_STRENGTH_PLAN.benchWeekly,days,totalSlots);
    quotas.heavy_bench_press=bench;
    let remaining=Math.max(0,totalSlots-bench);
    const ids=Object.keys(base).filter(id=>id!=='heavy_bench_press');
    const weightTotal=ids.reduce((sum,id)=>sum+Number(base[id]||0),0);
    const fractions=[];
    let assigned=0;
    ids.forEach(id=>{
      const raw=weightTotal>0?remaining*Number(base[id]||0)/weightTotal:0;
      const q=Math.min(days,Math.floor(raw));
      quotas[id]=q;
      assigned+=q;
      fractions.push({id,fraction:raw-Math.floor(raw),weight:Number(base[id]||0)});
    });
    let left=remaining-assigned;
    const order=fractions.sort((a,b)=>b.fraction-a.fraction||b.weight-a.weight||ids.indexOf(a.id)-ids.indexOf(b.id));
    while(left>0){
      let progressed=false;
      for(const item of order){
        if(left<=0)break;
        if((quotas[item.id]||0)>=days)continue;
        quotas[item.id]=(quotas[item.id]||0)+1;
        left--;
        progressed=true;
      }
      if(!progressed)break;
    }
    return Object.fromEntries(Object.entries(quotas).filter(([,q])=>q>0));
  }
  function buffetPool(){
    return Object.keys(buffetQuotaMap()).map(exerciseById).filter(Boolean);
  }
  function buffetWeeklyTotal(){
    return flexPlanPrefs.dailyCount*flexPlanPrefs.daysPerWeek;
  }

  function mondayKey(dateValue){
    const [y,m,d]=String(dateValue||localDateValue()).split('-').map(Number);
    const date=new Date(y,m-1,d,12,0,0,0);
    const day=(date.getDay()+6)%7;
    date.setDate(date.getDate()-day);
    return localDateValue(date);
  }
  function isFlexPlanRecord(h){
    return h?.completedVia==='flex-strength-plan'||h?.completedVia==='strength-buffet';
  }
  function buffetRecordForDate(dateValue){
    return state.history.find(h=>isFlexPlanRecord(h)&&localDateValue(new Date(h.iso))===dateValue);
  }
  function buffetCounts(dateValue,excludeRecord=null){
    const week=mondayKey(dateValue);
    const counts={};
    (state.history||[]).forEach(h=>{
      if(h===excludeRecord||!isFlexPlanRecord(h)||mondayKey(localDateValue(new Date(h.iso)))!==week)return;
      (h.buffetExerciseIds||[]).forEach(id=>counts[id]=(counts[id]||0)+1);
    });
    return counts;
  }
  function buffetDraft(dateValue){
    const key=String(dateValue||localDateValue());
    const allowed=new Set(Object.keys(buffetQuotaMap()));
    if(!Array.isArray(buffetDrafts[key])){
      const existing=buffetRecordForDate(key);
      buffetDrafts[key]=Array.isArray(existing?.buffetExerciseIds)?existing.buffetExerciseIds.filter(id=>allowed.has(id)):[];
    }else{
      buffetDrafts[key]=buffetDrafts[key].filter(id=>allowed.has(id));
    }
    if(buffetDrafts[key].length>flexPlanPrefs.dailyCount)buffetDrafts[key]=buffetDrafts[key].slice(0,flexPlanPrefs.dailyCount);
    return buffetDrafts[key];
  }
  function currentBuffetDate(){
    return document.querySelector('#todayCompleteDate')?.value||localDateValue();
  }
  function buffetSessionKey(dateValue){
    const week=mondayKey(dateValue);
    const done=(state.history||[]).filter(h=>isFlexPlanRecord(h)&&mondayKey(localDateValue(new Date(h.iso)))===week).length;
    const slots=activeCatalogProgram();
    return slots[Math.min(done,slots.length-1)]?.key||slots[0]?.key||'A';
  }
  function buffetPrescription(def){
    const t=targets[def.id]||{};
    if(def.id==='heavy_bench_press')return '5回 × 5セット';
    if(def.id==='vertical_jump')return '5回 × 3セット';
    if(def.id==='dead_hang')return String(t.reps||def.reps)+' × '+String(t.sets||3)+'セット';
    return String(t.reps||def.reps)+'回 × '+String(t.sets||3)+'セット';
  }

  function localDateValue(date=new Date()){
    const shifted=new Date(date.getTime()-date.getTimezoneOffset()*60000);
    return shifted.toISOString().slice(0,10);
  }
  function selectedDateToIso(value){
    const parts=String(value||'').split('-').map(Number);
    if(parts.length!==3||parts.some(x=>!Number.isFinite(x)))return new Date().toISOString();
    return new Date(parts[0],parts[1]-1,parts[2],12,0,0,0).toISOString();
  }
  function adjustmentBucketKey(menuKey=recommendedKey()){
    return String(state.programMode||4)+':'+menuKey;
  }
  function menuAdjustments(menuKey=recommendedKey()){
    const key=adjustmentBucketKey(menuKey);
    if(!todayAdjustments[key]||typeof todayAdjustments[key]!=='object')todayAdjustments[key]={};
    return todayAdjustments[key];
  }
  function replacementOptionsHtml(originalId,day){
    const original=exerciseById(originalId);
    if(!original)return '<option value="">代替なし</option>';
    const adjustments=menuAdjustments(day.key);
    const planned=new Set(day.items.map(([id])=>id));
    const used=new Set(Object.entries(adjustments).filter(([id,a])=>id!==originalId&&a?.replacementId).map(([,a])=>a.replacementId));
    const candidates=exercises.filter(e=>e.id!==originalId&&!planned.has(e.id)&&!used.has(e.id));
    const same=candidates.filter(e=>e.muscle===original.muscle);
    const other=candidates.filter(e=>e.muscle!==original.muscle);
    const options=list=>list.map(e=>'<option value="'+esc(e.id)+'">'+esc(e.name)+' · '+esc(e.label)+'</option>').join('');
    return '<option value="">代替なし</option>'+
      (same.length?'<optgroup label="同じ部位">'+options(same)+'</optgroup>':'')+
      (other.length?'<optgroup label="その他の部位">'+options(other)+'</optgroup>':'');
  }
  function replacementCardHtml(replacementId){
    const e=exerciseById(replacementId);
    if(!e)return '';
    const t=targets[e.id];
    const weight=esc(weightText(e,t));
    return '<div class="today-replacement-wrap"><p class="today-replacement-label">代替種目</p>'+
      '<article class="simple-exercise today-replacement-card" data-exercise-id="'+e.id+'">'+
        '<div class="simple-exercise-summary today-replacement-summary">'+
          '<div class="exercise-title-line">'+badge(e)+'<div><strong>'+googleImageName(e)+'</strong><small>'+esc(e.desc)+'</small></div></div>'+
          '<div class="exercise-values">'+exerciseLevelBadge(e)+'<span>'+weight+'</span><span>'+esc(t.reps)+'</span><span>'+t.sets+' set</span></div>'+
        '</div>'+exerciseEditorHtml(e,t)+'</article></div>';
  }

  function isFixedPlanRecord(h){return h?.completedVia==='fixed-five-day-plan';}
  function fixedDayRecord(dateValue,key){
    const week=mondayKey(dateValue);
    return (state.history||[]).find(h=>isFixedPlanRecord(h)&&h.fixedDayKey===key&&
      mondayKey(localDateValue(new Date(h.iso)))===week);
  }
  function fixedWeekRecords(dateValue){
    const week=mondayKey(dateValue);
    return (state.history||[]).filter(h=>isFixedPlanRecord(h)&&
      mondayKey(localDateValue(new Date(h.iso)))===week);
  }
  function selectedFixedDay(){
    const key=ui.fixedDayKey;
    if(FIXED_FIVE_DAY_PLAN.some(d=>d.key===key))return fixedDayByKey(key);
    const dateValue=currentBuffetDate();
    return FIXED_FIVE_DAY_PLAN.find(d=>!fixedDayRecord(dateValue,d.key))||FIXED_FIVE_DAY_PLAN[0];
  }
  function renderTodayCompletionState(){
    const input=document.querySelector('#todayCompleteDate');
    const button=document.querySelector('#todayCompleteBtn');
    const status=document.querySelector('#todayCompleteStatus');
    if(!input||!button)return;
    if(!input.value)input.value=localDateValue();
    input.max=localDateValue();
    const day=selectedFixedDay(),existing=fixedDayRecord(input.value,day.key);
    button.textContent=existing?'完了日を更新':'完了';
    button.disabled=false;
    if(status)status.textContent=(existing?'記録済み · ':'未完了 · ')+day.code;
  }
  function completeTodayWorkoutInline(){
    const input=document.querySelector('#todayCompleteDate');
    if(!input?.value)return;
    const dateValue=input.value,day=selectedFixedDay();
    const existing=fixedDayRecord(dateValue,day.key);
    const record={
      iso:selectedDateToIso(dateValue),key:day.key,level:state.level,
      programMode:5,menuTitle:day.title,menuCode:day.code,
      fixedDayKey:day.key,completedVia:'fixed-five-day-plan',
      results:existing?.results||[],notes:existing?.notes||''
    };
    if(existing)Object.assign(existing,record);
    else state.history.push(record);
    state.history.sort((a,b)=>new Date(a.iso)-new Date(b.iso));
    save();
    ui.openTodayExercise=null;
    ui.fixedDayKey=null;
    saveUi();
    if(typeof renderAll==='function')renderAll();
    renderCatalogProgram();
    renderTrainingModes();
    renderFlexPlanHeader();
    renderFlexPlanStats();
    input.value=localDateValue();
    renderTodayWorkoutInline();
    showToast(existing?'完了日を更新しました':day.title+'を完了しました');
  }
  function bindTodayCompletionControls(card){
    const date=card.querySelector('#todayCompleteDate');
    const button=card.querySelector('#todayCompleteBtn');
    if(date){
      date.value=localDateValue();
      date.max=localDateValue();
      date.addEventListener('change',()=>{
        ui.fixedDayKey=null;saveUi();
        renderTodayWorkoutInline();renderCatalogProgram();
      });
    }
    if(button)button.addEventListener('click',completeTodayWorkoutInline);
    renderTodayCompletionState();
  }
  function renderFlexPlanHeader(){
    const title=document.querySelector('#todayTitle');
    const summary=document.querySelector('#todaySummary');
    const label=document.querySelector('#todayLabel');
    if(title)title.textContent='週5回トレーニングプログラム';
    if(summary)summary.textContent='ベンチ週5回 · スクワット週3回 · デッド週3回 · BIG3は4分休憩';
    if(label)label.textContent='DAY 1–5 · 筋力＋筋肥大';
  }
  function renderFlexPlanStats(){
    const dateValue=localDateValue();
    const records=fixedWeekRecords(dateValue);
    const weekCount=document.querySelector('#weekCount');
    if(weekCount)weekCount.textContent=new Set(records.map(r=>r.fixedDayKey)).size+' / 5';
    const weeks=new Set((state.history||[]).filter(isFixedPlanRecord).map(h=>mondayKey(localDateValue(new Date(h.iso)))));
    let streak=0,cursor=new Date(mondayKey(dateValue)+'T12:00:00');
    while(weeks.has(localDateValue(cursor))){streak++;cursor.setDate(cursor.getDate()-7);}
    const streakEl=document.querySelector('#streakCount');
    if(streakEl)streakEl.textContent=String(streak);
  }


  function bindFlexPlanSettings(card){
    const daily=card.querySelector('#flexPlanDailyCount');
    const days=card.querySelector('#flexPlanDaysPerWeek');
    const saveBtn=card.querySelector('#saveFlexPlanSettings');
    const status=card.querySelector('#flexPlanSettingsStatus');
    if(!daily||!days||!saveBtn)return;
    daily.value=String(flexPlanPrefs.dailyCount);
    days.value=String(flexPlanPrefs.daysPerWeek);
    saveBtn.onclick=()=>{
      const nextDaily=Math.round(Number(daily.value));
      const nextDays=Math.round(Number(days.value));
      if(!Number.isFinite(nextDaily)||nextDaily<1||nextDaily>12){
        status.textContent='1日あたりは1〜12種目で入力してください。';
        return;
      }
      if(!Number.isFinite(nextDays)||nextDays<3||nextDays>7){
        status.textContent='週3〜7日で入力してください（ベンチ週3回のため最低3日）。';
        return;
      }
      flexPlanPrefs.dailyCount=nextDaily;
      flexPlanPrefs.daysPerWeek=nextDays;
      saveFlexPlanPrefs();
      const allowed=new Set(Object.keys(buffetQuotaMap()));
      Object.keys(buffetDrafts).forEach(key=>{
        buffetDrafts[key]=(Array.isArray(buffetDrafts[key])?buffetDrafts[key]:[]).filter(id=>allowed.has(id)).slice(0,flexPlanPrefs.dailyCount);
      });
      saveBuffetDrafts();
      applyCatalogTemplates();
      if(typeof renderAll==='function')renderAll();
      renderFlexPlanHeader();
      renderFlexPlanStats();
      renderTodayWorkoutInline();
      renderCatalogProgram();
      renderTrainingModes();
      status.textContent='保存しました · 1日'+flexPlanPrefs.dailyCount+'種目 × 週'+flexPlanPrefs.daysPerWeek+'日';
    };
  }

  function setupSections(){
    const shell=document.querySelector('.shell');
    const header=document.querySelector('.topbar');
    if(!shell||!header)return;

    const hero=shell.querySelector('.hero');
    const stats=shell.querySelector('.stats-grid');
    const summary=shell.querySelector('.level-summary-card');
    const plan=shell.querySelector('#planGrid')?.closest('.card');
    const level=shell.querySelector('#levelGrid')?.closest('.card');
    const progress=shell.querySelector('#progressChart')?.closest('.card');
    const history=shell.querySelector('#history')?.closest('.card');

    [hero,stats].filter(Boolean).forEach(x=>x.dataset.appSection='today');

    const todayInlineCard=document.createElement('section');
    todayInlineCard.className='card today-inline-workout-card';
    todayInlineCard.dataset.appSection='today';
    todayInlineCard.innerHTML='<div class="section-head today-workout-head"><div><p class="eyebrow">TODAY\'S WORKOUT</p><h2 id="todayInlineTitle">今日のメニュー</h2><p id="todayInlineDesc" class="muted"></p></div><div class="today-completion-controls"><label><input id="todayCompleteDate" type="date" aria-label="完了日"></label><button type="button" id="todayCompleteBtn" class="primary">完了</button><small id="todayCompleteStatus"></small></div></div><div id="todayInlineExerciseList" class="today-inline-exercise-list"></div>';
    if(stats&&stats.parentNode)stats.insertAdjacentElement('afterend',todayInlineCard);
    else if(hero&&hero.parentNode)hero.insertAdjacentElement('afterend',todayInlineCard);
    else shell.appendChild(todayInlineCard);
    bindTodayCompletionControls(todayInlineCard);
    if(summary)summary.classList.add('legacy-training-level-hidden');
    document.querySelector('#heroLevel')?.classList.add('legacy-training-level-hidden');
    document.querySelector('#heroPhase')?.classList.add('legacy-training-level-hidden');
    document.querySelector('.xp-row')?.classList.add('legacy-training-level-hidden');
    document.querySelector('#levelHint')?.classList.add('legacy-training-level-hidden');
    document.querySelector('#currentLevelStat')?.closest('.stat')?.classList.add('legacy-training-level-hidden');
    document.querySelector('#levelSessionCount')?.closest('.stat')?.classList.add('legacy-training-level-hidden');
    [summary,plan,level].filter(Boolean).forEach(x=>x.dataset.appSection='program');
    if(plan)plan.classList.add('legacy-program-hidden');
    if(level)level.classList.add('legacy-level-map-hidden');
    const catalogProgramCard=document.createElement('section');
    catalogProgramCard.className='card catalog-program-card';
    catalogProgramCard.dataset.appSection='program';
    catalogProgramCard.innerHTML='<div class="section-head"><div><p class="eyebrow">FIXED 5-DAY PROGRAM</p><h2 id="catalogProgramTitle"></h2></div><span class="pill" id="buffetWeeklyTotal"></span></div><div id="catalogProgramGrid" class="catalog-program-grid"></div>';
    if(level)level.parentNode.insertBefore(catalogProgramCard,level);else shell.appendChild(catalogProgramCard);

    if(progress){progress.dataset.appSection='progress';setupExerciseProgress(progress);}
    if(history)history.dataset.appSection='history';

    const ex=document.createElement('section');
    ex.className='card exercise-manager';
    ex.dataset.appSection='exercises';
    ex.innerHTML='<div class="section-head simple-head"><div><p class="eyebrow">EXERCISES</p><h2>種目</h2></div></div><label class="exercise-search"><span>検索</span><input id="exerciseSearchInput" type="search" placeholder="種目名・部位で検索" value="'+esc(ui.exerciseSearch||'')+'"></label><div id="exercisePartFilters" class="exercise-part-filters">'+exercisePartFilters.map(([id,label])=>'<button type="button" data-exercise-part="'+id+'">'+label+'</button>').join('')+'</div><p id="exerciseSearchCount" class="muted exercise-search-count"></p><div id="simpleExerciseList" class="simple-exercise-list"></div>';
    shell.appendChild(ex);

    const big3Card=document.createElement('section');
    big3Card.id='big3PlannerPanel';
    big3Card.className='card big3-planner-panel';
    big3Card.dataset.appSection='big3';
    shell.appendChild(big3Card);
    if(window.TrainingBig3)window.TrainingBig3.mount(big3Card);

    const nutritionSection=document.createElement('section');
    nutritionSection.id='nutritionPanel';
    nutritionSection.className='card nutrition-panel';
    nutritionSection.dataset.appSection='nutrition';
    shell.appendChild(nutritionSection);

    const exerciseHistoryCard=document.createElement('section');
    exerciseHistoryCard.className='card exercise-log-history-card';
    exerciseHistoryCard.dataset.appSection='history';
    exerciseHistoryCard.innerHTML='<div class="section-head simple-head"><div><p class="eyebrow">EXERCISE LOG</p><h2>種目記録</h2></div></div><div id="exerciseLogHistory"></div>';
    shell.appendChild(exerciseHistoryCard);

    const settingsCard=document.createElement('section');
    settingsCard.className='card app-settings-card';
    settingsCard.dataset.appSection='settings';

    settingsCard.innerHTML='<div class="section-head simple-head"><div><p class="eyebrow">SETTINGS</p><h2>設定</h2></div></div>'+
      '<section class="big3-settings-section"><div class="section-head"><div><p class="eyebrow">BIG3 SETTINGS</p><h3>BIG3 · 週間スケジュール</h3></div></div><div id="big3PlannerSettings"></div></section>'+
      '<div class="fixed-program-rules"><strong>固定週5日プログラム</strong><p class="muted">全体アップ10分（トレッドミル5分＋動的ストレッチ）、BIG3はアップ1＋本番・休憩4分、補助は休憩2分、最後にストレッチ5分。重量アップは週単位。</p></div>'+
      '<div class="settings-share-box"><div><strong>ChatGPTにトレーニング情報を共有</strong><p class="muted">トレーニング履歴・種目設定・栄養記録を含むJSONファイルをダウンロードします。保存したファイルをChatGPTに添付してください。</p></div>'+
      '<button type="button" id="shareTrainingDataBtn" class="primary">共有</button><p id="shareTrainingDataStatus" class="settings-share-status" aria-live="polite"></p></div>';

    shell.appendChild(settingsCard);
    if(window.TrainingBig3)window.TrainingBig3.mountSettings(settingsCard.querySelector('#big3PlannerSettings'));

    const nav=document.createElement('nav');
    nav.id='simpleTabs';
    nav.className='simple-tabs';
    nav.innerHTML=[
      ['today','今日'],['exercises','種目'],['program','プログラム'],['big3','BIG3'],['progress','進捗'],['nutrition','栄養'],['history','履歴'],['settings','設定']
    ].map(([id,label])=>'<button type="button" data-simple-tab="'+id+'">'+label+'</button>').join('');
    header.insertAdjacentElement('afterend',nav);
    nav.addEventListener('click',e=>{const b=e.target.closest('[data-simple-tab]');if(b)showTab(b.dataset.simpleTab)});

    document.querySelector('.today-menu-chooser')?.remove();

    // Hide redundant controls; functionality remains available through the remaining UI/automatic progression.
    ['startTodayBtn','recoveryBtn','levelUpBtn','resetLevelBtn','exportBtn'].forEach(id=>{const n=document.getElementById(id);if(n)n.classList.add('ui-redundant')});

    const searchInput=document.querySelector('#exerciseSearchInput');
    if(searchInput)searchInput.addEventListener('input',()=>{ui.exerciseSearch=searchInput.value;saveUi();renderExercises();});
    const partFilters=document.querySelector('#exercisePartFilters');
    if(partFilters)partFilters.addEventListener('click',e=>{
      const btn=e.target.closest('[data-exercise-part]');
      if(!btn)return;
      const selected=btn.dataset.exercisePart;
      ui.exercisePart=(ui.exercisePart===selected&&selected!=='all')?'all':selected;
      saveUi();
      renderExercises();
    });
    applyCatalogTemplates();
    renderTodayMenuSelector();
    renderTodayWorkoutInline();
    renderCatalogProgram();
    renderTrainingModes();

    renderExercises();
    renderExerciseHistory();
    renderExerciseProgress();
    // Fixed program has no editable daily quota settings.
    const shareBtn=document.querySelector('#shareTrainingDataBtn');
    if(shareBtn)shareBtn.onclick=shareTrainingData;
    renderFlexPlanHeader();
    renderFlexPlanStats();
    showTab(ui.tab||'today');
  }

  function buildTrainingShareData(){
    const exerciseSnapshot=exercises.map(def=>{
      const target=targets[def.id]||{};
      const weighted=usesWeightModes(def);
      const leveled=hasLevelProgress(def);
      const status=leveled?modeStatus(def):null;
      return {
        id:def.id,
        name:def.name,
        bodyPart:def.label,
        note:String(exerciseNotes[def.id]||''),
        target:{...target},
        ...(def.sideWeight?{weightBasis:sideBasis(def)}:{}),
        levelProgress:status?{
          type:levelType(def),
          mode:weighted?status.mode:null,
          level:status.level,
          currentLevelValue:status.current,
          actualBestValue:status.actual,
          maxValue:status.max,
          unit:levelUnit(def),
          progressPercent:status.pct
        }:null,
        weightProgress:weighted&&status?{
          mode:status.mode,
          level:status.level,
          currentLevelWeightKg:status.current,
          modeMaxWeightKg:status.max,
          progressPercent:status.pct
        }:null,
        bestQualifiedWeightKg:def.weight?achievedWeight(def):null,
        baseLv10GoalKg:Number.isFinite(Number(def.goalKg))?Number(def.goalKg):null,
        baseLv10GoalTime:isTimeLevelExercise(def)?def.goalMetric:null,
        qualification:def.weight||def.levelType==='days'?qualificationFor(def):def.levelType==='reps'?{sets:qualificationFor(def).sets}:null
      };
    });
    return {
      schema:'training-chatgpt-share.v1',
      generatedAt:new Date().toISOString(),
      purpose:'ChatGPTに現在のトレーニングアプリ情報を共有し、今後のメニュー・負荷・進捗相談に利用するためのデータ',
      appState:{
        programMode:Number(state.programMode||4),
        fixedPlan:{name:'週5回トレーニングプログラム',daysPerWeek:5,benchDays:5,squatDays:3,deadliftDays:3},
        todayMenuKey:selectedFixedDay().key,
        level:state.level??null,
        unlockedLevel:state.unlockedLevel??null
      },
      weeklyProgram:{type:'fixed-five-day-plan',goal:'strength-and-hypertrophy',days:FIXED_FIVE_DAY_PLAN},
      currentWeekCompletedDays:fixedWeekRecords(localDateValue()).map(h=>h.fixedDayKey),
      exercises:exerciseSnapshot,
      exerciseHistory,
      nutrition:typeof window.trainingNutritionExportData==='function'?window.trainingNutritionExportData():null,
      sessionHistory:Array.isArray(state.history)?state.history:[],
      pendingTodayAdjustments:todayAdjustments,
      weightGoalOverrides:weightGoals,
      exerciseModes
    };
  }

  function shareTrainingData(){
    const status=document.querySelector('#shareTrainingDataStatus');
    const setStatus=msg=>{if(status)status.textContent=msg;};
    try{
      const payload=buildTrainingShareData();
      const json=JSON.stringify(payload,null,2);
      const date=localDateValue();
      const filename='training-chatgpt-share-'+date+'.json';
      // クリップボードや共有シートを使わず、完全なJSONファイルを保存する。
      const blob=new Blob([json],{type:'application/json;charset=utf-8'});
      const url=URL.createObjectURL(blob);
      try{
        const link=document.createElement('a');
        link.href=url;
        link.download=filename;
        link.style.display='none';
        document.body.appendChild(link);
        try{
          link.click();
          setStatus(filename+' のダウンロードを開始しました。ChatGPTにファイルを添付してください。');
        }finally{
          link.remove();
        }
      }finally{
        // モバイルでダウンロードを取り込む前にURLを破棄しない。
        setTimeout(()=>URL.revokeObjectURL(url),60000);
      }
    }catch(error){
      setStatus('JSONの保存を開始できませんでした。ブラウザのダウンロード設定をご確認ください。');
      console.error('Training export failed',error);
    }
  }

  function showTab(id){
    if(!['today','exercises','program','big3','progress','nutrition','history','settings'].includes(id))id='today';
    if(id==='program'){ui.openProgramDay=null;ui.openProgramExercise=null;}
    ui.tab=id;saveUi();
    document.querySelectorAll('[data-app-section]').forEach(el=>el.classList.toggle('app-section-hidden',el.dataset.appSection!==id));
    document.querySelectorAll('[data-simple-tab]').forEach(b=>b.classList.toggle('active',b.dataset.simpleTab===id));
    if(id==='today'){renderTodayMenuSelector();renderTodayWorkoutInline();}
    if(id==='program'){renderCatalogProgram();}
    window.scrollTo(0,0);
  }

  function weightProgressHtml(def,extraClass=''){
    if(!hasLevelProgress(def))return '<span class="exercise-weight-level muted-level">Lv —</span>';
    const s=modeStatus(def);
    const unit=levelUnit(def);
    const label=levelLabel(def);
    const value=v=>v==null?'—':formatNumber(v)+unit;
    const progress=def.goalDirection==='down'?value(s.actual)+' → '+value(s.max):value(s.current)+'/'+value(s.max);
    const modeChip=usesWeightModes(def)?'<span class="exercise-mode-chip">Mode '+s.mode+'</span>':'';
    return '<span class="exercise-weight-progress '+extraClass+'">'+
      modeChip+
      '<span class="exercise-weight-line">'+label+' '+s.level+'/10 · '+progress+'</span>'+
      '<span class="level-progress-bar"><i style="width:'+s.pct+'%"></i></span>'+
      '<span class="level-progress-scale"><b>Lv1 '+value(s.milestones?.[0])+'</b><b>Lv5 '+value(s.milestones?.[4])+'</b><b>Lv10 '+value(s.max)+'</b></span>'+
    '</span>';
  }
  function exerciseLevelBadge(def){return weightProgressHtml(def);}
  function exerciseModeControlHtml(def){
    if(!hasLevelProgress(def))return '';
    const st=modeStatus(def);
    if(!usesWeightModes(def)){
      const hint={
        time:'時間種目はMode通過なし',
        assistance:'8回×3セットを達成した補助重量が少ないほど上昇。補助なしは0kgで記録。',
        reps:'3セットすべてで達成した回数で判定。',
        days:'5回×3セットを達成した日を1日1回カウント。'
      }[levelType(def)];
      return '<div class="exercise-mode-control"><div><strong>'+levelLabel(def)+' '+st.level+'/10</strong><span>'+hint+'</span></div>'+(st.level>=10?'<span class="mode-pass-done">Lv10達成</span>':'')+'</div>';
    }
    return '<div class="exercise-mode-control" data-mode-exercise="'+def.id+'"><div><strong>Mode '+st.mode+' · Lv '+st.level+'/10</strong><span>Lv10達成後に次のModeへ進めます。</span></div>'+
      (canAdvanceExerciseMode(def)?'<button type="button" class="primary exercise-mode-pass-btn">Lv10通過 → Mode '+(st.mode+1)+'</button>':
        (st.level>=10?'<span class="mode-pass-done">Mode '+st.mode+' Lv10達成</span>':'<span class="exercise-mode-wait">Lv10まであと '+(10-st.level)+'</span>'))+
    '</div>';
  }

  function exerciseRecordBestHtml(def){
    if(!def.weight)return '';
    if(def.sideWeight){
      const entries=exerciseHistory.filter(r=>r.exerciseId===def.id)
        .flatMap(r=>(Array.isArray(r.setsDetail)?r.setsDetail:[r]).filter(x=>x.type!=='warmup').map(x=>({...x,iso:r.iso})));
      const sides=weightSides.map(([key,label])=>{
        const best=entries.filter(x=>validWeight(def,x[key])).sort((a,b)=>b[key]-a[key]||Date.parse(b.iso)-Date.parse(a.iso))[0];
        return '<div class="exercise-record-best"><span>'+label+'の最高重量</span>'+
          (best?'<strong>'+Number(best[key])+' kg</strong><time>'+formatDate(best.iso)+'</time>':'<strong>記録なし</strong>')+'</div>';
      }).join('');
      const old=entries.filter(x=>x.weightRight==null&&validWeight(def,x.weight)).map(x=>Number(x.weight));
      return sides+(old.length?'<div class="exercise-record-best">旧記録の最高重量 <strong>'+Math.max(...old)+' kg</strong></div>':'');
    }
    let best=null;
    for(const r of exerciseHistory){
      if(r.exerciseId!==def.id)continue;
      const weight=Number(r.weight);
      const time=Date.parse(r.iso);
      if(!validWeight(def,r.weight)||!Number.isFinite(time))continue;
      if(!best||(def.goalDirection==='down'?weight<best.weight:weight>best.weight)||(weight===best.weight&&time>best.time)){
        best={weight,time,iso:r.iso};
      }
    }
    return '<div class="exercise-record-best">'+
      '<span>'+(def.goalDirection==='down'?'最小補助重量':'保存した最高重量')+'</span>'+
      (best?'<strong>'+formatNumber(best.weight)+' kg</strong><time datetime="'+esc(best.iso)+'">記録日 '+formatDate(best.iso)+'</time>':'<strong>記録なし</strong>')+
    '</div>';
  }

  function exerciseEditorHtml(e,t){
    return '<div class="simple-editor'+(e.sideWeight?' side-editor':'')+'">'+
      (e.sideWeight?weightSides.map(([key,label])=>field('重量（'+label+'）',key,t[key],'number','kg')).join(''):
       e.weight?field(e.weightLabel||'重量','weight',t.weight,'number','kg'):'<div class="simple-static"><span>負荷</span><strong>'+(e.loadLabel||'自重')+'</strong></div>')+
      field(e.metricLabel||(e.id==='dead_hang'?'時間':'レップ'),'reps',t.reps,'text',e.unit||'')+
      field('セット','sets',t.sets,'number','')+
      (e.sideWeight?'<small class="side-hint">レベルとグラフは'+sideBasis(e)+'で計算します。</small>':'')+
      '<div class="simple-editor-actions"><span class="save-record-status" aria-live="polite"></span><button type="button" class="secondary detail-exercise-record">詳細入力</button><button type="button" class="primary save-exercise-record">保存</button></div>'+
      exerciseRecordBestHtml(e)+
      '<label class="exercise-note-field"><span>注釈 <small>自動保存</small></span><textarea class="exercise-note-input" rows="3" placeholder="フォームのコツ・注意点・気づいたことなど">'+esc(exerciseNotes[e.id]||'')+'</textarea></label>'+ 
    '</div>';
  }

  function bindExerciseCardInteractions(root,rerender){
    root.querySelectorAll('[data-google-image]').forEach(link=>{
      const open=e=>{
        e.preventDefault();
        e.stopPropagation();
        window.open(googleImageUrl(link.dataset.googleImage),'_blank','noopener,noreferrer');
      };
      link.onclick=open;
      link.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){open(e);}};
    });
    root.querySelectorAll('.detail-exercise-record').forEach(btn=>btn.onclick=e=>{e.stopPropagation();openBig3DetailDialog(btn.closest('.simple-exercise').dataset.exerciseId);});
    root.querySelectorAll('.save-exercise-record').forEach(btn=>btn.onclick=e=>{
      e.stopPropagation();
      const box=btn.closest('.simple-exercise'),id=box.dataset.exerciseId;
      box.querySelectorAll('.simple-editor input[data-field]').forEach(inp=>{
        if(inp.dataset.field==='sets')targets[id].sets=Math.max(1,Number(inp.value||1));
        else targets[id][inp.dataset.field]=inp.value;
      });
      updateSideTarget(exerciseById(id));
      saveTargets();
      if(saveExerciseRecord(box)===false)return;
      rerender?.();
    });
    root.querySelectorAll('.exercise-note-input').forEach(area=>area.addEventListener('input',()=>{
      const id=area.closest('.simple-exercise')?.dataset.exerciseId;
      if(!id)return;
      exerciseNotes[id]=area.value;
      saveExerciseNotes();
    }));
    root.querySelectorAll('.simple-editor input').forEach(inp=>inp.oninput=()=>{
      const box=inp.closest('.simple-exercise'),id=box.dataset.exerciseId;
      if(inp.dataset.field==='sets')targets[id].sets=Math.max(1,Number(inp.value||1));
      else targets[id][inp.dataset.field]=inp.value;
      const t=targets[id],def=exerciseById(id);
      if(def.sideWeight&&inp.dataset.field.startsWith('weight'))updateSideTarget(def);
      saveTargets();
      const vals=box.querySelectorAll('.exercise-values > span:not(.exercise-weight-progress)');
      if(vals[0])vals[0].textContent=weightText(def,t);
      if(vals[1])vals[1].textContent=t.reps;
      if(vals[2])vals[2].textContent=t.sets+' set';
    });
  }

  function renderExercises(){
    const root=document.querySelector('#simpleExerciseList');
    if(!root)return;
    const q=String(ui.exerciseSearch||'').trim().toLocaleLowerCase('ja');
    const part=ui.exercisePart||'all';
    const filtered=exercises.filter(e=>{
      const searchMatch=!q||[e.name,e.aliases,e.label,e.desc,e.muscle].some(v=>String(v||'').toLocaleLowerCase('ja').includes(q));
      return searchMatch&&matchesExercisePart(e,part);
    });
    document.querySelectorAll('[data-exercise-part]').forEach(b=>b.classList.toggle('active',b.dataset.exercisePart===part));
    const count=document.querySelector('#exerciseSearchCount');
    if(count)count.textContent=(q||part!=='all')?filtered.length+' / '+exercises.length+'種目':'全'+exercises.length+'種目';
    root.innerHTML=filtered.map(e=>{
      const t=targets[e.id],open=ui.openExercise===e.id;
      const weight=esc(weightText(e,t));
      return '<article class="simple-exercise '+(open?'open':'')+'" data-exercise-id="'+e.id+'">'+
        '<button type="button" class="simple-exercise-summary">'+
          '<div class="exercise-title-line">'+badge(e)+'<div><strong>'+googleImageName(e)+'</strong><small>'+esc(e.desc)+'</small></div></div>'+
          '<div class="exercise-values">'+exerciseLevelBadge(e)+'<span>'+weight+'</span><span>'+esc(t.reps)+'</span><span>'+t.sets+' set</span></div>'+
        '</button>'+
        (open?exerciseEditorHtml(e,t)+exerciseModeControlHtml(e):'')+
      '</article>';
    }).join('');
    if(!filtered.length)root.innerHTML='<div class="empty">該当する種目がありません。</div>';

    bindExerciseCardInteractions(root,()=>{renderExercises();renderCatalogProgram();});
    root.querySelectorAll('.exercise-mode-pass-btn').forEach(btn=>btn.onclick=e=>{
      e.stopPropagation();
      const def=exerciseById(btn.closest('[data-mode-exercise]').dataset.modeExercise);
      advanceExerciseMode(def);
      renderExercises();
    });
    root.querySelectorAll('.simple-exercise-summary').forEach(btn=>btn.onclick=()=>{
      const id=btn.closest('.simple-exercise').dataset.exerciseId;
      ui.openExercise=ui.openExercise===id?null:id;saveUi();renderExercises();
    });
  }

  function qualificationFor(def){
    return {
      sets:Math.max(1,Number(def.qualifySets||3)),
      reps:Math.max(1,Number(def.qualifyReps||def.reps)||8)
    };
  }

  // Zero is a valid unassisted lift, never a missing or blank weight.
  function validWeight(def,raw){
    if(raw==null||String(raw).trim()==='')return false;
    const kg=Number(raw);
    return Number.isFinite(kg)&&(def.goalDirection==='down'?kg>=0:kg>0);
  }

  function qualifiedWeightRecords(def){
    const q=qualificationFor(def);
    return exerciseHistory.flatMap(r=>{
      if(r.exerciseId!==def.id)return [];
      if(r.recordKind==='big3-detail'||r.recordKind==='set-detail'){
        // 再設定されたクリア条件で過去のセット別記録も評価する。
        // 保存時点の qualificationWeight は旧条件で計算されている可能性がある。
        const details=Array.isArray(r.setsDetail)?r.setsDetail.filter(set=>set.type==='working'):[];
        if(details.length){
          const weights=details.filter(set=>Number(set.reps)>=q.reps&&validWeight(def,set.weight))
            .map(set=>Number(set.weight))
            .sort((a,b)=>def.goalDirection==='down'?a-b:b-a);
          const weight=weights.length>=q.sets?weights[q.sets-1]:null;
          return weight!=null?[{...r,weight}]:[];
        }
        const weight=Number(r.qualificationWeight);
        return validWeight(def,r.qualificationWeight)?[{...r,weight}]:[];
      }
      return Number(r.sets)>=q.sets&&Number(r.metric)>=q.reps&&validWeight(def,r.weight)?[r]:[];
    });
  }

  function achievedWeight(def){
    const records=qualifiedWeightRecords(def);
    if(!records.length)return null;
    const values=records.map(r=>Number(r.weight));
    return def.goalDirection==='down'?Math.min(...values):Math.max(...values);
  }

  function isTimeLevelExercise(def){
    return !def.weight&&def.metricLabel==='時間'&&Number.isFinite(Number(def.goalMetric))&&Number(def.goalMetric)>0;
  }

  function levelType(def){
    if(def.weight)return def.goalDirection==='down'?'assistance':'weight';
    return isTimeLevelExercise(def)?'time':def.levelType;
  }
  function usesWeightModes(def){return levelType(def)==='weight';}
  function levelUnit(def){return def.weight?'kg':(def.levelType==='days'?'日':def.unit);}
  function levelLabel(def){
    return {weight:'重量Lv',assistance:'補助重量Lv',time:'時間Lv',reps:'回数Lv',days:'達成日数Lv'}[levelType(def)];
  }
  function hasLevelProgress(def){
    return !!levelType(def)&&levelGoal(def)!=null;
  }

  function achievedBodyweightMetric(def){
    const q=qualificationFor(def);
    const dates=new Set();
    let best=null;
    for(const record of exerciseHistory){
      if(record.exerciseId!==def.id)continue;
      let reps;
      if(Array.isArray(record.setsDetail)&&record.setsDetail.length){
        const working=record.setsDetail.filter(s=>s.type==='working')
          .map(s=>Number(s.reps)).filter(n=>Number.isInteger(n)&&n>0).sort((a,b)=>b-a);
        reps=working[q.sets-1];
      }else if(Number(record.sets)>=q.sets){
        reps=Number(record.metric??record.reps);
      }
      if(!Number.isInteger(reps)||reps<=0)continue;
      if(def.levelType==='days'){
        if(reps>=q.reps&&Number.isFinite(Date.parse(record.iso)))dates.add(localDateValue(new Date(record.iso)));
      }else if(best==null||reps>best)best=reps;
    }
    return def.levelType==='days'?(dates.size||null):best;
  }

  function achievedTimeMetric(def){
    const values=exerciseHistory
      .filter(r=>r.exerciseId===def.id&&Number.isFinite(Number(r.metric))&&Number(r.metric)>0)
      .map(r=>Number(r.metric));
    return values.length?Math.max(...values):null;
  }

  function achievedLevelValue(def){
    if(def.weight)return achievedWeight(def);
    return isTimeLevelExercise(def)?achievedTimeMetric(def):achievedBodyweightMetric(def);
  }

  function levelGoal(def){
    if(!def.weight)return def.goalMetric;
    return def.goalDirection==='down'?def.goalKg:exerciseGoal(def);
  }

  const MAX_EXERCISE_MODE=4;
  function roundToMachineStep(v){return Math.max(2.5,Math.round(v/2.5)*2.5)}
  function exerciseMode(def){
    if(!usesWeightModes(def))return 1;
    const m=Math.max(1,Math.min(MAX_EXERCISE_MODE,Number(exerciseModes[def.id]||1)));
    exerciseModes[def.id]=m;
    return m;
  }
  function modePercents(mode){
    const start=55+(Math.max(1,mode)-1)*45;
    return Array.from({length:10},(_,i)=>start+i*5);
  }
  function roundLevelMilestone(def,v){
    if(isTimeLevelExercise(def)){
      return def.unit==='秒'?Math.max(1,Math.round(v)):Math.max(.5,Math.round(v*2)/2);
    }
    return roundToMachineStep(v);
  }
  function levelMilestones(def,goal,mode=1){
    if(def.goalDirection==='down')return Array.from({length:10},(_,i)=>goal+(9-i)*5);
    if(def.levelType==='reps'||def.levelType==='days')return Array.from({length:10},(_,i)=>(i+1)*goal/10);
    // Keep all ten levels distinct for exercises with a fixed weight increment.
    if(def.levelStepKg)return Array.from({length:10},(_,i)=>goal+((mode-1)*9+i-9)*def.levelStepKg);
    if(def.id==='heavy_bench_press'&&mode===1&&Number(goal)>30){
      const start=30;
      return Array.from({length:10},(_,i)=>roundLevelMilestone(def,start+(Number(goal)-start)*(i/9)));
    }
    return modePercents(mode).map(p=>roundLevelMilestone(def,goal*p/100));
  }
  function achievedLevel(def,current,goal,mode=1){
    if(current==null||!Number.isFinite(goal))return 0;
    const ms=levelMilestones(def,goal,mode);
    let lv=0;
    ms.forEach((value,i)=>{if(def.goalDirection==='down'?current<=value:current>=value)lv=i+1;});
    return lv;
  }
  function modeStatus(def){
    const goal=levelGoal(def),mode=exerciseMode(def);
    if(goal==null)return {mode,level:0,current:null,max:null,pct:0,milestones:[]};
    const ms=levelMilestones(def,goal,mode);
    const value=achievedLevelValue(def);
    const level=achievedLevel(def,value,goal,mode);
    return {mode,level,current:level>0?ms[level-1]:null,actual:value,max:ms[9],milestones:ms,pct:Math.max(0,Math.min(100,level*10))};
  }
  function canAdvanceExerciseMode(def){
    if(!usesWeightModes(def))return false;
    const s=modeStatus(def);
    return s.level>=10&&s.mode<MAX_EXERCISE_MODE;
  }
  function advanceExerciseMode(def){
    if(!canAdvanceExerciseMode(def))return;
    exerciseModes[def.id]=exerciseMode(def)+1;
    saveExerciseModes();
    weightAchievements[def.id+':m'+exerciseModes[def.id]]=0;
    saveWeightAchievements();
    renderExercises();renderCatalogProgram();renderWeightGoals();
  }
  function renderTrainingModes(){}

  function renderWeightGoals(){
    const root=document.querySelector('#weightGoalsGrid');
    if(!root)return;
    const defs=exercises.filter(hasLevelProgress);
    root.innerHTML=defs.map(def=>{
      const s=modeStatus(def);
      return '<article class="weight-goal-item '+(s.level>=10?'done':'')+'" data-mode-exercise="'+def.id+'">'+
        '<div class="weight-goal-head">'+badge(def)+'<div><strong><a class="google-image-anchor" href="'+esc(googleImageUrl(def.name))+'" target="_blank" rel="noopener noreferrer">'+esc(def.name)+'</a></strong></div></div>'+
        weightProgressHtml(def,'weight-goal-progress-info')+
        (canAdvanceExerciseMode(def)?'<button type="button" class="secondary advance-exercise-mode">Mode '+(s.mode+1)+'へ</button>':'')+
      '</article>';
    }).join('');
    root.querySelectorAll('.advance-exercise-mode').forEach(btn=>btn.onclick=()=>{
      const card=btn.closest('[data-mode-exercise]'),def=exerciseById(card.dataset.modeExercise);
      advanceExerciseMode(def);
    });
  }


  function renderTodayMenuSelector(){
    document.querySelector('.today-menu-chooser')?.remove();
  }
  function renderTodayWorkoutInline(){
    const root=document.querySelector('#todayInlineExerciseList');
    const title=document.querySelector('#todayInlineTitle');
    const desc=document.querySelector('#todayInlineDesc');
    if(!root||!title||!desc)return;
    const dateValue=currentBuffetDate(),day=selectedFixedDay();
    const done=new Set(fixedWeekRecords(dateValue).map(r=>r.fixedDayKey));
    title.textContent=day.title+' · '+day.minutes;
    desc.textContent=day.desc+'。BIG3はアップ1セット・休憩4分。補助は原則3セット・休憩2分。';
    root.innerHTML=
      '<div class="fixed-day-picker"><label>メニューを選択<select id="fixedDaySelect">'+
      FIXED_FIVE_DAY_PLAN.map(d=>'<option value="'+d.key+'" '+(d.key===day.key?'selected':'')+'>'+esc(d.title)+(done.has(d.key)?'（完了）':'')+'</option>').join('')+
      '</select></label><span>今週 '+done.size+' / 5日完了</span></div>'+
      '<div class="fixed-training-intro">全体アップ：トレッドミル5分＋動的ストレッチ（計10分）</div>'+
      '<div class="buffet-exercise-grid">'+day.items.map((item,i)=>{
        const e=exerciseById(item[0]),t=targets[e.id],open=ui.openTodayExercise===e.id;
        const weight=esc(weightText(e,t));
        return '<article class="simple-exercise buffet-exercise-card '+(open?'open':'')+'" data-exercise-id="'+e.id+'">'+
          '<button type="button" class="simple-exercise-summary buffet-exercise-summary">'+
            '<div class="exercise-title-line"><span class="fixed-order">'+(i+1)+'</span>'+badge(e)+
              '<div><strong>'+esc(fixedExerciseName(e.id))+'</strong><small>'+esc(e.desc)+'</small></div></div>'+
            '<div class="exercise-values">'+exerciseLevelBadge(e)+'<span>'+weight+'</span><span>'+esc(fixedPrescription(item))+'</span><span>休憩 '+fixedRest(item)+'</span><span class="fold-indicator">'+(open?'▲':'▼')+'</span></div>'+
          '</button>'+
          (open?exerciseEditorHtml(e,{...t,sets:item[2],reps:item[3]||t.reps}):'')+
        '</article>';
      }).join('')+'</div>'+
      '<div class="fixed-training-outro">最後：ストレッチ5分</div>';
    root.querySelector('#fixedDaySelect').onchange=e=>{
      ui.fixedDayKey=e.target.value;ui.openTodayExercise=null;saveUi();renderTodayWorkoutInline();
    };
    bindExerciseCardInteractions(root,()=>{
      renderTodayWorkoutInline();renderCatalogProgram();renderExercises();renderTrainingModes();
    });
    root.querySelectorAll('.buffet-exercise-summary').forEach(btn=>btn.onclick=()=>{
      const id=btn.closest('[data-exercise-id]').dataset.exerciseId;
      ui.openTodayExercise=ui.openTodayExercise===id?null:id;saveUi();renderTodayWorkoutInline();
    });
    renderTodayCompletionState();
  }
  function renderCatalogProgram(){
    const title=document.querySelector('#catalogProgramTitle');
    const grid=document.querySelector('#catalogProgramGrid');
    const total=document.querySelector('#buffetWeeklyTotal');
    if(!title||!grid)return;
    const done=new Set(fixedWeekRecords(currentBuffetDate()).map(r=>r.fixedDayKey));
    title.textContent='週5回 · ベンチ5 / スクワット3 / デッド3';
    if(total)total.textContent='今週 '+done.size+' / 5日';
    grid.innerHTML='<div class="fixed-program-rules"><strong>共通ルール</strong><p>全体アップ10分（トレッドミル5分＋動的ストレッチ）。BIG3はアップ1＋本番セット・休憩4分。引く種目・補助種目は3セット・休憩2分。腹筋・カーフは休憩2分以下。終了後ストレッチ5分。</p></div>'+
      FIXED_FIVE_DAY_PLAN.map(day=>{
        return '<details class="fixed-program-day" '+(day.key===selectedFixedDay().key?'open':'')+'>'+
          '<summary><strong>'+esc(day.title)+'</strong><span>'+esc(day.minutes)+(done.has(day.key)?' · 完了':'')+'</span></summary>'+
          '<p>'+esc(day.desc)+'</p><ol>'+
          day.items.map((item,i)=>'<li><span class="fixed-order">'+(i+1)+'</span><span>'+esc(fixedExerciseName(item[0]))+'</span><strong>'+esc(fixedPrescription(item))+'</strong><small>休憩 '+fixedRest(item)+'</small></li>').join('')+
          '</ol></details>';
      }).join('')+
      '<div class="fixed-program-rules"><strong>重量の進め方</strong><p>その週の全セット・全レップを正しいフォームで完遂したら、翌週ベンチ・スクワット＋2.5kg、デッド＋2.5〜5kg。レップ低下・フォーム崩れなら維持。2週連続で低下したら約10%下げて積み直す。Day 5のベンチも同じ重量。</p><p>肩前部に違和感があればまずペックフライを減らす。腰の疲労が抜けなければデッド週3回のうち1回を軽くする。</p></div>';
  }


  function exerciseGoal(def){
    const raw=weightGoals[def.id];
    const v=raw===''||raw==null?Number(def.goalKg):Number(raw);
    return Number.isFinite(v)&&v>0?v:null;
  }

  function currentExerciseLevel(def){
    const goal=levelGoal(def);
    return goal!=null?achievedLevel(def,achievedLevelValue(def),goal,exerciseMode(def)):0;
  }

  function ensureAchievementPopup(){
    if(document.querySelector('#weightAchievement'))return;
    const el=document.createElement('div');
    el.id='weightAchievement';
    el.className='weight-achievement';
    el.hidden=true;
    el.innerHTML='<div class="achievement-burst" aria-hidden="true"></div><div class="achievement-card"><p class="eyebrow">ACHIEVEMENT UNLOCKED</p><div class="achievement-level"></div><h2 class="achievement-name"></h2><p class="achievement-detail"></p><button type="button" class="primary achievement-close">OK</button></div>';
    document.body.appendChild(el);
    el.querySelector('.achievement-close').onclick=()=>{el.hidden=true;};
    el.onclick=e=>{if(e.target===el)el.hidden=true;};
  }

  function showWeightAchievement(def,oldLevel,newLevel,value){
    ensureAchievementPopup();
    const el=document.querySelector('#weightAchievement');
    const jumped=Math.max(1,newLevel-oldLevel);
    el.querySelector('.achievement-level').textContent='Lv '+newLevel;
    el.querySelector('.achievement-name').textContent=def.name;
    const q=qualificationFor(def);
    const result=def.weight?
      (def.goalDirection==='down'?'補助 ':'')+formatNumber(value)+' kg · '+q.reps+'回 × '+q.sets+'セット':
      formatNumber(value)+levelUnit(def)+(def.levelType==='reps'?' × '+q.sets+'セット':'');
    el.querySelector('.achievement-detail').textContent=result+'達成'+(jumped>1?' · '+jumped+' Lvアップ':'');
    const burst=el.querySelector('.achievement-burst');
    burst.innerHTML=Array.from({length:18},(_,i)=>'<i style="--i:'+i+';--r:'+(18+(i%7)*5)+'px"></i>').join('');
    el.hidden=false;
    el.classList.remove('play');
    void el.offsetWidth;
    el.classList.add('play');
  }


  function ensureBig3DetailDialog(){
    let dialog=document.querySelector('#big3DetailDialog');
    if(dialog)return dialog;
    dialog=document.createElement('dialog');
    dialog.id='big3DetailDialog';
    dialog.className='big3-detail-dialog';
    document.body.appendChild(dialog);
    return dialog;
  }
  function openBig3DetailDialog(id){
    if(!exerciseById(id))return;
    const def=exerciseById(id),day=selectedFixedDay(),dateValue=currentBuffetDate();
    const plan=day.items.find(item=>item[0]===id);
    const hasWarmup=BIG3_IDS.has(id)||def.hasWarmup===true;
    const isTime=!def.weight&&(def.metricLabel==='時間'||def.id==='dead_hang');
    const unit=isTime?(def.unit||'秒'):'回';
    const workingCount=plan?plan[2]:Math.max(1,Number(targets[id]?.sets||def.defaultSets||3));
    const targetReps=plan?.[3]||parseMetric(targets[id]?.reps)||parseMetric(def.reps)||8;
    const existing=exerciseHistory.find(r=>['set-detail','big3-detail'].includes(r.recordKind)&&r.exerciseId===id&&r.fixedDayKey===day.key&&localDateValue(new Date(r.iso))===dateValue);
    const past=existing?.setsDetail||[];
    const lastSlot=past.reduce((max,r)=>Math.max(max,Number(r.slot)||0),0);
    const rowsCount=Math.max(workingCount,def.sideWeight?lastSlot+1:lastSlot);
    const sideFields=entry=>weightSides.map(([key,label])=>
      '<label><span>'+label+' (kg)</span><input data-side="'+key+'" type="number" inputmode="decimal" min="0.01" step="any" value="'+esc((entry||targets[id])[key])+'"></label>'
    ).join('');
    const rowHtml=(i,entry)=>'<div class="big3-detail-row'+(def.sideWeight?' side-row':'')+'" data-slot="'+i+'" data-type="'+(hasWarmup&&i===0?'warmup':'working')+'">'+
      '<strong>'+(hasWarmup&&i===0?'アップ':'本番 '+(hasWarmup?i:i+1))+'</strong>'+
      (def.sideWeight?sideFields(entry):def.weight?'<label><span>'+esc(def.weightLabel||'重量')+' (kg)</span><input data-detail-weight inputmode="decimal" type="number" min="'+(def.goalDirection==='down'?'0':'0.01')+'" step="any" placeholder="kg" value="'+esc(entry?.weight??(hasWarmup&&i===0?'':targets[id]?.weight??''))+'"></label>':'<div class="big3-detail-bodyweight">自重 / 重量なし</div>')+
      '<label><span>'+(isTime?'時間 ('+esc(unit)+')':'回数')+'</span><input data-detail-reps inputmode="'+(isTime?'decimal':'numeric')+'" type="number" min="'+(isTime?'0.01':'1')+'" step="'+(isTime?'any':'1')+'" placeholder="'+esc(String(targetReps))+'" value="'+esc(entry?.reps??'')+'"></label>'+
      (def.sideWeight&&entry&&entry.weightRight==null?'<small class="side-hint">旧記録 '+esc(entry.weight)+' kg（左右とも空欄なら維持）</small>':'')+
    '</div>';
    const dialog=ensureBig3DetailDialog();
    dialog.innerHTML='<form method="dialog" id="big3DetailForm">'+
      '<div class="big3-detail-head"><div><p class="eyebrow">セット別 · 詳細入力</p><h2>'+esc(def.name)+'</h2><p>'+esc(day.title)+' · '+dateValue+'</p></div><button type="button" class="big3-detail-close" aria-label="閉じる">×</button></div>'+
      '<p class="big3-detail-note">'+(hasWarmup?'アップ1＋':'')+'本番'+workingCount+'セットを予定。実施したセットだけ入力してください（空欄の行は未実施）。</p>'+
      '<div class="big3-detail-list">'+Array.from({length:rowsCount+(hasWarmup?1:0)},(_,i)=>rowHtml(i,past.find(r=>Number(r.slot)===i))).join('')+'</div>'+
      '<div class="big3-detail-row-controls"><button type="button" class="secondary big3-add-row">＋ セット追加</button><button type="button" class="secondary big3-remove-row">最後のセットを削除</button></div>'+
      '<p class="big3-detail-error" role="alert" aria-live="polite"></p>'+
      '<div class="big3-detail-actions"><button type="button" class="secondary big3-detail-cancel">キャンセル</button><button type="submit" class="primary">セット記録を保存</button></div>'+
    '</form>';
    dialog.querySelector('.big3-detail-close').onclick=()=>dialog.close();
    dialog.querySelector('.big3-detail-cancel').onclick=()=>dialog.close();
    dialog.querySelector('.big3-add-row').onclick=()=>{
      const list=dialog.querySelector('.big3-detail-list');
      const current=list.querySelectorAll('.big3-detail-row').length;
      if(current>=21)return;
      list.insertAdjacentHTML('beforeend',rowHtml(current,null));
    };
    dialog.querySelector('.big3-remove-row').onclick=()=>{
      const list=dialog.querySelector('.big3-detail-list');
      const rows=list.querySelectorAll('.big3-detail-row');
      if(rows.length>(hasWarmup?2:1))rows[rows.length-1].remove();
    };
    dialog.querySelector('#big3DetailForm').addEventListener('submit',e=>{
      e.preventDefault();
      const rows=[...dialog.querySelectorAll('.big3-detail-row')];
      const details=[],error=dialog.querySelector('.big3-detail-error');
      for(const row of rows){
        const rawWeight=row.querySelector('[data-detail-weight]')?.value||'';
        const rawReps=row.querySelector('[data-detail-reps]').value;
        // 未実施の行には重量だけが仮入力されていても保存しない。
        if(!rawReps.trim())continue;
        const slot=Number(row.dataset.slot),reps=Number(rawReps);
        let load={weight:def.weight?Number(rawWeight):null};
        if(def.sideWeight){
          const values=Object.fromEntries([...row.querySelectorAll('[data-side]')].map(el=>[el.dataset.side,el.value]));
          const old=past.find(x=>Number(x.slot)===slot&&x.weightRight==null);
          if(old&&!values.weightRight&&!values.weightLeft)load.weight=old.weight;
          else{
            load=sideLoad(def,values);
            if(!load){error.textContent='本番 '+(slot+1)+' の右と左の重量を入力してください。';return;}
          }
        }
        if((def.weight&&!validWeight(def,def.sideWeight?load.weight:rawWeight))||
          !Number.isFinite(reps)||reps<=0||(!isTime&&!Number.isInteger(reps))){
          error.textContent=def.weight?'入力するセットには正しい重量と回数が必要です。':'正しい回数・時間を入力してください。';return;
        }
        details.push({slot,type:row.dataset.type,...load,reps});
      }
      const working=details.filter(x=>x.type==='working');
      if(!working.length){error.textContent='本番セットを少なくとも1つ入力してください。';return;}
      const top=working.reduce((a,b)=>def.weight?
        ((def.goalDirection==='down'?b.weight<a.weight:b.weight>a.weight)||b.weight===a.weight&&b.reps>a.reps?b:a):
        (b.reps>a.reps?b:a));
      const q=qualificationFor(def);
      const qualified=def.weight?working.filter(x=>x.reps>=q.reps).map(x=>x.weight).sort((a,b)=>def.goalDirection==='down'?a-b:b-a):[];
      const qualificationWeight=qualified.length>=q.sets?qualified[q.sets-1]:null;
      const wasLevel=hasLevelProgress(def)?currentExerciseLevel(def):0;
      const iso=selectedDateToIso(dateValue);
      const record={
        id:existing?.id||String(Date.now())+'-'+Math.random().toString(36).slice(2,7),
        iso,exerciseId:id,exerciseName:def.name,
        recordKind:'set-detail',fixedDayKey:day.key,setsDetail:details,
        ...(def.sideWeight?{weightRight:top.weightRight,weightLeft:top.weightLeft}:{}),
        weight:top.weight,reps:String(top.reps),metric:top.reps,sets:working.length,
        qualificationWeight
      };
      if(existing)Object.assign(existing,record);
      else exerciseHistory.push(record);
      exerciseHistory.sort((a,b)=>new Date(a.iso)-new Date(b.iso));
      saveExerciseHistory();
      if(def.weight)targets[id].weight=top.weight;
      if(def.sideWeight)for(const [key] of weightSides)targets[id][key]=top[key]??'';
      targets[id].reps=String(top.reps);targets[id].sets=working.length;saveTargets();
      ui.progressExercise=id;saveUi();
      dialog.close();
      renderExercises();renderTodayWorkoutInline();renderExerciseProgress();
      renderExerciseHistory();renderWeightGoals();
      const newLevel=hasLevelProgress(def)?currentExerciseLevel(def):0;
      const key=id+':m'+exerciseMode(def);
      const previousNotified=Number(weightAchievements[key]||0);
      if(newLevel>Math.max(wasLevel,previousNotified)){
        weightAchievements[key]=newLevel;saveWeightAchievements();
        showWeightAchievement(def,Math.max(wasLevel,previousNotified),newLevel,achievedLevelValue(def));
      }
      showToast(def.name+'のセット記録を保存しました');
    });
    dialog.showModal();
  }

  function saveExerciseRecord(box){
    const id=box?.dataset.exerciseId;
    const def=exercises.find(x=>x.id===id);
    const t=targets[id];
    if(!def||!t)return;

    const load=def.sideWeight?sideLoad(def,t):{weight:def.weight?Number(t.weight):null};
    if(!load||(def.weight&&!validWeight(def,t.weight))){
      setSaveStatus(box,def.sideWeight?'右と左の重量を入力してください':'重量を入力してください',true);
      return false;
    }
    const metric=parseMetric(t.reps);
    if(!Number.isFinite(metric)||metric<=0){
      setSaveStatus(box,def.metricLabel==='時間'?'時間を入力してください':(def.id==='dead_hang'?'秒数を入力してください':'レップ数を入力してください'),true);
      return false;
    }

    const oldLevel=hasLevelProgress(def)?currentExerciseLevel(def):0;
    const achievementKey=def.id+':m'+exerciseMode(def);
    const now=new Date();
    exerciseHistory.push({
      id:String(Date.now())+'-'+Math.random().toString(36).slice(2,7),
      iso:now.toISOString(),
      exerciseId:def.id,
      exerciseName:def.name,
      ...load,
      reps:String(t.reps),
      metric,
      sets:Number(t.sets||def.defaultSets||3)
    });
    saveExerciseHistory();
    ui.progressExercise=def.id;saveUi();
    setSaveStatus(box,'保存しました · '+formatDate(now),false);
    renderExerciseProgress();
    renderExerciseHistory();
    renderWeightGoals();
    renderTrainingModes();
    if(hasLevelProgress(def)){
      const newLevel=currentExerciseLevel(def);
      const notified=Number(weightAchievements[achievementKey]||0);
      const baseline=Math.max(oldLevel,notified);
      if(newLevel>baseline){
        weightAchievements[achievementKey]=newLevel;
        saveWeightAchievements();
        showWeightAchievement(def,baseline,newLevel,achievedLevelValue(def));
      }
    }
  }

  function parseMetric(value){
    if(typeof value==='number')return value;
    const m=String(value??'').replace(',','.').match(/\d+(?:\.\d+)?/);
    return m?Number(m[0]):NaN;
  }
  function setSaveStatus(box,msg,isError){
    const el=box?.querySelector('.save-record-status');
    if(!el)return;
    el.textContent=msg;
    el.classList.toggle('error',!!isError);
  }
  function formatDate(d){
    return new Date(d).toLocaleDateString('ja-JP',{year:'numeric',month:'2-digit',day:'2-digit'});
  }
  function formatDateTime(d){
    return new Date(d).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
  }

  function setupExerciseProgress(card){
    if(!card||card.querySelector('#exerciseProgressPanel'))return;
    const oldHead=card.querySelector('.section-head');
    const oldSummary=card.querySelector('#progressSummary');
    const oldChart=card.querySelector('#progressChart');
    [oldHead,oldSummary,oldChart].filter(Boolean).forEach(x=>x.classList.add('legacy-progress-hidden'));

    const panel=document.createElement('div');
    panel.id='exerciseProgressPanel';
    panel.innerHTML='<div class="section-head progress-head"><div><p class="eyebrow">PROGRESS</p><h2>重量・記録推移</h2><p class="muted progress-note">種目ごとに重量・補助重量・回数・時間の推移を表示します。</p></div><label class="select-label">種目<select id="exerciseProgressSelect"></select></label></div><div id="exerciseProgressSummary" class="chart-stats"></div><div id="exerciseProgressCurve" class="exercise-progress-curve"></div><div id="exerciseProgressRows" class="exercise-progress-rows"></div>';
    card.appendChild(panel);

    const sel=panel.querySelector('#exerciseProgressSelect');
    sel.innerHTML=exercises.map(e=>'<option value="'+e.id+'">'+esc(e.name)+'</option>').join('');
    sel.onchange=()=>{ui.progressExercise=sel.value;saveUi();renderExerciseProgress();};
  }

  function renderExerciseProgress(){
    const select=document.querySelector('#exerciseProgressSelect');
    const summary=document.querySelector('#exerciseProgressSummary');
    const chart=document.querySelector('#exerciseProgressCurve');
    const rows=document.querySelector('#exerciseProgressRows');
    if(!select||!summary||!chart||!rows)return;

    const firstWithData=exercises.find(e=>exerciseHistory.some(r=>r.exerciseId===e.id));
    const id=exercises.some(e=>e.id===ui.progressExercise)?ui.progressExercise:(firstWithData?.id||exercises[0].id);
    ui.progressExercise=id;saveUi();select.value=id;
    const def=exercises.find(e=>e.id===id);
    const data=exerciseHistory.filter(r=>r.exerciseId===id).sort((a,b)=>new Date(a.iso)-new Date(b.iso));

    if(!data.length){
      summary.innerHTML='';
      chart.innerHTML='<div class="empty">まだ保存された記録がありません。</div>';
      rows.innerHTML='';
      return;
    }

    const values=data.map(r=>def.weight?Number(r.weight):Number(r.metric)).filter(Number.isFinite);
    const latest=data[data.length-1];
    const latestValue=def.weight?Number(latest.weight):Number(latest.metric);
    const best=def.goalDirection==='down'?Math.min(...values):Math.max(...values);
    const first=values[0];
    const unit=def.weight?'kg':def.unit;
    summary.innerHTML='<article><span>最新</span><strong>'+latestValue+unit+'</strong></article><article><span>'+(def.goalDirection==='down'?'最小補助':'最高')+'</span><strong>'+best+unit+'</strong></article><article><span>初回比</span><strong>'+((latestValue-first)>0?'+':'')+(latestValue-first)+unit+'</strong></article>';

    chart.innerHTML=(def.sideWeight?'<p class="muted">集計・グラフは'+sideBasis(def)+'を表示します。旧記録は入力時の重量です。</p>':'')+buildCurveSvg(data,def);
    rows.innerHTML='<div class="progress-log-head"><span>日付</span><span>負荷</span><span>レップ/時間</span><span>セット</span></div>'+[...data].reverse().map(r=>'<div class="progress-log-row"><span>'+formatDate(r.iso)+'</span><span>'+esc(weightText(def,r))+'</span><span>'+esc(r.reps)+'</span><span>'+r.sets+'</span></div>').join('');
  }

  function buildCurveSvg(data,def){
    const W=860,H=290,pL=56,pR=22,pT=22,pB=48,pW=W-pL-pR,pH=H-pT-pB;
    const vals=data.map(r=>def.weight?Number(r.weight):Number(r.metric));
    let min=Math.min(...vals),max=Math.max(...vals);
    if(min===max){min=Math.max(0,min-1);max=max+1;}
    const pad=Math.max((max-min)*0.15,def.weight?1:2);
    min=Math.max(0,min-pad);max=max+pad;
    const pts=data.map((r,i)=>{
      const v=def.weight?Number(r.weight):Number(r.metric);
      return {x:pL+(data.length===1?pW/2:i/(data.length-1)*pW),y:pT+(max-v)/(max-min)*pH,v,r};
    });
    let d='';
    if(pts.length===1)d='M '+pts[0].x+' '+pts[0].y;
    else{
      d='M '+pts[0].x+' '+pts[0].y;
      for(let i=0;i<pts.length-1;i++){
        const a=pts[i],b=pts[i+1],mx=(a.x+b.x)/2;
        d+=' C '+mx+' '+a.y+', '+mx+' '+b.y+', '+b.x+' '+b.y;
      }
    }
    const grid=[];for(let i=0;i<=4;i++){const y=pT+pH*i/4;const v=max-(max-min)*i/4;grid.push('<line x1="'+pL+'" y1="'+y+'" x2="'+(W-pR)+'" y2="'+y+'" class="exercise-chart-grid"/><text x="'+(pL-8)+'" y="'+(y+4)+'" text-anchor="end" class="exercise-chart-text">'+formatNumber(v)+'</text>');}
    const every=Math.max(1,Math.ceil(pts.length/6));
    const labels=pts.map((p,i)=>(i%every===0||i===pts.length-1)?'<text x="'+p.x+'" y="'+(H-16)+'" text-anchor="middle" class="exercise-chart-text">'+new Date(p.r.iso).toLocaleDateString('ja-JP',{month:'numeric',day:'numeric'})+'</text>':'').join('');
    const circles=pts.map(p=>'<circle cx="'+p.x+'" cy="'+p.y+'" r="5" class="exercise-chart-dot"><title>'+formatDateTime(p.r.iso)+' · '+p.v+(def.weight?'kg':(def.unit||'秒'))+' · '+esc(p.r.reps)+' · '+p.r.sets+'set</title></circle>').join('');
    return '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(def.name)+'の進捗グラフ">'+grid.join('')+'<path d="'+d+'" class="exercise-chart-line"/>'+circles+labels+'<text x="12" y="18" class="exercise-chart-unit">'+(def.weight?'kg':(def.unit||'秒'))+'</text></svg>';
  }
  function formatNumber(v){
    return Math.abs(v-Math.round(v))<0.01?String(Math.round(v)):v.toFixed(1);
  }

  function renderExerciseHistory(){
    const root=document.querySelector('#exerciseLogHistory');
    if(!root)return;
    if(!exerciseHistory.length){root.innerHTML='<div class="empty">まだ種目記録はありません。</div>';return;}
    root.innerHTML=[...exerciseHistory].sort((a,b)=>new Date(b.iso)-new Date(a.iso)).slice(0,60).map(r=>{
      const def=exercises.find(e=>e.id===r.exerciseId)||{name:r.exerciseName||r.exerciseId,weight:r.weight!=null};
      const info=esc(weightText(def,r))+' · '+esc(r.reps)+(def.unit&&!String(r.reps).includes(def.unit)?' '+def.unit:'')+' · '+r.sets+' set';
      const detail=Array.isArray(r.setsDetail)?'<details class="big3-history-detail"><summary>セット明細</summary><ol>'+r.setsDetail.map(x=>'<li>'+(x.type==='warmup'?'アップ':'本番 '+(Number(x.slot)+(def.sideWeight?1:0)))+'：'+(def.weight?esc(weightText(def,x))+' × ':'')+esc(x.reps)+(def.unit||'回')+'</li>').join('')+'</ol></details>':'';
      return '<div class="exercise-history-row"><span>'+formatDateTime(r.iso)+'</span><strong>'+esc(def.name)+'</strong><div class="exercise-history-description">'+info+detail+'</div></div>';
    }).join('');
  }

  function field(label,key,value,type,suffix){
    const limits=weightSides.some(([side])=>side===key)?'inputmode="decimal" min="0.01" step="any"':
      type==='number'?'min="0" step="'+(key==='sets'?'1':'0.5')+'"':'';
    return '<label class="simple-field"><span>'+label+'</span><div><input data-field="'+key+'" type="'+type+'" '+limits+' value="'+esc(value)+'">'+(suffix?'<em>'+suffix+'</em>':'')+'</div></label>';
  }

  function wrapWorkout(){
    const original=window.openWorkout;
    if(typeof original!=='function'||original.__trainingUiV2)return;
    const wrapped=function(key){
      original(key);
      document.querySelectorAll('#exerciseList .exercise').forEach(el=>{
        const name=el.dataset.name;
        const def=exercises.find(x=>x.name===name||(x.id==='seated_leg_press'&&name==='レッグプレス'));
        if(!def)return;
        const title=el.querySelector('.exercise-main h3');
        if(title&&!el.querySelector('.muscle-badge'))title.insertAdjacentHTML('beforebegin',badge(def));
        const meta=el.querySelector('.exercise-meta');
        if(meta&&!el.querySelector('.popup-weight-level')){
          meta.insertAdjacentHTML('beforeend','<span class="popup-weight-level">'+weightProgressHtml(def,'popup-weight-progress')+'</span>');
        }
      });
    };
    wrapped.__trainingUiV2=true;
    window.openWorkout=wrapped;
    const start=document.querySelector('#startTodayBtn');
    if(start)start.onclick=e=>wrapped(e.currentTarget.dataset.key);
  }

  const style=document.createElement('style');
  style.textContent=`

    .fixed-day-picker{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;align-items:end;padding:10px 12px;background:var(--surface2);border:1px solid var(--line);border-radius:12px}
    .fixed-day-picker label{display:grid;gap:5px;flex:1;min-width:205px;color:var(--muted);font-size:.76rem}.fixed-day-picker select{width:100%;color:var(--text);background:var(--surface);padding:10px;border:1px solid var(--line);border-radius:9px}
    .fixed-day-picker>span{font-size:.76rem;color:var(--accent);font-weight:800}.fixed-training-intro,.fixed-training-outro{padding:10px 12px;color:var(--muted);font-size:.78rem}
    .fixed-order{color:var(--muted);font-size:.85rem;font-weight:900;min-width:16px}
    .fixed-program-day{border:1px solid var(--line);border-radius:12px;background:var(--surface2);overflow:hidden}.fixed-program-day summary{list-style:none;cursor:pointer;padding:14px;display:flex;justify-content:space-between;align-items:center;gap:10px}.fixed-program-day summary::-webkit-details-marker{display:none}
    .fixed-program-day summary strong{color:var(--accent)}.fixed-program-day summary span{font-size:.75rem;color:var(--muted)}.fixed-program-day p{padding:0 14px;color:var(--muted);font-size:.8rem}.fixed-program-day ol{margin:0;padding:0 14px 14px 34px}.fixed-program-day li{padding:6px 0;border-bottom:1px solid var(--line);display:grid;grid-template-columns:20px minmax(0,1fr) auto auto;gap:10px;align-items:center;font-size:.84rem}.fixed-program-day li small{color:var(--muted)}.fixed-program-day li strong{white-space:nowrap}
    .fixed-program-rules{padding:14px;border:1px solid var(--line);border-radius:12px;background:var(--surface2)}.fixed-program-rules p{margin:6px 0 0;color:var(--muted);font-size:.82rem}
    .big3-detail-dialog{border:1px solid var(--line);border-radius:18px;background:var(--surface);color:var(--text);width:min(560px,calc(100vw - 24px));max-height:90vh;overflow-y:auto;padding:20px;box-sizing:border-box}.big3-detail-dialog::backdrop{background:rgba(0,0,0,.75)}
    .big3-detail-head{display:flex;justify-content:space-between;gap:12px;align-items:start}.big3-detail-head h2{margin:4px 0}.big3-detail-head p{margin:0;color:var(--muted);font-size:.78rem}.big3-detail-close{border:0;background:var(--surface3);color:var(--text);border-radius:9px;padding:7px 12px;font-size:1.2rem}
    .big3-detail-note{font-size:.79rem;color:var(--muted);line-height:1.5}.big3-detail-list{display:grid;gap:9px}.big3-detail-row{display:grid;grid-template-columns:74px minmax(0,1fr) minmax(0,1fr);gap:9px;align-items:end;padding:9px;border:1px solid var(--line);border-radius:11px}.big3-detail-row>strong{align-self:center;font-size:.83rem}
    .big3-detail-row label{display:grid;gap:5px;font-size:.7rem;color:var(--muted)}.big3-detail-row input{width:100%;min-width:0;box-sizing:border-box;padding:9px 6px;font-size:1rem}.big3-detail-actions{display:flex;gap:10px;justify-content:flex-end;margin-top:15px}
    .big3-detail-row-controls{display:flex;gap:8px;margin-top:9px;flex-wrap:wrap}.big3-detail-row-controls button{font-size:.77rem;padding:8px 10px}.big3-detail-bodyweight{color:var(--muted);font-size:.76rem;align-self:center}.big3-detail-error{color:var(--danger);font-size:.76rem;min-height:1em}.big3-history-detail{margin-top:5px;font-size:.78rem}.big3-history-detail summary{cursor:pointer;color:var(--accent)}.big3-history-detail ol{margin:6px 0 0;padding-left:20px}.exercise-history-description{font-size:.8rem;color:var(--muted)}
    @media(max-width:700px){.fixed-program-day li{grid-template-columns:20px minmax(0,1fr) auto}.fixed-program-day li small{grid-column:2/-1}.big3-detail-dialog{padding:14px}.big3-detail-row{grid-template-columns:60px 1fr 1fr;gap:6px}.big3-detail-actions>*{flex:1}}

    .ui-redundant,.legacy-training-level-hidden{display:none!important}
    .app-section-hidden{display:none!important}
    .shell{grid-template-columns:minmax(0,1fr)}.shell > [data-app-section]{width:100%;min-width:0;max-width:100%;box-sizing:border-box}
    .simple-tabs{position:sticky;top:0;z-index:80;width:100%;max-width:1180px;box-sizing:border-box;margin:0 auto;padding:8px 20px;display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:8px;overflow-x:auto;background:var(--bg)}
    .simple-tabs button{width:100%;min-width:0;height:44px;min-height:44px;display:flex;align-items:center;justify-content:center;white-space:nowrap;box-sizing:border-box;border:1px solid var(--line);background:var(--surface);color:var(--muted);padding:0 6px;border-radius:999px;font:inherit;font-size:.85rem;font-weight:800;cursor:pointer}
    .simple-tabs button.active{background:var(--accent);color:#07110c;border-color:var(--accent)}
    .legacy-program-hidden,.legacy-level-map-hidden{display:none!important}.simple-head{margin-bottom:6px}.exercise-search{display:grid;gap:6px;margin-top:10px;color:var(--muted);font-size:.76rem}.exercise-search input{width:100%;font-size:1rem}.exercise-part-filters{display:flex;gap:7px;flex-wrap:wrap;margin-top:10px}.exercise-part-filters button{border:1px solid var(--line);background:var(--surface2);color:var(--muted);border-radius:999px;padding:7px 11px;font:inherit;font-size:.78rem;font-weight:800;cursor:pointer}.exercise-part-filters button.active{background:var(--accent);border-color:var(--accent);color:#07110c}.exercise-search-count{margin:8px 0 0;font-size:.76rem}.simple-exercise-list{display:grid;gap:8px;margin-top:10px}
    .simple-exercise{border:1px solid var(--line);background:var(--surface2);border-radius:14px;overflow:hidden}.simple-exercise.open{border-color:var(--accent)}
    .simple-exercise-summary{width:100%;border:0;background:transparent;color:var(--text);padding:13px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;text-align:left;cursor:pointer}
    .exercise-title-line{display:flex;gap:10px;align-items:center;min-width:0}.exercise-title-line strong{display:block;color:var(--accent);font-size:1.22rem;line-height:1.25}.exercise h3,.exercise-history-row strong,.weight-goal-head strong{color:var(--accent)}.catalog-day h3{color:var(--text)}.exercise h3{font-size:1.24rem}.exercise-history-row strong{font-size:1.12rem}.google-image-name,.google-image-anchor{color:var(--accent);text-decoration:underline;text-decoration-style:dotted;text-underline-offset:3px;cursor:pointer}.google-image-name:hover,.google-image-anchor:hover{color:var(--accent)}.google-image-name:focus-visible,.google-image-anchor:focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:3px}.exercise-title-line small{display:block;color:var(--muted);margin-top:2px}
    .muscle-badge{display:inline-flex;align-items:center;gap:5px;flex:0 0 auto;border:1px solid var(--line);background:var(--surface3);border-radius:999px;padding:4px 7px;color:var(--accent);font-size:.68rem;font-weight:900}
    .muscle-badge svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.muscle-badge .muscle-mark{fill:currentColor;stroke:none}
    .exercise-values{display:flex;gap:6px;align-items:center;justify-content:flex-end;flex-wrap:wrap}.exercise-values>span:not(.exercise-weight-progress){border:1px solid var(--line);border-radius:999px;padding:5px 8px;color:var(--muted);font-size:.72rem}.exercise-values .exercise-weight-level{font-weight:900}.exercise-values .exercise-weight-level.muted-level{color:var(--muted);border-color:var(--line);font-weight:700}.fold-indicator{min-width:28px;text-align:center}
    .simple-editor{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;padding:0 13px 13px}.simple-editor-actions{grid-column:1/-1;display:flex;justify-content:flex-end;align-items:center;gap:10px;padding-top:2px}.save-record-status{margin-right:auto;color:var(--accent);font-size:.78rem}.save-record-status.error{color:var(--danger)}.simple-field,.simple-static{display:grid;gap:5px;color:var(--muted);font-size:.72rem}.simple-field>div{display:flex;align-items:center;gap:6px}.simple-field input{width:100%;font-weight:800}.simple-field em{font-style:normal}.simple-static strong{color:var(--text);font-size:1rem}
    .exercise-note-field{grid-column:1/-1;display:grid;gap:7px;font-size:.78rem;color:var(--muted)}.exercise-note-field>span{display:flex;gap:9px;align-items:center;font-weight:800}.exercise-note-field small{font-size:.69rem;font-weight:500;color:var(--muted)}.exercise-note-input{width:100%;box-sizing:border-box;min-height:84px;resize:vertical;font:inherit;font-size:.88rem;line-height:1.5;color:var(--text);background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:10px 12px}
    .exercise-note-field:focus-within>span{color:var(--accent)}
    .exercise-record-best{grid-column:1/-1;display:flex;align-items:center;flex-wrap:wrap;gap:5px 10px;padding:8px 10px;border-radius:10px;background:var(--surface3);color:var(--muted);font-size:.74rem}.exercise-record-best strong{color:var(--text);font-size:.9rem}.exercise-record-best time{margin-left:auto;white-space:nowrap}
    .weight-achievement{position:fixed;inset:0;z-index:500;display:grid;place-items:center;background:rgba(0,0,0,.68);padding:20px}.weight-achievement[hidden]{display:none!important}.achievement-card{position:relative;z-index:2;width:min(420px,92vw);text-align:center;background:var(--surface);border:1px solid var(--accent);border-radius:22px;padding:28px 22px;box-shadow:0 20px 80px rgba(0,0,0,.45);animation:achievementPop .55s cubic-bezier(.2,.9,.2,1.25)}.achievement-level{font-size:3rem;font-weight:950;color:var(--accent);line-height:1;margin:8px 0}.achievement-card h2{margin:8px 0}.achievement-detail{color:var(--muted)}.achievement-close{min-width:120px;margin-top:10px}.achievement-burst{position:absolute;inset:50% auto auto 50%;width:1px;height:1px;z-index:1}.achievement-burst i{position:absolute;width:8px;height:8px;border-radius:2px;background:var(--accent);transform:rotate(calc(var(--i)*20deg)) translateY(0);opacity:0}.weight-achievement.play .achievement-burst i{animation:achievementBurst .9s ease-out forwards;animation-delay:calc(var(--i)*12ms)}@keyframes achievementPop{0%{transform:scale(.65);opacity:0}70%{transform:scale(1.06)}100%{transform:scale(1);opacity:1}}@keyframes achievementBurst{0%{opacity:1;transform:rotate(calc(var(--i)*20deg)) translateY(0) scale(1)}100%{opacity:0;transform:rotate(calc(var(--i)*20deg)) translateY(calc(-1 * var(--r) * 5)) scale(.4)}}
    .weight-goal-intro{margin-top:-4px}.weight-goals-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.weight-goal-item{border:1px solid var(--line);background:var(--surface2);border-radius:14px;padding:12px}.weight-goal-item.done{border-color:var(--accent)}.weight-goal-head{display:flex;gap:8px;align-items:center}.weight-level-badge{margin-left:auto;border:1px solid var(--accent);color:var(--accent);border-radius:999px;padding:5px 8px;font-weight:900;font-size:.75rem}.weight-level-next{display:flex;justify-content:space-between;align-items:center;margin-top:10px;padding:8px 10px;background:var(--surface);border-radius:10px}.weight-level-next span{color:var(--muted);font-size:.72rem}.weight-level-next strong{font-size:.95rem}.weight-level-scale{display:flex;justify-content:space-between;gap:8px;margin-top:6px;color:var(--muted);font-size:.65rem}.weight-goal-head strong,.weight-goal-head small{display:block}.weight-goal-head small{color:var(--muted);margin-top:2px;font-size:.72rem}.weight-goal-input{display:grid;gap:5px;margin-top:10px;color:var(--muted);font-size:.72rem}.weight-goal-input>div{display:flex;align-items:center;gap:6px}.weight-goal-input input{width:100%;font-weight:800}.weight-goal-input em{font-style:normal}.weight-goal-progress{height:7px;background:var(--surface3);border-radius:999px;overflow:hidden;margin-top:10px}.weight-goal-progress span{display:block;height:100%;background:var(--accent);border-radius:inherit}.weight-goal-status{margin:7px 0 0;color:var(--muted);font-size:.72rem}.weight-goal-item.done .weight-goal-status{color:var(--accent);font-weight:800}.catalog-program-card{padding:12px!important}.catalog-program-card>.section-head{padding:2px 4px 0}.catalog-program-grid{display:grid;gap:12px;width:100%;max-width:none}.catalog-program-grid>.catalog-day{width:100%;max-width:none;box-sizing:border-box;justify-self:stretch}.catalog-day{padding:0!important;overflow:hidden}.catalog-day-toggle{width:100%;box-sizing:border-box;border:0;background:transparent;color:var(--text);padding:14px;display:flex;align-items:center;justify-content:space-between;gap:12px;text-align:left;cursor:pointer}.catalog-day-toggle:hover{background:var(--surface3)}.catalog-day-head{min-width:0}.day-fold-indicator{flex:0 0 auto;color:var(--accent);font-weight:900}.catalog-day.open{border-color:var(--accent)}.catalog-day-exercises{padding:0 8px 8px!important;box-sizing:border-box}.catalog-program-exercise-card{width:100%;max-width:none;box-sizing:border-box}.catalog-day{border:1px solid var(--line);background:var(--surface2);border-radius:15px;padding:14px;width:100%;max-width:none;box-sizing:border-box}.catalog-day-head h3{margin:3px 0}.catalog-day-head p{margin:0;color:var(--muted);font-size:.82rem}.catalog-day-exercises{display:grid;grid-template-columns:1fr;gap:7px;margin-top:12px;width:100%}.catalog-program-exercise-card{background:var(--surface)}.catalog-program-exercise-summary{padding:11px}.catalog-program-exercise-card .simple-editor{background:var(--surface);padding-top:10px;border-top:1px solid var(--line)}.exercise-weight-progress{display:grid;gap:5px;min-width:190px;align-items:center}.exercise-weight-progress span{border:0!important;padding:0!important}.exercise-mode-chip{justify-self:start;color:var(--muted)!important;font-size:.66rem!important;font-weight:800!important}.exercise-weight-line{color:#59a8ff!important;font-size:.78rem!important;font-weight:900!important}.level-progress-bar{display:block!important;height:8px!important;background:var(--surface3)!important;border-radius:999px!important;overflow:hidden!important}.level-progress-bar i{display:block;height:100%;background:#59a8ff;border-radius:inherit}.level-progress-scale{display:flex!important;justify-content:space-between!important;gap:10px!important;color:var(--muted)!important;font-size:.62rem!important;line-height:1!important}.level-progress-scale b{font-weight:700}.weight-goal-progress-info{display:grid;margin-top:10px}.weight-goal-progress-info .exercise-weight-line{font-size:.84rem!important}.weight-goal-progress-info .level-progress-bar{height:9px!important}.popup-weight-progress{display:grid;min-width:205px}.popup-weight-progress .exercise-weight-line{font-size:.76rem!important}.popup-weight-progress .level-progress-bar{height:7px!important}.advance-exercise-mode{width:100%;margin-top:10px}.popup-weight-level{display:block;margin-top:7px!important;white-space:normal!important;max-width:250px}.weight-goal-input,.weight-level-next,.weight-level-scale,.weight-goal-status,.weight-goal-intro{display:none!important}.today-workout-head{align-items:flex-start}.today-completion-controls{display:grid;grid-template-columns:150px 150px;gap:8px;align-items:end}.today-completion-controls label,.today-completion-controls button{width:150px}.today-completion-controls label{display:block}.today-completion-controls input,.today-completion-controls button{width:100%;height:42px;box-sizing:border-box}.today-completion-controls small{grid-column:1/-1;min-height:1em;color:var(--accent);text-align:right}.today-inline-workout-card{margin-top:0}.today-inline-exercise-list{display:grid;gap:7px}.today-program-exercise-card{width:100%;max-width:none;background:var(--surface)}.today-program-exercise-card.skipped{opacity:.78;border-style:dashed}.today-program-exercise-card.skipped>.today-program-exercise-summary{cursor:default}.today-exercise-actions{display:flex;justify-content:flex-end;padding:0 11px 9px}.today-exercise-actions button{padding:7px 11px;font-size:.76rem}.today-skip-panel{display:grid;gap:5px;margin:0 11px 10px;padding:10px;border:1px solid var(--line);background:var(--surface3);border-radius:10px}.today-skip-panel label{display:grid;gap:5px;color:var(--muted);font-size:.72rem}.today-skip-panel select{width:100%}.today-skip-panel small{color:var(--muted);font-size:.7rem}.today-replacement-wrap{margin:0 11px 11px}.today-replacement-label{margin:0 0 5px;color:var(--accent);font-size:.72rem;font-weight:900}.today-replacement-card{background:var(--surface)!important}.today-replacement-summary{cursor:default!important}.today-program-exercise-card .simple-editor{background:var(--surface);padding-top:10px;border-top:1px solid var(--line)}.today-menu-chooser{width:100%}.today-menu-chooser select{width:100%}.flex-plan-settings{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(120px,.6fr) minmax(120px,.6fr) auto;gap:12px;align-items:end;background:var(--surface2);border:1px solid var(--line);border-radius:14px;padding:14px;margin-bottom:12px}.flex-plan-settings>div p{margin:4px 0 0;font-size:.8rem}.flex-plan-settings label{display:grid;gap:5px;color:var(--muted);font-size:.76rem}.flex-plan-settings input{width:100%;box-sizing:border-box}.flex-plan-settings-status{grid-column:1/-1;margin:0;color:var(--accent);font-size:.76rem;min-height:1.1em}.progress-note{margin:4px 0 0;font-size:.78rem}.settings-share-box{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:center;background:var(--surface2);border:1px solid var(--line);border-radius:14px;padding:14px}.settings-share-box strong{font-size:1.02rem}.settings-share-box p{margin:4px 0 0;font-size:.8rem}.app-settings-card .settings-share-box{margin-top:16px}.settings-share-status{grid-column:1/-1;color:var(--accent)!important;min-height:1.2em}.settings-share-box .primary{white-space:nowrap}.legacy-progress-hidden{display:none!important}.exercise-progress-curve{min-height:260px;overflow-x:auto}.exercise-progress-curve svg{display:block;width:100%;min-width:620px;height:auto}.exercise-chart-grid{stroke:var(--line);stroke-width:1}.exercise-chart-line{fill:none;stroke:var(--accent);stroke-width:4;stroke-linecap:round;stroke-linejoin:round}.exercise-chart-dot{fill:var(--surface);stroke:var(--accent);stroke-width:4}.exercise-chart-text,.exercise-chart-unit{fill:var(--muted);font:12px Inter,"Noto Sans JP",system-ui,sans-serif}.exercise-progress-rows{margin-top:12px;border-top:1px solid var(--line)}.progress-log-head,.progress-log-row{display:grid;grid-template-columns:1.2fr .8fr 1fr .7fr;gap:10px;padding:9px 4px;border-bottom:1px solid var(--line);font-size:.82rem}.progress-log-head{color:var(--muted);font-size:.72rem;font-weight:800}.exercise-history-row{display:grid;grid-template-columns:120px minmax(0,1fr) auto;gap:12px;padding:11px 0;border-bottom:1px solid var(--line);align-items:center}.exercise-history-row>span{color:var(--muted);font-size:.8rem}.hero-actions{max-width:260px}.hero-actions #startTodayBtn{width:100%}
    .buffet-selection-summary{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:10px 12px;margin-bottom:8px;border:1px solid var(--line);border-radius:12px;background:var(--surface2)}.buffet-selection-summary span{color:var(--muted);font-size:.78rem}.buffet-exercise-grid{display:grid;gap:8px}.buffet-card-top{display:grid;grid-template-columns:minmax(0,1fr) 92px;align-items:center}.buffet-select-btn{margin-right:10px;min-height:40px}.buffet-exercise-card.selected{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent) inset}.buffet-exercise-card.quota-done:not(.selected){opacity:.62}.buffet-quota-row{display:flex;justify-content:space-between;gap:8px;padding:0 12px 10px;color:var(--muted);font-size:.72rem}.buffet-exercise-card.selected .buffet-quota-row{color:var(--accent)}.buffet-program-note{padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--surface2)}.buffet-program-note p{margin:5px 0 0;color:var(--muted);font-size:.82rem}.buffet-quota-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px}.buffet-quota-card{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:7px 10px;align-items:center;padding:11px;border:1px solid var(--line);border-radius:12px;background:var(--surface2)}.buffet-quota-card>div{display:flex;align-items:center;gap:7px;min-width:0}.buffet-quota-card>span{color:var(--muted);font-size:.72rem}.buffet-quota-card>b{font-size:.78rem}.buffet-quota-card.done{border-color:var(--accent)}.exercise-mode-control{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 13px 13px;padding:11px 12px;border:1px solid var(--line);border-radius:11px;background:var(--surface3)}.exercise-mode-control>div{display:grid;gap:3px}.exercise-mode-control>div span{color:var(--muted);font-size:.72rem}.exercise-mode-control .exercise-mode-pass-btn{flex:0 0 auto}.exercise-mode-wait{color:var(--muted);font-size:.76rem;font-weight:800}.mode-pass-done{display:block;color:var(--accent);font-size:.76rem;font-weight:900}
    @media(max-width:700px){.buffet-card-top{grid-template-columns:1fr}.buffet-select-btn{margin:0 10px 10px}.buffet-selection-summary{align-items:flex-start;flex-direction:column}.buffet-quota-grid{grid-template-columns:1fr}.exercise-mode-control{align-items:stretch;flex-direction:column}.exercise-mode-control .exercise-mode-pass-btn{width:100%}.today-workout-head{flex-direction:column}.today-completion-controls{width:100%;grid-template-columns:repeat(2,minmax(0,1fr))}.today-completion-controls label,.today-completion-controls button{width:100%}.today-completion-controls input{width:100%;min-width:0}.catalog-program-card{padding:8px!important}.catalog-program-card>.section-head{padding:4px}.weight-goals-grid{grid-template-columns:1fr}.catalog-day-exercises{grid-template-columns:1fr}.simple-tabs{padding-inline:12px;grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:108px;overscroll-behavior-x:contain}.simple-exercise-summary{grid-template-columns:1fr}.exercise-values{justify-content:flex-start}.simple-editor{grid-template-columns:1fr 1fr}.simple-editor>*:last-child{grid-column:1/-1}.progress-log-head,.progress-log-row{grid-template-columns:1fr .7fr 1fr .6fr;font-size:.74rem}.exercise-history-row{grid-template-columns:1fr}.exercise-history-row>span:last-child{margin-top:-6px}.weight-goal-compact{grid-template-columns:1fr 1fr}.flex-plan-settings{grid-template-columns:1fr 1fr}.flex-plan-settings>div{grid-column:1/-1}.flex-plan-settings .primary{grid-column:1/-1}.settings-share-box{grid-template-columns:1fr}.settings-share-box .primary{width:100%}}
    .simple-editor.side-editor{grid-template-columns:repeat(4,minmax(0,1fr))}
    .side-editor .simple-field,.side-editor input,.side-row label{min-width:0}
    .side-hint{grid-column:1/-1;color:var(--muted);font-size:.76rem}
    .big3-detail-row.side-row{grid-template-columns:58px repeat(3,minmax(0,1fr))}
    @media(max-width:700px){
      .simple-editor.side-editor{grid-template-columns:repeat(2,minmax(0,1fr))}
      .side-editor .simple-editor-actions{flex-wrap:wrap}
      .big3-detail-row.side-row{grid-template-columns:repeat(3,minmax(0,1fr))}
      .big3-detail-row.side-row>strong{grid-column:1/-1}
    }
  `;
  document.head.appendChild(style);

  applyCatalogTemplates();
  if(typeof renderAll==='function')renderAll();
  setupSections();
  renderTodayMenuSelector();
  renderTrainingModes();
  renderWeightGoals();
  wrapWorkout();
})();