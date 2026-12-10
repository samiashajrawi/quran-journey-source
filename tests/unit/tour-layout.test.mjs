import {test} from 'node:test';import assert from 'node:assert/strict';import {typescriptLoader} from '../helpers/load-ts.mjs';
const {tourPlacement}=typescriptLoader()('lib/tour-layout.ts');
test('tour bubbles remain on screen and avoid a compact highlighted target at common sizes',()=>{
 for(const width of [320,360,390,430,768,820,1024,1280,1440])for(const height of [568,800,900])for(const top of [20,height/2,height-65]){
  const card={width:Math.min(310,width-24),height:210},target={left:24,top,width:100,height:40};
  const p=tourPlacement({width,height},card,target);
  assert.ok(p.left>=12&&p.left+card.width<=width-12);
  assert.ok(p.top>=12&&p.top+card.height<=height-12);
  const overlap=Math.max(0,Math.min(p.left+card.width,target.left+target.width)-Math.max(p.left,target.left))*Math.max(0,Math.min(p.top+card.height,target.top+target.height)-Math.max(p.top,target.top));assert.equal(overlap,0);
 }
});
test('large section spotlights and missing targets still keep the bubble inside the viewport',()=>{
 for(const target of [null,{left:12,top:12,width:336,height:760}]){const p=tourPlacement({width:360,height:800},{width:310,height:250},target);assert.ok(p.left>=12&&p.left+310<=348);assert.ok(p.top>=12&&p.top+250<=788)}
});
