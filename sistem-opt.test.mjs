import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sistemler,piyasalar,sonucO,HEDEF,DUZ} from './sistem-opt.mjs';
const {kombin,enAz}=globalThis.SISTEM,now=1.8e12,S=36e5,mac=(i,x={})=>({id:'m'+i,lg:'l'+i%6,t:now+(2+i*3)*S,h:'h'+i,a:'a'+i,l:[1+.13*(i%14),.8+.11*(i*5%11)],z:true,b:true,n:10,g:1.8+.13*(i%14)+.11*(i*5%11),...x}),M=Array.from({length:30},(_,i)=>mac(i));
test('özel piyasaların ihtimali bütün skorları sayarak aynı',()=>{
  const l=[1.7,1.1],f=n=>n<2?1:n*f(n-1),p=(v,n)=>Math.exp(-v)*v**n/f(n),T={};for(let i=0;i<9;i++)for(let j=0;j<9;j++)for(let x=0;x<9;x++)for(let y=0;y<9;y++){const v=p(l[0]*.45,i)*p(l[1]*.45,j)*p(l[0]*.55,x)*p(l[1]*.55,y);for(const q of piyasalar(l))if(sonucO(q.k,[i+x,j+y],[i,j]))T[q.k]=(T[q.k]||0)+v}
  for(const q of piyasalar(l)){const ham=DUZ[q.k]?1/(1+Math.exp(-(Math.log(q.p/(1-q.p))-DUZ[q.k]))):q.p;assert.ok(Math.abs(ham-T[q.k])<2e-3,q.k+' '+ham+' '+T[q.k])}
});
test('yalnız belirlenen piyasalar',()=>assert.ok(piyasalar([1.5,1.2]).every(x=>/^(sp21|sp12|bh15|bhkg|i1|y1|gh0|gh2|g45|g6|g7|sc_\d-\d_\d-\d)$/.test(x.k))));
test('en çok üç sistem; kolon ve olasılık doğru; biçimler farklı',()=>{
  const r=sistemler(M,{now});assert.equal(r.S.length,3);assert.ok(r.denenen>1000);assert.equal(new Set(r.S.map(s=>s.k+'/'+s.n)).size,3);
  for(const s of r.S){assert.equal(s.l.length,s.n);assert.equal(s.kol,kombin(s.l,s.k).length);assert.ok(Math.abs(s.p-enAz(s.l.map(x=>x.p),s.k))<1e-3);const b=HEDEF.find(h=>h.c===s.c).b;assert.ok(s.l.every(x=>x.p>=b[0]&&x.p<=b[1]))}
});
test('sistem içinde aynı maç ve takım yok; sistemler arasında aynı seçim yok, en çok bir ortak maç',()=>{
  const {S:O}=sistemler(M,{now}),g=new Set;for(const s of O){assert.equal(new Set(s.l.map(x=>x.id)).size,s.n);for(const x of s.l){assert.ok(!g.has(x.id+x.k));g.add(x.id+x.k)}}
  for(let i=1;i<O.length;i++){const e=new Set(O.slice(0,i).flatMap(s=>s.l.map(x=>x.id)));assert.ok(O[i].l.filter(x=>e.has(x.id)).length<2)}
});
test('96 saat dışı, başlamış, bilinmeyen lig, az veri ve beklentisi olmayan maç girmez',()=>{
  const K=[mac(1,{t:now-S}),mac(2,{t:now+97*S}),mac(3,{b:false}),mac(4,{n:3}),mac(5,{z:false}),mac(6,{l:null})],r=sistemler(K,{now});assert.equal(r.mac,0);assert.deepEqual(r.S,[]);
});
test('az maçta zayıf seçimle doldurulmaz',()=>{assert.deepEqual(sistemler([],{now}).S,[]);assert.deepEqual(sistemler(M.slice(0,2),{now}).S,[])});
test('sonuç kuralları',()=>{const t=(a,b)=>assert.equal(a,b);t(sonucO('sp21',[2,1],[0,1]),true);t(sonucO('sp12',[1,2],[1,0]),true);t(sonucO('sp12',[1,2],[1,1]),false);t(sonucO('bhkg',[2,2],[1,1]),true);t(sonucO('bhkg',[2,1],[1,1]),false);t(sonucO('y1',[2,1],[1,0]),true);t(sonucO('gh2',[0,2],[0,1]),true);t(sonucO('sc_0-0_1-1',[1,1],[0,0]),true);t(sonucO('sc_0-0_1-1',[1,1],[1,0]),false);t(sonucO('g7',[4,3]),true);t(sonucO('i1',[3,0],null),null)});
test('yayındaki kayıt',()=>{const O=JSON.parse(readFileSync('kupon.json','utf8')).OPT||{};for(const g of Object.values(O))for(const s of g.S)assert.equal(s.kol,kombin(s.l,s.k).length)});
