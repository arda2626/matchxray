// Aynı maçın bütün yüzdeleri birbiriyle uyuşmalı; yayındaki gerçek maç listesi üzerinde denenir
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {oku,maclar,ihtimal,ortak} from './hesap.mjs';
const V=oku(),F=maclar(V).filter(m=>m.s==='fut'&&!V.R[m.id]);
test('futbol: maç sonucu, goller ve karşılıklı gol aynı skor tablosundan çıkar',()=>{assert.ok(F.length>50);const h=[];for(const m of F){const s=ortak(m),P=f=>s.reduce((v,[a,b,q])=>v+(f(a,b)?q:0),0),e=(ad,x,y,t=.006)=>{if(Math.abs(x-y)>t)h.push(`${m.id} ${ad} ${x.toFixed(3)} ${y.toFixed(3)}`)};
  e('toplam',P(()=>1),1,1e-6);e('ev',P((a,b)=>a>b),m.p[0]/100);e('ber',P((a,b)=>a===b),m.p[1]/100);e('dep',P((a,b)=>a<b),m.p[2]/100);e('2,5',P((a,b)=>a+b>2),ihtimal(m,'ust'));e('kg',P((a,b)=>a&&b),m.d.both,.012);
  if(P((a,b)=>a>b&&a+b<4)>Math.min(P((a,b)=>a>b),P((a,b)=>a+b<4))+1e-9)h.push(m.id+' ikili tekliden büyük')}assert.deepEqual(h.slice(0,10),[],h.length+' uyuşmazlık')});
test('bütün sporlar: yüzdeler 0-100 arası ve toplamı 100; %100 yazan tahmin yok',()=>{for(const m of maclar(V)){const t=m.p.reduce((a,b)=>a+b,0);assert.ok(Math.abs(t-100)<.6,m.id+' '+t);assert.ok(m.p.every(v=>v>=0&&v<100),m.id)}});
test('app.js ile hesap.mjs aynı ortak dağılımı kullanır',()=>{const a=readFileSync('app.js','utf8');for(const x of ['ORTAK SKOR DAĞILIMI',"const ys={0:'e'",'odaP(m,(h,a)=>R[r](h,a)&&G[g](h,a))'])assert.ok(a.includes(x),x)});
