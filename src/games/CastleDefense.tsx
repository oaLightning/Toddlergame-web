import {useEffect, useRef, useState} from 'react';
import {assetUrl, sound} from '../audio';
import './castle-defense.css';

const waves = [
  {count:4, pace:11, gap:1.8, helper:'בועות של בלואי', icon:'🫧'},
  {count:5, pace:16, gap:1.5, helper:'מגן של ענק האבן', icon:'🪨'},
  {count:7, pace:21, gap:1.2, helper:'חום של הדרקונית', icon:'🐉'},
];

type Snowball = {id:number; lane:number; y:number};
type Wave = {
  balls:Snowball[]; spawned:number; untilNext:number; frozen:number[];
  shield:number; slow:number; gateUsed:boolean; helperUsed:boolean;
};

const emptyWave = ():Wave => ({
  balls:[], spawned:0, untilNext:.4, frozen:[], shield:0, slow:0, gateUsed:false, helperUsed:false,
});

function advance(state:Wave, level:number, dt:number, offset:number, reducedMotion:boolean):Wave {
  const wave=waves[level];
  let {spawned, untilNext, shield}=state;
  const frozen=[...state.frozen];
  const balls:Snowball[]=[];
  for(const ball of state.balls){
    const y=ball.y+dt*wave.pace*(state.slow>0?.38:1)*(reducedMotion?.7:1);
    if(y<91){balls.push({...ball,y});continue;}
    if(shield>0)shield--;
    else if(!frozen.includes(ball.lane))frozen.push(ball.lane);
  }

  untilNext-=dt;
  if(untilNext<=0&&spawned<wave.count){
    const lane=(offset+spawned*2+Math.floor(spawned/3))%3;
    balls.push({id:spawned,lane,y:0});
    spawned++;
    untilNext=wave.gap;
  }
  return {...state,balls,spawned,untilNext,frozen,shield,slow:Math.max(0,state.slow-dt)};
}

export default function CastleDefense({onComplete,onRestart,effects}:{
  onComplete:()=>void; onRestart?:()=>void; effects:boolean;
}){
  const [level,setLevel]=useState(0);
  const [state,setState]=useState(emptyWave);
  const [started,setStarted]=useState(false);
  const [offset,setOffset]=useState(()=>Math.floor(Math.random()*3));
  const announced=useRef(false);
  const wave=waves[level];
  const cleared=started&&state.spawned===wave.count&&state.balls.length===0&&state.frozen.length===0;
  const won=cleared&&level===waves.length-1;

  useEffect(()=>{
    if(!started||cleared)return;
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    let last=performance.now();
    const timer=window.setInterval(()=>{
      const now=performance.now();
      const dt=Math.min(.12,(now-last)/1000);
      last=now;
      if(document.hidden)return;
      setState(previous=>advance(previous,level,dt,offset,motion.matches));
    },50);
    return ()=>window.clearInterval(timer);
  },[started,cleared,level,offset]);

  useEffect(()=>{
    if(!won||announced.current)return;
    announced.current=true;
    onComplete();
  },[won,onComplete]);

  function playSound(){if(effects)sound(true);}
  function castle(){
    if(started&&!cleared){
      if(state.gateUsed)return;
      setState(previous=>({...previous,gateUsed:true,shield:previous.shield+1}));
    }else{
      if(won){onRestart?.();announced.current=false;setLevel(0);}
      else if(cleared)setLevel(level+1);
      setOffset(Math.floor(Math.random()*3));
      setState(emptyWave());
      setStarted(true);
    }
    playSound();
  }

  function help(){
    if(!started||cleared||state.helperUsed)return;
    setState(previous=>{
      const next={...previous,helperUsed:true};
      if(level===0)return {...next,slow:4};
      if(level===1)return {...next,shield:previous.shield+3};
      return {...next,balls:[],frozen:[]};
    });
    playSound();
  }

  function pop(id:number){
    setState(previous=>({...previous,balls:previous.balls.filter(ball=>ball.id!==id)}));
    playSound();
  }

  function uncover(lane:number){
    setState(previous=>({...previous,frozen:previous.frozen.filter(value=>value!==lane)}));
    playSound();
  }

  const gateLabel=won?'שוב מהתחלה':cleared?'גל הבא':started?'מגן הארמון':'מתחילות!';
  const message=won?'הכוכבים חזרו הביתה!':cleared?'הארמון מוגן!':state.frozen.length?'געי בכוכב הקפוא להפשיר אותו':'גל '+(level+1)+' מתוך '+waves.length;
  const shield=state.shield>0||state.slow>0;
  return <div className="castle-defense">
    <div className="castle-toolbar">
      <span role="status">{message}</span>
      <button className="castle-helper" onClick={help} disabled={!started||cleared||state.helperUsed||(level===2&&state.balls.length+state.frozen.length===0)} aria-label={wave.helper} title={wave.helper}>
        {level===0?<img src={assetUrl('characters/bluey.webp')} alt=""/>:wave.icon}
        <span>{wave.helper}</span>
      </button>
    </div>
    <div className="castle-stage" data-level={level+1} data-shield={shield} aria-label="הגנה על ארמון הקרח">
      <div className="castle-lanes">
        {state.balls.map(ball=><button key={ball.id} className="castle-ball" aria-label="הקפיאי כדור שלג"
          onClick={()=>pop(ball.id)} style={{left:`${(ball.lane+.5)*100/3}%`,top:`${ball.y}%`}}>❄️</button>)}
      </div>
      <div className="castle-dwellers">{['🦋','🌟','🐧'].map((star,lane)=>
        <button key={lane} disabled={!state.frozen.includes(lane)} onClick={()=>uncover(lane)}
          aria-label={state.frozen.includes(lane)?`הפשירי את חבר ${lane+1}`:`חבר מוגן ${lane+1}`}>
          {state.frozen.includes(lane)?'🧊':star}
        </button>)}</div>
      <button className="castle-gate" onClick={castle} disabled={started&&!cleared&&state.gateUsed} aria-label={gateLabel}>
        <span aria-hidden="true">🏰</span><span>{gateLabel}</span>
      </button>
    </div>
  </div>;
}
