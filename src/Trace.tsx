import { useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { traceComplete } from './learning';
const paths: Record<string,string[]> = {
 'א':['M58 38 L143 161','M140 38 V67 L105 92','M95 108 L60 130 V163'], 'ב':['M62 45 H135 V155 H55','M55 155 H150'], 'ג':['M114 45 V134 L65 163','M112 128 L145 160'], 'ד':['M45 45 H150','M130 45 V160'],
 '0':['M100 35 C35 35 35 165 100 165 C165 165 165 35 100 35'], '1':['M75 65 L104 38 V163'], '2':['M55 65 C65 15 152 28 146 78 C140 110 65 134 55 162 H150'], '3':['M55 45 C135 10 163 85 100 98 C172 100 152 188 55 155'], '4':['M125 35 L55 120 H155','M130 35 V165'], '5':['M145 40 H65 V95 C165 65 172 185 60 155'], '6':['M140 40 C60 18 23 169 104 167 C173 166 165 80 100 95 L61 117'], '7':['M50 40 H150 L85 165'], '8':['M100 97 C20 60 80 8 125 40 C170 75 100 97 100 97 C15 120 50 180 110 165 C175 154 166 108 100 97'], '9':['M139 92 C153 12 43 17 53 85 C59 135 134 108 139 70 C145 139 105 171 65 163'],
 'A':['M40 160 L100 35 L160 160','M67 111 H134'], 'B':['M55 165 V35 H110 C165 35 164 94 105 98 H55','M100 98 C174 95 176 165 110 165 H55'], 'C':['M150 55 C75 -5 15 85 60 145 C90 182 130 165 150 145'], 'D':['M55 35 V165 H95 C175 165 175 35 95 35 Z'],
};
export default function Trace({ target, strokes, onSuccess, guide=0, active=true, compact=false }: {target:string;strokes?:string[];onSuccess:()=>void;guide?:number;active?:boolean;compact?:boolean}) {
 const guides=useRef<(SVGPathElement|null)[]>([]); const covered=useRef(new Set<string>()); const [ink,setInk]=useState<string[]>([]);  const drawing=useRef<number|null>(null); const done=useRef(false); const previousPoint=useRef<{x:number;y:number}|null>(null);
 const tracePaths=strokes ?? paths[target.toUpperCase()];
 const point=(event:PointerEvent<SVGSVGElement>)=>{
  const matrix=event.currentTarget.getScreenCTM();
  return matrix?new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse()):null;
 };
 function move(event:PointerEvent<SVGSVGElement>,start=false) { if(drawing.current!==event.pointerId||done.current)return; const p=point(event); if(!p)return; const previous=start?p:previousPoint.current??p; previousPoint.current=p; setInk(previous=>start?[...previous,`M${p.x} ${p.y}`]:previous.map((d,i)=>i===previous.length-1?`${d} L${p.x} ${p.y}`:d)); const strokeCoverage:{covered:number;total:number}[]=[]; guides.current.forEach((path,index)=>{if(!path)return;const length=path.getTotalLength(); const stroke={covered:0,total:0};for(let k=0;k<=length;k+=5){stroke.total++;const q=path.getPointAtLength(k);const dx=p.x-previous.x,dy=p.y-previous.y; const fraction=Math.max(0,Math.min(1,((q.x-previous.x)*dx+(q.y-previous.y)*dy)/(dx*dx+dy*dy||1))); if(Math.hypot(q.x-(previous.x+fraction*dx),q.y-(previous.y+fraction*dy))<18)covered.current.add(`${index}:${k}`);if(covered.current.has(`${index}:${k}`))stroke.covered++;}strokeCoverage.push(stroke);});if(traceComplete(strokeCoverage)&&!done.current){done.current=true;onSuccess();}}
 return <div className="trace-wrap"><svg className="trace-canvas" viewBox="0 0 200 200" aria-label={`עקבו אחרי ${target}`} onPointerDown={e=>{if(!active||done.current||drawing.current!==null||e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);drawing.current=e.pointerId;move(e,true);}} onPointerMove={e=>move(e)} onLostPointerCapture={e=>{if(drawing.current===e.pointerId)drawing.current=null;}}>
 <path d="M15 165 H185 M15 35 H185" stroke="#eadfeb" strokeDasharray="3 5"/>
 {tracePaths?tracePaths.map((d,i)=><path key={i} ref={el=>{guides.current[i]=el;}} d={d} fill="none" stroke="#c39bd1" opacity={[.64,.47,.31,.16,0][guide]} strokeDasharray={guide===2?"10 8":undefined} strokeWidth={guide===2?13:20} strokeLinecap="round" strokeLinejoin="round"/>):<text x="100" y="155" textAnchor="middle" fontSize="145" fill="#e5d2eb" fontFamily="Arial">{target}</text>}
 {(guide<=1||guide===4)&&tracePaths?.map((d,i)=>{const start=d.match(/M\s*([\d.]+)[ ,]+([\d.]+)/i);return start?<g key={`start-${i}`} pointerEvents="none"><circle cx={Number(start[1])} cy={Number(start[2])} r={guide===4?5:8} fill="#b38bc6"/>{guide===0&&<text x={Number(start[1])} y={Number(start[2])+3} textAnchor="middle" fontSize="9" fill="white">{i+1}</text>}</g>:null;})}
 {ink.map((d,i)=><path key={i} d={d} fill="none" stroke="#a16bb9" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round"/>)}
 </svg>{!compact&&<div className="trace-tools"><button disabled={done.current} onClick={()=>{setInk([]);covered.current.clear();}}>↶ נתחיל מחדש</button></div>}{!tracePaths&&<button className="primary" onClick={onSuccess}>סיימתי לצייר ✓</button>}</div>;
}

export function TraceRow({cells,practice,rtl,onSuccess}:{
 cells:{target:string;strokes:string[]}[];practice:boolean;rtl:boolean;onSuccess:()=>void;
}){
 const [index,setIndex]=useState(0);
 const [attempts,setAttempts]=useState<Record<number,number>>({});
 return <div className="trace-practice">
  <div className="trace-row" dir={rtl?'rtl':'ltr'} style={{gridTemplateColumns:`repeat(${cells.length}, minmax(0, 1fr))`}}>
   {cells.map((cell,i)=><div className="trace-cell" key={i} data-current={i===index} data-finished={i<index}>
    <Trace key={attempts[i]??0} {...cell} compact active={i===index}
      guide={practice?i:0} onSuccess={()=>{setIndex(i+1);if(i===cells.length-1)onSuccess();}}/>
   </div>)}
  </div>
  <button className="quiet" disabled={index===cells.length} onClick={()=>setAttempts(a=>({...a,[index]:(a[index]??0)+1}))}>↶ לנסות שוב כאן</button>
 </div>;
}
