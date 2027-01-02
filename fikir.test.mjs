import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const w={};new Function('window','document',readFileSync(new URL('./fikir.js',import.meta.url),'utf8'))(w,undefined);const{cekis,soz,seviye}=w.FKR;
test('çekişme: yakın ve geç maç önde, maç başında hesap yok',()=>{assert.equal(cekis([34,33,33],5,90),0);assert.ok(cekis([34,33,33],85,90)>cekis([34,33,33],40,90));assert.ok(cekis([45,10,45],80,90)>cekis([90,8,2],80,90));assert.ok(cekis([97,2,1],88,90)<.6);assert.equal(cekis(null,80,90),0)});
test('dediğimiz ve olan: yalnız sonuçlananlar sayılır',()=>{assert.deepEqual(soz([{p:.72,s:1},{p:.78,s:0},{p:.75,s:-1},{p:.4,s:1}]),[['%70-80',2,75,50]])});
test('seviye sonuç sayısına göredir',()=>{assert.equal(seviye(0).i,0);assert.equal(seviye(20).ad,'Analist');assert.equal(seviye(60).w,20);assert.equal(seviye(500).son,null)});
