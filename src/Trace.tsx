import { useId, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { traceComplete } from './learning';
const paths: Record<string,string[]> = {
 'א':['M58 38 L143 161','M140 38 V67 L105 92','M95 108 L60 130 V163'], 'ב':['M62 45 H135 V155 H55','M55 155 H150'], 'ג':['M114 45 V134 L65 163','M112 128 L145 160'], 'ד':['M45 45 H150','M130 45 V160'],
 '0':['M100 35 C35 35 35 165 100 165 C165 165 165 35 100 35'], '1':['M75 65 L104 38 V163'], '2':['M55 65 C65 15 152 28 146 78 C140 110 65 134 55 162 H150'], '3':['M55 45 C135 10 163 85 100 98 C172 100 152 188 55 155'], '4':['M125 35 L55 120 H155','M130 35 V165'], '5':['M145 40 H65 V95 C165 65 172 185 60 155'], '6':['M140 40 C60 18 23 169 104 167 C173 166 165 80 100 95 L61 117'], '7':['M50 40 H150 L85 165'], '8':['M100 97 C20 60 80 8 125 40 C170 75 100 97 100 97 C15 120 50 180 110 165 C175 154 166 108 100 97'], '9':['M139 92 C153 12 43 17 53 85 C59 135 134 108 139 70 C145 139 105 171 65 163'],
 'A':['M40 160 L100 35 L160 160','M67 111 H134'], 'B':['M55 165 V35 H110 C165 35 164 94 105 98 H55','M100 98 C174 95 176 165 110 165 H55'], 'C':['M150 55 C75 -5 15 85 60 145 C90 182 130 165 150 145'], 'D':['M55 35 V165 H95 C175 165 175 35 95 35 Z'],
};

type Point = {x:number; y:number};
type Stroke = {points:Point[]; filled:Set<number>};
const brushWidth = 28;

function distanceToSwipe(point:Point, start:Point, end:Point) {
 const dx=end.x-start.x,dy=end.y-start.y;
 const lengthSq=dx*dx+dy*dy;
 const t=lengthSq?Math.max(0,Math.min(1,((point.x-start.x)*dx+(point.y-start.y)*dy)/lengthSq)):0;
 return Math.hypot(point.x-start.x-t*dx,point.y-start.y-t*dy);
}

function paintedPath({points,filled}:Stroke) {
 return points.map((point,i)=>{
  if(!filled.has(i))return '';
  const command=filled.has(i-1)?'L':'M';
  // A tiny segment lets a single filled sample render with the round cap.
  const dot=command==='M'&&!filled.has(i+1)?`h.01`:'';
  return `${command}${point.x.toFixed(2)} ${point.y.toFixed(2)}${dot}`;
 }).join(' ');
}

export default function Trace({target,strokes,onSuccess,active=true,compact=false}:{
 target:string;strokes?:string[];onSuccess:()=>void;active?:boolean;compact?:boolean;
}) {
 const guideId=useId();
 const guides=useRef<(SVGPathElement|null)[]>([]);
 const samples=useRef<Stroke[]>([]);
 const pointer=useRef<number|null>(null);
 const previousPoint=useRef<Point|null>(null);
 const done=useRef(false);
 const [fill,setFill]=useState<string[]>([]);
 const [finished,setFinished]=useState(false);
 const tracePaths=strokes??paths[target.toUpperCase()];

 function trace(event:PointerEvent<SVGSVGElement>){
  if(pointer.current!==event.pointerId||done.current)return;
  const matrix=event.currentTarget.getScreenCTM();
  if(!matrix)return;
  const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
  const previous=previousPoint.current??point;
  previousPoint.current=point;
  if(!samples.current.length){
   samples.current=guides.current.flatMap(path=>{
    if(!path)return [];
    const length=path.getTotalLength(),segments=Math.max(1,Math.ceil(length/3));
    return [{points:Array.from({length:segments+1},(_,i)=>path.getPointAtLength(i*length/segments)),filled:new Set<number>()}];
   });
  }
  let changed=false;
  for(const stroke of samples.current){
   stroke.points.forEach((sample,i)=>{
    if(stroke.filled.has(i)||distanceToSwipe(sample,previous,point)>brushWidth/2+4)return;
    stroke.filled.add(i);
    changed=true;
   });
  }
  if(!changed)return;
  const coverage=samples.current.map(stroke=>({covered:stroke.filled.size,total:stroke.points.length}));
  if(traceComplete(coverage)){
   done.current=true;
   setFinished(true);
   onSuccess();
  }else setFill(samples.current.map(paintedPath));
 }

 const strokeStyle={fill:'none',strokeWidth:brushWidth,strokeLinecap:'round',strokeLinejoin:'round'} as const;
 return <div className="trace-wrap"><svg className="trace-canvas" viewBox="0 0 200 200"
  aria-label={`עקבו אחרי ${target}`}
  onPointerDown={event=>{
   if(!active||done.current||pointer.current!==null||event.button!==0)return;
   event.currentTarget.setPointerCapture(event.pointerId);
   pointer.current=event.pointerId;
   previousPoint.current=null;
   trace(event);
  }}
  onPointerMove={trace} onPointerUp={trace}
  onLostPointerCapture={event=>{if(pointer.current===event.pointerId)pointer.current=null;}}>
  <defs><mask id={guideId} maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="200">
   {tracePaths?.map((d,i)=><path key={i} d={d} stroke="white" {...strokeStyle}/>)}
  </mask></defs>
  <path d="M15 165 H185 M15 35 H185" stroke="#eadfeb" strokeDasharray="3 5"/>
  {tracePaths?tracePaths.map((d,i)=><path key={i} ref={element=>{guides.current[i]=element;}} d={d}
    stroke={finished?'#9251b1':'#e6ceee'} {...strokeStyle}/>)
   :<text x="100" y="155" textAnchor="middle" fontSize="145" fill="#e5d2eb" fontFamily="Arial">{target}</text>}
  {!finished&&<g mask={`url(#${guideId})`} pointerEvents="none">
   {fill.map((d,i)=><path key={i} d={d} stroke="#9251b1" {...strokeStyle}/>)}
  </g>}
  {!finished&&tracePaths?.map((d,i)=>{
   const start=d.match(/M\s*([\d.]+)[ ,]+([\d.]+)/i);
   if(!start)return null;
   return <g key={i} pointerEvents="none">
    <circle cx={start[1]} cy={start[2]} r="6" fill="#ae81c2"/>
    <text x={start[1]} y={Number(start[2])+3} textAnchor="middle" fontSize="8" fill="white">{i+1}</text>
   </g>;
  })}
 </svg>{!compact&&tracePaths&&<div className="trace-tools"><button disabled={finished} onClick={()=>{
  samples.current.forEach(stroke=>stroke.filled.clear());
  setFill([]);
 }}>↶ נתחיל מחדש</button></div>}
 {!tracePaths&&<button className="primary" onClick={onSuccess}>סיימתי לצייר ✓</button>}</div>;
}

export function TraceRow({cells,rtl,onSuccess}:{
 cells:{target:string;strokes:string[]}[];rtl:boolean;onSuccess:()=>void;
}){
 const [index,setIndex]=useState(0);
 const [attempts,setAttempts]=useState<Record<number,number>>({});
 return <div className="trace-practice">
  <div className="trace-row" dir={rtl?'rtl':'ltr'} style={{gridTemplateColumns:`repeat(${cells.length}, minmax(0, 1fr))`}}>
   {cells.map((cell,i)=><div className="trace-cell" key={i} data-current={i===index} data-finished={i<index}>
    <Trace key={attempts[i]??0} {...cell} compact active={i===index} onSuccess={()=>{
     setIndex(i+1);
     if(i===cells.length-1)onSuccess();
    }}/>
   </div>)}
  </div>
  <button className="quiet" disabled={index===cells.length} onClick={()=>setAttempts(a=>({...a,[index]:(a[index]??0)+1}))}>↶ לנסות שוב כאן</button>
 </div>;
}
