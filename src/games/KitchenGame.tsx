import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import { assetUrl, sound, stopSpeech } from '../audio';
import { kitchenRecipes } from '../content/kitchen';
import type { KitchenMotion, KitchenStep, Recipe } from '../content/kitchen';
import type { RoundSpeech } from '../types';
import { circleTravel, nearDrop, pressingMotion, rollMotion } from './kitchen-motion';
import type { Point, Rolling } from './kitchen-motion';
import './kitchen.css';

const dishArt=(recipe:Recipe)=>assetUrl(`kitchen/${recipe.id}.webp`);
const vesselNames={pot:'סיר',pan:'מחבת',bowl:'קערה',board:'משטח לגלגול',juicer:'מסחטה',glass:'כוס',plate:'צלחת'};
const guides:Record<KitchenMotion,{arrow:string;label:string}>={
  drop:{arrow:'←',label:'גררי אל הכלי'},
  stir:{arrow:'⟳',label:'סובבי במעגל'},
  press:{arrow:'↓',label:'לחצי כלפי מטה'},
  roll:{arrow:'↔',label:'גלגלי מצד לצד'},
  pour:{arrow:'↶',label:'הטי ומזגי'},
};
type Touch={id:number;start:Point;last:Point;center:Point;roll:Rolling;strokeWidth:number};
const still={x:0,y:0};
const moveGoal=4.9;

function Vessel({step}:{step:KitchenStep}){
  return <span className="kitchen-vessel" data-vessel={step.vessel} aria-hidden="true">
    {step.vessel==='juicer'&&<i className="kitchen-juicer-top"/>}
    <i className="kitchen-liquid"/>
    <i className="kitchen-vessel-edge"/>
    {step.noodles&&<i className="kitchen-noodles">〰</i>}
  </span>;
}

function Task({step,done,onFinish,showFirstHint,onLearning}:{
  step:KitchenStep; done:boolean; onFinish:()=>void; showFirstHint:boolean; onLearning:()=>void;
}){
  const [drag,setDrag]=useState(still);
  const [amount,setAmount]=useState(0);
  const [hint,setHint]=useState(false);
  const [active,setActive]=useState(false);
  const target=useRef<HTMLDivElement>(null);
  const gesture=useRef<Touch|null>(null);
  const work=useRef(0);
  const rolling=useRef({direction:0,strokes:0});
  const completed=useRef(false);
  const movingIngredient=step.motion==='drop'||step.motion==='pour';
  const cue=guides[step.motion];

  function finish(){
    if(completed.current)return;
    completed.current=true;
    setAmount(1);
    setActive(false);
    gesture.current=null;
    onLearning();
    onFinish();
  }

  function updateProgress(value:number,goal:number){
    work.current=value;
    setAmount(Math.min(value/goal,1));
    if(value>=goal)finish();
  }

  function down(event:PointerEvent<HTMLButtonElement>){
    if(event.button!==0||gesture.current||completed.current)return;
    const point={x:event.clientX,y:event.clientY};
    const rect=event.currentTarget.getBoundingClientRect();
    gesture.current={
      id:event.pointerId,start:point,last:point,
      center:{x:rect.left+rect.width/2,y:rect.top+rect.height/2},
      roll:{anchor:point.x,...rolling.current},strokeWidth:Math.min(33,rect.width*.25),
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setActive(true);
    setHint(false);
  }

  function move(event:PointerEvent<HTMLButtonElement>){
    const session=gesture.current;
    if(!session||session.id!==event.pointerId)return;
    const point={x:event.clientX,y:event.clientY};
    if(movingIngredient)setDrag({x:point.x-session.start.x,y:point.y-session.start.y});
    if(step.motion==='stir')updateProgress(work.current+circleTravel(session.last,point,session.center,12),moveGoal);
    if(step.motion==='roll'){
      session.roll=rollMotion(session.roll,point.x,session.strokeWidth);
      rolling.current=session.roll;
      updateProgress(session.roll.strokes,3);
      setDrag({x:Math.max(-38,Math.min(38,point.x-session.center.x)),y:0});
    }
    if(step.motion==='press')setDrag({x:0,y:Math.max(0,Math.min(38,point.y-session.start.y))});
    session.last=point;
  }

  function up(event:PointerEvent<HTMLButtonElement>){
    const session=gesture.current;
    if(!session||session.id!==event.pointerId)return;
    gesture.current=null;
    setActive(false);
    setDrag(still);
    const point={x:event.clientX,y:event.clientY};
    if(movingIngredient&&target.current&&nearDrop(point,target.current.getBoundingClientRect()))finish();
    else if(step.motion==='press'&&pressingMotion(session.start,point))updateProgress(work.current+1,3);
    if(!completed.current)setHint(true);
  }

  function cancel(event:PointerEvent<HTMLButtonElement>){
    if(gesture.current?.id!==event.pointerId)return;
    gesture.current=null;
    setActive(false);
    setDrag(still);
    setHint(true);
  }

  const styles={
    '--drag-x':`${drag.x}px`,'--drag-y':`${drag.y}px`,
    '--tilt':step.motion==='pour'?`${Math.max(-60,Math.min(0,drag.x*.5))}deg`:'0deg',
    '--mix-progress':amount,'--food':step.contents??'transparent',
    '--added':step.resultColor??step.contents??'#f4bd73',
  } as CSSProperties;

  return <div className="kitchen-counter" style={styles} data-motion={step.motion} data-done={done} data-active={active}
    data-transfer={movingIngredient} aria-label={cue.label} role="group">
    <div className="kitchen-target" ref={target} role="img" aria-label={vesselNames[step.vessel]}>
      <Vessel step={step}/>
    </div>
    {!done&&(showFirstHint||hint)&&!active&&<div className="kitchen-gesture-hint" aria-hidden="true">
      <strong>{cue.arrow}</strong><span>{cue.label}</span>
    </div>}
    <button className="kitchen-action" type="button" disabled={done} aria-label={`${step.label}. ${step.text}`}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel} onLostPointerCapture={cancel}
      onClick={event=>{if(event.detail===0)finish();}}>
      <span className="kitchen-item" aria-hidden="true">{step.item}</span>
    </button>
    {done&&<div className="kitchen-sparks" aria-hidden="true"><span>✦</span><span>✧</span><span>✦</span></div>}
    {!movingIngredient&&<div className="kitchen-motion-progress" aria-label="התקדמות בפעולה"
      role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(amount*100)}>
      <span/>
    </div>}
  </div>;
}

