import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {buildSystemPool} from './sistem-havuzu.mjs';
import './sistem.js';
const S=globalThis.SISTEM,ya=(a,b)=>assert.ok(Math.abs(a-b)<1e-12,`${a} != ${b}`),o=(id,p,k='bh15')=>({id,p,k});

test('kombinasyon sayıları doğru',()=>{
  assert.equal(S.kombin([1,2,3],2).length,3);assert.equal(S.kombin([1,2,3,4],3).length,4);assert.equal(S.kombin([1,2],3).length,0);assert.equal(S.kombin([],0).length,0);
});
test('en az k olasılığı elle hesapla ve bütün sonuçları sayarak aynı',()=>{
  const[a,b,c]=[.2,.3,.4];ya(S.enAz([a,b,c],2),a*b*(1-c)+a*c*(1-b)+b*c*(1-a)+a*b*c);
  const p=[.21,.18,.26,.11];let t=0;for(let m=0;m<16;m++){let v=1,n=0;p.forEach((x,i)=>{const e=m>>i&1;n+=e;v*=e?x:1-x});if(n>=3)t+=v}ya(S.enAz(p,3),t);ya(S.enAz(p,0),1);
});
test('boş ve bozuk veri sistem üretmez',()=>{
  for(const h of[undefined,null,[],{},[null,{},o('a',NaN),o('b',0),o('c',1),o('d',-1),o('e','0.3')]]){assert.deepEqual(S.sec(h),[]);assert.deepEqual(S.kur(S.sec(h)),[])}
});
test('1 ve 2 seçimde sistem yok, 3 seçimde 2/3, 4 seçimde 2/3 ve 3/4',()=>{
  const L=[o('a',.25),o('b',.2),o('c',.15),o('d',.1),o('e',.09)],f=n=>S.kur(S.sec(L.slice(0,n))).map(x=>[x.k,x.n,x.kolon.length]);
  assert.deepEqual(f(1),[]);assert.deepEqual(f(2),[]);assert.deepEqual(f(3),[[2,3,3]]);assert.deepEqual(f(4),[[2,3,3],[3,4,4]]);assert.deepEqual(f(5),[[2,3,3],[3,4,4]]);
  const[x]=S.kur(S.sec(L));ya(x.kolon[0].p,.25*.2);ya(x.kolon[2].p,.2*.15);
});
test('zayıf seçimle sayı tamamlanmaz',()=>assert.deepEqual(S.kur(S.sec([o('a',.25),o('b',.2),o('c',.079)])),[]));
test('aynı maçtan tek seçim, en güçlüsü',()=>{
  const l=S.sec([o('a',.2,'bh15'),o('a',.25,'g45'),o('b',.18),o('b',.1,'bhkg')]);assert.deepEqual(l.map(x=>x.id+x.k),['ag45','bbh15']);assert.deepEqual(S.kur(l),[]);
});
test('aynı takım iki ayrı kayıtta geçse de bir kez alınır',()=>{
  const T={a:['X','Y'],b:['Y','X'],c:['Z','W']};assert.deepEqual(S.sec([o('a',.2),o('b',.19),o('c',.18)],{takim:x=>T[x.id]}).map(x=>x.id),['a','c']);
});
test('başlamış ve ertelenmiş maçlar girmez',()=>{
  const now=1e12,M={a:{t:now-1},b:{t:now+1},c:{t:now+1,x:1},d:{t:now+1}},l=S.sec(['a','b','c','d'].map(i=>o(i,.2)),{uygun:x=>M[x.id].t>now&&!M[x.id].x});assert.deepEqual(l.map(x=>x.id),['b','d']);
});
test('havuz listesi değişmez',()=>{const h=[o('a',.1),o('b',.3),o('c',.2)],k=JSON.stringify(h);S.kur(S.sec(h));assert.equal(JSON.stringify(h),k)});
test('havuz motorunun çıktısıyla uyumlu',()=>{
  const now=Date.now(),h=buildSystemPool(Array.from({length:10},(_,i)=>({id:'m'+i,s:'fut',t:now+36e5+i,l:[1.8+i*.05,1.3]})),{now});const l=S.kur(S.sec(h));assert.equal(l.length,2);assert.ok(l.every(x=>new Set(x.l.map(y=>y.id)).size===x.n));
});
test('yayındaki kupon.json yapısı',{skip:!existsSync('kupon.json')},()=>{
  const j=JSON.parse(readFileSync('kupon.json','utf8'));assert.ok(j.G&&j.SYS);for(const l of Object.values(j.SYS)){assert.equal(new Set(l.map(x=>x.id)).size,l.length);for(const x of l)assert.ok(x.id&&x.k&&x.ad&&x.market&&x.p>0&&x.p<1);for(const s of S.kur(S.sec(l)))assert.equal(s.kolon.length,s.n)}
});

// RESMİ ÖRNEKLER: iddaa.com "Sistem kazanç" ve Bilyoner "Sistemli oyun" sayfaları: 1,50 / 2,00 / 2,50, sistem 2 -> 3 + 3,75 + 5 = 11,75
{const {kazanc,yakOran}=globalThis.SISTEM,L=(o,s=[])=>o.map((x,i)=>({o:x,s:s[i]??null})),y=x=>+x.toFixed(4);
test('resmi örnek: hepsi tutarsa 11,75, yatırılan 3 kolon',()=>{const r=kazanc(L([1.5,2,2.5]),2);assert.equal(r.n,3);assert.deepEqual(r.satir,[{t:2,kolon:1,az:3,cok:5},{t:3,kolon:3,az:11.75,cok:11.75}])});
test('resmi örnek: 6 maçta sistem 4 on beş kolondur',()=>assert.equal(kazanc(L([2,2,2,2,2,2]),4).n,15));
test('3/5: 3, 4 ve 5 tutarsa 1, 4 ve 10 kolon',()=>assert.deepEqual(kazanc(L([2,2,2,2,2]),3).satir.map(x=>[x.t,x.kolon,x.az]),[[3,1,8],[4,4,32],[5,10,80]]));
test('sürerken: tutan seçim her satırda sayılır, yatanın kolonları yanar',()=>{assert.deepEqual(kazanc(L([1.5,2,2.5],[1]),2).satir,[{t:2,kolon:1,az:3,cok:3.75},{t:3,kolon:3,az:11.75,cok:11.75}]);assert.deepEqual(kazanc(L([1.5,2,2.5],[0]),2),{n:3,satir:[{t:2,kolon:1,az:5,cok:5}]});assert.deepEqual(kazanc(L([1.5,2,2.5],[0,0]),2).satir,[])});
test('bitince ve oynanmayan maçta',()=>{assert.equal(kazanc(L([1.5,2,2.5],[1,1,0]),2).satir[0].az,3);assert.equal(y(kazanc(L([1.5,2,2.5],[1,-1,1]),2).satir[0].az),y(1.5+3.75+2.5))});
test('yaklaşık oran iki haneli ve denk orandan düşük',()=>{assert.equal(yakOran(.5),1.88);assert.equal(yakOran(.99),1.01)})}
