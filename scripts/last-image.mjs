const tabs = await (await fetch(`http://127.0.0.1:${process.env.CDP_PORT||9222}/json`)).json();
const t = (process.env.MUSE_TAB ? tabs.find(x=>x.id===process.env.MUSE_TAB) : tabs.find(x => x.type === "page" && x.url.includes("muse.ai")));
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
ws.onmessage=e=>{const x=JSON.parse(e.data); if(x.id===1){console.log(x.result.result.value||""); ws.close(); process.exit(0)}};
ws.send(JSON.stringify({id:1,method:"Runtime.evaluate",params:{returnByValue:true,expression:`(()=>{const b=[...document.querySelectorAll("button[aria-label^='Open generated image']")].pop(); return b?b.getAttribute("aria-label"):""})()`}}));