export default function KitchenGame({onComplete,onRestart,onRoundSpeech,effects}:{
  onComplete:()=>void;onRestart:()=>void;onRoundSpeech:(speech:RoundSpeech|null)=>void;effects:boolean;
}){
  const [recipe,setRecipe]=useState<Recipe|null>(null);
  const [index,setIndex]=useState(0);
  const [done,setDone]=useState(false);
  const learned=useRef(new Set<KitchenMotion>());
  const advance=useRef<number|undefined>(undefined);
  const step=recipe?.steps[index];
  const instruction=step?.text??(recipe?null:'בחרי מה תרצי להכין.');
  useEffect(()=>{
    if(instruction)onRoundSpeech({text:instruction});
    return ()=>onRoundSpeech(null);
  },[instruction,onRoundSpeech]);
  useEffect(()=>()=>window.clearTimeout(advance.current),[]);

  function choose(next:Recipe|null){
    window.clearTimeout(advance.current);
    onRestart();
    learned.current.clear();
    setRecipe(next);
    setIndex(0);
    setDone(false);
  }

  function completeStep(){
    if(!recipe||done)return;
    stopSpeech();
    setDone(true);
    if(effects&&index<recipe.steps.length-1)sound(true);
    advance.current=window.setTimeout(()=>{
      setIndex(current=>current+1);
      setDone(false);
      if(index===recipe.steps.length-1)onComplete();
    },850);
  }

  if(!recipe)return <div className="kitchen-menu">
    {kitchenRecipes.map(dish=><button key={dish.id} type="button" onClick={()=>choose(dish)}>
      <DishPicture recipe={dish}/>
      <strong>{dish.name}</strong>
    </button>)}
  </div>;

  if(!step)return <div className="kitchen-finish">
    <DishPicture recipe={recipe}/>
    <h2>מוכן! {recipe.name}</h2>
    <button className="primary" type="button" onClick={()=>choose(null)}>נכין עוד משהו</button>
  </div>;

  return <div className="kitchen-game" data-recipe={recipe.id} data-step={index+1}>
    <header className="kitchen-step">
      <h2>{step.text}</h2>
      <button className="quiet" type="button" onClick={()=>choose(null)}>למתכונים</button>
    </header>
    <Task key={index} step={step} done={done} onFinish={completeStep}
      showFirstHint={!learned.current.has(step.motion)} onLearning={()=>learned.current.add(step.motion)}/>
    <div className="kitchen-steps" role="status" aria-label={`שלב ${index+1} מתוך ${recipe.steps.length}`}>
      {recipe.steps.map((_,n)=><i key={n} data-state={n<index||n===index&&done?'done':n===index?'current':'next'}/>)}
    </div>
  </div>;
}

function DishPicture({recipe}:{recipe:Recipe}){
  const [missing,setMissing]=useState(false);
  if(missing)return <span className="kitchen-dish-icon" aria-hidden="true">{recipe.icon}</span>;
  return <img className="kitchen-dish" src={dishArt(recipe)} alt="" onError={()=>setMissing(true)}/>;
}
