import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { CharacterAsset, Lesson, RoundSpeech, Theme } from './types';
import { lessons } from './content';
import { replayLesson } from './content/replay';
import { parseProgress, progressKey } from './learning';
import { assetUrl, sound, speak, stopSpeech, enableAudio, subscribeAudio, getAudioStatus, feedbackSpeech } from './audio';
import ExerciseView from './ExerciseView';
import AudioReview from './AudioReview';
import { includePrivatePhotos } from './privacy';
import { nextCameoSpot } from './cameos';
import type { CameoSpot } from './cameos';
import { clearGameCheckpoints } from './games/game-checkpoint';
const STORAGE='asia-library-progress-v1';
const sections: {id:Theme;label:string;icon:string;description:string}[]=[{id:'hebrew',label:'אותיות בעברית',icon:'א',description:'מכירים, מציירים ומגלים מילים'},{id:'english',label:'English',icon:'Aa',description:'צלילים קטנים, מילים חדשות'},{id:'numbers',label:'מספרים וחשבון',icon:'123',description:'סופרים, מוסיפים ומשחקים'},{id:'play',label:'פשוט לשחק',icon:'🪄',description:'קצת קסם, פאזלים והפתעות — בלי למהר'}];
function loadNarration(){try{return localStorage.getItem('asia-narration')!=='off';}catch{return true;}}
function speechLocale(text:string,fallback:'he'|'en') {return /[\u0590-\u05ff]/.test(text)?'he':/[a-z]/i.test(text)?'en':fallback;}
function loadProgress(){try{return parseProgress(JSON.parse(localStorage.getItem(STORAGE)??'{}'));}catch{return {};}}
export default function App(){
 const audioStatus=useSyncExternalStore(subscribeAudio,getAudioStatus);
 const [theme,setTheme]=useState<Theme>('hebrew');const [lesson,setLesson]=useState<Lesson|null>(null);const [pageIndex,setPageIndex]=useState(0);const [progress,setProgress]=useState<Record<string,true>>(loadProgress);const [narration,setNarration]=useState(loadNarration);const [effects,setEffects]=useState(true);const [parent,setParent]=useState(false);const [message,setMessage]=useState('');const [feedback,setFeedback]=useState<'success'|'wrong'|null>(null);const [characters,setCharacters]=useState<CharacterAsset[]>([]);const [cameo,setCameo]=useState<CharacterAsset|null>(null);const [cameoSpot,setCameoSpot]=useState<CameoSpot>('bottom-left');const [attempts,setAttempts]=useState(0);const [feedbackText,setFeedbackText]=useState('כל הכבוד, אסיה!');const [readyAudio,setReadyAudio]=useState(0);const successGuard=useRef(false);const importFile=useRef<HTMLInputElement>(null);const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const page=lesson?.pages[pageIndex];
 const roundSpeech=useRef<RoundSpeech|null>(null);
 const onRoundSpeech=useCallback((prompt:RoundSpeech|null)=>{
  roundSpeech.current=prompt;
  if(prompt)speak(prompt.text,'he',prompt.id,narration&&!parent);
 },[narration,parent]);
 function replayInstruction(){
  if(roundSpeech.current){
   const {id,text}=roundSpeech.current;
   speak(text,'he',id,true);
  }else if(page&&lesson){
   const text=page.speech??page.instruction;
   speak(text,speechLocale(text,lesson.locale),page.audioId??`${lesson.id}.${page.id}`,true);
  }
 }
 useEffect(()=>{try{localStorage.setItem(STORAGE,JSON.stringify(progress));}catch{setMessage('הדפדפן לא הצליח לשמור. אפשר לייצא את ההתקדמות במסך ההורים.');}},[progress]);
 useEffect(()=>{try{localStorage.setItem('asia-narration',narration?'on':'off');}catch{/* Narration still works without persistence. */}},[narration]);
 useEffect(()=>{fetch(assetUrl('audio/manifest.json'),{cache:'no-store'}).then(r=>r.ok?r.json():{}).then(data=>setReadyAudio(Object.values(data).filter((entry:unknown)=>!!entry&&typeof entry==='object'&&(entry as {status?:string}).status==='ready').length)).catch(()=>{});},[]);
 useEffect(()=>{fetch(assetUrl('characters/manifest.json')).then(r=>r.ok?r.json():[]).then(data=>{const list:CharacterAsset[]=Array.isArray(data)?data:data.characters??data.assets??[];setCharacters(list.filter(character=>character.group!=='defense-opponents'));}).catch(()=>{});},[]);
 useEffect(()=>{successGuard.current=false;if(timer.current)clearTimeout(timer.current);setFeedback(null);setAttempts(0);setCameo(null);if(page&&lesson&&page.kind!=='egg-match'&&page.kind!=='logic'&&page.kind!=='kitchen'){speak(page.speech??page.instruction,speechLocale(page.speech??page.instruction,lesson.locale),page.audioId??`${lesson.id}.${page.id}`,narration);return stopSpeech;}},[lesson,pageIndex,narration]);
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
 useEffect(()=>{if(!parent)return;const before=document.activeElement as HTMLElement;const dialog=document.querySelector('.parent-modal') as HTMLElement;dialog.querySelector<HTMLButtonElement>('button')?.focus();const handler=(e:KeyboardEvent)=>{if(e.key==='Escape')setParent(false);if(e.key==='Tab'){const items=Array.from(dialog.querySelectorAll<HTMLElement>('button,input:not([hidden]),summary'));const first=items[0],last=items[items.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}};document.addEventListener('keydown',handler);return()=>{document.removeEventListener('keydown',handler);before?.focus();};},[parent]);
 useEffect(()=>{
  if(feedback!=='success'||!lesson||lesson.theme==='play'||parent)return;
  const advance=setTimeout(()=>{
   if(pageIndex+1<lesson.pages.length)setPageIndex(pageIndex+1);
   else setLesson(null);
  },2500);
  return ()=>clearTimeout(advance);
 },[feedback,lesson,pageIndex,parent]);
 function succeed(playPraise=true){if(!lesson||!page||successGuard.current)return;successGuard.current=true;if(timer.current)clearTimeout(timer.current);if(page.kind!=='castle-defense')setProgress(v=>({...v,[progressKey(lesson.id,page.id)]:true}));setFeedback('success');setCameoSpot(previous=>nextCameoSpot(previous));if(effects)sound(true);setFeedbackText(playPraise?feedbackSpeech(true,lesson.locale,narration):'כל הכבוד!');if(characters.length){const favorites=characters.filter(c=>['bluey','bingo','elsa','anna','moana','ariel','rapunzel'].includes(c.id));const pool=Math.random()<.75&&favorites.length?favorites:characters;setCameo(pool[Math.floor(Math.random()*pool.length)]);}}
 function restartGame(){successGuard.current=false;setFeedback(null);setCameo(null);setAttempts(0);}
 function wrong(){if(successGuard.current)return;setFeedback('wrong');setAttempts(v=>v+1);if(effects)sound(false);feedbackSpeech(false,lesson?.locale??'he',narration);if(timer.current)clearTimeout(timer.current);timer.current=setTimeout(()=>setFeedback(null),700);}
 function openLesson(book:Lesson){stopSpeech();setLesson(replayLesson(book));setPageIndex(0);}
 function exportProgress(){const blob=new Blob([JSON.stringify({version:1,completed:progress},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='asia-progress.json';link.click();URL.revokeObjectURL(url);}
 function resetProgress(){if(confirm('למחוק את סימוני ההתקדמות במכשיר הזה?')){clearGameCheckpoints();setProgress({});setMessage('ההתקדמות אופסה.');}}
 return <div className={lesson?"app-shell in-lesson":"app-shell"} dir="rtl"><header className="topbar"><button className="brand" onClick={()=>{stopSpeech();setLesson(null);}}><span className="brand-icon">✿</span><span>הספרייה הקטנה <strong>של אסיה</strong></span></button><div className="header-actions"><button className="audio-start" onClick={()=>{enableAudio();setNarration(true);}}>🔈 {audioStatus.activated?'בדיקת קול':'הפעלת קול'}</button><button className="icon-button" aria-label={narration?'כיבוי קריינות':'הפעלת קריינות'} onClick={()=>setNarration(v=>!v)}>{narration?'🔊':'🔇'}</button><button className="parent-button" onClick={()=>setParent(true)}>להורים <span>⚙</span></button></div></header>
 {audioStatus.error&&!lesson&&<p className="audio-status-banner" role="status">{audioStatus.error} <button onClick={enableAudio}>הפעלת קול</button></p>}
 {!lesson?<main className="library"><div className="welcome">{includePrivatePhotos?<img className="asia-portrait" src={assetUrl('portraits/asia.webp')} alt="אסיה"/>:<span className="welcome-magic" aria-hidden="true">🌷</span>}<div className="eyebrow">לומדים בקצב שלך</div><h1>איזה סיפור נפתח היום?</h1><p>אותיות, מספרים וקצת קסם.<br className="mobile-only"/> בוחרים ספר ומתחילים לשחק.</p><span className="welcome-flower flower-one">✧</span><span className="welcome-flower flower-two">✿</span></div><nav className="theme-tabs" aria-label="תחומי לימוד">{sections.map(section=><button key={section.id} className={theme===section.id?'active':''} onClick={()=>setTheme(section.id)}><span className="tab-icon">{section.icon}</span><span>{section.label}</span></button>)}</nav><div className="shelf-heading"><div><h2>{sections.find(s=>s.id===theme)?.label}</h2><p>{sections.find(s=>s.id===theme)?.description}</p></div><span className="free-label">כל הספרים פתוחים ✨</span></div><div className="book-grid">{lessons.filter(l=>l.theme===theme).map((book,index)=>{const done=book.pages.filter(p=>p.kind!=='castle-defense'&&progress[progressKey(book.id,p.id)]).length;return <button className={`book book-${index%4}`} style={book.color?{'--book-color':book.color} as React.CSSProperties:undefined} key={book.id} onClick={()=>openLesson(book)}><div className="book-spine"/><div className="book-topline"><span>ספר {index+1}</span><span>{done===book.pages.length?'✓':done?`${done}/${book.pages.length}`:'✧'}</span></div><div className="book-cover" dir={book.locale==='he'?'rtl':'ltr'}>{book.cover}</div><h3>{book.title}</h3><p>{book.subtitle}</p><div className="book-bottom"><span>{book.pages.length} עמודי משחק</span><span>←</span></div><div className="book-progress"><span style={{width:`${done/book.pages.length*100}%`}}/></div></button>;})}</div><footer className="library-footer"><span>🌷</span> אין למהר. אפשר לבחור, לדלג ולנסות שוב.</footer></main>:<main className="lesson-layout"><div className="lesson-toolbar">
 <button className="quiet" onClick={()=>{stopSpeech();setLesson(null);}}>→ לספרייה</button>
 <label className="level-picker"><span>{lesson.title}</span>{lesson.pages.length>1&&
  <select aria-label="בחירת עמוד" value={pageIndex} onChange={e=>{setFeedback(null);setPageIndex(Number(e.target.value));}}>
   {lesson.pages.map((p,i)=><option key={p.id} value={i}>{i+1}. {p.instruction}{progress[progressKey(lesson.id,p.id)]?' ✓':''}</option>)}
  </select>}</label>
 <button className="replay" aria-label="לשמוע שוב" onClick={replayInstruction}>🔊</button>
 </div>{page&&<section className={`exercise-page ${feedback==='wrong'?'gentle-bump':''}`}><h1>{page.instruction}</h1><div className={`exercise-content activity-${page.kind}`} key={`${lesson.id}/${page.id}`}><ExerciseView page={page} lesson={lesson} onSuccess={succeed} onWrong={wrong} onRestart={restartGame} onRoundSpeech={onRoundSpeech} narration={narration&&!parent} effects={effects}/></div>{attempts>=2&&feedback!=='success'&&<p className="help-message">💡 {page.help??'ניקח את הזמן. אפשר לספור או להסתכל יחד, ולנסות שוב.'}</p>}{feedback==='success'&&<div className="success-message" role="status"><span>✨</span> {feedbackText} <span>✨</span></div>}</section>}{feedback==='success'&&<div className="confetti" aria-hidden="true">{Array.from({length:20},(_,i)=><i key={`${pageIndex}-${i}`} style={{left:`${i*5}%`,animationDelay:`${i%5*.08}s`,background:['#cda7de','#efadc8','#a6cdbf','#e9d293'][i%4]}}/>)}</div>}{cameo&&feedback==='success'&&<aside className={`cameo cameo-${cameoSpot}`}><img src={assetUrl(cameo.src??cameo.image??cameo.path??'')} alt={cameo.name}/><span>{feedbackText} 💜</span></aside>}</main>}
 {message&&!parent&&<div className="storage-message" role="status">{message}</div>}{parent&&<div className="modal-backdrop" onClick={()=>setParent(false)}><section className="parent-modal" role="dialog" aria-modal="true" aria-labelledby="parent-title" onClick={e=>e.stopPropagation()}><button className="modal-close" aria-label="סגירה" onClick={()=>setParent(false)}>×</button><span className="eyebrow">הפינה של ההורים</span><h2 id="parent-title">משחק קטן, בקצב שלה</h2><p>ההתקדמות נשמרת רק בדפדפן הזה. אין חשבון, אין נעילות, וכל עמוד תמיד זמין.</p><label className="setting"><span>הקראת הוראות</span><input type="checkbox" checked={narration} onChange={e=>setNarration(e.target.checked)}/></label><label className="setting"><span>צלילי הצלחה וניסיון נוסף</span><input type="checkbox" checked={effects} onChange={e=>setEffects(e.target.checked)}/></label><div className="audio-diagnostics"><p>צלילים: {audioStatus.effects}. קריינות: {audioStatus.speech}.</p><button onClick={enableAudio}>🔈 הפעלת ובדיקת קול</button><button onClick={()=>sound(false)}>השמעת צליל ניסיון</button></div><div className="parent-actions"><button onClick={exportProgress}>↓ ייצוא התקדמות</button><button onClick={()=>importFile.current?.click()}>↑ ייבוא התקדמות</button></div><input hidden ref={importFile} type="file" accept="application/json,.json" onChange={async e=>{const file=e.target.files?.[0];if(!file)return;try{if(file.size>1000000)throw Error('Too large');const imported=parseProgress(JSON.parse(await file.text()));setProgress(v=>({...v,...imported}));setMessage('ההתקדמות נטענה בהצלחה.');}catch{setMessage('הקובץ לא מתאים. נבחר קובץ התקדמות שיוצא מהמשחק.');}e.target.value='';}}/><button className="reset-progress" onClick={resetProgress}>איפוס ההתקדמות במכשיר</button><AudioReview/><p className="small-note">הקלטות קריינות מוכנות: {readyAudio}. {readyAudio===0?'כרגע המשחק משתמש בקול המכשיר, אם זמין.':'כשאין הקלטה מתאימה נשתמש בקול המכשיר, אם זמין.'} הקריינות המוכנה נוצרת באמצעות AI. אפשר להוסיף הקלטות הורים בהמשך.</p>{message&&<p role="status">{message}</p>}</section></div>}
 </div>;
}
