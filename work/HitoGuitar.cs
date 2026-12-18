using System;
using System.IO;
using System.Reflection;
using System.Windows.Forms;
using System.Drawing;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
[assembly:AssemblyTitle("HitoGuitar")]
[assembly:AssemblyProduct("HitoGuitar")]
[assembly:AssemblyVersion("2.0.0.0")]
[assembly:AssemblyDescription("HitoGuitar offline guitar lessons and song practice")]
static class Program {
    public static Assembly App = Assembly.GetExecutingAssembly();
    public static string Root = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"HitoGuitar");
    [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
    [DllImport("shell32.dll")] static extern int SetCurrentProcessExplicitAppUserModelID(string name);
    public static byte[] Data(string file){
        using(var s=App.GetManifestResourceStream(file))
        using(var buf=new MemoryStream()){s.CopyTo(buf);return buf.ToArray();}
    }
    public static void Fail(Exception e){
#if CHECK
        File.WriteAllText("work/desktop-error.txt",e.ToString());
#else
        MessageBox.Show("HitoGuitar could not open its window. Check that the Microsoft Edge WebView2 Runtime is installed. The offline HTML edition can also be opened directly.\n\n"+e.Message,"HitoGuitar",MessageBoxButtons.OK,MessageBoxIcon.Information);
#endif
    }
    [STAThread] static void Main(){
#if CHECK
        Root=Path.GetFullPath("work/DesktopTest");
#endif
        try {
            SetProcessDPIAware();SetCurrentProcessExplicitAppUserModelID("HitoGuitar.Desktop");
            Directory.CreateDirectory(Root);
            string lib=Path.Combine(Root,"SDK-1.0.4402.50");
            Directory.CreateDirectory(lib);
            foreach(string file in new[]{"WebView2Loader.dll","LICENSE.txt","NOTICE.txt"}){
                string path=Path.Combine(lib,file);
                byte[] bytes=Data(file);
                using(var sha=SHA256.Create()){
                    if(!File.Exists(path)||!System.Linq.Enumerable.SequenceEqual(sha.ComputeHash(bytes),sha.ComputeHash(File.ReadAllBytes(path))))File.WriteAllBytes(path,bytes);
                }
            }
            AppDomain.CurrentDomain.AssemblyResolve+=delegate(object sender,ResolveEventArgs args){
                string key=new AssemblyName(args.Name).Name;
                if(key=="Microsoft.Web.WebView2.Core"||key=="Microsoft.Web.WebView2.WinForms")return Assembly.Load(Data(key+".dll"));
                return null;
            };
            Application.EnableVisualStyles();Application.SetCompatibleTextRenderingDefault(false);
            Run(lib);
        }catch(Exception e){Fail(e);}
    }
    [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.NoInlining)]
    static void Run(string lib){
        CoreWebView2Environment.SetLoaderDllFolderPath(lib);
        Application.Run(new Studio());
    }
}
sealed partial class Studio:Form{
    readonly WebView2 view=new WebView2();
    const string Home="https://hitoguitar.local/";
    public Studio(){
        Text="HitoGuitar";Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        StartPosition=FormStartPosition.CenterScreen;
        var area=Screen.PrimaryScreen.WorkingArea;
        MinimumSize=new Size(560,500);Size=new Size(Math.Min(area.Width,1360),Math.Min(area.Height,940));
        BackColor=Color.FromArgb(14,20,19);view.DefaultBackgroundColor=BackColor;view.Dock=DockStyle.Fill;
        Controls.Add(view);
#if CHECK
        Opacity=0;ShowInTaskbar=false;
#endif
        Load+=Init;
    }
    async void Init(object sender,EventArgs args){
        try{
            var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(Program.Root,"BrowserData"));
            await view.EnsureCoreWebView2Async(env);
            var web=view.CoreWebView2;
            using(var graphics=CreateGraphics())view.ZoomFactor=Math.Min(1.0,Math.Max(0.78,ClientSize.Height/(graphics.DpiY/96.0)/900.0));
            web.Settings.AreHostObjectsAllowed=false;web.Settings.AreDevToolsEnabled=false;
            web.Settings.IsWebMessageEnabled=true;web.Settings.IsStatusBarEnabled=false;
            web.WebMessageReceived+=(s,e)=>{
                if(e.Source!=Home)return;
                try{
                    string message=e.TryGetWebMessageAsString();
                    if(message.StartsWith("assistant\n",StringComparison.Ordinal)){Assistant(message.Substring(10));return;}
                    if(message.Length>100000000||!message.StartsWith("download\n",StringComparison.Ordinal))return;
                    int split=message.IndexOf('\n',9);
                    if(split<10||split>240)return;
                    string name=Path.GetFileName(message.Substring(9,split-9));
                    string ext=Path.GetExtension(name).ToLowerInvariant();
                    if(!Array.Exists(new[]{".json",".txt",".glesson",".wav",".webm",".m4a",".ogg",".mid",".musicxml"},x=>x==ext))return;
                    foreach(char c in Path.GetInvalidFileNameChars())name=name.Replace(c,'_');
                    var data=Convert.FromBase64String(message.Substring(split+1));
#if CHECK
                    File.WriteAllBytes(Path.GetFullPath("work/test-download"+ext),data);
#else
                    BeginInvoke(new Action(delegate(){
                        using(var save=new SaveFileDialog{Title="Save from HitoGuitar",FileName=name,DefaultExt=ext.Substring(1),Filter="HitoGuitar export (*"+ext+")|*"+ext,OverwritePrompt=true}){
                            if(save.ShowDialog(this)!=DialogResult.OK)return;
                            try{if(String.Equals(Path.GetExtension(save.FileName),ext,StringComparison.OrdinalIgnoreCase))File.WriteAllBytes(save.FileName,data);else MessageBox.Show(this,"Keep the "+ext+" extension to save this file.");}
                            catch(Exception err){MessageBox.Show(this,err.Message,"Could not save");}
                        }
                    }));
#endif
                }catch(Exception err){Program.Fail(err);}
            };
            web.Settings.IsGeneralAutofillEnabled=false;web.Settings.IsPasswordAutosaveEnabled=false;
            web.Settings.AreBrowserAcceleratorKeysEnabled=false;
            web.NavigationStarting+=(s,e)=>{e.Cancel=e.Uri!=Home&&!e.Uri.StartsWith("blob:"+Home,StringComparison.Ordinal);};
            web.NewWindowRequested+=(s,e)=>{e.Handled=true;};
            web.AddWebResourceRequestedFilter("*",CoreWebView2WebResourceContext.All);
            web.WebResourceRequested+=(s,e)=>{
                if(e.Request.Uri.StartsWith("blob:"+Home,StringComparison.Ordinal))return;
                bool home=e.Request.Uri==Home;
                e.Response=env.CreateWebResourceResponse(new MemoryStream(home?Program.Data("App.html"):new byte[0]),home?200:404,home?"OK":"Not Found","Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store\r\nContent-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; worker-src blob:; media-src blob:; img-src data:; base-uri 'none'; frame-ancestors 'none'");
            };
            web.PermissionRequested+=(s,e)=>{
                bool camera=e.PermissionKind==CoreWebView2PermissionKind.Camera;
                if((!camera&&e.PermissionKind!=CoreWebView2PermissionKind.Microphone)||!e.Uri.StartsWith(Home,StringComparison.Ordinal)){e.State=CoreWebView2PermissionState.Deny;return;}
                e.SavesInProfile=false;
                e.State=MessageBox.Show(this,camera?"Allow the camera for local fret calibration? Frames stay on this computer.":"Allow HitoGuitar to listen through your default microphone for this activity? Audio stays on this computer.","HitoGuitar • "+(camera?"Camera":"Microphone"),MessageBoxButtons.YesNo,MessageBoxIcon.Question)==DialogResult.Yes?CoreWebView2PermissionState.Allow:CoreWebView2PermissionState.Deny;
            };
#if CHECK
            web.DownloadStarting+=(s,e)=>{
                File.AppendAllText("work/download-check.txt",e.ResultFilePath+"\n");
                e.ResultFilePath=Path.GetFullPath("work/test-download"+Path.GetExtension(e.ResultFilePath));e.Handled=true;
            };
            web.NavigationCompleted+=async(s,e)=>{
                try{
                    var info=await web.ExecuteScriptAsync("[document.title, document.querySelectorAll('.item').length,document.getElementById('title').textContent]");
                    if(Environment.GetEnvironmentVariable("HITO_REVIEW")=="1"){
                        var probe=File.ReadAllText("work/review-probe.js");
                        var report=await web.ExecuteScriptAsync("(()=>{try{"+probe+"}catch(e){return e.stack}})()");
                        File.WriteAllText("work/review-status.txt",report);
                        await System.Threading.Tasks.Task.Delay(900);
                        using(var shot=File.Create("work/solo.png"))await web.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,shot);
                        await web.ExecuteScriptAsync("playScore()");
                        await System.Threading.Tasks.Task.Delay(1600);
                        File.AppendAllText("work/review-status.txt",await web.ExecuteScriptAsync("[playTime,playing,!!pedalGraph]"));
                        await web.ExecuteScriptAsync("pauseScore();seekScore(6.45);if(!document.getElementById('effectRack').hidden)document.getElementById('rackToggle').click()");
                        var zoom=view.ZoomFactor;
                        foreach(double scale in new[]{1.25,2.6}){
                            view.ZoomFactor=scale;
                            await System.Threading.Tasks.Task.Delay(500);
                            var bounds=await web.ExecuteScriptAsync("[innerWidth,document.body.scrollWidth,$('go').getBoundingClientRect().right,$('guitar3').clientWidth]");
                            File.AppendAllText("work/review-status.txt","\nlayout "+bounds);
                            using(var shot=File.Create(scale>2?"work/narrow.png":"work/scaled.png"))await web.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,shot);
                        }
                        view.ZoomFactor=zoom;
                        foreach(string rate in new[]{".4","1"}){
                            await web.ExecuteScriptAsync("pauseScore();$('rate').value='"+rate+"';seekScore(10);playScore()");
                            await System.Threading.Tasks.Task.Delay(1000);
                            File.AppendAllText("work/review-status.txt","\nspeed "+rate+" "+await web.ExecuteScriptAsync("[playTime,playing]"));
                        }
                        await web.ExecuteScriptAsync("pauseScore();endStage();tutorial(0);startStage();seekScore(1);concertSource(2);playScore()");
                        await System.Threading.Tasks.Task.Delay(1300);
                        File.AppendAllText("work/review-status.txt","\nmedia "+await web.ExecuteScriptAsync("[playing,playTime,panCompare,stereoBus.pan.value,mediaPan?.pan.value,!!pedalGraph]"));
                        await web.ExecuteScriptAsync("pauseScore();concertSource(0)");
                        if(Environment.GetEnvironmentVariable("HITO_AUDIO_CHECK")=="1"){
                            string audio=Convert.ToBase64String(File.ReadAllBytes("work/solo-test.mp3"));
                            await web.ExecuteScriptAsync("pauseScore();window.clipTest={};neuralDraft(new File([Uint8Array.from(atob('"+audio+"'),v=>v.charCodeAt(0))],'lead.mp3',{type:'audio/mpeg'}),139,true,n=>clipTest.progress=n,()=>true).then(({raw,x})=>{validateScore(x);window.clipDraft=x;clipTest={done:true,candidates:raw.length,events:x.score.events.length,phrases:x.score.sections.length,duration:x.score.duration}}).catch(e=>clipTest={done:true,error:e.stack})");
                            for(int j=0;j<440;j++){
                                if(await web.ExecuteScriptAsync("!!window.clipTest?.done")=="true")break;
                                await System.Threading.Tasks.Task.Delay(250);
                            }
                            File.AppendAllText("work/review-status.txt","\n"+await web.ExecuteScriptAsync("clipTest"));
                            var draft=await web.ExecuteScriptAsync("window.clipDraft");
                            if(draft.StartsWith("{"))File.WriteAllText("work/neural/web-draft.json",draft);
                        }
                        Close();return;
                    }
                    File.WriteAllText("work/desktop-test.json",info);
                    using(var image=File.Create("work/window.png"))await web.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,image);
                    foreach(string key in new[]{"practice","songs","rhythm","editor","quiz","report","light","credits","finalcheck","library","guitar","follow","picking","strum","hands","edit","scoreproof","video","syncproof","gpcheck","aitest","airun","airesult","settings","rack","drag","transport","tonecheck","tonereview","tour","voicing","scales","studycheck","draftcheck","draftproof","concertcheck"}){
                        if(key=="drag"){
                            await web.ExecuteScriptAsync("pauseScore();$('scrub').scrollIntoView({block:'center'});");
                            foreach(var step in new[]{"mouseMoved","mousePressed","mouseMoved","mouseReleased"}){
                                var point=await web.ExecuteScriptAsync("(()=>{let b=$('scrub').getBoundingClientRect();return {x:b.x+b.width*"+(step=="mouseMoved"||step=="mouseReleased"?".72":".24")+",y:b.y+b.height/2}})()");
                                await web.CallDevToolsProtocolMethodAsync("Input.dispatchMouseEvent",point.TrimEnd('}')+",\"button\":\"left\",\"buttons\":"+(step=="mouseReleased"?"0":"1")+",\"type\":\""+step+"\"}");
                            }
                        }
                        string expr=File.ReadAllText("work/"+key+".js");
                        if(key=="gpcheck")expr=expr.Replace("GP_DATA",Convert.ToBase64String(File.ReadAllBytes("work/open.gp")));
                        var result=await web.ExecuteScriptAsync("(()=>{try{"+expr+";return 'OK'}catch(e){return e.stack}})()");
                        File.AppendAllText("work/desktop-test.json","\n"+key+" "+result);
                        await System.Threading.Tasks.Task.Delay(key=="video"?1500:key=="draftcheck"||key=="tonecheck"?900:320);
                        if(key=="concertcheck"){
                            for(int j=0;j<120;j++){
                                if(await web.ExecuteScriptAsync("!!window.concertResult?.done")=="true")break;
                                await System.Threading.Tasks.Task.Delay(200);
                            }
                            var outcome=await web.ExecuteScriptAsync("window.concertResult");
                            File.AppendAllText("work/desktop-test.json","\nconcert "+outcome);
                        }
                        using(var shot=File.Create("work/"+key+".png"))await web.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,shot);
                    }
                }catch(Exception err){Program.Fail(err);}
                Close();
            };
#endif
            web.Navigate(Home);
        }catch(Exception ex){Program.Fail(ex);Close();}
    }
}
