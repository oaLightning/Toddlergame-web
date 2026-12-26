import {useEffect, useRef, useState} from 'react';
import {assetUrl, sound, playEffect} from '../audio';
import {advance,canCastPower,castPower,emptyWave,guests,opponents,powers,waveCleared,waves} from './castle-waves';
import './castle-defense.css';

const waveBreakMs=1350;
const portrait=(id:string)=>assetUrl(`characters/${id}.webp`);

export default function CastleDefense({onComplete,onRestart,effects}:{
  onComplete:()=>void; onRestart?:()=>void; effects:boolean;
}){
  const [level,setLevel]=useState(0);
  const [state,setState]=useState(emptyWave);
  const [started,setStarted]=useState(false);
  const [paused,setPaused]=useState(false);
  const [offset,setOffset]=useState(()=>Math.floor(Math.random()*5));
  const [spark,setSpark]=useState<{id:number; x:number; y:number}|null>(null);
  const announced=useRef(false);
  const breakLeft=useRef(waveBreakMs);
  const wave=waves[level];
  const power=powers[wave.power];
  const opponent=opponents[wave.baseOpponent];
  const cleared=started&&waveCleared(state,level);
  const won=cleared&&level===waves.length-1;
  const canPlay=started&&!paused&&!cleared;
  const powerReady=canPlay&&canCastPower(state,level);

  useEffect(()=>{
    if(!canPlay)return;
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
  },[canPlay,level,offset]);

  useEffect(()=>{
    if(!cleared||won||paused)return;
    const began=performance.now();
    let advanced=false;
    const timer=window.setTimeout(()=>{
      advanced=true;
      loadWave(level+1);
    },breakLeft.current);
    return ()=>{
      window.clearTimeout(timer);
      if(!advanced)breakLeft.current=Math.max(0,breakLeft.current-(performance.now()-began));
    };
  },[cleared,level,won,paused]);

  useEffect(()=>{
    if(!won||announced.current)return;
    announced.current=true;
    onComplete();
  },[won,onComplete]);

  function loadWave(next:number){
    setOffset(Math.floor(Math.random()*5));
    setState(emptyWave());
    setSpark(null);
    setLevel(next);
  }

  useEffect(()=>{breakLeft.current=waveBreakMs;},[level]);

  function selectWave(next:number){
    if(won){
      announced.current=false;
      setStarted(false);
      onRestart?.();
    }
    loadWave(next);
  }

  function activatePower(){
    if(!powerReady)return;
    setState(previous=>castPower(previous,level));
    if(effects)playEffect(power.effect);
  }

  function freeze(id:number){
    if(!canPlay)return;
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
      <div className="castle-parent-controls" role="group" aria-label="בקרות להורים">
        <select aria-label="בחירת גל" value={level} onChange={event=>selectWave(Number(event.target.value))}>
          {waves.map((_,index)=><option key={index} value={index}>גל {index+1}</option>)}
        </select>
        <button type="button" className="castle-pause" aria-label={paused?'המשיכי לשחק':'השהי משחק'}
          disabled={!started||won} onClick={()=>setPaused(value=>!value)}>
          <span aria-hidden="true">{paused?'▶':'Ⅱ'}</span>
        </button>
      </div>
    </div>
    <div className="castle-stage" data-level={level+1} data-scene={opponent.scene} data-shield={state.shield>0}
      data-paused={paused} aria-label="הגנה על ארמון הקרח">
      <div className="castle-lanes" style={{backgroundSize:`${100/wave.lanes}% 100%`}}>
        {spark&&<span key={spark.id} className="castle-spark" aria-hidden="true"
          style={{left:`${spark.x}%`,top:`${spark.y}%`}}>❄️</span>}
        {state.balls.map(ball=>{
          const visitor=opponents[ball.portrait];
          return <button key={ball.id} className="castle-ball" aria-label={`הקפיאי: ${visitor.name}`}
            disabled={!canPlay} onClick={()=>freeze(ball.id)} style={{left:`${(ball.lane+.5)*100/wave.lanes}%`,top:`${ball.y}%`}}>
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
        <button type="button" className="castle-helper" disabled={!powerReady}
          aria-label={state.powerUsed?`כבר השתמשת בכוח: ${power.label}`:`הפעילי כוח: ${power.label}`}
          onClick={activatePower}>
          <img src={portrait(power.image)} alt=""/>
          {power.label} <span aria-hidden="true">{state.powerUsed?'✓':power.symbol}</span>
        </button>
      </div>
      {state.powerShown>0&&<div className={`castle-power power-${power.id}`}>
        <div className="castle-power-caption" role="status"><img src={portrait(power.image)} alt=""/>{power.name}</div>
        <div className="castle-power-sweep" aria-hidden="true">
          {Array.from({length:5},(_,index)=><span key={index} style={{animationDelay:`${index*.065}s`}}>{power.symbol}</span>)}
        </div>
      </div>}
      {!started&&<button className="primary castle-start" onClick={()=>setStarted(true)}>מתחילות!</button>}
      {cleared&&<div className="castle-wave-break" aria-hidden="true">{won?'✨ 🏆 ✨':'❄️ ✦ ❄️'}</div>}
      {paused&&<div className="castle-paused" role="status"><span>מושהה</span></div>}
    </div>
  </div>;
}
