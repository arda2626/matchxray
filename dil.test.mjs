import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const K=JSON.parse(readFileSync('dil/kaynak.json','utf8')),D=process.env.DIL?process.env.DIL.split(','):['en','de','fr','es','pt','it','ar'],yer=s=>(s.match(/\{\d+\}/g)||[]).sort().join();
for(const d of D)test('çeviri tam ve yer tutucular aynı: '+d,()=>{const J=JSON.parse(readFileSync(`dil/${d}.json`,'utf8')),h=[];for(const k of K){if(typeof J[k]!=='string'||!J[k].trim())h.push('EKSİK '+k);else if(yer(J[k])!==yer(k))h.push('YER '+k+' => '+J[k])}for(const k in J)if(!K.includes(k))h.push('FAZLA '+k);assert.deepEqual(h.slice(0,20),[],h.length+' sorun')});
