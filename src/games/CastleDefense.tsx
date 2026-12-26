import {useEffect, useRef, useState} from 'react';
import {assetUrl, sound} from '../audio';
import {advance,emptyWave,guests,opponents,powers,waveCleared,waves} from './castle-waves';
import {gameCheckpoints,readCheckpoint,saveCheckpoint} from './game-checkpoint';
import './castle-defense.css';

const checkpoint=gameCheckpoints.castleDefense;
const portrait=(id:string)=>assetUrl(`characters/${id}.webp`);

export default function CastleDefense({onComplete,effects}:{
  onComplete:()=>void; effects:boolean;
}){
  const [level,setLevel]=useState(()=>readCheckpoint(checkpoint,waves.length));
  const [state,setState]=useState(emptyWave);
  const [started,setStarted]=useState(false);
  const [offset,setOffset]=useState(()=>Math.floor(Math.random()*5));
  const [spark,setSpark]=useState<{id:number; x:number; y:number}|null>(null);
  const announced=useRef(false);
  const wave=waves[level];
  const power=powers[wave.power];
  const opponent=opponents[wave.baseOpponent];
  const cleared=started&&waveCleared(state,level);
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
    if(!cleared||won)return;
    saveCheckpoint(checkpoint,level+1);
    const timer=window.setTimeout(()=>{
      setOffset(Math.floor(Math.random()*5));
      setState(emptyWave());
      setSpark(null);
      setLevel(level+1);
    },1350);
    return ()=>window.clearTimeout(timer);
  },[cleared,level,won]);

  useEffect(()=>{
    if(!won||announced.current)return;
    announced.current=true;
    saveCheckpoint(checkpoint,0);
    onComplete();
  },[won,onComplete]);

  function freeze(id:number){
    const ball=state.balls.find(ball=>ball.id===id);
    if(!ball)return;
    setSpark({id,x:(ball.lane+.5)*100/wave.lanes,y:ball.y});
    setState(previous=>({...previous,balls:previous.balls.filter(ball=>ball.id!==id)}));
    if(effects)sound(true);
  }

  const message=won?'כל החברים בטוחים!':cleared?'הארמון מוגן!':`גל ${level+1} מתוך ${waves.length}`;
  return <div className="castle-defense">
    <div className="castle-toolbar">
      <span role="status">{message}</span>
      <span className="castle-opponent"><img src={portrait(opponent.id)} alt=""/>{opponent.name}</span>
    </div>
    <div className="castle-stage" data-level={level+1} data-scene={opponent.scene} data-shield={state.shield>0} aria-label="הגנה על ארמון הקרח">
      <div className="castle-lanes" style={{backgroundSize:`${100/wave.lanes}% 100%`}}>
        {spark&&<span key={spark.id} className="castle-spark" aria-hidden="true"
          style={{left:`${spark.x}%`,top:`${spark.y}%`}}>❄️</span>}
        {state.balls.map(ball=>{
          const visitor=opponents[ball.portrait];
          return <button key={ball.id} className="castle-ball" aria-label={`הקפיאי: ${visitor.name}`}
            onClick={()=>freeze(ball.id)} style={{left:`${(ball.lane+.5)*100/wave.lanes}%`,top:`${ball.y}%`}}>
            <img src={portrait(visitor.id)} alt="" draggable={false}/>
            {state.slow>0&&wave.power===0&&<span className="castle-bubble-ring" aria-hidden="true">🫧</span>}
          </button>;
        })}
      </div>
      <div className="castle-dwellers" style={{gridTemplateColumns:`repeat(${wave.lanes},minmax(0,1fr))`}}>
        {guests.slice(0,wave.lanes).map((guest,lane)=>
          <span key={lane} data-frozen={state.frozen[lane]>0} aria-label={state.frozen[lane]>0?'חבר מפשיר':'חבר מוגן'}>
            {state.frozen[lane]>0?'🧊':guest}
          </span>)}
      </div>
      <div className="castle-keep">
        <img src={portrait('elsa')} alt="אלזה"/><span aria-hidden="true">🏰</span>
      </div>
      {state.powerShown>0&&<div className={`castle-power power-${power.id}`}>
        <div className="castle-power-caption" role="status"><img src={portrait(power.image)} alt=""/>{power.name}</div>
        <div className="castle-power-sweep" aria-hidden="true">
          {Array.from({length:5},(_,index)=><span key={index} style={{animationDelay:`${index*.065}s`}}>{power.symbol}</span>)}
        </div>
      </div>}
      {!started&&<button className="primary castle-start" onClick={()=>setStarted(true)}>{level?'ממשיכות!':'מתחילות!'}</button>}
      {cleared&&<div className="castle-wave-break" aria-hidden="true">{won?'✨ 🏆 ✨':'❄️ ✦ ❄️'}</div>}
    </div>
  </div>;
}
