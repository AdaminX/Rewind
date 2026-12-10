import test from 'node:test';import assert from 'node:assert/strict';import {parseCatalogue,filterCatalogue,options,sortCatalogue,catalogueStats,collectionRows} from '../src/catalogue.mjs';
const rows=[{id:'a',title:'Synthetic Film',year:1995,kind:'movie',suppliers:['A','B'],genres:['Action']},{id:'b',title:'Synthetic Series',year:2004,kind:'tv',suppliers:['B']},{id:'c',title:'Synthetic Archive',year:1971,kind:'movie',suppliers:['A']}];
const wrap=titles=>({schema_version:1,titles});
test('retains complete input; filters are reversible',()=>{const data=parseCatalogue(wrap(rows));assert.equal(data.length,3);assert.equal(filterCatalogue(data,{decade:'1990',supplier:'B',genre:'Action'}).length,1);assert.equal(filterCatalogue(data,{kind:'tv'}).length,1);assert.equal(filterCatalogue(data,{decade:'other'}).length,1);assert.equal(filterCatalogue(data).length,3);assert.deepEqual(options(data,'suppliers'),['A','B']);});
test('duplicate and malformed identities rejected',()=>{assert.throws(()=>parseCatalogue(wrap([rows[0],rows[0]])));assert.throws(()=>parseCatalogue(wrap([{...rows[0],suppliers:[]}])));});
test('no unsafe artwork protocols or playback data',()=>{const [x]=parseCatalogue(wrap([{...rows[0],poster:'javascript:alert(1)',playable:true}]));assert.equal(x.poster,undefined);assert.equal(x.playable,undefined);});
test('empty catalogue is valid',()=>assert.deepEqual(parseCatalogue(wrap([])),[]));

test('collections cover all titles, 90s and 2000s first',()=>{const data=parseCatalogue(wrap(rows));const rails=collectionRows(data);assert.deepEqual(rails.map(r=>r.decade),['1990','2000','other']);assert.equal(rails.flatMap(r=>r.items).length,data.length);});
test('sorting does not mutate source and handles years',()=>{const data=parseCatalogue(wrap(rows));assert.equal(sortCatalogue(data,'oldest')[0].id,'c');assert.equal(sortCatalogue(data,'newest')[0].id,'b');assert.equal(data[0].id,'a');});
test('inventory stats count canonical titles and artwork references',()=>{const data=parseCatalogue(wrap([{...rows[0],poster:'https://example.test/poster.jpg'},rows[1],rows[2]]));assert.deepEqual(catalogueStats(data),{titles:3,movies:2,tv:1,posters:1,libraries:2});});
