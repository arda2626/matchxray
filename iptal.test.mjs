import test from'node:test';import assert from'node:assert/strict';import{readFileSync}from'node:fs';const w={};new Function('window',readFileSync('iptal.js','utf8'))(w);const I=w.IPT;
test('skor 0-0, listede eski gol: iptal',()=>assert.deepEqual(I([[11,0]],[0,0],17),[0]));
test('skor golü daha yazmadı: iptal sayılmaz',()=>assert.deepEqual(I([[17,0]],[0,0],17),[]));
test('VAR iptali varsa beklenmez',()=>assert.deepEqual(I([[17,0]],[0,0],17,[[18,0]]),[0]));
test('skoru tutan goller silinmez',()=>assert.deepEqual(I([[10,0],[20,1]],[1,1],60),[]));
test('iki golden VAR kararı olan iptal',()=>assert.deepEqual(I([[10,0],[30,0]],[1,0],60,[[31,0]]),[1]));
test('hangisi olduğu belirsizse işaretlenmez',()=>assert.deepEqual(I([[10,0],[30,0]],[1,0],60),[]));
test('kendi kalesine gol öbür tarafa yazılmış: iptal değil',()=>assert.deepEqual(I([[10,0]],[0,1],60),[]));
test('skor yoksa karar yok',()=>assert.deepEqual(I([[10,0]],null,60),[]));
