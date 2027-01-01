import {useEffect,useId,useRef,useState} from 'react';
import {assetUrl,playEffect,sound,stopSpeech} from '../audio';
import prompts from '../content/puzzle-prompts.json';
import {shuffled} from '../learning';
import type {RoundSpeech} from '../types';
import {eggColors,eggMatches,eggPatterns,eggShapes,makeEggLevels,eggLevelCount} from './egg-match';
import type {Egg} from './egg-match';
import {gameCheckpoints,readCheckpoint,saveCheckpoint} from './game-checkpoint';
import './egg-match.css';

const characters=[
  ['bluey','בלואי'],['bingo','בינגו'],['elsa','אלזה'],['olaf','אולף'],
  ['moana','מואנה'],['pua','פואה'],['heihei','היי היי'],['donkey','חמור'],
  ['shrek','שרק'],['maui','מאווי'],['ariel','אריאל'],['rapunzel','רפונזל'],
  ['muffin','מאפין'],['socks','סוקס'],['anna','אנה'],['sven','סוון'],
];

const checkpoint=gameCheckpoints.eggMatch;
function dealGuests(){
  const first=shuffled(characters);
  const next=shuffled(characters.filter(guest=>guest!==first.at(-1)));
  return [...first,...next].slice(0,eggLevelCount);
}

function name(egg:Egg){
  const pattern=eggPatterns[egg.pattern]?.name;
  return ['ביצה',eggColors[egg.color].name,eggShapes[egg.shape].name,pattern].filter(Boolean).join(' ');
}

function EggDrawing({egg,plain=false}:{egg:Egg;plain?:boolean}){
  const id=useId();
  const color=eggColors[egg.color];
  const shape=eggShapes[egg.shape];
  const pattern=eggPatterns[egg.pattern];
  return <svg viewBox="0 0 100 100" aria-hidden="true">
    <defs><clipPath id={id}><path d={shape.path}/></clipPath></defs>
    <path d={shape.path} fill={plain?'#fff1dc':color.fill} stroke={plain?'#997156':color.outline} strokeWidth="3"/>
    <path d="M28 50 Q39 17 49 19" fill="none" stroke="#fffe" strokeWidth="5" strokeLinecap="round" opacity=".6" clipPath={`url(#${id})`}/>
    {pattern&&<path d={pattern.path} transform={`rotate(${egg.angle} 50 55)`}
      stroke={color.outline} fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>}
  </svg>;
}

export default function EggMatchGame({onComplete,onRestart,onRoundSpeech,effects}:{
  onComplete:()=>void; onRestart?:()=>void; onRoundSpeech:(prompt:RoundSpeech|null)=>void; effects:boolean;
}){
  const [rounds,setRounds]=useState(makeEggLevels);
  const [guests,setGuests]=useState(dealGuests);
  const [level,setLevel]=useState(()=>readCheckpoint(checkpoint,eggLevelCount));
  const [opened,setOpened]=useState<number|null>(null);
  const [wrong,setWrong]=useState<number|null>(null);
  const [won,setWon]=useState(false);
  const timer=useRef<number|undefined>(undefined);
  const round=rounds[level];
  const guest=guests[level];
  const prompt=prompts.egg[round.rule];

  useEffect(()=>()=>window.clearTimeout(timer.current),[]);
  useEffect(()=>{
    if(!won)onRoundSpeech({id:`play.egg-match.clue.${round.rule}`,text:prompt.text});
    return ()=>onRoundSpeech(null);
  },[level,onRoundSpeech,prompt,round,won]);

  function restart(){
    onRestart?.();
    window.clearTimeout(timer.current);
    setRounds(makeEggLevels());
    setGuests(dealGuests());
    saveCheckpoint(checkpoint,0);
    setLevel(0);setOpened(null);setWrong(null);setWon(false);
  }

  function guess(index:number){
    if(opened!==null||won)return;
    if(!eggMatches(round.choices[index],round.target,round.rule)){
      setWrong(index);
      if(effects)sound(false);
      return;
    }
    setWrong(null);
    stopSpeech();
    setOpened(index);
    const finished=level===rounds.length-1;
    saveCheckpoint(checkpoint,finished?0:level+1);
    if(effects)playEffect('egg-hatch');
    if(finished){setWon(true);onComplete();return;}
    timer.current=window.setTimeout(()=>{setLevel(level+1);setOpened(null);},1400);
  }

  return <div className="egg-match-game">
    <div className="egg-match-clue">
      {!won&&<div role="img" aria-label={name(round.target)}><EggDrawing egg={round.target} plain={round.rule==='shape'}/></div>}
      <div aria-live="polite"><strong>{won?'מצאת את כל החברים!':opened!==null?guest[1]+' בקע!':prompt.label}</strong>
        <span>{level+1} מתוך {rounds.length}</span></div>
      {won&&<button className="quiet" onClick={restart}>ביצים חדשות ↻</button>}
    </div>
    <div className={`egg-match-choices ${round.choices.length===6?'six':round.choices.length===3?'three':''}`} aria-label="ביצים לבחירה">
      {round.choices.map((egg,i)=><button key={`${level}-${i}`} onClick={()=>guess(i)}
        className={wrong===i?'egg-try-again':''} disabled={opened!==null}
        aria-label={opened===i?guest[1]:name(egg)}>
        {opened===i?<img className="egg-match-guest" src={assetUrl(`characters/${guest[0]}.webp`)} alt=""/>
          :<EggDrawing egg={egg} plain={round.rule==='shape'}/>}
      </button>)}
    </div>
    <p className="egg-match-hint" role="status">{wrong!==null?'ננסה ביצה אחרת ✨':''}</p>
  </div>;
}
