import test from 'node:test';
import assert from 'node:assert/strict';
import {eggMatches,makeEggRound,rules} from '../src/games/egg-match.ts';

test('egg rounds have exactly one match and combination clues matter independently',()=>{
  let state=793;
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/2**32);
  for(const rule of rules){
    for(let i=0;i<120;i++){
      const {target,choices}=makeEggRound(rule,random);
      const matches=choices.filter(egg=>eggMatches(egg,target,rule));
      assert.equal(matches.length,1,rule);
      assert.equal(new Set(choices.map(egg=>JSON.stringify(egg))).size,choices.length);
      if(rule==='combo'){
        assert(choices.some(egg=>egg.color===target.color&&egg.pattern!==target.pattern));
        assert(choices.some(egg=>egg.color!==target.color&&egg.pattern===target.pattern));
      }
      if(rule==='rotate')assert.notEqual(matches[0].angle,target.angle);
    }
  }
});
