// node download.mjs <file-ra> [n] : bấm mở ảnh Muse thứ n tính từ cuối (mặc định 1) và tải bản gốc
import fs from "fs";
const n = Number(process.argv[3]||1);
const tabs = await (await fetch(`http://127.0.0.1:${process.env.CDP_PORT||9222}/json`)).json();
const t = (process.env.MUSE_TAB ? tabs.find(x=>x.id===process.env.MUSE_TAB) : tabs.find(x => x.type === "page" && x.url.includes("muse.ai")));
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id=0; const cho=new Map();
ws.addEventListener("message",e=>{const x=JSON.parse(e.data); if(x.id&&cho.has(x.id)){cho.get(x.id)(x); cho.delete(x.id);}});
const call=(m,p={})=>new Promise(res=>{const i=++id; cho.set(i,res); ws.send(JSON.stringify({id:i,method:m,params:p}))});
const ev = async (expr)=> (await call("Runtime.evaluate",{expression:expr,awaitPromise:true,returnByValue:true})).result.result.value;
await call("Page.bringToFront");
const toaDo = await ev(`(async()=>{const b=[...document.querySelectorAll("button[aria-label^='Open generated image']")]; const x=b[b.length-${n}]; if(!x) return null; x.scrollIntoView({block:"center"}); await new Promise(r=>setTimeout(r,2500)); const r=x.getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2]})()`);
if(!toaDo){console.log("KHONG_THAY_NUT"); process.exit(1)}
for (const type of ["mouseMoved","mousePressed","mouseReleased"]) await call("Input.dispatchMouseEvent",{type,x:toaDo[0],y:toaDo[1],button:"left",clickCount:1});
let v=null;
for (let k=0;k<40 && !v;k++){ await new Promise(r=>setTimeout(r,1000));
 v = await ev(`(async()=>{const im=[...document.querySelectorAll("img")].filter(i=>i.naturalWidth>=1000).pop(); if(!im) return null;
 const b=await (await fetch(im.currentSrc||im.src)).blob(); const ab=new Uint8Array(await b.arrayBuffer()); let s=""; for(let i=0;i<ab.length;i+=32768) s+=String.fromCharCode(...ab.subarray(i,i+32768));
 return im.naturalWidth+"x"+im.naturalHeight+"|"+b.type+"|"+btoa(s)})()`); }
for (const type of ["keyDown","keyUp"]) await call("Input.dispatchKeyEvent",{type,key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
if(!v){console.log("KHONG_LAY_DUOC"); process.exit(1)}
const [kt,ty,b64]=v.split("|"); fs.writeFileSync(process.argv[2], Buffer.from(b64,"base64")); console.log("ok",kt,ty);
ws.close();
