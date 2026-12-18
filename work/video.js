pauseScore();tutorial(0);window.convertCheck={};
const file=sources.get(scoreSource);
(async()=>{try{
const x=await localScore(file,()=>{},60),a=await audioFeatures(file);
const pitches=x.score.events.map(e=>strings[e.notes[0].string-1]+e.notes[0].fret);
window.convertCheck={notes:pitches,align:alignGuess(piece.score.events,a.onsets),coach:takeMetrics(piece.score,a,0).summary};
const films=JSON.parse($('tutorialAssets').textContent);
for(const f of films){
 const b=new OfflineAudioContext(1,1,12000);
 const a=await b.decodeAudioData(Uint8Array.from(atob(f.data),c=>c.charCodeAt(0)).buffer);
 window.convertCheck[f.title]=a.duration
}
}catch(e){window.convertCheck=e.stack}})();
seekScore(4);return [piece.title,videoLayout,file.size]
