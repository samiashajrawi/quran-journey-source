import {test} from 'node:test';
import assert from 'node:assert/strict';
import {typescriptLoader} from '../helpers/load-ts.mjs';
const {coloringScenes,coloringPalette,validateColoring}=typescriptLoader()('lib/coloring.ts');
test('every coloring scene has unique, labeled, closed paint regions',()=>{
 assert.equal(coloringScenes.length,16);
 assert.equal(new Set(coloringScenes.map(s=>s.id)).size,16);
 for(const scene of coloringScenes){assert.ok(scene.parts.length>=10);assert.equal(new Set(scene.parts.map(p=>p.id)).size,scene.parts.length);for(const p of scene.parts){assert.ok(p.en&&p.ar);assert.match(p.d,/^M/);assert.match(p.d,/Z$/)}}
 assert.ok(coloringPalette.every(p=>/^#[a-f0-9]{6}$/.test(p.hex)));
});
test('coloring validation preserves separate scene paintings and requires approved memorization',()=>{
 const input={scene:'sky',surah:86,paintings:{sky:{moon:'#ffd45b'},garden:{sky:'#5aade6'}}};
 assert.deepEqual(validateColoring(input,[86]),input);
 assert.throws(()=>validateColoring(input,[]));assert.throws(()=>validateColoring({...input,surah:95},[86]));
 for(const bad of [null,[],{...input,scene:'unknown'},{...input,paintings:[]},{...input,paintings:{garden:null}},{...input,paintings:{unknown:{}}},{...input,paintings:{garden:{unknown:'#ffd45b'}}},{...input,paintings:{sky:{moon:'javascript:alert(1)'}}}])assert.throws(()=>validateColoring(bad,[86]));
});

test('detailed artwork has many separate regions and saves any strictly validated hex shade',()=>{
 for(const scene of coloringScenes.filter(s=>s.detail))assert.ok(scene.parts.length>100);
 assert.ok(coloringPalette.length>=60);
 assert.equal(validateColoring({scene:'garden',surah:95,paintings:{garden:{sky:'#ABCDEF'}}},[95]).paintings.garden.sky,'#abcdef');
 for(const color of ['red','#fff','#12345678','url(https://test)','<script>'])assert.throws(()=>validateColoring({scene:'garden',surah:95,paintings:{garden:{sky:color}}},[95]));
});
