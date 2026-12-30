// Gemini anahtarını sınar ve tek maçlık gizli deneme tahmini alır. Yalnız elle çalışır, hiçbir dosyaya yazmaz, siteye dokunmaz.
import{readFileSync,existsSync}from'node:fs';import{oku}from'../hesap.mjs';
const K=(process.env.GEMINI_API_KEY||'').trim(),MAC=process.env.MAC||'AVLLFC',T='https://generativelanguage.googleapis.com/v1beta/';
export function paket(V,D,S,id){const m=V.M.find(x=>x[0]===id);if(!m)throw Error('maç yok: '+id);if(+new Date(m[4])<=Date.now())throw Error('maç başlamış, tahmin alınmaz');
  const ad=k=>V.T[k]?.[0]||k,tk=k=>{const t=V.T[k],g=V.G[k],f=D.S?.[k];return{takim:t[0],lig_sirasi:t[1],puan:t[2],galibiyet:t[3],beraberlik:t[4],maglubiyet:t[5],oynanan_atilan_yenilen:g||null,
    son_maclar:(f?.r||[]).map(r=>`${r[0]} ${r[3]?'ev':'dep'} ${ad(r[2])} ${r[4]}-${r[5]}`),eksikler:S?.[k]?.map(x=>x.slice(0,2).join(': '))??'bilgi yok'}};
  return{lig:[V.LG[m[1]]].flat()[0]||m[1],baslama:m[4],ev:tk(m[2]),deplasman:tk(m[3])}}
const sa=existsSync('saha.js')?(()=>{try{const s=readFileSync('saha.js','utf8');return JSON.parse(s.slice(s.indexOf('{'),s.lastIndexOf('}')+1)).S}catch{return null}})():null;
const p=paket(oku(),JSON.parse(readFileSync('takim.json')),sa,MAC);
if(process.env.KURU){console.log(JSON.stringify(p,null,1));process.exit(0)}
if(!K)throw Error('anahtar yok');
const H={'x-goog-api-key':K,'content-type':'application/json'},gizle=s=>String(s).split(K).join('<gizli>');
const l=await fetch(T+'models?pageSize=200',{headers:H}),lj=await l.json();console.log('MODEL LİSTESİ http',l.status);
if(!l.ok){console.log(gizle(JSON.stringify(lj.error||lj)).slice(0,600));process.exit(1)}
const ad=lj.models.filter(m=>m.supportedGenerationMethods?.includes('generateContent')).map(m=>m.name.replace('models/',''));console.log('METİN MODELLERİ',ad.join(', '));
const sr=x=>+(x.match(/gemini-(\d+(?:\.\d+)?)/)?.[1]||0),A=ad.filter(x=>/^gemini-[\d.]+-flash(-lite)?$/.test(x)).sort((a,b)=>sr(b)-sr(a)||a.length-b.length);A.splice(0,99,...A.filter(x=>!/lite/.test(x)).slice(0,3),...A.filter(x=>/lite/.test(x)).slice(0,2));console.log('DENENECEK',A.join(', '));
const N={type:'NUMBER'},Y={type:'STRING'},L={type:'ARRAY',items:Y},sema={type:'OBJECT',properties:{ev:N,beraberlik:N,deplasman:N,ust_2_5:N,kg_var:N,beklenen_gol_ev:N,beklenen_gol_dep:N,ana_tahmin:Y,ana_tahmin_yuzde:N,senaryolar:L,riskler:L,eksik_veri:L,guven:{type:'STRING',enum:['düşük','orta','yüksek']}},required:['ev','beraberlik','deplasman','ust_2_5','kg_var','beklenen_gol_ev','beklenen_gol_dep','ana_tahmin','ana_tahmin_yuzde','senaryolar','riskler','eksik_veri','guven']};
const istek=`Bağımsız bir futbol analistisin. Aşağıdaki maç için KENDİ olasılıklarını üret. Yüzdeler 0-100 arası; ev+beraberlik+deplasman=100. Yalnız verilen veriyi kanıt say, sakatlık ya da haber uydurma, bilmediğini eksik_veri alanına yaz. Kesin dil kullanma. En çok 3 senaryo ve 3 risk, her biri tek kısa Türkçe cümle.\n`+JSON.stringify(p);
for(const m of A){const z=Date.now();let r,j;try{r=await fetch(T+`models/${m}:generateContent`,{method:'POST',headers:H,body:JSON.stringify({contents:[{parts:[{text:istek}]}],generationConfig:{responseMimeType:'application/json',responseSchema:sema,maxOutputTokens:8000}}),signal:AbortSignal.timeout(9e4)});j=await r.json()}catch(h){console.log('DENEME',m,'cevap gelmedi',h.name,Date.now()-z+'ms');continue}
  console.log('DENEME',m,'http',r.status,Date.now()-z+'ms');if(!r.ok){console.log(gizle(JSON.stringify(j.error||j)).slice(0,900));if([400,401,403].includes(r.status))break;continue}
  console.log('KULLANIM',JSON.stringify(j.usageMetadata));console.log('BİTİŞ',j.candidates?.[0]?.finishReason,'SÜRÜM',j.modelVersion);console.log('TAHMİN',MAC,new Date().toISOString(),(j.candidates?.[0]?.content?.parts||[]).filter(x=>!x.thought).map(x=>x.text).join(''));break}
