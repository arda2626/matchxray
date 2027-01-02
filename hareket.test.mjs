import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';
const w={};new Function('window','document',readFileSync(new URL('./hareket.js',import.meta.url),'utf8').replace("if(typeof document==='undefined')return;","window.HAREKET={fark};return;"))(w,undefined);const{fark}=w.HAREKET;
test('ilk görülen ve değişmeyen skor efekt vermez',()=>{assert.equal(fark(undefined,[1,0]),null);assert.equal(fark([1,0],null),null);assert.deepEqual(fark([1,0],['1','0']),[0,0])});
test('artan skor parlar, iptal edilen gol parlamaz',()=>{assert.deepEqual(fark([1,0],[1,1]),[0,1]);assert.deepEqual(fark([9,8],[10,8]),[1,0]);assert.deepEqual(fark([2,0],[1,0]),[-1,0])});
