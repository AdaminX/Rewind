import test from 'node:test';import assert from 'node:assert/strict';import {parseCatalogue,filterCatalogue,options} from '../src/catalogue.mjs';
const rows=[{id:'a',title:'Synthetic Film',year:1995,kind:'movie',suppliers:['A','B'],genres:['Action']},{id:'b',title:'Synthetic Series',year:2004,kind:'tv',suppliers:['B']},{id:'c',title:'Synthetic Archive',year:1971,kind:'movie',suppliers:['A']}];
const wrap=titles=>({schema_version:1,titles});
test('retains complete input; filters are reversible',()=>{const data=parseCatalogue(wrap(rows));assert.equal(data.length,3);assert.equal(filterCatalogue(data,{decade:'1990',supplier:'B',genre:'Action'}).length,1);assert.equal(filterCatalogue(data,{kind:'tv'}).length,1);assert.equal(filterCatalogue(data,{decade:'other'}).length,1);assert.equal(filterCatalogue(data).length,3);assert.deepEqual(options(data,'suppliers'),['A','B']);});
test('duplicate and malformed identities rejected',()=>{assert.throws(()=>parseCatalogue(wrap([rows[0],rows[0]])));assert.throws(()=>parseCatalogue(wrap([{...rows[0],suppliers:[]}])));});
test('no unsafe artwork protocols or playback data',()=>{const [x]=parseCatalogue(wrap([{...rows[0],poster:'javascript:alert(1)',playable:true}]));assert.equal(x.poster,undefined);assert.equal(x.playable,undefined);});
test('empty catalogue is valid',()=>assert.deepEqual(parseCatalogue(wrap([])),[]));
