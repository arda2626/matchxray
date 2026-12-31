// KADIN TAKIMLARI (kullanıcı isteği, 31 Aralık 2026): aynı kulübün erkek ve kadın takımı karışmasın diye ada " (K)" eklenir. Yalnız ekranda; veri dosyaları ve hesap değişmez
(()=>{const KD=/Kad[ıi]n/,VAR=/ \(K\)$|\bKad[ıi]n|\bWomen\b|\bLadies\b/,W=new Set,isa=s=>VAR.test(s)?s:s.trim()+' (K)';
window.KADIN={
  // takım adları (app.js, bütün kaynaklar birleşince bir kez). Teniste ad kişinindir, değişmez
  takim(V){const ten=new Set(V.SP?.ten?.[1]||[]);for(const[k,a]of Object.entries(V.LG))if(KD.test(a)&&!ten.has(k))W.add(k);const g=new Set;for(const m of[...V.M,...V.AZ||[]])if(W.has(m[1]))for(const t of[m[2],m[3]])if(V.T[t]&&!g.has(t)){g.add(t);V.T[t]=[isa(V.T[t][0]),...V.T[t].slice(1)]}},
  // kayıt dosyalarında hazır yazılmış adlar ("Melbourne City kazanır")
  duz(j){const gez=(o,N)=>{if(!o||typeof o!=='object')return;if(!Array.isArray(o)&&typeof o.id==='string'&&typeof o.h==='string'&&typeof o.a==='string'){const l=o.lig||o.lg||'';N=(W.has(o.id.split('-')[0])||KD.test(l))&&/[a-z ]/.test(o.h.slice(1))?[o.h,o.a].filter(x=>!VAR.test(x)).sort((a,b)=>b.length-a.length):null}
    for(const k in o){const v=o[k];if(typeof v!=='string'){gez(v,N);continue}if(!N||k==='n'||k==='not')continue;for(const a of N){if(v===a){o[k]=isa(a);break}if(v.startsWith(a+' ')){o[k]=isa(a)+' '+v.slice(a.length+1).trimStart();break}}}};try{gez(j)}catch(e){}return j}}})();
