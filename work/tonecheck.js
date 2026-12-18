$('rackToggle').click();$('toneAI').click();
const transfer=new DataTransfer();transfer.items.add(sources.get(scoreSource));$('aiFile').files=transfer.files;
$('aiLen').value=4;
setTimeout(()=>$('aiRun').click(),70);
return [assistant.tone,$('aiFile').files.length]
