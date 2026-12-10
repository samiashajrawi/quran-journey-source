import {test} from 'node:test';import assert from 'node:assert/strict';import {typescriptLoader} from '../helpers/load-ts.mjs';
const {gameEntryCost}=typescriptLoader()('lib/game-access.ts');
test('coin prompt uses the actual price after free tickets and paid resumes',()=>{
 const paid={id:'missing',cost:5},coloring={id:'coloring',cost:5};
 assert.equal(gameEntryCost(paid,{dailyFree:false,sessions:[]}),5);
 assert.equal(gameEntryCost(paid,{dailyFree:true,sessions:[]}),0);
 assert.equal(gameEntryCost(coloring,{dailyFree:true,sessions:[]}),5);
 assert.equal(gameEntryCost(paid,{sessions:[{game:'missing',status:'active'}]}),0);
 assert.equal(gameEntryCost(coloring,{sessions:[{game:'coloring',status:'active'}]}),0);
 assert.equal(gameEntryCost({id:'letters',cost:0},{dailyFree:false}),0);
 assert.equal(gameEntryCost(paid,{sessions:[{game:'missing',status:'completed'}]}),5);
});
