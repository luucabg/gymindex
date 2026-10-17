import {test} from 'node:test';
import assert from 'node:assert/strict';
import {academyHref} from '../src/lib/academy-view.ts';
test('academy view follows internal links, leaves explicit and foreign destinations unchanged',()=>{
 const path='/es/app/o/atlas/students';
 assert.equal(academyHref('/es/app/o/atlas/classes#new',path,'cork'),'/es/app/o/atlas/classes?location=cork#new');
 assert.equal(academyHref('?page=2',path,'cork'),path+'?page=2&location=cork');
 for(const href of ['#billing','/es/app/o/other','/es/app/o/atlas-two','/es/platform','https://other.test/','/es/app/o/atlas?location=','/es/app/o/atlas?location=mislata'])assert.equal(academyHref(href,path,'cork'),href);
 assert.equal(academyHref('/es/app/o/atlas',path,null),'/es/app/o/atlas');
});
