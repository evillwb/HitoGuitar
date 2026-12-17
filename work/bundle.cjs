const fs=require('fs');
const read=p=>fs.readFileSync(p,'utf8');
const source='work/HitoGuitar.source.html';
const out='outputs/HitoGuitar.html';
if(!fs.existsSync(source))fs.copyFileSync(out,source);
let html=read(source);
for(const [name,file] of Object.entries({styles:'additions.css',chords:'chords.js',assistant:'assistant.js'})){
 const mark='/* inject:'+name+' */';
 if(!html.includes(mark))throw Error('Missing source slot '+name);
 html=html.replace(mark,()=>read('work/'+file));
}
const sdk=read('work/package/dist/alphaTab.min.js'),scene=read('work/scene.min.js');
const licenses=['Three.js 0.187.0',read('work/tri/package/LICENSE'),'alphaTab 1.9.0, unmodified binary distribution. Corresponding sources: https://github.com/CoderLine/alphaTab/tree/v1.9.0 and https://registry.npmjs.org/@coderline/alphatab/-/alphatab-1.9.0.tgz',read('work/package/LICENSE'),sdk.slice(0,sdk.indexOf('*/')+2)].join('\n\n');
html=html.replace('HitoGuitar 1.0 · Third-party acknowledgements',m=>m+'\n\n'+licenses.replaceAll('&','&amp;').replaceAll('<','&lt;'));
if([sdk,scene].some(s=>/<\/script/i.test(s)))throw Error('Check script delimiters.');
html=html.replace('</html>',()=>'<script id="alphatab-sdk">'+sdk+'\n</script>\n<script id="three-model">'+scene+'\n</script></html>');
fs.writeFileSync(out,html);
console.log('HitoGuitar packed',fs.statSync(out).size);
