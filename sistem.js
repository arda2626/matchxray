// SİSTEM TAHMİNLERİ hesabı: havuzdan (kupon.json SYS, sistem-havuzu.mjs) en fazla iki hazır sistem kurar. Ekran app.js'te (sistemD). Testler: sistem.test.mjs
// Yüzdeler model olasılığıdır, bahis oranı değildir. Kombinasyonlar burada sayılır, ekranda yalnız sonucu görünür.
(g=>{const ALT=.08,ENCOK=4,
  // k elemanlı bütün kombinasyonlar
  kombin=(a,k)=>{const o=[],y=(i,c)=>{if(c.length===k){o.push([...c]);return}for(let n=i;n<=a.length-(k-c.length);n++){c.push(a[n]);y(n+1,c);c.pop()}};if(k>0&&k<=a.length)y(0,[]);return o},
  // bağımsız seçimlerden en az k tanesinin tutma olasılığı
  enAz=(p,k)=>{let d=[1];for(const x of p){const n=Array(d.length+1).fill(0);d.forEach((v,j)=>{n[j]+=v*(1-x);n[j+1]+=v*x});d=n}return Math.min(1,d.slice(k).reduce((a,b)=>a+b,0))},
  // havuzdan güçlü adaylar: açık maç, geçerli olasılık, maç başına ve takım başına tek seçim (aynı maçın iki tahmini birbirine bağlıdır)
  sec=(havuz,{uygun=()=>true,takim=()=>[],alt=ALT,encok=ENCOK}={})=>{const mac=new Set,tk=new Set,o=[];for(const x of(Array.isArray(havuz)?havuz:[]).filter(x=>x&&x.id&&Number.isFinite(x.p)&&x.p>=alt&&x.p<1&&uygun(x)).sort((a,b)=>b.p-a.p||String(a.id).localeCompare(String(b.id)))){const t=takim(x)||[];if(mac.has(x.id)||t.some(k=>tk.has(k)))continue;mac.add(x.id);t.forEach(k=>tk.add(k));o.push(x);if(o.length>=encok)break}return o},
  bir=(l,k)=>({k,n:l.length,l,kolon:kombin(l.map((_,i)=>i),k).map(i=>({i,p:i.reduce((v,j)=>v*l[j].p,1)})),p:enAz(l.map(x=>x.p),k)}),
  // 3 seçimle 2/3 (3 kolon), 4 seçimle ayrıca 3/4 (4 kolon). Azsa hiç sistem yok
  kur=a=>a.length<3?[]:[bir(a.slice(0,3),2),...(a.length>3?[bir(a.slice(0,4),3)]:[])];
g.SISTEM={ALT,kombin,enAz,sec,kur,bir}})(typeof window==='undefined'?globalThis:window);
