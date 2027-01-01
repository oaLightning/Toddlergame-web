import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { assetUrl, sound, stopSpeech } from '../audio';
import prompts from '../content/puzzle-prompts.json';
import type { LogicMode, RoundSpeech } from '../types';
import { logicColors, logicFriends, logicShapes, makeLogicRounds } from './logic-puzzles';
import type { LogicRound, LogicToken } from './logic-puzzles';
import './logic-game.css';

function tileName(token:LogicToken,figures:LogicRound['figures']){
  const figure=figures==='friends'?logicFriends[token.figure][1]:logicShapes[token.figure][1];
  return [figure,`צבע ${logicColors[token.color].name}`,token.dots?`${token.dots} נקודות`:''].filter(Boolean).join(', ');
}

function Tile({token,figures}:{token:LogicToken;figures:LogicRound['figures']}){
  const {fill,ink}=logicColors[token.color];
  return <span className="logic-tile" aria-hidden="true"
    style={{'--tile-fill':fill,'--tile-ink':ink} as CSSProperties}>
    {figures==='friends'
      ?<img src={assetUrl(`characters/${logicFriends[token.figure][0]}.webp`)} alt="" draggable={false}/>
      :<span className="logic-shape" data-shape={logicShapes[token.figure][0]}/>}
    {!!token.dots&&<span className="logic-dots">
      {Array.from({length:token.dots},(_,index)=><i key={index}/>)}
    </span>}
  </span>;
}

export default function LogicGame({mode,onComplete,onRestart,onRoundSpeech,effects}:{
  mode:LogicMode; onComplete:()=>void; onRestart:()=>void;
  onRoundSpeech:(prompt:RoundSpeech|null)=>void; effects:boolean;
}){
  const [rounds,setRounds]=useState(()=>makeLogicRounds(mode));
  const [level,setLevel]=useState(0);
  const [solved,setSolved]=useState(false);
  const [wrong,setWrong]=useState<number|null>(null);
  const timer=useRef<number|undefined>(undefined);
  const round=rounds[level];
  const prompt=prompts.logic[round.prompt];
  const finished=solved&&level===rounds.length-1;

  useEffect(()=>{
    if(!finished)onRoundSpeech({id:`play.logic.clue.${round.prompt}`,text:prompt.text});
    return ()=>onRoundSpeech(null);
  },[finished,level,onRoundSpeech,prompt,round]);

  useEffect(()=>()=>window.clearTimeout(timer.current),[]);

  function choose(index:number){
    if(solved)return;
    if(index!==round.correct){
      setWrong(index);
      if(effects)sound(false);
      return;
    }
    stopSpeech();
    setWrong(null);
    setSolved(true);
    if(level===rounds.length-1){onComplete();return;}
    if(effects)sound(true);
    timer.current=window.setTimeout(()=>{
      setLevel(current=>current+1);
      setSolved(false);
    },1400);
  }

  function replay(){
    window.clearTimeout(timer.current);
    onRestart();
    setRounds(makeLogicRounds(mode));
    setLevel(0);
    setSolved(false);
    setWrong(null);
  }

  const columns={'--logic-columns':round.columns} as CSSProperties;
  return <div className={`logic-game logic-${mode}`} data-round={level+1}>
    <div className="logic-heading">
      <strong>{finished?'פתרת את כל החידות!':prompt.label}</strong>
      {finished
        ?<button className="quiet logic-replay" onClick={replay}>חידות חדשות ↻</button>
        :<span>{level+1} מתוך {rounds.length}</span>}
    </div>
    {mode!=='odd'&&<div className="logic-board" style={columns} role="group"
      aria-label={mode==='matrix'?'לוח המשבצות':'רצף הכרטיסים'}>
      {round.board.map((token,index)=>{
        const revealed=token??(solved?round.choices[round.correct]:null);
        return <span key={index} className={token?'logic-cell':'logic-cell logic-missing'}
          role="img" aria-label={revealed?tileName(revealed,round.figures):'משבצת ריקה'}>
          {revealed?<Tile token={revealed} figures={round.figures}/>:<span aria-hidden="true">?</span>}
        </span>;
      })}
    </div>}
    <div className="logic-answers" style={columns} role="group" aria-label="כרטיסים לבחירה">
      {round.choices.map((token,index)=><button key={`${level}-${index}`} type="button"
        className="logic-choice" aria-label={tileName(token,round.figures)} disabled={solved}
        data-result={solved&&index===round.correct?'correct':wrong===index?'retry':undefined}
        onClick={()=>choose(index)}>
        <Tile token={token} figures={round.figures}/>
        {solved&&index===round.correct&&<span className="logic-check" aria-hidden="true">✓</span>}
      </button>)}
    </div>
    <p className="logic-result" role="status">{solved?'מצאת!':wrong!==null?'נסתכל שוב ✨':''}</p>
  </div>;
}
