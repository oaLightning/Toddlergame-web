import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { assetUrl, sound, speak } from '../audio';
import './play-games.css';
import './freeze.css';
import { advanceFreezeTarget, freezeSpeed, initialFreezeTarget } from './freeze-logic';

interface GameProps { onComplete: (playPraise?:boolean) => void; onRestart?: () => void; narration: boolean; effects: boolean }
const gardens = [
  [['🌸','פרח'],['🦋','פרפר'],['⭐','כוכב'],['🎈','בלון'],['🍎','תפוח'],['🧸','דובי'],['🌈','קשת'],['🐚','צדף']],
  [['🐳','לווייתן'],['🐙','תמנון'],['🐢','צב'],['🐬','דולפין'],['🦀','סרטן'],['🐠','דג'],['🦭','כלב ים'],['🐧','פינגווין']],
  [['🦊','שועל'],['🐰','ארנב'],['🐿️','סנאי'],['🦌','אייל'],['🦉','ינשוף'],['🐻','דוב'],['🐝','דבורה'],['🦔','קיפוד']],
];
const towers = [[50,38],[34,45],[66,43],[22,29],[78,30],[42,56],[58,54],[50,70]];
function startPositions() {
  return towers.map((_,i)=>initialFreezeTarget(i, 12.5 + (i%4)*25, i<4 ? 26 : 67));
}

export default function FreezeGame({ onComplete, onRestart, narration, effects }: GameProps) {
  const stage = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement|null)[]>([]);
  const motion = useRef(startPositions());
  const caught = useRef(new Set<number>());
  const [round,setRound] = useState(0);
  const [gateOpen,setGateOpen] = useState(false);
  const [collection,setCollection] = useState<number[]>([]);
  const [beam,setBeam] = useState<{x:number;y:number}|null>(null);
  const objects = gardens[round % gardens.length];
  const count = collection.length;
  const won = count === objects.length;

  useEffect(()=>{
    const arena = stage.current;
    if (!arena || won) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame=0, last=0;
    function tick(now:number) {
      if (!arena) return;
      const dt = last ? (now-last)/1000 : 0;
      last = now;
      const width = arena.clientWidth, height = arena.clientHeight;
      const radius = (buttons.current.find(Boolean)?.offsetWidth ?? 62)/2 + 3;
      const speed = freezeSpeed(caught.current.size);
      if (width && height) motion.current.forEach((target,i)=>{
        const button = buttons.current[i];
        if (!button || caught.current.has(i)) return;
        const point = advanceFreezeTarget(target,dt,speed,radius/width,radius/height);
        motion.current[i] = point;
        button.style.left = `${100*point.x}%`;
        button.style.top = `${100*point.y}%`;
      });
      frame = requestAnimationFrame(tick);
    }
    function updateMotion() {
      cancelAnimationFrame(frame);
      if (reduced.matches) {
        buttons.current.forEach(button=>{if(button){button.style.left='';button.style.top='';}});
      } else frame=requestAnimationFrame(tick);
    }
    updateMotion();
    reduced.addEventListener('change',updateMotion);
    return ()=>{cancelAnimationFrame(frame);reduced.removeEventListener('change',updateMotion);};
  },[won]);

  function freeze(i:number) {
    const button = buttons.current[i];
    if (!button || !stage.current || caught.current.has(i)) return;
    const arena = stage.current.getBoundingClientRect();
    const item = button.getBoundingClientRect();
    setBeam({ x:(item.left + item.width/2 - arena.left)/arena.width*100,
              y:(item.top + item.height/2 - arena.top)/arena.height*100 });
    caught.current.add(i);
    setCollection([...caught.current]);
    if (caught.current.size === objects.length) {
      speak('איזה קסם! הכול קפוא. הצלחת!', 'he', 'game.freeze.win', narration);
      onComplete(false);
    } else if (effects) sound(true);
  }

  function cast(event:PointerEvent<HTMLDivElement>) {
    // Allow a fingertip to land just outside a moving bubble.
    let nearest = -1, distance = Infinity;
    buttons.current.forEach((button,i)=>{
      if (!button || caught.current.has(i)) return;
      const rect = button.getBoundingClientRect();
      const d = Math.hypot(event.clientX-rect.left-rect.width/2,event.clientY-rect.top-rect.height/2);
      if (d < distance && d <= rect.width/2+14) { nearest=i; distance=d; }
    });
    if (nearest<0)return false;
    freeze(nearest);
    return true;
  }

  function replay() {
    onRestart?.();
    caught.current.clear();
    motion.current=startPositions();
    setCollection([]);
    setBeam(null);
    setGateOpen(false);
    setRound(value=>value+1);
  }

  return <div className="freeze-game">
    <div className="ice-collection" role="status" aria-label={`${count} מתוך ${objects.length}`}>
      {objects.map((_,i)=><span key={i} aria-hidden="true">{i<count ? <b>{objects[collection[i]][0]}</b> : '❄'}</span>)}
    </div>
    <div ref={stage} className="freeze-stage" aria-label="גן הקסם של אלזה" data-speed={freezeSpeed(count).toFixed(2)}
      onPointerDown={event=>{
        if(event.button!==0 || won)return;
        event.currentTarget.setPointerCapture(event.pointerId);
        if(!cast(event)&&effects)sound(false);
      }}
      onPointerMove={event=>{if(event.currentTarget.hasPointerCapture(event.pointerId))cast(event);}}>
      <div className="ice-palace" aria-hidden="true">
        {towers.slice(0,count).map(([left,height],i)=><i key={i} style={{left:left+'%',height:height+'%'}}/>)}
      </div>
      <span className="ice-hill ice-hill-one"/><span className="ice-hill ice-hill-two"/>
      <figure className="elsa-helper"><img src={assetUrl('characters/elsa.webp')} alt="אלזה"/></figure>
      {beam&&<svg className="freeze-beam" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" key={count}>
        <line x1="13" y1="77" x2={beam.x} y2={beam.y} className="beam-glow"/>
        <line x1="13" y1="77" x2={beam.x} y2={beam.y} className="beam-core"/>
        <circle cx={beam.x} cy={beam.y} r="6" className="beam-ring"/>
      </svg>}
      {objects.map(([icon,name],i)=>collection.includes(i)?null:
        <button key={i} ref={button=>{buttons.current[i]=button;}} className="freeze-object"
          style={{gridArea:`${Math.floor(i/4)+1} / ${i%4+1}`}}
          onClick={event=>{if(event.detail===0)freeze(i);}} aria-label={`הקפיאי ${name}`}>
          <span className="freeze-item-icon" aria-hidden="true">{icon}</span>
        </button>)}
      {won&&<>
        <button className="primary freeze-replay" onClick={replay}>נשחק שוב ❄️</button>
        <button className="ice-gate" aria-expanded={gateOpen} onClick={()=>{
          setGateOpen(open=>!open);
          if(effects)sound(true);
        }}>{gateOpen?'סגרי את השער':'פתחי את הארמון 🚪'}</button>
        {gateOpen&&<div className="ice-guests" aria-label="אוצרות הארמון">
          {objects.map(([icon,name])=><span key={name} role="img" aria-label={name}>{icon}</span>)}
        </div>}
      </>}
    </div>
    <div className="ice-hint">{won?'✨ בנית ארמון קרח!': 'לחצי על הבועות או החליקי עליהן באצבע'}</div>
  </div>;
}
