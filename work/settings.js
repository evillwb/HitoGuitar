$('modal').close();$('settings').click();$('setting-spacing').value=180;$('setting-spacing').dispatchEvent(new Event('input'));
return [$('heading').textContent,$('setting-volume').value,$('setting-camera').value]
