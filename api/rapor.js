// GÜNLÜK SİSTEM RAPORU. Her gün 09.00'da (TR, 06:00 UTC) servisin dakikalık zamanlayıcısından çalışır; ayrı bir zamanlı iş yoktur.
// Sayfaları gerçekten açıp süreye bakar, sayaçları ve rapor-veri.json'ı okur. Olmayan bilgi "Veri yok" yazılır, tahmin edilmez.
export const BASLANGIC='2026-12-30';
const S='https://matchxray.app',GUN=864e5,gk=t=>new Date(t+108e5).toISOString().slice(0,10),VY='Veri yok',yz=x=>x==null?VY:'%'+String(x).replace('.',','),fark=(a,b)=>a==null||b==null?VY:`${b} → ${a}${b?` (${a>=b?'+':''}${Math.round(100*(a-b)/b)}%)`:''}`;
const ac=async(y,o={})=>{const t=Date.now();try{const r=await fetch(y.startsWith('http')?y:S+y,{headers:{'user-agent':'MatchXray-rapor'},signal:AbortSignal.timeout(15e3),cf:{cacheTtl:0}}),ms=Date.now()-t;let g=null;if(o.g)g=await r[o.g]();else await r.body?.cancel();return{k:r.status,ms,g}}catch(e){return{k:0,ms:Date.now()-t,g:null}}};
export async function topla(D,now=Date.now()){ // D: {sayi(),olcum(),canli(),sohbet()}
  const dun=gk(now-GUN),G=[['Ana sayfa','/'],['Bugünkü tahminler','/bugunku-mac-tahminleri/'],['Karne','/karne/'],['Canlı skor','/canli-skor/'],['Maç verisi','/veri.js'],['İngilizce','/en/'],['Almanca','/de/'],['İspanyolca','/es/'],['Fransızca','/fr/'],['Portekizce','/pt/'],['Site haritası','/sitemap.xml'],['Dil haritası','/sitemap-diller.xml'],['robots.txt','/robots.txt']];
  const guv=f=>f().catch(()=>null),[P,rv,git,sy,ol,cn,so,og]=await Promise.all([Promise.all(G.map(([,y])=>ac(y))),ac('/rapor-veri.json',{g:'json'}),Promise.all(['veri','kanal','saglik','zincir'].map(w=>ac(`https://api.github.com/repos/arda2626/matchxray/actions/workflows/${w}.yml/runs?status=completed&per_page=5`,{g:'json'})))/* yalnız son beş iş: servis işlemci sınırı küçük */,guv(D.sayi),guv(D.olcum),guv(D.canli),guv(D.sohbet),ac('/ogrenme.json',{g:'json'})]);
  // bir maç sayfası gerçekten açılıyor mu
  const R=rv.k===200?rv.g:null,mc=await ac('/m/'),K={};for(const q of sy?.gun||[])if(q.g===dun)K[q.k]=q.n;
  const W=i=>{const q=git[i];if(q?.k!==200)return null;const l=(q.g.workflow_runs||[]).filter(r=>!['skipped','cancelled'].includes(r.conclusion));return l.length?{n:l.length,h:l.filter(r=>r.conclusion==='failure').length,son:l[0].conclusion,z:l[0].updated_at}:null};
  const Ö=og.k===200?og.g:null;return{g:dun,z:now,og:Ö&&{t:Ö.toplam,r:Object.fromEntries(Object.entries(Ö.risk).map(([k,v])=>[k,[v.tuttu,v.sonuc]])),h:Ö.hata.slice(0,3),o:Ö.oneri.map(o=>[o.ad,o.durum]),a:Ö.aktif},sayfa:G.map(([a],i)=>[a,P[i].k,P[i].ms]),mac:mc.k,veri:R?.veri||null,yas:R?.veri?Math.round((now-new Date(R.veri))/36e5*10)/10:null,rv:R,k:sy&&!sy.hata?K:null,bildirim:sy?.telefon??null,ol,canli:cn,sohbet:so,is:{veri:W(0),kanal:W(1),saglik:W(2),zincir:W(3)}}}
