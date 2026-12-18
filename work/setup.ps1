$ErrorActionPreference='Stop'
New-Item -ItemType Directory -Force -Path outputs | Out-Null
npm install --no-save --no-package-lock --ignore-scripts three@0.187.0 @coderline/alphatab@1.9.0 @esbuild/win32-x64@0.28.2 linkedom
if($LASTEXITCODE){throw "Dependency installation failed"}
New-Item -ItemType Directory -Force -Path work/tri/package/build,work/package/dist | Out-Null
Copy-Item node_modules/three/build/three.core.js,node_modules/three/build/three.module.js work/tri/package/build
Copy-Item node_modules/three/LICENSE work/tri/package
Copy-Item node_modules/@coderline/alphatab/dist/alphaTab.min.js work/package/dist
Copy-Item node_modules/@coderline/alphatab/LICENSE work/package
if(!(Test-Path work/wv/lib/net462/Microsoft.Web.WebView2.Core.dll)){
 Invoke-WebRequest 'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.4402.50/microsoft.web.webview2.1.0.4402.50.nupkg' -OutFile work/sdk.zip
 Expand-Archive -LiteralPath work/sdk.zip -DestinationPath work/wv -Force
}
& node_modules/@esbuild/win32-x64/esbuild.exe work/model.js --bundle --minify --outfile=work/scene.min.js
if($LASTEXITCODE){throw "Scene bundling failed"}

npm ci --prefix work/neural --ignore-scripts
if($LASTEXITCODE){throw "Neural dependencies failed"}
& node_modules/@esbuild/win32-x64/esbuild.exe work/neural/worker.js --bundle --loader:.bin=binary --minify --outfile=work/neural/worker.min.js
if($LASTEXITCODE){throw "Worker bundling failed"}
