# Build an embedded-cabinet, per-user Windows Installer package. No elevation or custom actions.
$ErrorActionPreference='Stop'
$exe=(Resolve-Path 'outputs/HitoGuitar.exe').Path
$stage=New-Item -ItemType Directory -Path (Join-Path $PSScriptRoot ('msi-'+[guid]::NewGuid().ToString('N')))
$cab=Join-Path $stage 'app.cab'
$msi=Join-Path $stage 'HitoGuitar.msi'
Copy-Item -LiteralPath $exe -Destination (Join-Path $stage 'GuitarExe')
& makecab.exe /D CompressionType=MSZIP (Join-Path $stage 'GuitarExe') $cab
if($LASTEXITCODE){throw 'CAB failed'}
$installer=New-Object -ComObject WindowsInstaller.Installer
$db=$installer.OpenDatabase($msi,3)
function Invoke-MsiSql([string]$Sql){
 try{$view=$db.OpenView($Sql.Replace('~',[char]96));$view.Execute();$view.Close()}catch{throw "$Sql $_"}
}
function Add-MsiRow([string]$Table,[string[]]$Names,[object[]]$Values){
 $cols=($Names|ForEach-Object{"~$_~"}) -join ','
 $vals=($Values|ForEach-Object{if($_ -is [string]){"'$_'"}else{[string]$_}}) -join ','
 Invoke-MsiSql "INSERT INTO ~$Table~ ($cols) VALUES ($vals)"
}
Invoke-MsiSql 'CREATE TABLE ~Property~ (~Property~ CHAR(72) NOT NULL, ~Value~ CHAR(0) NOT NULL LOCALIZABLE PRIMARY KEY ~Property~)'
$props=@{ProductCode='{5D28D8A4-28BC-4F91-9F96-3DD13B95C716}';UpgradeCode='{580DB33A-E68C-46F9-AC42-D146823157F9}';ProductVersion='2.0.0';ProductName='HitoGuitar';Manufacturer='HitoGuitar';ProductLanguage='1033';SecureCustomProperties='PREVIOUSHITO;NEWERHITO';ARPNOMODIFY='1';DefaultUIFont='DlgFont8';REINSTALLMODE='amus'}
foreach($k in $props.Keys){Add-MsiRow Property @('Property','Value') @($k,$props[$k])}
Invoke-MsiSql 'CREATE TABLE ~Upgrade~ (~UpgradeCode~ CHAR(38) NOT NULL, ~VersionMin~ CHAR(20), ~VersionMax~ CHAR(20), ~Language~ CHAR(255), ~Attributes~ LONG NOT NULL, ~Remove~ CHAR(255), ~ActionProperty~ CHAR(72) NOT NULL PRIMARY KEY ~UpgradeCode~, ~VersionMin~, ~VersionMax~, ~Language~, ~Attributes~)'
Add-MsiRow Upgrade @('UpgradeCode','VersionMax','Attributes','ActionProperty') @($props.UpgradeCode,$props.ProductVersion,1,'PREVIOUSHITO')
Add-MsiRow Upgrade @('UpgradeCode','VersionMin','Attributes','ActionProperty') @($props.UpgradeCode,$props.ProductVersion,258,'NEWERHITO')
Invoke-MsiSql 'CREATE TABLE ~LaunchCondition~ (~Condition~ CHAR(255) NOT NULL, ~Description~ CHAR(255) NOT NULL LOCALIZABLE PRIMARY KEY ~Condition~)'
Add-MsiRow LaunchCondition @('Condition','Description') @('Installed OR NOT NEWERHITO','A newer or equal version of HitoGuitar is already installed.')
Invoke-MsiSql 'CREATE TABLE ~Directory~ (~Directory~ CHAR(72) NOT NULL, ~Directory_Parent~ CHAR(72), ~DefaultDir~ CHAR(255) NOT NULL LOCALIZABLE PRIMARY KEY ~Directory~)'
Add-MsiRow Directory @('Directory','DefaultDir') @('TARGETDIR','SourceDir')
foreach($row in @(@('LocalAppDataFolder','TARGETDIR','.'),@('ProgramMenuFolder','TARGETDIR','.'),@('UserApps','LocalAppDataFolder','Programs'),@('AppDir','UserApps','HITOGUIT|HitoGuitar'))){
 Add-MsiRow Directory @('Directory','Directory_Parent','DefaultDir') $row
}
Invoke-MsiSql 'CREATE TABLE ~Component~ (~Component~ CHAR(72) NOT NULL, ~ComponentId~ CHAR(38), ~Directory_~ CHAR(72) NOT NULL, ~Attributes~ SHORT NOT NULL, ~Condition~ CHAR(255), ~KeyPath~ CHAR(72) PRIMARY KEY ~Component~)'
Add-MsiRow Component @('Component','ComponentId','Directory_','Attributes','KeyPath') @('GuitarApp','{842668AE-FE79-4028-B20F-6496BC992849}','AppDir',260,'AppReg')
Invoke-MsiSql 'CREATE TABLE ~Registry~ (~Registry~ CHAR(72) NOT NULL, ~Root~ SHORT NOT NULL, ~Key~ CHAR(255) NOT NULL LOCALIZABLE, ~Name~ CHAR(255) LOCALIZABLE, ~Value~ CHAR(0) LOCALIZABLE, ~Component_~ CHAR(72) NOT NULL PRIMARY KEY ~Registry~)'
Add-MsiRow Registry @('Registry','Root','Key','Name','Value','Component_') @('AppReg',1,'Software\HitoGuitar','InstallDir','[AppDir]','GuitarApp')
Invoke-MsiSql 'CREATE TABLE ~Feature~ (~Feature~ CHAR(38) NOT NULL, ~Feature_Parent~ CHAR(38), ~Title~ CHAR(64) LOCALIZABLE, ~Description~ CHAR(255) LOCALIZABLE, ~Display~ SHORT, ~Level~ SHORT NOT NULL, ~Directory_~ CHAR(72), ~Attributes~ SHORT NOT NULL PRIMARY KEY ~Feature~)'
Add-MsiRow Feature @('Feature','Title','Display','Level','Attributes') @('Main','HitoGuitar',1,1,0)
Invoke-MsiSql 'CREATE TABLE ~FeatureComponents~ (~Feature_~ CHAR(38) NOT NULL, ~Component_~ CHAR(72) NOT NULL PRIMARY KEY ~Feature_~, ~Component_~)'
Add-MsiRow FeatureComponents @('Feature_','Component_') @('Main','GuitarApp')
Invoke-MsiSql 'CREATE TABLE ~File~ (~File~ CHAR(72) NOT NULL, ~Component_~ CHAR(72) NOT NULL, ~FileName~ CHAR(255) NOT NULL LOCALIZABLE, ~FileSize~ LONG NOT NULL, ~Version~ CHAR(72), ~Language~ CHAR(20), ~Attributes~ SHORT, ~Sequence~ SHORT NOT NULL PRIMARY KEY ~File~)'
Add-MsiRow File @('File','Component_','FileName','FileSize','Attributes','Sequence') @('GuitarExe','GuitarApp','HITOGUIT.EXE|HitoGuitar.exe',(Get-Item $exe).Length,16384,1)
Invoke-MsiSql 'CREATE TABLE ~Media~ (~DiskId~ SHORT NOT NULL, ~LastSequence~ SHORT NOT NULL, ~DiskPrompt~ CHAR(64) LOCALIZABLE, ~Cabinet~ CHAR(255), ~VolumeLabel~ CHAR(32), ~Source~ CHAR(72) PRIMARY KEY ~DiskId~)'
Add-MsiRow Media @('DiskId','LastSequence','Cabinet') @(1,1,'#app.cab')
Invoke-MsiSql 'CREATE TABLE ~Shortcut~ (~Shortcut~ CHAR(72) NOT NULL, ~Directory_~ CHAR(72) NOT NULL, ~Name~ CHAR(128) NOT NULL LOCALIZABLE, ~Component_~ CHAR(72) NOT NULL, ~Target~ CHAR(72) NOT NULL, ~Arguments~ CHAR(255), ~Description~ CHAR(255) LOCALIZABLE, ~Hotkey~ SHORT, ~Icon_~ CHAR(72), ~IconIndex~ SHORT, ~ShowCmd~ SHORT, ~WkDir~ CHAR(72) PRIMARY KEY ~Shortcut~)'
Add-MsiRow Shortcut @('Shortcut','Directory_','Name','Component_','Target','WkDir') @('AppShortcut','ProgramMenuFolder','HITOGUIT|HitoGuitar','GuitarApp','[#GuitarExe]','AppDir')
Invoke-MsiSql 'CREATE TABLE ~InstallExecuteSequence~ (~Action~ CHAR(72) NOT NULL, ~Condition~ CHAR(255), ~Sequence~ SHORT PRIMARY KEY ~Action~)'
$seq=0
foreach($act in 'FindRelatedProducts','LaunchConditions','CostInitialize','FileCost','CostFinalize','InstallValidate','InstallInitialize','RemoveExistingProducts','ProcessComponents','UnpublishFeatures','RemoveShortcuts','RemoveRegistryValues','RemoveFiles','InstallFiles','CreateShortcuts','WriteRegistryValues','RegisterUser','RegisterProduct','PublishFeatures','PublishProduct','InstallFinalize'){
 $seq+=100;Add-MsiRow InstallExecuteSequence @('Action','Sequence') @($act,$seq)
}
$record=$installer.CreateRecord(2);$record.StringData(1)='app.cab';$record.SetStream(2,$cab)
$view=$db.OpenView('INSERT INTO `_Streams` (`Name`,`Data`) VALUES (?, ?)')
$view.Execute($record);$view.Close()
$info=$db.SummaryInformation(20)
$info.Property(2)='Installation Database';$info.Property(3)='HitoGuitar';$info.Property(4)='HitoGuitar'
$info.Property(7)='x64;1033';$info.Property(9)=[guid]::NewGuid().ToString('B').ToUpper()
$info.Property(14)=500;$info.Property(15)=10;$info.Property(18)='HitoGuitar';$info.Persist()
$db.Commit()
Copy-Item -LiteralPath $msi -Destination 'outputs/HitoGuitar-Setup.msi' -Force
$verify=$installer.OpenDatabase((Resolve-Path 'outputs/HitoGuitar-Setup.msi').Path,0)
$check=$verify.OpenView('SELECT `Data` FROM `_Streams` WHERE `Name` = ''app.cab''')
$check.Execute()
$payload=$check.Fetch()
if($payload.DataSize(1) -ne (Get-Item $cab).Length){throw 'Installer cabinet mismatch'}
$destination=New-Item -ItemType Directory -Path (Join-Path $stage 'check')
& expand.exe $cab (Join-Path $destination 'GuitarExe')
if($LASTEXITCODE -or (Get-FileHash (Join-Path $destination 'GuitarExe')).Hash -ne (Get-FileHash $exe).Hash){throw 'Installer payload mismatch'}
Write-Output "Built $msi"

