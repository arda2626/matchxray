// TEK SKOR (kullanıcı isteği, 2 Ocak 2027): canlı saha, çeyrek tablosu ve skor sütunu aynı sayıyı yazar. Testi denk.test.mjs
// o: bölüm skorları [[ev, dep]], s: şu anki skor, q: oynanan bölüm (bilinmiyorsa 0). Hangisi ilerideyse o geçer; fark oynanan bölüme yazılır
(()=>{const DENK=(o,s,q=0)=>{o=o.map(x=>x.map(Number));if(!s)return{o,s};s=s.map(Number);const t=[0,1].map(i=>o.reduce((a,x)=>a+x[i],0)),T=t[0]+t[1],S=s[0]+s[1];if(!o.length||T===S&&t[0]===s[0])return{o,s};
  if(T>S)return{o,s:t};const y=o.map(x=>[...x]);if(q===y.length+1)y.push([0,0]);const son=y.at(-1),k=[0,1].map(i=>son[i]+s[i]-t[i]);
  /* büyük fark eksik bölüm demektir, hücre uydurulmaz */if(S-T>12||k[0]<0||k[1]<0)return{o,s};y[y.length-1]=k;return{o:y,s}},
  // SERBEST ATIŞ: L sıralı olaylar. no: kaçıncı atış, kac: kaç atış (kaynak vermiyorsa 0), isa: bu sırada girenler
  ATIS=(L,i)=>{const p=L[i];if(!p?.sa)return null;const ay=x=>x?.sa&&x.ev===p.ev&&x.kim===p.kim&&x.q===p.q&&x.z===p.z;let isa=p.gir?1:0,sira=1;for(let j=i-1,g=0;j>=0&&g<6;j--,g++){const x=L[j];if(!ay(x))continue;if(p.no&&x.no&&x.no>=p.no)break;if(p.no&&x.no&&x.kac!==p.kac)break;sira++;if(x.gir)isa++}return{no:p.no||sira,kac:p.kac||0,isa}},
  ATISY=(a,gir)=>{const ad=a.kac===1?'Serbest atış':a.no+'. serbest atış';return{on:ad,son:`${ad} ${gir?'girdi':'kaçtı'}`,top:a.no===a.kac&&a.kac>1?`${a.isa}/${a.kac} isabet`:''}};
if(typeof module!=='undefined')module.exports={DENK,ATIS,ATISY};if(typeof window!=='undefined')Object.assign(window,{DENK,ATIS,ATISY})})();
