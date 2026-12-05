import {useState} from 'react';
import {assetUrl, sound} from '../audio';

const characters = [
 {id:'bluey',name:'בלואי'}, {id:'bingo',name:'בינגו'}, {id:'elsa',name:'אלזה'},
 {id:'anna',name:'אנה'}, {id:'moana',name:'מואנה'}, {id:'rapunzel',name:'רפונזל'},
];
const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
type Player = 0 | 1;
const emptyBoard = () => Array<Player|null>(9).fill(null);

export default function TicTacToe({onComplete,onRestart,effects}:{
 onComplete:()=>void; onRestart:()=>void; effects:boolean;
}){
 const [players,setPlayers]=useState([characters[0],characters[1]]);
 const [board,setBoard]=useState(emptyBoard);
 const turn:Player=board.filter(cell=>cell!==null).length%2===0?0:1;
 const winningLine=lines.find(([a,b,c])=>board[a]!==null&&board[a]===board[b]&&board[a]===board[c]);
 const winner=winningLine?board[winningLine[0]]:null;
 const finished=winner!==null||board.every(cell=>cell!==null);
 const playing=board.some(cell=>cell!==null)&&!finished;

 function reset(){
  setBoard(emptyBoard());
  onRestart();
 }

 return <div className="tic-tac-toe">
  <div className="tic-pickers">{players.map((player,index)=><label key={index}>
   {index===0?'ראשונה':'שנייה'}
   <select value={player.id} disabled={playing} onChange={e=>{
    const choice=characters.find(character=>character.id===e.target.value);
    if(!choice)return;
    reset();setPlayers(current=>current.map((character,i)=>i===index?choice:character));
   }}>
    {characters.filter(character=>character.id!==players[1-index].id).map(character=>
     <option key={character.id} value={character.id}>{character.name}</option>)}
   </select>
  </label>)}</div>
  <p className="tic-status" role="status">
   {!finished&&<img src={assetUrl(`characters/${players[turn].id}.webp`)} alt=""/>}
   {winner!==null?`${players[winner].name}: שלוש בשורה!`:finished?'תיקו!':'התור של '+players[turn].name}</p>
  <div className="tic-board" aria-label="לוח איקס עיגול">
   {board.map((player,i)=><button key={i} className={winningLine?.includes(i)?'winning-cell':''}
    aria-label={`משבצת ${i+1}${player===null?'':': '+players[player].name}`}
    disabled={finished||player!==null} onClick={()=>{
     const next=board.map((cell,index)=>i===index?turn:cell);
     setBoard(next);
     if(lines.some(line=>line.every(index=>next[index]===turn))||next.every(cell=>cell!==null))onComplete();
     else if(effects)sound(true);
    }}>
    {player!==null&&<img draggable={false} src={assetUrl(`characters/${players[player].id}.webp`)} alt=""/>}
   </button>)}
  </div>
  {finished&&<button className="quiet" onClick={reset}>↶ נשחק שוב</button>}
 </div>;
}
