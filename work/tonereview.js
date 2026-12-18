const sample=assistant.draft;
if(sample)$('aiApply').click();else $('modal').close();
const data=new Uint8Array(320*180*4),lit=data.slice();
for(let x=98;x<=116;x++)for(let y=70;y<=110;y++)lit.fill(255,4*(y*320+x),4*(y*320+x)+3);
const fret=fretRegion(data,lit,{x:20,y:90},{x:300,y:90},320,180);
const hits=[0,45,110,203,287,324,442,590,693,750,839];
const env=Array(1000).fill(0);hits.forEach(t=>env[t+37]=2);
return [sample,rack.values,fret,alignGuess(hits.map(t=>({time:t/100})),env)]
