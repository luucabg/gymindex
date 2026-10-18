import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bjjBelts,beltPreset,beltName,beltOptions,beltCategoryKey,bjjBlackGrade,beltPaint,isBjj,degreeText,nextBjjRank} from '../src/lib/belts.ts';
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

test('BJJ senior colours share the Black category while retaining their precise rank',()=>{
 const options=beltOptions('BJJ');assert.equal(options.filter(b=>b.key==='black').length,1);assert.equal(options.find(b=>b.key==='black')?.max,10);assert.equal(options.some(b=>b.group==='senior'),false);
 for(const [degree,value]of [[0,'Black'],[6,'Black'],[7,'Red / Black'],[8,'Red / White'],[9,'Red'],[10,'Red']] as const){assert.equal(bjjBlackGrade(degree),value);assert.equal(beltCategoryKey(value,'BJJ'),'black');}
 assert.equal(beltCategoryKey('Rojo','Judo'),'red');assert.equal(beltCategoryKey('Custom','BJJ'),undefined);assert.equal(beltName('Red / Black','es'),'Negro / Rojo');
});

test('BJJ promotion follows explicit stripes and senior colours, ending at honorary tenth degree',()=>{
 for(const grade of ['white','Blue','Morado','marrom']){
  for(let i=0;i<4;i++)assert.equal(nextBjjRank(grade,i)?.degrees,i+1);
  assert.equal(nextBjjRank(grade,4)?.degrees,0);
  assert.equal(nextBjjRank(grade,5),null);
 }
 assert.deepEqual(nextBjjRank('branco',4),{grade:'Blue',degrees:0});
 assert.deepEqual(nextBjjRank('Black',5),{grade:'Black',degrees:6});
 assert.deepEqual(nextBjjRank('negro',6),{grade:'Red / Black',degrees:7});
 assert.deepEqual(nextBjjRank('Red / Black',7),{grade:'Red / White',degrees:8});
 assert.deepEqual(nextBjjRank('Red / White',8),{grade:'Red',degrees:9});
 assert.deepEqual(nextBjjRank('Red',9),{grade:'Red',degrees:10});
 for(const [g,d] of [['Red',10],['Grey',2],['Custom',0],['',0],['White',-1],['White',1.5]] as const)assert.equal(nextBjjRank(g,d),null);
 assert.equal(beltPreset('red')?.max,10);assert.equal(isBjj('BJJ Gi'),true);
});
