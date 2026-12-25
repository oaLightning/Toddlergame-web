import {useState} from 'react';
import {assetUrl, sound} from '../audio';

const characters = [
 {id:'bluey',name:'בלואי'}, {id:'bingo',name:'בינגו'}, {id:'elsa',name:'אלזה'},
 {id:'anna',name:'אנה'}, {id:'moana',name:'מואנה'}, {id:'rapunzel',name:'רפונזל'},
 {id:'maui',name:'מאווי'}, {id:'pua',name:'פואה'}, {id:'heihei',name:'היי היי'},
 {id:'shrek',name:'שרק'}, {id:'donkey',name:'חמור'},
];
type Player = 0 | 1;

export function winningCells(board:readonly (Player|null)[], columns:number, goal:number):number[] {
 const rows=board.length/columns;
 const directions=[[0,1],[1,0],[1,1],[1,-1]];
 for(let i=0;i<board.length;i++){
  const player=board[i];
  if(player===null)continue;
  const row=Math.floor(i/columns), column=i%columns;
  for(const [dr,dc] of directions){
   const endRow=row+(goal-1)*dr, endColumn=column+(goal-1)*dc;
   if(endRow>=rows||endColumn<0||endColumn>=columns)continue;
   const line=Array.from({length:goal},(_,n)=>i+n*(dr*columns+dc));
   if(line.every(cell=>board[cell]===player))return line;
  }
 }
 return [];
}

export default function LineGame({drop,onComplete,onRestart,effects}:{
 drop:boolean; onComplete:()=>void; onRestart:()=>void; effects:boolean;
}){
 const columns=drop?7:3, rows=drop?6:3, goal=drop?4:3;
 const emptyBoard=()=>Array<Player|null>(columns*rows).fill(null);
 const [players,setPlayers]=useState([characters[0],characters[1]]);
 const [board,setBoard]=useState(emptyBoard);
 const turn:Player=board.filter(cell=>cell!==null).length%2===0?0:1;
 const winningLine=winningCells(board,columns,goal);
 const winner=board[winningLine[0]]??null;
 const finished=winner!==null||board.every(cell=>cell!==null);
 const playing=board.some(cell=>cell!==null)&&!finished;
 const name=drop?'ארבע בשורה':'שלוש בשורה';

 function reset(){
  setBoard(emptyBoard());
  onRestart();
 }

 function place(cell:number){
  if(finished||board[cell]!==null)return;
  const next=board.map((player,i)=>i===cell?turn:player);
  setBoard(next);
  if(winningCells(next,columns,goal).length||next.every(player=>player!==null))onComplete();
  else if(effects)sound(true);
 }

 function dropIn(column:number){
  for(let row=rows-1;row>=0;row--){
   const cell=row*columns+column;
   if(board[cell]===null){place(cell);return;}
  }
 }

 function piece(player:Player|null){
  return player!==null&&<img draggable={false} src={assetUrl(`characters/${players[player].id}.webp`)} alt=""/>;
 }

 return <div className="tic-tac-toe">
  <div className="tic-pickers">{players.map((player,index)=><label key={index}>
   {piece(index as Player)}
   <select aria-label={index===0?'דמות לשחקנית הראשונה':'דמות לשחקנית השנייה'} value={player.id} disabled={playing} onChange={e=>{
    const choice=characters.find(character=>character.id===e.target.value);
    if(!choice)return;
    reset();setPlayers(current=>current.map((character,i)=>i===index?choice:character));
   }}>
    {characters.filter(character=>character.id!==players[1-index].id).map(character=>
     <option key={character.id} value={character.id}>{character.name}</option>)}
   </select>
  </label>)}</div>
  <p className="tic-status" role="status">
   {!finished&&piece(turn)}
   {winner!==null?`${players[winner].name}: ${name}!`:finished?'תיקו!':'התור של '+players[turn].name}
  </p>
  {drop?<div className="drop-board" role="group" aria-label="לוח ארבע בשורה">
   {Array.from({length:columns},(_,column)=><button key={column}
    aria-label={`טור ${column+1}, ${board.filter((player,i)=>i%columns===column&&player===null).length} מקומות פנויים`}
    disabled={finished||board[column]!==null} onClick={()=>dropIn(column)}>
    {Array.from({length:rows},(_,row)=>{
     const cell=row*columns+column;
     return <span key={row} className={winningLine.includes(cell)?'winning-cell':''}>{piece(board[cell])}</span>;
    })}
   </button>)}
  </div>:<div className="tic-board" role="group" aria-label="לוח איקס עיגול">
   {board.map((player,i)=><button key={i} className={winningLine.includes(i)?'winning-cell':''}
    aria-label={`משבצת ${i+1}${player===null?'':': '+players[player].name}`}
    disabled={finished||player!==null} onClick={()=>place(i)}>{piece(player)}</button>)}
  </div>}
  {finished&&<button className="quiet" onClick={reset}>↶ נשחק שוב</button>}
 </div>;
}
