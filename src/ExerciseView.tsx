import CastleDefense from './games/CastleDefense';
import EggMatchGame from './games/EggMatchGame';
import LogicGame from './games/LogicGame';
import KitchenGame from './games/KitchenGame';
import { useState } from 'react';
import type { Choice, Exercise, Lesson, RoundSpeech } from './types';
import { answerFor, graphemes, numberChoices, plain, shuffled } from './learning';
import { assetUrl, speak } from './audio';
import Trace, { TraceRow } from './Trace';
import LineGame from './games/LineGame';
import PaintGame from './games/PaintGame';
import HandwriteNumber from './games/HandwriteNumber';
import NumberShapeGame from './games/NumberShapeGame';
import FreezeGame from './games/FreezeGame';
import PuzzleGame from './games/PuzzleGame';
import TypingGame from './games/TypingGame';
import { recognitionClass } from './recognition';
export default function ExerciseView({page,lesson,onSuccess,onWrong,onRestart,onRoundSpeech,narration,effects}: {page:Exercise;lesson:Lesson;onSuccess:(playPraise?:boolean)=>void;onWrong:()=>void;onRestart:()=>void;onRoundSpeech:(prompt:RoundSpeech|null)=>void;narration:boolean;effects:boolean}) {
 const [selected,setSelected]=useState<string[]>([]); const [found,setFound]=useState<number[]>([]); const [built,setBuilt]=useState<number[]>([]);const [entry,setEntry]=useState('');const [revealed,setRevealed]=useState(false);
 const [items]=useState<Choice[]>(()=>{
  const answer=answerFor(page);
  const base=page.choices??numberChoices(answer).map(n=>({id:String(n),label:String(n),correct:n===answer}));
  if(!page.wordChoicePool)return shuffled(base);
  const correctCount=base.filter(choice=>choice.correct).length;
  const correct=shuffled(page.wordChoicePool.filter(choice=>choice.correct));
  const usedPictures=new Set<string>();
  function pick(pool:Choice[],count:number){
   return pool.filter(choice=>{
    if(!choice.emoji||usedPictures.has(choice.emoji))return false;
    usedPictures.add(choice.emoji);
    return true;
   }).slice(0,count);
  }
  const answers=pick(correct,correctCount);
  usedPictures.clear();
  answers.forEach(choice=>{if(choice.emoji)usedPictures.add(choice.emoji);});
  const distractors=pick(shuffled(page.wordChoicePool.filter(choice=>!choice.correct)),base.length-correctCount);
  return answers.length+distractors.length===base.length?shuffled([...answers,...distractors]):shuffled(base);
 });
 const [exampleOrder]=useState(()=>shuffled((page.examples??[]).map((_,index)=>index)));
 const font=(i=0)=>recognitionClass(`${lesson.id}/${page.id}`,i);
 if(page.kind==='tic-tac-toe'||page.kind==='four-in-a-row')return <LineGame drop={page.kind==='four-in-a-row'} onComplete={onSuccess} onRestart={onRestart} effects={effects}/>;
 if(page.traceCells)return <TraceRow cells={page.traceCells} rtl={lesson.theme==='hebrew'} onSuccess={onSuccess}/>;
 if(page.kind==='number-shape')return <NumberShapeGame target={page.target} letters={page.letters} onSuccess={onSuccess} onWrong={onWrong}/>;
 if(page.kind==='handwrite')return <>{page.count!==undefined&&<div className="objects">{Array.from({length:Math.min(20,page.count)},(_,i)=><span className="object" key={i}>{page.emoji??'🍎'}</span>)}</div>}<HandwriteNumber answer={answerFor(page)} onSuccess={onSuccess} onWrong={onWrong}/></>;
 if(page.kind==='paint')return <PaintGame target={page.target} onComplete={onSuccess} onRestart={onRestart} narration={narration} effects={effects}/>;
 if(page.kind==='castle-defense')return <CastleDefense onComplete={onSuccess} onRestart={onRestart} effects={effects}/>;
 if(page.kind==='egg-match')return <EggMatchGame onComplete={onSuccess} onRestart={onRestart} onRoundSpeech={onRoundSpeech} effects={effects}/>;
 if(page.kind==='logic'&&page.logicMode)return <LogicGame mode={page.logicMode} onComplete={onSuccess} onRestart={onRestart} onRoundSpeech={onRoundSpeech} effects={effects}/>;
 if(page.kind==='kitchen')return <KitchenGame onComplete={onSuccess} onRestart={onRestart} onRoundSpeech={onRoundSpeech} effects={effects}/>;
 if(page.kind==='freeze')return <FreezeGame onComplete={onSuccess} onRestart={onRestart} narration={narration} effects={effects}/>;
 if(page.kind==='puzzle')return <PuzzleGame onComplete={onSuccess} onRestart={onRestart} narration={narration} effects={effects}/>;
 if(page.kind==='typing')return <TypingGame mode={page.typingMode??'find'} locale={page.keyboardLocale??lesson.locale} targets={page.targets} sequences={page.sequences} onComplete={onSuccess} onRestart={onRestart} narration={narration} effects={effects}/>;
 const answer=answerFor(page); const choose=(correct:boolean)=>correct?onSuccess():onWrong();
 const objects=(count:number,clickable=false)=><div className="objects">{Array.from({length:Math.max(0,Math.min(count,20))},(_,i)=><button key={i} className={`object ${selected.includes(String(i))?'counted':''}`} aria-label={`${page.emoji??'פריט'} ${i+1}`} onClick={()=>{if(!clickable)return;setSelected(v=>v.includes(String(i))?v:[...v,String(i)]);speak(String(selected.includes(String(i))?selected.indexOf(String(i))+1:selected.length+1),'he',undefined,narration);}}>{page.emoji??'🍎'}{clickable&&selected.includes(String(i))&&<small>{selected.indexOf(String(i))+1}</small>}</button>)}</div>;
 const options=<div className="choices">{items.map(choice=><button key={choice.id} className={`choice ${selected.includes(choice.id)?'chosen':''}`} onClick={()=>choose(!!choice.correct)}>{choice.image?<img src={assetUrl(choice.image)} alt=""/>:choice.emoji&&<span className="choice-emoji">{choice.emoji}</span>}<span className={font(Number(choice.id)||0)}>{choice.label}</span></button>)}</div>;
 const keypad=<><output className="number-entry" aria-live="polite">{entry||'?'}</output><div className="keypad" dir="ltr">{['1','2','3','4','5','6','7','8','9','⌫','0','✓'].map(key=><button className={key==='✓'?'submit':''} key={key} aria-label={key==='⌫'?'מחיקה':key==='✓'?'בדיקת תשובה':key} onClick={()=>key==='⌫'?setEntry(v=>v.slice(0,-1)):key==='✓'?choose(entry!==''&&Number(entry)===answer):setEntry(v=>(v+key).slice(-2))}>{key}</button>)}</div></>;
 if(page.kind==='introduce'){
  const examples=page.examples??[];
  const hero=<span className={`hero-letter ${font()}`}>{page.target}</span>;
  return <>{examples.length?hero:<button onClick={()=>onSuccess(false)} aria-label={page.target}>{hero}</button>}
   <div className="examples">{exampleOrder.map(i=>{const example=examples[i];return <button key={i} className="example" aria-pressed={found.includes(i)} onClick={()=>{
    speak(example.word,lesson.locale,example.audioId??`${lesson.id}.${page.id}.example.${i}`,narration);
    if(found.includes(i))return;
    const next=[...found,i];setFound(next);
    if(next.length===examples.length)onSuccess(false);
   }}>{example.image?<img src={assetUrl(example.image)} alt=""/>:<span className="example-emoji">{example.emoji??'✨'}</span>}
   <span className={font(i)} dir={lesson.locale==='he'?'rtl':'ltr'}>{graphemes(example.word).map((letter,j)=><span key={j} className={plain(example.highlight).includes(plain(letter))?'highlight':''}>{letter}</span>)}</span>
   <small aria-hidden="true">{found.includes(i)?'✓':'🔊'}</small></button>;})}</div></>;
 }
 if(page.kind==='trace')return <Trace target={page.target??''} strokes={page.strokes} onSuccess={onSuccess}/>;
 if(page.kind==='find'){const letters=graphemes(page.text??'');const matches=letters.map((letter,i)=>plain(letter)===plain(page.target??'')?i:-1).filter(i=>i>=0);return <><div className="find-target">מחפשים <strong>{page.target}</strong></div><div className="find-text" dir={lesson.locale==='he'?'rtl':'ltr'}>{letters.map((letter,i)=>/\s/.test(letter)?<span className="word-space" key={i}/>:<button key={i} className={`letter-tile ${font(i)} ${found.includes(i)?'found':''}`} onClick={()=>{if(found.includes(i))return;if(matches.includes(i)){const next=[...found,i];setFound(next);if(next.length===matches.length)onSuccess();}else onWrong();}}>{letter}</button>)}</div><p className="muted">{found.length} / {matches.length} נמצאו</p></>;}
 if(page.kind==='color'||page.kind==='select'){const correct=items.filter(c=>c.correct).map(c=>c.id);return <div className="color-grid selection-grid">{items.map((choice,i)=><button key={choice.id} className={`color-choice ${selected.includes(choice.id)?'painted chosen-picture':''}`} aria-pressed={selected.includes(choice.id)} onClick={()=>{if(!choice.correct){onWrong();return;}if(selected.includes(choice.id))return;const next=[...selected,choice.id];setSelected(next);if(correct.every(id=>next.includes(id)))onSuccess();}}>{choice.image?<img src={assetUrl(choice.image)} alt=""/>:choice.emoji?<span>{choice.emoji}</span>:null}<strong className={`${!choice.emoji?'pictured-label':''} ${font(i)}`}>{choice.label}</strong>{selected.includes(choice.id)&&<small>✓</small>}</button>)}</div>;}
 if(page.kind==='match')return <>{page.target&&<div className={`match-target ${font()}`}>{page.target}</div>}{options}</>;
 if(page.kind==='count')return <>{objects(page.count??answer,true)}<p className="muted">אפשר לגעת בכל פריט ולספור יחד</p>{options}</>;
 if(page.kind==='arithmetic'){const [a,b]=page.operands??[0,0];return <><div className="math-scene"><div className="math-group"><div className="objects">{Array.from({length:a},(_,i)=><span className={`object ${page.operation==='-'&&i>=a-b?'removed-object':''}`} key={i}>{page.emoji??'🍎'}</span>)}</div><span>{page.operation==='-'?`היו ${a}, לקחנו ${b}`:'בהתחלה'}</span></div>{page.operation==='+'&&<><span className="math-sign">+</span><div className="math-group">{objects(b)}<span>מוסיפים</span></div></>}<span className="math-sign">= ?</span></div><button className="quiet" onClick={()=>setRevealed(true)}>נראה ביחד 👀</button>{revealed&&<div className="result-demo">{page.operation==='-'?'נשארו לנו:':'יש לנו ביחד:'} {objects(answer)}</div>}{page.responseMode==='handwrite'?<HandwriteNumber answer={answer} onSuccess={onSuccess} onWrong={onWrong}/>:page.responseMode==='keypad'?keypad:options}</>;}
 if(page.kind==='keypad')return <>{page.text&&<div className={`match-target ${font()}`}>{page.text}</div>}{page.count!==undefined&&objects(page.count,true)}{keypad}</>;
 if(page.kind==='build')return <><div className="build-slots" dir={lesson.locale==='he'?'rtl':'ltr'}>{graphemes(page.target??'').map((_,i)=><span className={font(i)} key={i}>{page.letters?.[built[i]]??'·'}</span>)}</div><div className="letter-bank" dir={lesson.locale==='he'?'rtl':'ltr'}>{page.letters?.map((letter,i)=><button key={i} disabled={built.includes(i)} onClick={()=>{const next=[...built,i];const word=next.map(index=>page.letters?.[index]).join('');if(!plain(page.target??'').startsWith(plain(word))){onWrong();return;}setBuilt(next);speak(letter,lesson.locale,undefined,narration);if(plain(word)===plain(page.target??''))onSuccess();}}>{letter}</button>)}</div><button className="quiet" onClick={()=>setBuilt(v=>v.slice(0,-1))}>↶ אות אחת אחורה</button></>;
 return null;
}
