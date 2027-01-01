import { Fragment, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { assetUrl, sound, stopSpeech } from '../audio';
import prompts from '../content/puzzle-prompts.json';
import type { LogicMode, RoundSpeech } from '../types';
import { logicChallengeStart, logicColors, logicFriends, logicShapes, makeLogicRounds } from './logic-puzzles';
import type { LogicTileRound, LogicToken } from './logic-puzzles';
import { lineupName, OrderClues, OrderLineup, orderSpeech } from './LogicOrder';
import './logic-game.css';

function tileName(token:LogicToken,figures:LogicTileRound['figures']){
  const figure=figures==='friends'?logicFriends[token.figure][1]:logicShapes[token.figure][1];
  return [figure,`צבע ${logicColors[token.color].name}`,token.dots?`${token.dots} נקודות`:''].filter(Boolean).join(', ');
}

function Tile({token,figures}:{token:LogicToken;figures:LogicTileRound['figures']}){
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

function TileBoard({round,solved}:{round:LogicTileRound;solved:boolean}){
  const columns={'--logic-columns':round.columns} as CSSProperties;
  return <div className="logic-board" style={columns} role="group"
    aria-label={round.mode==='matrix'?'לוח המשבצות':round.mode==='transform'?'דוגמת השינוי':'רצף הכרטיסים'}>
    {round.board.map((token,index)=>{
      const revealed=token??(solved?round.choices[round.correct]:null);
      return <Fragment key={index}>
        <span className={token?'logic-cell':'logic-cell logic-missing'}
          role="img" aria-label={revealed?tileName(revealed,round.figures):'משבצת ריקה'}>
          {revealed?<Tile token={revealed} figures={round.figures}/>:<span aria-hidden="true">?</span>}
        </span>
        {round.mode==='transform'&&index%2===0&&<span className="logic-transform-arrow" aria-hidden="true">←</span>}
      </Fragment>;
    })}
  </div>;
}

export default function LogicGame({mode,onComplete,onRestart,onRoundSpeech,effects}:{
  mode:LogicMode; onComplete:()=>void; onRestart:()=>void;
  onRoundSpeech:(prompt:RoundSpeech|null)=>void; effects:boolean;
}){
  const [rounds,setRounds]=useState(()=>makeLogicRounds(mode));
  const [level,setLevel]=useState(0);
  const [entry,setEntry]=useState(0);
  const [solved,setSolved]=useState(false);
  const [wrong,setWrong]=useState<number|null>(null);
  const timer=useRef<number|undefined>(undefined);
  const round=rounds[level];
  const label=round.mode==='order'?'מושיבים לפי הרמזים':prompts.logic[round.prompt].label;
  const spoken=round.mode==='order'?orderSpeech(round):prompts.logic[round.prompt].text;
  const audioId=round.mode==='order'?undefined:`play.logic.clue.${round.prompt}`;
  const challenge=level>=logicChallengeStart;
  const finished=solved&&level===rounds.length-1;

  useEffect(()=>{
    if(!finished)onRoundSpeech({id:audioId,text:spoken});
    return ()=>onRoundSpeech(null);
  },[audioId,finished,level,onRoundSpeech,round,spoken]);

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

  function restart(start:number){
    window.clearTimeout(timer.current);
    onRestart();
    setRounds(makeLogicRounds(mode));
    setEntry(start);
    setLevel(start);
    setSolved(false);
    setWrong(null);
  }

  const paired=round.mode!=='order'&&!!round.companions;
  const columns=round.mode==='order'?undefined:{'--logic-columns':round.columns} as CSSProperties;
  return <div className={`logic-game logic-${mode}${paired?' logic-odd-pairs':''}`} data-round={level+1}>
    <div className="logic-heading">
      <strong>{finished?(entry?'סיימת את האתגר!':'פתרת את כל החידות!'):label}</strong>
      {finished
        ?<button className="quiet logic-replay" onClick={()=>restart(entry)}>חידות חדשות ↻</button>
        :<><span>{level+1} מתוך {rounds.length}</span>
          <button className="logic-tier" type="button" onClick={()=>restart(challenge?0:logicChallengeStart)}>
            {challenge?'להתחלה':'לאתגר'}
          </button></>}
    </div>
    {round.mode==='order'?<OrderClues round={round}/>:round.mode!=='odd'&&<TileBoard round={round} solved={solved}/>}
    <div className="logic-answers" style={columns} role="group" aria-label={round.mode==='order'?'שורות לבחירה':'כרטיסים לבחירה'}>
      {Array.from({length:round.choices.length},(_,index)=>{
        const name=round.mode==='order'?lineupName(round.choices[index]):[round.choices[index],round.companions?.[index]]
          .filter((tile):tile is LogicToken=>tile!==undefined).map(tile=>tileName(tile,round.figures)).join(' | ');
        return <button key={`${level}-${index}`} type="button"
          className={`logic-choice${paired?' logic-choice-pair':''}`} aria-label={name} disabled={solved}
          data-result={solved&&index===round.correct?'correct':wrong===index?'retry':undefined}
          onClick={()=>choose(index)}>
          {round.mode==='order'?<OrderLineup people={round.choices[index]}/>:<>
            <Tile token={round.choices[index]} figures={round.figures}/>
            {round.companions&&<Tile token={round.companions[index]} figures={round.figures}/>}
          </>}
          {solved&&index===round.correct&&<span className="logic-check" aria-hidden="true">✓</span>}
        </button>;
      })}
    </div>
    <p className="logic-result" role="status">{solved?'מצאת!':wrong!==null?'נסתכל שוב ✨':''}</p>
  </div>;
}
