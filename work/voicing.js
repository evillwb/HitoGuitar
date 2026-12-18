$('theory').click();$('shapeLab').click();
for(const name of Object.keys(shapes)){
 $('shapeSelect').value=name;$('shapeSelect').onchange();
 if(!shapeNotes(name).every(n=>n.f>=0&&n.digit<=4))throw Error(name)
}
$('addGrip').click();$('hearArp').click();return [Object.keys(shapes).length,$('tones').textContent,$('chain').textContent]
