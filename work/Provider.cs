using System;
using System.Collections.Generic;
using System.Drawing;
using System.Net.Http;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Web.Script.Serialization;
using System.Windows.Forms;

// No key crosses the WebView boundary. This host intentionally supports fixed HTTPS
// endpoints only. Each provider has its own in-memory key until the process exits.
sealed partial class Studio {
    readonly Dictionary<string,string> keys = new Dictionary<string,string>();
    readonly JavaScriptSerializer json = new JavaScriptSerializer { MaxJsonLength=4000000,RecursionLimit=30 };
    readonly HttpClient client = new HttpClient(new HttpClientHandler{AllowAutoRedirect=false,UseCookies=false}) {
        Timeout=TimeSpan.FromMinutes(4),MaxResponseContentBufferSize=2000000
    };
    CancellationTokenSource running;
    public class Query {
        public string id,cmd,provider,model,effort,prompt,wav;
    }
    void Report(Query q,string state,string reply) {
        if(IsDisposed||view.IsDisposed||view.CoreWebView2==null)return;
        view.CoreWebView2.PostWebMessageAsJson(json.Serialize(new {
            id=q.id,provider=q.provider,ready=keys.ContainsKey(q.provider),state=state,reply=reply
        }));
    }
    void EditKey(string provider,string host) {
        using(var dlg=new Form{Text="HitoGuitar • "+provider,StartPosition=FormStartPosition.CenterParent,ClientSize=new Size(456,156),FormBorderStyle=FormBorderStyle.FixedDialog,MinimizeBox=false,MaximizeBox=false,ShowInTaskbar=false,Font=new Font("Segoe UI",10)}) {
            var help=new Label{Text="Enter your API key for "+host+".\nIt stays in memory until you clear it or exit HitoGuitar.",Location=new Point(18,14),Size=new Size(424,48)};
            var entry=new TextBox{UseSystemPasswordChar=true,MaxLength=1024,Location=new Point(18,65),Width=417};
            var ok=new Button{Text="Use key",Location=new Point(332,108),Size=new Size(103,32),DialogResult=DialogResult.OK};
            var cancel=new Button{Text="Cancel",Location=new Point(224,108),Size=new Size(100,32),DialogResult=DialogResult.Cancel};
            dlg.Controls.AddRange(new Control[]{help,entry,ok,cancel});dlg.AcceptButton=ok;dlg.CancelButton=cancel;
            if(dlg.ShowDialog(this)==DialogResult.OK) {
                var value=entry.Text.Trim();entry.Clear();
                if(!Regex.IsMatch(value,@"\A[!-~]{8,1024}\z"))throw new ArgumentException();
                keys[provider]=value;
            }
        }
    }
    async void Assistant(string message) {
        Query q=null;
        try {
            if(message.Length>3000000)return;
            q=json.Deserialize<Query>(message);
            if(q==null||!Regex.IsMatch(q.id??"",@"\A[0-9]{1,12}\z"))return;
            bool astra=q.provider=="OpenAI",gem=q.provider=="Gemini";
            if(!astra&&!gem&&q.provider!="OpenRouter")return;
            string host=astra?"api.openai.com":gem?"generativelanguage.googleapis.com":"openrouter.ai";
            if(q.cmd=="cancel"){if(running!=null)running.Cancel();return;}
            if(q.cmd=="clear"){keys.Remove(q.provider);Report(q,"status","");return;}
            if(q.cmd=="key"){
#if CHECK
                keys[q.provider]="validation-only";
#else
                EditKey(q.provider,host);
#endif
            }
            if(q.cmd!="run"){Report(q,"status","");return;}
            if(running!=null){Report(q,"error","The previous request is still closing. Try again shortly.");return;}
            if(!keys.ContainsKey(q.provider)){Report(q,"error","Add a key for this provider first.");return;}
            if(!Regex.IsMatch(q.model??"",@"\A[a-zA-Z0-9._:/-]{1,100}\z")||
                (gem&&!Regex.IsMatch(q.model,@"\A[a-zA-Z0-9._-]+\z"))||
                (astra&&(q.model!="gpt-6.3-astra"||(q.effort!="high"&&q.effort!="medium")))||
                String.IsNullOrEmpty(q.prompt)||q.prompt.Length>70000)throw new ArgumentException();
            var parts=new List<object>();
            bool audio=!String.IsNullOrEmpty(q.wav);
            string url;object body;
            if(astra){
                url="https://api.openai.com/v1/responses";
                parts.Add(new{type="input_text",text=q.prompt});
                if(audio)parts.Add(new{type="input_audio",audio_url="data:audio/wav;base64,"+q.wav});
                body=new{model=q.model,store=false,reasoning=new{effort=q.effort},input=new[]{new{role="user",content=parts}},text=new{format=new{type="json_object"}}};
            }else if(gem){
                url="https://generativelanguage.googleapis.com/v1beta/models/"+q.model+":generateContent";
                parts.Add(new{text=q.prompt});
                if(audio)parts.Add(new{inlineData=new{mimeType="audio/wav",data=q.wav}});
                body=new{contents=new[]{new{role="user",parts=parts}},generationConfig=new{responseMimeType="application/json"}};
            }else{
                url="https://openrouter.ai/api/v1/chat/completions";
                parts.Add(new{type="text",text=q.prompt});
                if(audio)parts.Add(new{type="input_audio",input_audio=new{data=q.wav,format="wav"}});
                body=new{model=q.model,messages=new[]{new{role="user",content=parts}}};
            }
            using(var req=new HttpRequestMessage(HttpMethod.Post,url)){
                req.Headers.Add(gem?"x-goog-api-key":"Authorization",(gem?"":"Bearer ")+keys[q.provider]);
                req.Content=new StringContent(json.Serialize(body),Encoding.UTF8,"application/json");
#if CHECK
                // Exercise the native request and reply bridge without sending any traffic.
                var payload=await req.Content.ReadAsStringAsync();
                if(req.RequestUri.Host!=host||!payload.Contains(q.model)&&!gem||payload.Contains(keys[q.provider])||
                    audio&&!payload.Contains(astra?"audio_url":gem?"inlineData":"input_audio"))throw new ArgumentException();
                string sample="{\"events\":[{\"time\":0,\"duration\":0.5,\"bar\":1,\"notes\":[{\"string\":2,\"fret\":1,\"finger\":1}]}],\"summary\":\"Test draft\"}";
                if(q.prompt.StartsWith("Estimate the guitar tone"))sample="{\"values\":[20,30,10,47,54,51,11,26],\"summary\":\"Mock tone\"}";
                object fixture;
                if(astra)fixture=new{output=new[]{new{content=new[]{new{type="output_text",text=sample}}}}};
                else if(gem)fixture=new{candidates=new[]{new{content=new{parts=new[]{new{text=sample}}}}}};
                else fixture=new{choices=new[]{new{message=new{content=sample}}}};
                Report(q,"done",json.Serialize(fixture));
#else
                using(running=new CancellationTokenSource()){
                    try{
                        using(var res=await client.SendAsync(req,running.Token)){
                            if(!res.IsSuccessStatusCode){
                                int n=(int)res.StatusCode;
                                Report(q,"error","HTTP "+n+" · "+(n==401||n==403?"Check your key and model access.":n==429?"Rate or spending limit reached.":n==400||n==404?"Check the model name and audio support.":"Provider unavailable. Try again later."));return;
                            }
                            Report(q,"done",await res.Content.ReadAsStringAsync());
                        }
                    }finally{running=null;}
                }
#endif
            }
        }catch(Exception ex){
            if(q!=null&&q.provider!=null)Report(q,"error",ex is OperationCanceledException?"Request cancelled or timed out.":ex is ArgumentException?"Check the key, model name and selection.":"Could not finish the request. Check your connection or try a smaller passage.");
        }
    }
}
