const tabs = await (await fetch(`http://127.0.0.1:${process.env.CDP_PORT||9222}/json`)).json();
const t = tabs.find(x => x.type === "page" && x.url.includes("muse.ai"));
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id=0; const call=(m,p={})=>new Promise(res=>{const i=++id; ws.addEventListener("message",e=>{const x=JSON.parse(e.data); if(x.id===i) res(x)}); ws.send(JSON.stringify({id:i,method:m,params:p}))});
await call("Page.bringToFront");
const r = await call("Page.captureScreenshot",{format:"jpeg",quality:60});
(await import("fs")).writeFileSync(process.argv[2]||"chup.jpg", Buffer.from(r.result.data,"base64")); ws.close();
