'use strict';
// v17.6.4: only the public, query-free wrapper shell. No GAS, config, session or customer cache.
const ROOT=new URL(self.registration.scope), SHELL=new URL('index.html',ROOT).href;
const PREFIX='key114-shell:'+ROOT.pathname+':', NAME=PREFIX+'1764';
async function refresh(){const r=await fetch(SHELL,{cache:'no-store',credentials:'omit',redirect:'error'});if(!r.ok||!r.headers.get('content-type')?.includes('text/html'))throw Error('shell');const c=await caches.open(NAME);await c.put(SHELL,r.clone());return r;}
self.addEventListener('install',e=>e.waitUntil(refresh().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==NAME)await caches.delete(k);await self.clients.claim();})()));
/* v17.8.30 문자 공유 받기: 휴대폰 안에서만 잠깐 들고 있다가 접수 화면에 한 번 넘기고 바로 지움 (주소 · 캐시 · 저장소에 안 남김) */
let SHARE=null;
self.addEventListener('message',e=>{const m=e.data,c=e.source;if(!m||m.k114shareGet!==1||!c||typeof c.url!=='string'||!c.url.startsWith(ROOT.href))return;const v=SHARE;SHARE=null;if(v&&Date.now()-v.at<180000)c.postMessage({k114shared:v.t});});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
if(r.method==='POST'&&u.origin===ROOT.origin&&u.pathname===ROOT.pathname+'share-in'){e.respondWith((async()=>{try{const f=await r.formData(),g=k=>{const x=f.get(k);return typeof x==='string'?x.trim():''};const ti=g('title'),tx=g('text'),ur=g('url');const t=[tx&&ti&&tx.includes(ti)?'':ti,tx,ur].filter(Boolean).join('\n').slice(0,2000);SHARE=t?{t,at:Date.now()}:null;}catch(_){SHARE=null;}return Response.redirect(ROOT.href,303);})());return;}
if(r.method!=='GET'||r.mode!=='navigate'||u.origin!==ROOT.origin||!(u.pathname===ROOT.pathname||u.pathname===ROOT.pathname+'index.html'))return;
// Query stays in the browser URL; never cache a token-specific response.
const hit=caches.open(NAME).then(c=>c.match(SHELL));
const fresh=refresh();e.waitUntil(fresh.then(()=>{},()=>{}));
e.respondWith(hit.catch(()=>null).then(c=>c||fresh).catch(()=>new Response('인터넷 연결을 확인한 뒤 다시 열어 주세요.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}})));
});
