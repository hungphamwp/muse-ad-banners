// node eval.mjs <urlSubstring> <jsExpression>
const [,, sub, expr] = process.argv;
const tabs = await (await fetch(`http://127.0.0.1:${process.env.CDP_PORT||9222}/json`)).json();
const t = tabs.find(x => x.type === 'page' && x.url.includes(sub)) || tabs.find(x=>x.type==='page');
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const call = (method, params={}) => new Promise(res => { const i=++id; ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id===i) res(m); }); ws.send(JSON.stringify({id:i, method, params})); });
const r = await call('Runtime.evaluate', {expression: expr, awaitPromise: true, returnByValue: true});
console.log(t.url, '=>', JSON.stringify(r.result?.result?.value ?? r.result?.exceptionDetails?.exception?.description ?? r).slice(0, 3000));
ws.close();