export function metin(r,eski={}){const k=r.k,s=n=>k?String(k[n]||0):VY,R=r.rv,T=R?.dun,boz=r.sayfa.filter(x=>x[1]!==200),ms=r.sayfa.filter(x=>x[1]===200).map(x=>x[2]).sort((a,b)=>a-b),ort=ms[ms.length>>1],yaz=w=>w?(w.son==='success'?'çalışıyor':'son iş hatalı')+(w.h?`, ${w.n} işte ${w.h} hata`:''):VY,O=[],okT=r.ol?Math.round(Object.values(r.ol).reduce((a,x)=>a+(x?.gok||0),0)/5e4):null,yzT=r.ol?Math.round(Object.values(r.ol).reduce((a,x)=>a+(x?.gyz||0),0)/1e3):null,
    v=n=>{if(!k)return VY;const a=['i','o','k'].map(q=>k[`v_${n}_${q}`]||0),t=a[0]+a[1]+a[2];return t<5?`${VY} (${t} ölçüm)`:`%${Math.round(100*a[0]/t)} iyi (${t} ölçüm)`},gun=Math.round((Date.parse(r.g)-Date.parse(BASLANGIC))/GUN)+1;
  if(boz.length||r.mac!==200)O.push('Açılmayan sayfa: '+[...boz.map(x=>x[0]),...(r.mac!==200?['Maç sayfaları']:[])].join(', '));if(r.yas==null||r.yas>7)O.push(r.yas==null?'Veri tarihi okunamadı':`Maç verisi ${String(r.yas).replace('.',',')} saat önceden kalma`);if(okT>=70||yzT>=70)O.push(`Ücretsiz sunucu hakkı azalıyor (okuma %${okT}, yazma %${yzT})`);for(const[a,w]of[['Veri işi',r.is.veri],['Telegram paylaşımı',r.is.kanal],['Site denetimi',r.is.saglik],['Seri işi',r.is.zincir]])if(w?.son==='failure')O.push(a+' son çalışmada hata verdi');if(r.sohbet?.hata>20)O.push('Sohbette hata sayısı yüksek');
  const t=T&&T.n?`${T.n} tahmin: ${T.tuttu} tuttu, ${T.tutmadi} tutmadı, ${T.iptal} iptal, ${T.bekleyen} bekliyor`:T?'Dün sonuçlanan tahmin yok':VY,A=R?.ay;
  return`MATCHXRAY – GÜNLÜK SİSTEM RAPORU
${r.g}${gun>0&&gun<=30?` (gözlem ${gun}. gün)`:''}

1. Site: ${boz.length||r.mac!==200?'sorun var':'açık'} (${r.sayfa.length-boz.length}/${r.sayfa.length} sayfa)
2. Genel sağlık: ${O.length?O.length+' sorun':'iyi'}, veri ${r.yas==null?VY:String(r.yas).replace('.',',')+' saatlik'}
3. Servis: ${r.canli?`canlı skor cevap veriyor (${r.canli.ms} ms)`:'canlı skor cevap vermedi'}, günlük hak okuma ${yz(okT)}, yazma ${yz(yzT)}
4. Yapay zekâ: sitenin ajanları yapay zekâ çağırmaz, maliyet 0
5. Çeviri: ${R?`${R.ceviri.metin} metin kayıtlı, dil sayfası ${Object.values(R.dil).reduce((a,x)=>a+x,0)}`:VY}
6. Telegram: ${yaz(r.is.kanal)}
7. Kullanıcı: ${s('s')}
8. Yeni: ${s('n')}
9. Geri dönen: ${k?Math.max(0,(k.s||0)-(k.n||0)):VY}
10. Aramadan gelen yeni kullanıcı: ${s('r_g')}
11. Ülkeler: ${VY} (Google Analytics bağlantısı yok)
12. Diller: ${k?['tr','en','de','es','fr','pt','it','ar'].map(d=>[d,k['d_'+d]||0]).filter(x=>x[1]).map(x=>x.join(' ')).join(', ')||'kayıt yok':VY}
13. Google gösterim ve tıklama: ${VY} (Search Console bağlantısı yok)
14. İndeksleme: ${VY} (Search Console bağlantısı yok)
15. Tahminler: ${t}${A?.yuzde!=null?`. 30 gün: ${yz(A.yuzde)} (beklenen ${yz(A.beklenen)}, ${A.tuttu+A.tutmadi} sonuç)`:''}. ROI: ${A?.roi==null?`${VY} (oranı kayıtlı ${A?.roiN??0} sonuç, en az 30 gerekir)`:yz(A.roi)}${R?.canli?`. Canlı: ${R.canli.ana.tuttu}/${R.canli.ana.n}`:''}
${r.og?`   Öğrenme (sürüm ${r.og.a}): ${r.og.t.sonuc?`${r.og.t.tuttu}/${r.og.t.sonuc} tuttu; `+['orta','guvenli','riskli'].map(k=>`${{orta:'orta',guvenli:'güvenli',riskli:'riskli'}[k]} ${r.og.r[k]?r.og.r[k].join('/'):'0'}`).join(', '):'henüz sonuç yok'}. ${r.og.o.map(x=>x[0]+': '+x[1]).join('; ')}\n`:''}16. Bölümler: Bugün ${s('m_bug')}, Canlı ${s('m_cnl')}, Benzer ${s('m_bnz')}, Laboratuvar ${s('m_lab')}, Merkezim ${s('m_ben')}, hata ${s('m_hata')}. Sohbet: ${r.sohbet?`${r.sohbet.mesaj} mesaj, ${r.sohbet.aktif} kişi`:VY}
17. Hız: sayfa cevabı ${ort??VY} ms. Büyük içerik ${v('lcp')}, dokunma ${v('inp')}, kayma ${v('cls')}, ilk çizim ${v('fcp')}, sunucu ${v('ttfb')}
18. Sorunlar: ${O.length?O.map(x=>'\n• '+x).join(''):'yok'}`}
// 7, 15 ve 30 günlük karşılaştırma: iki eşit dönemin toplamları
export function karsilastir(L,gun,ad){const a=L.slice(0,gun),b=L.slice(gun,2*gun);const T=(l,n)=>{const x=l.filter(r=>r.k);return x.length?x.reduce((q,r)=>q+(r.k[n]||0),0):null},f=n=>fark(T(a,n),b.length?T(b,n):null),son=a[0]?.rv,ilk=a.at(-1)?.rv,kes=a.filter(r=>r.sayfa.some(x=>x[1]!==200)).length;
  return`MATCHXRAY – ${ad}
Son ${a.length} gün${b.length?`, önceki ${b.length} günle karşılaştırma`:' (önceki dönemin kaydı yok)'}

Kullanıcı: ${b.length?f('s'):T(a,'s')??VY}
Yeni: ${b.length?f('n'):T(a,'n')??VY}
Aramadan yeni gelen: ${b.length?f('r_g'):T(a,'r_g')??VY}
Diller: ${['tr','en','de','es','fr','pt'].map(d=>[d,T(a,'d_'+d)]).filter(x=>x[1]).map(x=>x.join(' ')).join(', ')||VY}
Bölümler: ${[['Bugün','m_bug'],['Canlı','m_cnl'],['Benzer','m_bnz'],['Laboratuvar','m_lab'],['Merkezim','m_ben']].map(([x,n])=>x+' '+(T(a,n)??VY)).join(', ')}
Tahmin başarısı (30 gün): ${yz(ilk?.ay?.yuzde)} → ${yz(son?.ay?.yuzde)}
Son 7 gün tahmin: ${son?.hafta?`${son.hafta.tuttu} tuttu, ${son.hafta.tutmadi} tutmadı`:VY}
Öğrenme önerileri: ${a[0]?.og?a[0].og.o.map(x=>x[0]+': '+x[1]).join('; ')||'yok':VY}
En sık hata nedenleri: ${a[0]?.og?.h?.length?a[0].og.h.map(x=>x[0]+' '+x[1]).join(', '):VY}
Dil sayfası: ${son?Object.values(son.dil).reduce((q,x)=>q+x,0):VY}
Sayfa sorunu olan gün: ${kes}
Yapay zekâ maliyeti: 0
Ülkeler, Google gösterimi ve indeksleme: ${VY}`}
export const donem=g=>{const n=Math.round((Date.parse(g)-Date.parse(BASLANGIC))/GUN)+1,o=[];if(n>0&&n%7===0)o.push([7,'HAFTALIK RAPOR']);if(n===15)o.push([15,'15. GÜN ARA DEĞERLENDİRME']);if(n===30)o.push([30,'30. GÜN DEĞERLENDİRMESİ']);return o};
