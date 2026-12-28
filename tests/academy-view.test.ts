import {test} from 'node:test';
import assert from 'node:assert/strict';
import {academyHref,studentListSearch,classListSearch} from '../src/lib/academy-view.ts';

test('returning to a class restores only the approved list context, including a search with accents',()=>{
 const saved=classListSearch({q:'Técnica & gi',location:'north',page:'2',view:'history',include_inactive:'1'});
 assert.equal(classListSearch(saved),'q=T%C3%A9cnica+%26+gi&location=north&page=2&view=history');
 assert.equal(classListSearch('list=other&view=new&include_inactive=1'),'');
});
test('academy view follows internal links, leaves explicit and foreign destinations unchanged',()=>{
 const path='/es/app/o/atlas/students';
 assert.equal(academyHref('/es/app/o/atlas/classes#new',path,'cork'),'/es/app/o/atlas/classes?location=cork#new');
 assert.equal(academyHref('?page=2',path,'cork'),path+'?page=2&location=cork');
 for(const href of ['#billing','/es/app/o/other','/es/app/o/atlas-two','/es/platform','https://other.test/','/es/app/o/atlas?location=','/es/app/o/atlas?location=mislata'])assert.equal(academyHref(href,path,'cork'),href);
 assert.equal(academyHref('/es/app/o/atlas',path,null),'/es/app/o/atlas');
});
test('student list context retains filters and page without accepting redirect destinations',()=>{
 assert.equal(studentListSearch({q:'Ana & José',status:'active',page:'2',location:undefined,next:'https://outside.test'}),'q=Ana+%26+Jos%C3%A9&status=active&page=2');
 assert.equal(studentListSearch('list=recursive&next=%2F%2Fevil&location=north&discipline=Judo&page=1'),'location=north&discipline=Judo&page=1');
 assert.equal(new URLSearchParams(studentListSearch({q:'a'.repeat(100)})).get('q')?.length,80);
 assert.equal(studentListSearch({q:'Ana',sort:'sports',direction:'desc',page:'2'}),'q=Ana&page=2&sort=sports&direction=desc');
 assert.equal(studentListSearch('sort=unsafe&direction=random&location=north'),'location=north');
});
