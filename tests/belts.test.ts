import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bjjBelts,beltPreset,beltName,beltOptions,beltPaint,isBjj,degreeText} from '../src/lib/belts.ts';
test('belt catalogue uses one identity across languages and explicit custom values without guessing typos',()=>{
 for(const word of ['Blanco','branco','White',' branca '])assert.equal(beltPreset(word)?.key,'white');
 assert.equal(beltPreset('balnco'),undefined);assert.equal(beltName('white','pt'),'Branco');
 assert.equal(beltName('Nível da academia','es'),'Nível da academia');assert.equal(beltPaint('Custom','#ca4099'),'#ca4099');assert.equal(beltPaint('Custom','url(x)'),'#98a3b5');
 for(const belt of bjjBelts){for(const word of belt.aliases)assert.equal(beltPreset(word)?.key,belt.key);for(const lang of ['es','en','pt'] as const)assert.ok(belt[lang]);}
 assert.equal(bjjBelts.length,20);assert.equal(bjjBelts.filter(b=>b.group==='kids').length,12);
 assert.equal(beltPreset('cinza / branco')?.key,'grey-white');assert.equal(beltPreset('grey')?.max,11);
 for(const key of ['white','blue','purple','brown'])assert.equal(beltPreset(key)?.max,4);
 assert.equal(beltPreset('black')?.max,6);assert.equal(beltPreset('red-black')?.min,7);assert.equal(beltPreset('red-white')?.min,8);assert.equal(beltPreset('red')?.min,9);
 assert.ok(isBjj('Jiu-jitsu brasileiro'));assert.ok(!isBjj('Japanese jiu-jitsu'));assert.equal(beltOptions('Judo').find(b=>b.key==='white')?.max,20);
 assert.deepEqual(beltOptions('Grappling'),[]);assert.deepEqual(beltOptions('No-Gi'),[]);
 assert.equal(degreeText(1,'es'),'1 grado');assert.equal(degreeText(1,'pt'),'1 grau');
});
