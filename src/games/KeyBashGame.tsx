import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { sound } from '../audio';
import './hatch.css';

interface GameProps { onComplete: () => void; onRestart?: () => void; narration: boolean; effects: boolean }
const eggs = [
  { shell: '#ffcedc', spots: '#ce749a', fluff: '#ffdc74', wing: '#ffb950' },
  { shell: '#c9f3eb', spots: '#58a798', fluff: '#ffbca4', wing: '#f49481' },
  { shell: '#e3d5ff', spots: '#9978cd', fluff: '#acdfff', wing: '#77bde6' },
];
const phases = ['ביצה', 'ביצה סדוקה', 'אפרוח מציץ', 'אפרוח בקע'];
const crack = 'M36 100 L55 85 69 103 89 87 109 104 127 86 144 100';

function Nest({ index, phase }: { index: number; phase: number }) {
  const { shell, spots, fluff, wing } = eggs[index];
  return <svg viewBox="0 0 180 200" aria-hidden="true">
    <ellipse cx="90" cy="171" rx="75" ry="10" fill="#71ac91" opacity=".35"/>
    <ellipse cx="90" cy="141" rx="77" ry="24" fill="#b87e59"/>
    {phase >= 2 && <g transform={phase === 2 ? 'translate(0 6)' : undefined}>
      <path d="M89 46 Q54 5 88 28 Q111 -6 103 30 Q135 20 96 48" fill={wing}/>
      <ellipse cx="90" cy="97" rx="56" ry="62" fill={fluff}/>
      <ellipse cx="90" cy="133" rx="35" ry="24" fill="#fff5de"/>
      {[-1,1].map(side => <g key={side} transform={`translate(90 0) scale(${side} 1)`}>
        {phase === 3 && <path d="M46 100 Q89 60 74 101 Q63 129 43 126" fill={wing}/>}
        <ellipse cx="21" cy="72" rx="6" ry="8" fill="#553745"/>
        <circle cx="23" cy="69" r="2.4" fill="white"/>
        <ellipse cx="34" cy="87" rx="9" ry="5" fill="#f47d89" opacity=".7"/>
      </g>)}
      <path d="M78 85 Q90 71 102 85 Q90 105 78 85" fill="#e87936"/>
      <path d="M78 85 Q90 71 102 85Z" fill="#ffa33c"/>
    </g>}
    {phase < 3 && <g fill={shell} stroke={spots} strokeWidth="3" strokeLinejoin="round">
      <g transform={phase === 2 ? 'translate(20 -16) scale(.78) rotate(-9 90 80)' : undefined}>
        <path d={crack + ' C140 58 114 26 90 26 S40 58 36 100Z'}/>
        <g fill={spots} stroke="none" opacity=".7">
          <circle cx="70" cy="64" r="11"/><circle cx="104" cy="49" r="7"/><circle cx="119" cy="71" r="5"/>
        </g>
      </g>
      <path d={crack + ' C156 175 24 175 36 100Z'} stroke={phase ? spots : shell}/>
      {!phase && <path d="M36 100 C24 175 156 175 144 100" fill="none"/>}
      <circle cx="108" cy="125" r="9" fill={spots}/><circle cx="60" cy="116" r="5" fill={spots}/>
    </g>}
    <path d="M13 134 Q90 158 167 134 Q157 174 90 174 T13 134" fill="#eab579" stroke="#bc8052" strokeWidth="3"/>
    <path d="M24 146 Q52 159 85 155 M75 165 Q117 160 143 147 M102 167 L129 163" fill="none" stroke="#ffdc99" strokeWidth="6" strokeLinecap="round"/>
  </svg>;
}

export default function KeyBashGame({ onComplete, onRestart, effects }: GameProps) {
  const arena = useRef<HTMLDivElement>(null);
  const lastSound = useRef(-Infinity);
  const [steps, setSteps] = useState([0, 0, 0]);
  const done = steps.every(step => step === 3);

  useEffect(() => {
    if (!document.querySelector('[role="dialog"]')) arena.current?.focus({ preventScroll: true });
  }, []);

  function restart() {
    onRestart?.();
    setSteps([0, 0, 0]);
    arena.current?.focus({ preventScroll: true });
  }

  function tap(index: number) {
    if (done) restart();
    const next = done ? [0, 0, 0] : [...steps];
    // Repeated tapping in the same spot still helps the other chicks.
    if (next[index] === 3) index = next.findIndex(step => step < 3);
    next[index]++;
    setSteps(next);
    if (next.every(step => step === 3)) {
      onComplete();
    } else if (effects && performance.now() - lastSound.current > 140) {
      sound(true);
      lastSound.current = performance.now();
    }
  }

  function keyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || document.querySelector('[role="dialog"]')) return;
    if (Array.from(event.key).length !== 1 && event.key !== 'Enter') return;
    // Preserve native activation of a specific egg for keyboard navigation.
    if (event.target !== event.currentTarget && [' ', 'Enter'].includes(event.key)) return;
    event.preventDefault();
    if (!event.repeat) tap(done ? 0 : steps.findIndex(step => step < 3));
  }

  return <div className="keybash-game">
    <div className="hatch-toolbar">
      <span role="status">{done ? 'כולם בקעו! 🌈' : `🐣 ${steps.filter(step => step === 3).length} מתוך 3`}</span>
      <button className="quiet" onClick={restart}>ביצים חדשות ↻</button>
    </div>
    <div ref={arena} tabIndex={0} role="group" aria-label="געי בביצה או הקישי על מקש" className="keybash-stage hatch-field" onKeyDown={keyDown}>
      <svg viewBox="0 0 600 300" preserveAspectRatio="none" className="hatch-hills" aria-hidden="true">
        <path fill="#bce2c4" d="M0 186 Q90 123 285 203 T600 139 V300 H0Z"/>
        <path fill="#95d4b5" d="M0 220 Q270 142 600 214 V300 H0Z"/>
        <path fill="#bde6ad" d="M0 213 Q144 254 340 213 T600 217 V300 H0Z"/>
      </svg>
      {done && <span className="hatch-rainbow" aria-hidden="true"/>}
      {steps.map((step, index) => <button key={index} className="hatch-egg" aria-label={`${phases[step]} ${index + 1}`} onClick={() => tap(index)}>
        <Nest key={step} phase={step} index={index}/>
      </button>)}
    </div>
  </div>;
}
