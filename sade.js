// SADE DİL: tahmin adlarını günlük Türkçeye çevirir (2,5 gol üstü → En az 3 gol olur). Yalnız ekranda kullanılır; kayıt, kod ve paylaşım metni değişmez. Tanımadığı adı aynen bırakır (sade.test.mjs)
(g=>{const tam=x=>Math.floor(+x.replace(',','.')),
  R=[[/^(?:Maç toplam )?(\d+),5 gol üstü?$/,m=>`En az ${+m[1]+1} gol olur`,'gol'],[/^(?:Maç toplam )?(\d+),5 gol altı?$/,m=>m[1]==='0'?'Gol olmaz':`En fazla ${m[1]} gol olur`,'gol'],
    [/^(?:Toplam |Maç toplam )?(\d+),5(?: sayı)? üstü?$/,m=>`En az ${+m[1]+1} sayı olur`,'sayi'],[/^(?:Toplam |Maç toplam )?(\d+),5(?: sayı)? altı?$/,m=>`En fazla ${m[1]} sayı olur`,'sayi'],
    [/^(?:KG Var.*gol atar\)|KG Var|Karşılıklı gol var)$/,()=>'İki takım da gol atar','kg'],[/^(?:KG Yok.*\)|KG Yok|Karşılıklı gol yok)$/,()=>'Takımlardan en az biri gol atamaz','kg'],
    [/^(.+) (?:yenilmez|kaybetmez)$/,m=>`${m[1]} kaybetmez`,'cs'],[/^Beraberlik olmaz$/,()=>'Maç berabere bitmez','cs'],
    [/^(.+?) ([+\-−])(\d+),5(?: handikap)?$/,m=>{const n=+m[3];return m[2]==='+'?n?`${m[1]} kaybetse bile fark en fazla ${n} olur`:`${m[1]} kaybetmez`:n?`${m[1]} en az ${n+1} farkla kazanır`:`${m[1]} kazanır`},'hand'],
    [/ korner/,0,'korner'],[/ kart/,0,'kart'],[/sayı (?:üstü|altı)$/,0,'sayi'],[/gol (?:üstü|altı)$/,0,'gol'],[/^(.+) kazanır$/,0,'ms'],[/^Berabere/,0,'ms']],
  bul=s=>{s=String(s??'').trim();for(const[r,f,t]of R){const m=r.exec(s);if(m&&!/ ve |,.*,/.test(f?m[1]||'':''))return{ad:f?f(m):s,t,ham:s}}return{ad:s,t:'',ham:s}};
g.SADE=s=>bul(s).ad;g.SADET=bul})(globalThis);
