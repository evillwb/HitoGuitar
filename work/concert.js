var backTrack;
let stageReturn,stereoBus,mediaPan,panCompare=false,fretSelection,baselineStage,compareRig,stageLanguage='auto';
const stageControls=element('div','','concertControls'),noteTools=element('div','','noteTools');
const stageWords={
 en:'Edit notes|Attach|Export|Exit|Full screen|Backing|Original|Reconstruction|Pan|Guide',
 ja:'音符編集|音源追加|書き出す|終了|全画面|伴奏|原曲|再現|左右|ガイド',
 zh:'编辑音符|添加音频|导出|退出|全屏|伴奏|原曲|重建|左右声道|教程',
 ko:'음표 편집|연결|내보내기|종료|전체 화면|반주|원곡|재구성|좌우|가이드',
 es:'Editar|Adjuntar|Exportar|Salir|Pantalla completa|Base|Original|Recreación|Pan|Guía',
 fr:'Modifier|Joindre|Exporter|Quitter|Plein écran|Accompagnement|Original|Synthèse|Pan|Guide',
 de:'Bearbeiten|Anhängen|Exportieren|Zurück|Vollbild|Begleitung|Original|Simulation|Pan|Hilfe',
 pt:'Editar|Anexar|Exportar|Sair|Tela cheia|Base|Original|Simulação|Pan|Guia',
 it:'Modifica|Allega|Esporta|Esci|Schermo intero|Base|Originale|Simulazione|Pan|Guida',
 pl:'Edytuj|Dodaj|Eksport|Wyjdź|Pełny ekran|Podkład|Oryginał|Symulacja|Pan|Pomoc',
 tr:'Düzenle|Ekle|Dışa aktar|Çık|Tam ekran|Eşlik|Orijinal|Simülasyon|Pan|Rehber',
 nl:'Bewerk|Koppel|Exporteer|Sluit|Volledig scherm|Begeleiding|Origineel|Simulatie|Pan|Gids',
 'zh-TW':'編輯音符|加入音訊|匯出|退出|全螢幕|伴奏|原曲|重建|左右聲道|教學'
};
// Original four-bar exercises. The grid uses eighth notes unless a stroke is specified.
function styleStudies(){
 const plans=[
  ['Paper Lanterns','J-pop',94,'Sea glass',['Fmaj7','G7','Em7','Am7'],[0,1,2,-1,1,2,-1,2],'Listen for IVmaj7 → V7 → iii7 → vi7. Keep the three upper notes even.'],
  ['Balcony Light','Mandopop',76,'Studio clean',['C','G','Am','Fmaj7'],[0,1,2,-1,2,1,2,-1],'Bring out the highest note like a vocal melody. Let the bass ring underneath.'],
  ['After Hours','Neo-soul',80,'Velvet soul',['Dm7 shell','G7 shell','Cmaj7 shell','Am7 shell'],['down',null,null,'up',null,'down','up',null],'Play just the three written strings. Release pressure between the short offbeat accents.'],
  ['Glass Steps','Math rock',102,'Glass math',['Asus2','Cadd9','Em9','Dsus2'],[0,2,-1,1,2,-1,0,-1],'Count 3 + 3 + 2. Emphasize the first, fourth and seventh eighth notes lightly.'],
  ['Low Tide','Ambient',64,'Cloud trails',['Dmaj7','Amaj7','Asus2','Dmaj7'],[0,null,1,null,-1,null,2,null],'Let each attack decay into the delay. Mute the low strings before each new chord.'],
  ['Pocket Change','Clean funk',106,'Muted funk',['C triad','G triad','Am triad','F triad'],[null,'up','down',null,null,'up',null,'up'],'Keep the wrist moving on every eighth note. Aim for short, equally loud offbeats.']
 ];
 return plans.map(([title,style,bpm,tone,chords,pattern,cue])=>{
  const events=[],sections=[],tips=[],unit=30/bpm;
  chords.forEach((chord,i)=>{
   const shape=shapeNotes(chord),time=i*8*unit,name='Bar '+(i+1)+' · '+chord;
   sections.push({time,name});tips.push({time,headline:name,chord,body:cue});
   pattern.forEach((p,j)=>{
    if(p===null)return;
    const stroke=typeof p==='string',notes=(stroke?shape:[shape.at(p)]).map(n=>({string:n.s+1,fret:n.f,finger:n.digit,tech:''}));
    events.push({time:time+j*unit,bar:i+1,chord,attack:stroke?p:'pluck',duration:unit*(stroke?.59:style==='Ambient'?3.7:1.65),notes})
   })
  });
  const x=standardScore(title,events,32*unit);x.artist=style+' · '+bpm+' BPM · '+tone;Object.assign(x.score,{bpm,sections,tips});x.tone=tone;
  return validateScore(x)
 })
}
const concertIds=['concertEdit','concertAttach','concertExport','concertExit','concertFull','concertBacking','concertOriginal','concertRebuild','concertPan','concertGuide'];
function translateConcert(){
 const code=stageLanguage==='auto'?navigator.language:stageLanguage;
 const words=(stageWords[code]||stageWords[code.split('-')[0]]||stageWords.en).split('|');
 concertIds.forEach((id,i)=>$(id).textContent=words[i])
}
function stageAction(id,title,fn){
 const btn=action(title,fn);btn.id=id;btn.title=title;btn.setAttribute('aria-label',title);return btn
}
function resetConcert(){
 if(!stageInfo.hidden)endStage();
 setCompare(false);baselineStage=null;fretSelection=null;
 if(backTrack){backTrack.pause();URL.revokeObjectURL(backTrack.src);backTrack=null}
}
function setCompare(on){
 panCompare=on;
 if(on&&!mediaPan){
  setup();mediaPan=ctx.createStereoPanner();ctx.createMediaElementSource($('media')).connect(mediaPan).connect(ctx.destination)
 }
 if(mediaPan)mediaPan.pan.value=on?.95:0;
 if(stereoBus?.pan)stereoBus.pan.value=on?-.95:0
}
function concertSource(type){
 if(type&&!$('media').src)return;
 const resume=playing;pauseScore();setCompare(type===2);recordingMode=!!type;
 $('media').muted=!recordingMode;$('sourceMode').textContent=['Audio · Tab','Audio · Recording','Audio · Pan'][type];
 refreshConcert();if(resume)playScore()
}
function syncBacking(t,rate){
 if(!backTrack)return;
 backTrack.volume=level/100*(+$('backGain').value/100);
 backTrack.playbackRate=rate;backTrack.currentTime=t;
 backTrack.play().catch(e=>{if(e.name!=='AbortError')toast('Could not play backing track.')})
}
function chooseFile(accept,load){
 const el=element('input','');el.type='file';el.accept=accept;el.onchange=()=>{if(el.files[0])load(el.files[0])};el.click()
}
function nextConcert(dir){
 const list=[...savedScores,...originals,...styleStudies(),...songs.map(s=>courseScore(s.first)),...order.map(courseScore)];
 const i=list.findIndex(x=>x===scoreSource||x.title===piece.title);
 const x=list[(Math.max(0,i)+dir+list.length)%list.length];
 openScore(x);if(scoreSource===x&&stageInfo.hidden)startStage()
}
function selectFret(k,j){
 const n=piece.score.events[k].notes[j];fretSelection={k,j};setup();pauseScore();seekScore(piece.score.events[k].time);
 studioSound(k,ctx.currentTime+.01,{string:n.string});refreshConcert()
}
function adjustFret(delta){
 if(!fretSelection)return;
 const {k,j}=fretSelection,n=piece.score.events[k]?.notes[j];if(!n)return;
 const f=n.fret+delta;if(f<0||f+piece.score.capo>24)return;
 pauseScore();addHistory();n.fret=f;n.finger=0;rebuildPiece();selectFret(k,j)
}
function concertGuide(){
 const s=piece.score,parts=s.sections;
 learnerPopup('Phrase practice','<p>Choose a phrase to loop at 60%. After three passes the speed increases one step. Turn off Speed ladder in Practice tools to hold the tempo.</p><div id="phraseList" class="aiForm"></div>');
 parts.forEach((part,i)=>{
  const start=part.time,end=parts[i+1]?.time??s.duration;
  const cue=s.tips.filter(t=>t.time<=start+.01).at(-1);
  const button=action(seconds(start)+'   '+part.name,()=>{
   $('modal').close();loopIn=start;loopOut=end;toggle('abLoop',true);loopLabels();study.ramp=true;toggle('ladder',true);study.laps=0;$('rate').value='.6';seekScore(start);playScore()
  });
  $('phraseList').append(button,element('small',cue?.body||'Listen for the attack and keep each release even.'))
 })
}
function mountConcert(){
 baselineStage??=copy(piece);fretSelection=null;noteTools.hidden=true;
 if(!stageControls.parentNode){
  const lang=element('select','');lang.setAttribute('aria-label','Performance toolbar language');
  for(const code of ['auto',...Object.keys(stageWords)]){const opt=element('option',code==='auto'?'Auto':code.toUpperCase());opt.value=code;lang.append(opt)}
  try{stageLanguage=localStorage.hitoLang||'auto'}catch{}
  lang.value=stageLanguage;lang.onchange=()=>{stageLanguage=lang.value;translateConcert();try{localStorage.hitoLang=lang.value}catch{}};
  const album=element('div','','album');
  stageInfo.prepend(album,stageAction('concertPrev','‹',()=>nextConcert(-1)),stageAction('concertNext','›',()=>nextConcert(1)));
  stageInfo.append(stageAction('concertEdit','Edit notes',()=>$('editEvent').click()),stageAction('concertAttach','Attach',()=>$('attach').click()),stageAction('concertGuide','Guide',concertGuide),stageAction('concertExport','Export',openExports),stageAction('concertFull','Full screen',async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{toast('Use Focus mode in this window.')}}),lang,stageAction('concertExit','Exit',endStage));
  const gain=element('input','');gain.id='backGain';gain.type='range';gain.value=25;gain.setAttribute('aria-label','Backing volume');
  gain.oninput=()=>{if(backTrack)backTrack.volume=level*.0001*gain.value};
  stageControls.append(stageAction('concertRebuild','Reconstruction',()=>concertSource(0)),stageAction('concertOriginal','Original',()=>concertSource(1)),stageAction('concertPan','Pan',()=>concertSource(2)),
   stageAction('concertBacking','Backing',()=>{if(!backTrack)$('addStem').click();else{backTrack.muted=!backTrack.muted;refreshConcert()}}),gain,
   stageAction('addStem','＋',()=>chooseFile('audio/*',f=>{
    if(backTrack){backTrack.pause();URL.revokeObjectURL(backTrack.src)}
    backTrack=new Audio(URL.createObjectURL(f));backTrack.onloadedmetadata=()=>{if(playing)syncBacking(playTime,+$('rate').value)};refreshConcert()
   })),action('Compare tab',compareStudy),action('Undo',()=>$('undoScore').click()),action('Redo',()=>$('redoScore').click()),action('Reset tab',()=>{
    if(confirm('Restore the tab from when you entered Performance?')){pauseScore();addHistory();piece=copy(baselineStage);fretSelection=null;changed()}
   }),action('Save copy',()=>$('saveScore').click()));
  const speed=element('input','','stageSpeed');speed.type='range';speed.min=0;speed.max=$('rate').options.length-1;speed.setAttribute('aria-label','Performance speed');speed.id='stageSpeed';
  speed.oninput=()=>{$('rate').selectedIndex=+speed.value;$('rate').onchange()};$('rate').addEventListener('change',()=>speed.value=$('rate').selectedIndex);
  $('rate').before(speed);$('timeline').parentNode.after(stageControls);
  const detail=element('b','');detail.id='noteDetail';
  noteTools.append(detail,action('Position',alternateString),action('−',()=>adjustFret(-1)),action('+',()=>adjustFret(1)),action('Play',()=>selectFret(fretSelection.k,fretSelection.j)),action('×',()=>{fretSelection=null;noteTools.hidden=true}));
  $('viewer3').append(noteTools);
  $('concertPrev').setAttribute('aria-label','Previous song');$('concertNext').setAttribute('aria-label','Next song');$('addStem').setAttribute('aria-label','Choose backing audio');$('concertPrev').title='Previous song';$('concertNext').title='Next song';$('addStem').title='Choose backing audio'
 }
 translateConcert()
}
function refreshConcert(){
 if(stageInfo.hidden||!piece)return;
 const e=piece.score.events[attack];
 if(fretSelection?.k!==attack||!e.notes[fretSelection?.j])fretSelection=null;
 $('stageSpeed').value=$('rate').selectedIndex;const n=e.notes[fretSelection?.j||0];noteTools.hidden=!fretSelection;
 if(fretSelection)$('noteDetail').textContent='String '+n.string+'   ·   Fret '+n.fret;
 const title=piece.title+'  /  '+(piece.artist||'HitoGuitar');
 if(stageTitle.textContent!==title){stageTitle.textContent=title;stageTitle.title=title}
 const tip=(e.evidence==='estimated'?'Draft · ':'')+'Bar '+e.bar+'   ·   S'+n.string+'   /   '+(n.fret?'Fret '+n.fret:'Open')+(n.tech?' · '+techLabel(n.tech):'')+'    '+$('tipText').textContent;
 if(tip!==stageTip.textContent)stageTip.textContent=tip;
 $('concertOriginal').disabled=$('concertPan').disabled=!$('media').src;
 toggle('concertOriginal',recordingMode&&!panCompare);toggle('concertRebuild',!recordingMode);toggle('concertPan',panCompare);
 toggle('concertBacking',!!backTrack&&!backTrack.muted);rigMeters()
}
function extendRack(panel,bank){
 const meters=element('div','','rigMeters');
 for(const id of ['inputMeter','outputMeter']){
  const meter=element('meter','');meter.id=id;meter.min=0;meter.max=1;meter.high=.83;meter.optimum=.5;
  meters.append(element('small',id==='inputMeter'?'IN':'OUT'),meter)
 }
 bank.before(meters);
 const actions=element('div','','row rigActions');
 actions.append(action(compareRig?'Swap A/B':'Store A',()=>{const saved=compareRig;compareRig=rigSnapshot();if(saved)installRig(saved);else renderRack()}),
 action('Export tone',()=>downloadFile(new Blob([JSON.stringify(rigSnapshot())],{type:'application/json'}),'HitoGuitar-tone.json')),
 action('Import tone',()=>chooseFile('.json',async f=>{try{if(f.size>50000)throw Error();installRig(JSON.parse(await f.text()))}catch{toast('Choose a valid tone file.')}})));
 const toneBank=element('select','');toneBank.setAttribute('aria-label','Saved tones');
 let saved={};try{const data=JSON.parse(localStorage.hitoToneBank||'{}');if(data&&typeof data==='object'&&!Array.isArray(data))saved=data}catch{}
 const placeholder=element('option','My tones');placeholder.value='';toneBank.append(placeholder);
 for(const name of Object.keys(saved))toneBank.append(element('option',name));
 toneBank.onchange=()=>{if(toneBank.value)try{installRig(saved[toneBank.value])}catch{toast('Invalid preset.')}};
 function storeBank(){try{localStorage.hitoToneBank=JSON.stringify(saved);renderRack()}catch{toast('Storage unavailable.')}}
 actions.append(toneBank,action('Save as',()=>{
  const name=prompt('Name this tone')?.trim().slice(0,64);if(!name||name==='__proto__')return;
  if(Object.hasOwn(saved,name)&&!confirm('Replace '+name+'?'))return;
  saved[name]=rigSnapshot();storeBank()
 }),action('Remove tone',()=>{
  const name=prompt('Type the name of the tone to delete')?.trim();if(!Object.hasOwn(saved,name))return;
  delete saved[name];storeBank()
 }));
 panel.append(actions);
 const grip=element('div','','rackGrip');grip.title='Drag to resize tone rack';
 grip.onpointerdown=e=>{grip.setPointerCapture(e.pointerId);grip.onpointermove=m=>document.documentElement.style.setProperty('--rackWidth',Math.max(294,Math.min(innerWidth*.38,innerWidth-m.clientX))+'px');grip.onlostpointercapture=()=>grip.onpointermove=null};
 panel.prepend(grip)
}
