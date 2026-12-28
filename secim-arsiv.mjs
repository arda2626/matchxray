// Historical selection guard: compare supported football markets with matches
// having a similar de-vigged 1X2 odds profile. It never changes model probabilities.
const SUPPORTED = new Set(['0','2','d0','d2','ust','a2','kg']);

function fairProb(odds) {
  if (!Array.isArray(odds) || odds.length !== 3 || odds.some(x => !(Number.isFinite(+x) && +x > 1 && +x < 200))) return null;
  const p = odds.map(x => 1 / +x);
  const sum = p.reduce((a,b)=>a+b,0);
  if (!(sum > .97 && sum < 1.6)) return null;
  let lo=.7, hi=3, k=1;
  for(let i=0;i<40;i++){
    k=(lo+hi)/2;
    if(p.reduce((s,v)=>s+v**k,0)>1)lo=k;else hi=k;
  }
  const q=p.map(v=>v**k), z=q.reduce((a,b)=>a+b,0);
  return q.map(v=>v/z);
}
function wilsonUpper(wins,n,z=1.96){
  if(!n)return 1;
  const p=wins/n,z2=z*z,den=1+z2/n;
  return (p+z2/(2*n)+z*Math.sqrt((p*(1-p)+z2/(4*n))/n))/den;
}

// Returns null when this market/profile cannot be evaluated or the archive sample is too small.
export function arsivKontrol(moneyline, market, marketOdds, archive, {minN=400,maxRadius=5}={}) {
  if(!SUPPORTED.has(String(market)) || !(Number.isFinite(+marketOdds) && +marketOdds>1) || !archive?.hep) return null;
  const p=fairProb(moneyline);
  if(!p)return null;
  const home=Math.round(p[0]*100), away=Math.round(p[2]*100);
  let total=Array(6).fill(0),radius=0;
  for(let r=1;r<=maxRadius;r++){
    total=Array(6).fill(0);
    for(const key of Object.keys(archive.hep)){
      const [h,a]=key.split(',').map(Number);
      if(Math.abs(h-home)<=r && Math.abs(a-away)<=r && Math.abs(h-home+a-away)<=r*1.5){
        const row=archive.hep[key];
        for(let i=0;i<6;i++)total[i]+=(Number(row?.[i])||0);
      }
    }
    radius=r;
    if(total[0]>=minN)break;
  }
  const n=total[0];
  if(n<minN)return {applied:false,reason:'insufficient-sample',n,radius};
  let wins;
  if(market==='0')wins=total[1];
  else if(market==='2')wins=total[3];
  else if(market==='d0')wins=total[1]+total[2];
  else if(market==='d2')wins=total[2]+total[3];
  else if(market==='ust')wins=total[4];
  else if(market==='a2')wins=n-total[4];
  else wins=total[5];
  const rate=wins/n, upper=wilsonUpper(wins,n), breakEven=1/+marketOdds;
  // Reject only when even the 95% upper confidence bound is below break-even.
  const reject=upper < breakEven;
  return {applied:true,reject,n,radius,wins,rate:+rate.toFixed(4),upper:+upper.toFixed(4),breakEven:+breakEven.toFixed(4)};
}
