import test from 'node:test';
import assert from 'node:assert/strict';
import {advance,canCastPower,castPower,emptyWave,waveCleared,waves} from '../src/games/castle-waves.ts';

test('all twenty waves grow more demanding and advance without casting powers',()=>{
  assert.equal(waves.length,20);
  const opponents=new Set<number>();
  for(const [level,wave] of waves.entries()){
    if(level>0){
      const previous=waves[level-1];
      assert(wave.pace>previous.pace&&wave.gap<previous.gap);
      assert(wave.lanes>=previous.lanes&&wave.count>=previous.count);
      assert.notEqual(wave.baseOpponent,previous.baseOpponent);
    }
    let state=emptyWave();
    let concurrent=0;
    const portraits=new Set<number>();
    const lanes=new Set<number>();
    for(let i=0;i<600&&!waveCleared(state,level);i++){
      state=advance(state,level,.05,level%5,false);
      concurrent=Math.max(concurrent,state.balls.length);
      for(const ball of state.balls){portraits.add(ball.portrait);lanes.add(ball.lane);}
    }
    assert(waveCleared(state,level),`wave ${level+1}`);
    assert.equal(state.powerUsed,false);
    assert.equal(state.powerShown,0);
    assert(lanes.size===wave.lanes);
    if(level>=13)assert(portraits.size>1&&concurrent>=3);
    for(const portrait of portraits)opponents.add(portrait);
  }
  assert.equal(opponents.size,5);
});

test('helpers can be cast once per wave and only when there is something to protect',()=>{
  const fresh=emptyWave();
  assert(!canCastPower(fresh,0));
  assert.equal(castPower(fresh,0),fresh);
  const ready=advance(fresh,0,.6,0,false);
  assert(canCastPower(ready,0));
  assert.equal(ready.powerShown,0);
  const slow=castPower(ready,0);
  assert(slow.slow>0&&slow.powerShown>0);
  assert(!canCastPower(slow,0));
  assert.equal(castPower(slow,0),slow);
  const shield=castPower(ready,1);
  assert(shield.shield>0&&shield.powerShown>0);
  const blocked=advance({...shield,balls:[{id:0,lane:0,y:89.9,portrait:0}]},1,.05,0,false);
  assert.equal(blocked.shield,shield.shield-1);
  assert.equal(blocked.frozen[0],0);
  const warm=castPower({...ready,frozen:[1,0,0,0,0]},2);
  assert(warm.powerUsed&&warm.powerShown>0);
  const warming=advance(warm,2,.42,0,false);
  assert.equal(warming.balls.length,1);
  const warmed=advance(warming,2,.05,0,false);
  assert.equal(warmed.balls.length,0);
  assert(warmed.frozen.every(time=>time===0));
});
