showLibrary();$('aiStart').click();
const f=JSON.parse($('tutorialAssets').textContent)[0],transfer=new DataTransfer();
transfer.items.add(new File([Uint8Array.from(atob(f.data),c=>c.charCodeAt(0))],'notes.webm',{type:'video/webm'}));$('aiFile').files=transfer.files;
$('aiLen').value=4;setTimeout(()=>$('aiRun').click(),80);
return [assistant.fix,assistant.tone]
