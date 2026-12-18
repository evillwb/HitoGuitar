param([switch]$Check)
$ErrorActionPreference="Stop"
$file="outputs/HitoGuitar.html"
if(!(Test-Path $file)){$file="outputs/Take-One.html"}
$lib="work/wv/lib/net462"
$target="outputs/HitoGuitar.exe"
$flags=@()
if($Check){$target="work/Validation.exe";$flags+="/define:CHECK"}
if($Check -and $env:HITO_REVIEW -eq '1'){$file='outputs/Beat-It-Review.html'}
$flags+=@("/nologo","/target:winexe","/platform:x64","/optimize+","/win32icon:work/HitoGuitar.ico","/out:$target","/resource:$file,App.html","/resource:work/wv/runtimes/win-x64/native/WebView2Loader.dll,WebView2Loader.dll","/resource:work/wv/LICENSE.txt,LICENSE.txt","/resource:work/wv/NOTICE.txt,NOTICE.txt")
foreach($name in "Microsoft.Web.WebView2.Core.dll","Microsoft.Web.WebView2.WinForms.dll"){
 $flags+="/reference:$lib/$name";$flags+="/resource:$lib/$name,$name"
}
& "$env:windir/Microsoft.NET/Framework64/v4.0.30319/csc.exe" @flags "/reference:System.Net.Http.dll" "/reference:System.Web.Extensions.dll" "work\HitoGuitar.cs" "work\Provider.cs"
if($LASTEXITCODE){exit $LASTEXITCODE}
if($Check){
 $process=Start-Process -FilePath (Resolve-Path $target) -WindowStyle Hidden -PassThru
 if(!$process.WaitForExit(135000)){ $process.Kill();throw "WebView test did not finish" }
 Get-Content work/desktop-error.txt,work/desktop-test.json -ErrorAction SilentlyContinue
}
