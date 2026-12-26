import test from 'node:test';
import assert from 'node:assert/strict';
import {eggMatches,makeEggLevels,makeEggRound,rules} from '../src/games/egg-match.ts';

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

test('the 24-round campaign introduces each rule before moving on and shuffles replays',()=>{
  function randomFrom(seed:number){
    return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  }
  const levels=makeEggLevels(randomFrom(1));
  assert.equal(levels.length,24);
  assert.deepEqual(levels.filter((_,index)=>index%3===0).map(round=>round.rule),rules);
  assert.deepEqual(levels.slice(0,3).map(round=>round.choices.length),[3,4,4]);
  assert(levels.slice(9).every(round=>round.choices.length===6));
  for(const [index,round] of levels.entries()){
    const previous=levels[index-1];
    if(previous?.rule===round.rule)assert(!eggMatches(round.target,previous.target,round.rule));
    assert.equal(round.choices.filter(egg=>eggMatches(egg,round.target,round.rule)).length,1);
  }
  assert.notDeepEqual(levels,makeEggLevels(randomFrom(2)));
});
