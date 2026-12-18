// Performance layout reuses the live score, transport and effects graph.
let skin='Studio';
try{if(['Studio','Minimal','Midnight'].includes(localStorage.hitoSkin))skin=localStorage.hitoSkin}catch{}
function stylePedals(){
 const panel=$('effectRack'),bank=$('knobs');
 const skins=element('div','','row skinSwitch');
 for(const style of ['Studio','Minimal','Midnight']){
  const button=action(style,()=>{skin=style;try{localStorage.hitoSkin=style}catch{}renderRack()},style===skin?'on':'');
  skins.append(button)
 }
 panel.dataset.skin=skin;panel.querySelector('p').replaceWith(skins);
 const strip=element('div','','row techniqueStrip');
 strip.append(action('Finger bends',()=>{bendsOn=!bendsOn;renderRack()},bendsOn?'on':''),action('Whammy bar',()=>{barOn=!barOn;renderRack()},barOn?'on':''),action('Reset',()=>applyTone(presets['Studio clean'],'Studio clean')));
 panel.insertBefore(strip,bank);
 const groups=[['Phase · 90',[2,'speed']],['Green drive',[1,0]],['British stack',['preamp',4,5]],['Cabinet',['body','edge','cut']],['Echo & room',[6,7,'decay']],['Guitar',['pickup','pick','damping']],['Modulation',['chorus','tremolo','gate']],['Parametric EQ',['eqFreq','eqGain','eqWidth']],['Space',['spring','plate','shimmer']],['Low shelf',[3]]];
 const names={body:'Body',edge:'Edge',pickup:'Pickup',preamp:'Gain',gate:'Gate',eqFreq:'Freq',eqGain:'Gain',eqWidth:'Q',spring:'Spring',plate:'Plate',shimmer:'Shimmer',speed:'Speed',chorus:'Chorus',tremolo:'Tremolo',cut:'High cut',decay:'Decay',pick:'Pick',damping:'Damp'};
 const old=[...bank.children];bank.replaceChildren();
 groups.forEach(([name,fields],i)=>{
  const module=element('section','','pedal p'+i);
  const head=element('div','','row');head.append(element('b',name));
  const body=element('div','','dials');
  for(const key of fields){
   const label=old[key]||element('label','');
   if(!old[key]){
    const slider=element('input',''),val=element('output',''),dial=element('i','');
    slider.type='range';slider.min=0;slider.max=100;slider.value=extraFx[key];slider.setAttribute('aria-label',names[key]);
    const sync=()=>{const n=+slider.value;dial.style.transform='rotate('+(-135+n*2.7)+'deg)';val.textContent=key==='pickup'?Math.round(20+1.5*n)+' mm':key==='pick'?Math.round(648*(.07+n*.002))+' mm':key==='damping'?(.45+.027*n).toFixed(2)+'/s':key==='eqFreq'?Math.round(60*2**(n*.08))+' Hz':key==='eqGain'?((n-50)*.3).toFixed(1)+' dB':key==='eqWidth'?(.25+n*.065).toFixed(2):key==='speed'?(.08+n*.017).toFixed(2)+' Hz':key==='cut'?((1800+72*n)/1000).toFixed(1)+' kHz':key==='decay'?(.18+.035*n).toFixed(2)+' s':n+'%'};
    slider.oninput=()=>{extraFx[key]=+slider.value;sync();rack.enabled=true;toggle('powerFx',true);updateRig();rack.name=$('palette').value='Custom'};
    label.append(element('strong',names[key]),dial,slider,val);sync()
   }
   const knob=label.querySelector('i'),input=label.querySelector('input');
   if(key===0)label.querySelector('strong').textContent='Comp';
   knob.onpointerdown=e=>{e.preventDefault();knob.setPointerCapture(e.pointerId);const start=e.clientY,value=+input.value;
    knob.onpointermove=m=>{input.value=value+start-m.clientY;input.dispatchEvent(new Event('input'))};
    knob.onlostpointercapture=()=>knob.onpointermove=null
   };
   body.append(label)
  }
  const ids=i===5?[]:fields;
  if(ids.length){
   const power=action('',()=>{const on=bypassFx.has(ids[0]);ids.forEach(k=>on?bypassFx.delete(k):bypassFx.add(k));updateRig();renderRack()},'pedalPower push');power.setAttribute('aria-label','Bypass '+name);power.title='Bypass '+name;
   power.setAttribute('aria-pressed',bypassFx.has(ids[0]));head.append(power)
  }
  module.append(head,body);bank.append(module)
 });
 const solo=element('div','','row soloStrip');solo.append(element('small','Solo'));
 for(let i=0;i<=6;i++)solo.append(action(i?String(i):'All',()=>{soloString=i;renderRack()},soloString===i?'on':''));
 bank.after(solo);extendRack(panel,bank);
 const store=$('storeTone'),saveOld=store.onclick;
 store.onclick=()=>{saveOld();try{localStorage.hitoExtras=JSON.stringify(extraFx)}catch{}};
 const choose=$('palette'),oldChange=choose.onchange;
 choose.onchange=e=>{if(e.target.value==='Custom')restoreExtras();oldChange(e)}
}
function restoreExtras(){
 try{const saved=JSON.parse(localStorage.hitoExtras);
 for(const k of Object.keys(extraFx))if(Number.isFinite(saved[k])&&saved[k]>=0&&saved[k]<=100)extraFx[k]=saved[k]}catch{}
}
if(rack.name==='Custom')restoreExtras();
const stageButton=action('Performance',startStage);stageButton.id='stageMode';$('filmView').after?.(stageButton);
const stageInfo=element('div','','stageInfo');stageInfo.hidden=true;$('viewer3').before?.(stageInfo);
const stageTitle=element('div','','stageTitle'),stageTip=element('div','','stageTip');
stageInfo.append(stageTitle);
$('viewer3').after?.(stageTip);stageTip.hidden=true;
function updateStage(){
 if(stageInfo.hidden||!piece)return;
 refreshConcert();
}
function startStage(){
 const previous=videoLayout;scene('3d');if(videoLayout!=='3d')return;
 stageReturn={previous,wide:yes('widePlayer'),rack:!$('effectRack').hidden};
 if(!yes('widePlayer'))$('widePlayer').click();
 if($('effectRack').hidden&&innerWidth>=1080)$('rackToggle').click();
 stageInfo.hidden=stageTip.hidden=false;document.documentElement.classList.add('performance');
 mountConcert();updateStage();if(!prefs.reduced&&yes('orbitReset'))setCamera('director');window.scrollTo(0,0)
}
function endStage(){
 if(stageInfo.hidden)return;
 stageInfo.hidden=stageTip.hidden=true;document.documentElement.classList.remove('performance');
 if(stageReturn.wide!==yes('widePlayer'))normalFocus();
 if(stageReturn.rack===$('effectRack').hidden)$('rackToggle').click();
 if(stageReturn.previous!=='3d')scene(stageReturn.previous);
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
}
const normalFocus=$('widePlayer').onclick;
$('widePlayer').onclick=()=>stageInfo.hidden?normalFocus():endStage();
const attachOriginal=$('mediaPick').onchange;
$('mediaPick').onchange=e=>{attachOriginal(e);if(!stageInfo.hidden){scene('3d');updateStage()}};
window.addEventListener('keydown',e=>{
 if(stageInfo.hidden||$('modal').open||e.target.closest('input,select,textarea')||!['ArrowUp','ArrowDown'].includes(e.key))return;
 if(fretSelection){e.preventDefault();adjustFret(e.key==='ArrowUp'?1:-1)}
});
