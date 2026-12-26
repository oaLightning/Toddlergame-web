export const guests = ['🦋','🌟','🐧','🧸','🐰'];
export const opponents = [
  {id:'kakamora', name:'קקמורה', scene:'ocean'},
  {id:'duloc-guard', name:'שומר מדולוק', scene:'castle'},
  {id:'frozen-wolf', name:'זאב מהיער', scene:'snow'},
  {id:'marshmallow', name:'מרשמלו', scene:'snow'},
  {id:'farquaad', name:'לורד פארקוואד', scene:'castle'},
] as const;
export const powers = [
  {id:'bubble', label:'בועות', name:'בלואי מאטה עם בועות!', image:'bluey', symbol:'🫧', effect:'castle-bubbles'},
  {id:'stone', label:'מגן אבן', name:'ענק האבן בונה מגן!', image:'earth-giant', symbol:'🪨', effect:'castle-shield'},
  {id:'warm', label:'נשיפת חום', name:'הדרקונית מפזרת את הקרח!', image:'dragon', symbol:'🔥', effect:'castle-warm'},
] as const;

export const waves=Array.from({length:20},(_,level)=>({
  count:3+Math.floor(level/2),
  pace:12+level*1.02,
  gap:1.8-level*.058,
  lanes: level<6?3:level<13?4:5,
  baseOpponent:level%opponents.length,
  power:level%powers.length,
}));

type Opponent = {id:number; lane:number; y:number; portrait:number};
export type WaveState = {
  balls:Opponent[]; spawned:number; untilNext:number; frozen:number[];
  shield:number; slow:number; powerShown:number; powerUsed:boolean;
};
export const emptyWave = ():WaveState => ({
  balls:[], spawned:0, untilNext:.55, frozen:guests.map(()=>0), shield:0, slow:0, powerShown:0, powerUsed:false,
});

export function waveCleared(state:WaveState,level:number) {
  return state.spawned===waves[level].count&&state.balls.length===0&&state.frozen.every(time=>time===0)&&state.powerShown===0;
}

export function canCastPower(state:WaveState,level:number) {
  if(state.powerUsed||state.spawned===0||waveCleared(state,level))return false;
  return waves[level].power===1||state.balls.length>0||state.frozen.some(time=>time>0);
}

export function castPower(state:WaveState,level:number):WaveState {
  if(!canCastPower(state,level))return state;
  const next={...state,powerUsed:true,powerShown:1.5};
  switch(powers[waves[level].power].id){
    case 'bubble': return {...next,slow:3.2};
    case 'stone': return {...next,shield:3};
    // Let the warming sweep cross the stage before clearing the ice.
    case 'warm': return {...next,slow:.48};
  }
}

export function advance(state:WaveState, level:number, dt:number, offset:number, reducedMotion:boolean):WaveState {
  const wave=waves[level];
  let {spawned, untilNext, shield}=state;
  const slow=Math.max(0,state.slow-dt), powerShown=Math.max(0,state.powerShown-dt);
  let frozen=state.frozen.map(value=>Math.max(0,value-dt));
  let balls:Opponent[]=[];
  for(const ball of state.balls){
    const y=ball.y+dt*wave.pace*(state.slow>0?.38:1)*(reducedMotion?.72:1);
    if(y<90){balls.push({...ball,y});continue;}
    if(shield>0)shield--;
    else frozen[ball.lane]=1.6;
  }

  untilNext-=dt;
  if(untilNext<=0&&spawned<wave.count){
    // Cycle through every lane before rotating the next pass.
    const lane=(offset+spawned+Math.floor(spawned/wave.lanes))%wave.lanes;
    const portrait=(wave.baseOpponent+(level>=13&&spawned%3===2?1:0))%opponents.length;
    balls.push({id:spawned,lane,y:0,portrait});
    spawned++;
    untilNext=wave.gap;
  }
  if(wave.power===2&&state.powerShown>1.05&&powerShown<=1.05){
    balls=[];
    frozen=guests.map(()=>0);
  }
  return {...state,balls,spawned,untilNext,frozen,shield,slow,powerShown};
}
