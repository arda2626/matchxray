// İPTAL EDİLEN GOL (kullanıcı isteği, 31 Aralık 2026): kaynağın olay listesinde kalan ama skorda olmayan golleri bulur. Test: iptal.test.mjs
// G: [[dakika, taraf]...], s: skor, dk: maçın dakikası (bittiyse 999), V: VAR iptalleri [[dakika, taraf]...]. Dönen: iptal edilen sıra numaraları
// Skor golden birkaç saniye sonra gelebilir: VAR kararı yoksa gol iki dakikalık olmadan iptal sayılmaz. Hangi golün iptal olduğu belirsizse hiçbiri işaretlenmez
window.IPT=(G,s,dk,V=[])=>{if(!s||s.some(x=>!Number.isFinite(+x)))return[];let f=G.length-(+s[0]+ +s[1]);if(f<=0)return[];const o=[],yk=g=>V.some(v=>v[1]===g[1]&&Math.abs(v[0]-g[0])<4);
  for(const i of[0,1]){let n=G.filter(g=>g[1]===i).length-s[i];if(n<=0||f<=0)continue;const L=G.map((g,k)=>[g,k]).filter(x=>x[0][1]===i),v=L.filter(x=>yk(x[0]));
    const a=v.length&&v.length<=n?v:n===L.length?L.filter(x=>dk-x[0][0]>1):[];for(const x of a.slice(0,f)){o.push(x[1]);f--}}return o};
