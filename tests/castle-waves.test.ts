import test from 'node:test';
import assert from 'node:assert/strict';
import {advance,emptyWave,waveCleared,waves} from '../src/games/castle-waves.ts';

test('all twenty waves grow more demanding and clear automatically',()=>{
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
    assert(state.powerUsed);
    assert(lanes.size===wave.lanes);
    if(level>=13)assert(portraits.size>1&&concurrent>=3);
    for(const portrait of portraits)opponents.add(portrait);
  }
  assert.equal(opponents.size,5);
});

test('auto helpers slow enemies, shield friends and clear the ice',()=>{
  const slow=advance({...emptyWave(),spawned:1,untilNext:0},0,.05,0,false);
  assert(slow.slow>0&&slow.powerShown>0);
  const shield=advance({...emptyWave(),spawned:1,untilNext:0},1,.05,0,false);
  assert(shield.shield>0&&shield.powerShown>0);
  const blocked=advance({...shield,balls:[{id:0,lane:0,y:89.9,portrait:0}]},1,.05,0,false);
  assert.equal(blocked.shield,shield.shield-1);
  assert.equal(blocked.frozen[0],0);
  const warmed=advance({...emptyWave(),powerUsed:true,powerShown:1.08,frozen:[1,0,0,0,0],
    balls:[{id:0,lane:0,y:40,portrait:0}]},2,.05,0,false);
  assert.equal(warmed.balls.length,0);
  assert(warmed.frozen.every(time=>time===0));
});
