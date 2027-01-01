import type { CSSProperties } from 'react';
import { assetUrl } from '../audio';
import { logicColors, logicFriends } from './logic-puzzles';
import type { OrderClue, OrderRound } from './logic-puzzles';

const friendName=(index:number)=>logicFriends[index][1];
const relations={
  left:{label:'משמאל',spoken:'משמאל ל',icon:'←'},
  next:{label:'ליד',spoken:'ליד ',icon:'↔'},
  'just-left':{label:'צמוד משמאל',spoken:'מיד משמאל ל',icon:'⇤'},
};

function describeClue(clue:OrderClue,size:number){
  if(clue.kind==='seat'){
    const seat=clue.seat===0?'השמאלית ביותר':clue.seat===size-1?'הימנית ביותר':
      size===3?'האמצעית':clue.seat===1?'השנייה משמאל':'השלישית משמאל';
    return `${friendName(clue.friend)} במשבצת ${seat}.`;
  }
  return `${friendName(clue.first)} ${relations[clue.kind].spoken}${friendName(clue.second)}.`;
}

export function orderSpeech(round:OrderRound){
  return `איזו שורה מתאימה לרמזים? ${round.clues.map(clue=>describeClue(clue,round.size)).join(' ')}`;
}

export function lineupName(people:readonly number[]){
  return `משמאל לימין: ${people.map(friendName).join(', ')}`;
}

function Friend({index}:{index:number}){
  const color=logicColors[index%logicColors.length].fill;
  return <span className="logic-friend" aria-hidden="true"
    style={{'--friend-color':color} as CSSProperties}>
    <img src={assetUrl(`characters/${logicFriends[index][0]}.webp`)} alt="" draggable={false}/>
  </span>;
}

export function OrderLineup({people}:{people:readonly number[]}){
  return <span className="logic-friend-line" dir="ltr" aria-hidden="true">
    {people.map(index=><Friend key={index} index={index}/>)}
  </span>;
}

export function OrderClues({round}:{round:OrderRound}){
  return <div className="logic-order-clues" role="group" aria-label="רמזי הישיבה">
    {round.clues.map((clue,index)=><div key={index} className="logic-order-clue"
      role="img" aria-label={describeClue(clue,round.size)}>
      {clue.kind==='seat'
        ?<div className="logic-clue-seats" dir="ltr" aria-hidden="true">
          {Array.from({length:round.size},(_,seat)=><span key={seat} className="logic-seat">
            {seat===clue.seat&&<Friend index={clue.friend}/>}
          </span>)}
        </div>
        :<div className="logic-clue-relation" dir="ltr" aria-hidden="true">
          <Friend index={clue.first}/>
          <span dir="rtl"><b>{relations[clue.kind].icon}</b>{relations[clue.kind].label}</span>
          <Friend index={clue.second}/>
        </div>}
    </div>)}
  </div>;
}
