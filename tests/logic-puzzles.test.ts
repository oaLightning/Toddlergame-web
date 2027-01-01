import test from 'node:test';
import assert from 'node:assert/strict';
import {logicChallengeStart,logicRoundCount,makeLogicRounds,orderClueMatches} from '../src/games/logic-puzzles.ts';

const features=['color','figure','dots'] as const;
const modes=['pattern','odd','matrix','transform','order'] as const;

function randomFrom(seed:number){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
}

test('each sequence has one continuation, including gaps with three repeating features',()=>{
  for(let seed=1;seed<=40;seed++){
    const rounds=makeLogicRounds('pattern',randomFrom(seed));
    assert.equal(rounds.length,logicRoundCount);
    for(const round of rounds){
      const gap=round.board.indexOf(null);
      assert(gap>=0);
      assert.equal(round.board.filter(tile=>tile===null).length,1);
      const candidates=round.choices.flatMap((choice,index)=>features.every(key=>{
        const shown=round.board.map(token=>token?.[key]);
        const period=shown.findIndex((_,index)=>{
          const step=index+1;
          const track=new Map();
          return step<=3&&shown.every((value,i)=>{
            if(value===undefined)return true;
            const slot=i%step;
            if(track.has(slot))return track.get(slot)===value;
            track.set(slot,value);
            return true;
          });
        })+1;
        assert(period>0);
        return shown.find((value,i)=>value!==undefined&&i%period===gap%period)===choice[key];
      })?[index]:[]);
      assert.deepEqual(candidates,[round.correct]);
    }
  }
});

test('odd-card rounds have one outlier in the single cards or the rule for pairs',()=>{
  for(let seed=1;seed<=40;seed++){
    for(const round of makeLogicRounds('odd',randomFrom(seed))){
      if(round.companions){
        const checked=round.prompt==='odd-pair-two'?['color','dots']:
          [round.prompt==='odd-pair-color'?'color':'figure'];
        const exceptions=round.choices.flatMap((tile,index)=>
          checked.some(key=>tile[key]!==round.companions[index][key])?[index]:[]);
        assert.deepEqual(exceptions,[round.correct]);
        continue;
      }
      const outliers=features.flatMap(key=>round.choices.flatMap((token,index)=>
        round.choices.filter(choice=>choice[key]===token[key]).length===1?[index]:[]));
      assert.deepEqual(outliers,[round.correct]);
    }
  }
});

test('the matrix has exactly one answer satisfying its row and column rules',()=>{
  for(let seed=1;seed<=40;seed++){
    for(const round of makeLogicRounds('matrix',randomFrom(seed))){
      const size=round.columns;
      const lines=Array.from({length:size},(_,index)=>index);
      assert.equal(round.board.filter(tile=>tile===null).length,1);
      const cyclicColors=round.prompt.startsWith('matrix-cycle');
      const cyclicFigures=round.prompt==='matrix-cycle-two'||round.prompt==='matrix-cycle-dots';
      const distinct=(tiles,key)=>new Set(tiles.map(tile=>tile[key])).size===size;
      const same=(tiles,key)=>tiles.every(tile=>tile[key]===tiles[0][key]);
      const possible=round.choices.flatMap((choice,index)=>{
        const tiles=round.board.map(tile=>tile??choice);
        const swap=round.prompt==='matrix-swap';
        const solved=lines.every(line=>{
          const row=lines.map(column=>tiles[line*size+column]);
          const column=lines.map(row=>tiles[row*size+line]);
          const colorOK=cyclicColors?distinct(row,'color')&&distinct(column,'color'):same(swap?column:row,'color');
          const figureOK=cyclicFigures?distinct(row,'figure')&&distinct(column,'figure'):same(swap?row:column,'figure');
          const dotsOK=round.prompt==='matrix-dots'?distinct(row,'dots')&&distinct(column,'dots'):
            round.prompt==='matrix-cycle-dots'?same(column,'dots'):true;
          return colorOK&&figureOK&&dotsOK;
        });
        return solved?[index]:[];
      });
      assert.deepEqual(possible,[round.correct]);
    }
  }
});

test('the magic machine applies only the demonstrated changes',()=>{
  for(let seed=1;seed<=40;seed++){
    const rounds=makeLogicRounds('transform',randomFrom(seed));
    assert.equal(rounds.length,18);
    for(const [level,round] of rounds.entries()){
      const [example,result,question,gap]=round.board;
      assert.equal(gap,null);
      const changed=features.filter(key=>example[key]!==result[key]);
      assert.equal(changed.length,level<logicChallengeStart?1:2);
      assert(changed.every(key=>question[key]===example[key]));
      const solutions=round.choices.flatMap((choice,index)=>features.every(key=>
        choice[key]===(changed.includes(key)?result[key]:question[key]))?[index]:[]);
      assert.deepEqual(solutions,[round.correct]);
    }
  }
});

test('even outside the answer list, exactly one seating order fits every clue',()=>{
  function permutations(people:number[]):number[][]{
    return people.length===0?[[]]:people.flatMap(person=>
      permutations(people.filter(other=>other!==person)).map(rest=>[person,...rest]));
  }
  for(let seed=1;seed<=40;seed++){
    const rounds=makeLogicRounds('order',randomFrom(seed));
    assert.equal(rounds.length,18);
    for(const [level,round] of rounds.entries()){
      const answer=round.choices[round.correct];
      assert.equal(answer.length,level>=logicChallengeStart?4:level<3?2:3);
      assert.equal(new Set(answer).size,answer.length);
      for(const choice of round.choices)assert.deepEqual([...choice].sort(),[...answer].sort());
      const solutions=permutations(answer).filter(lineup=>round.clues.every(clue=>orderClueMatches(lineup,clue)));
      assert.deepEqual(solutions,[answer]);
      assert.equal(new Set(round.choices.map(choice=>choice.join(','))).size,round.choices.length);
    }
  }
});

test('replaying each game reshuffles the cards and the answer order',()=>{
  for(const mode of modes){
    const first=makeLogicRounds(mode,randomFrom(1));
    const second=makeLogicRounds(mode,randomFrom(2));
    assert.notDeepEqual(first,second);
    if(mode!=='order'){
      assert(first.some(round=>round.figures==='friends'));
      assert(first.some(round=>round.figures==='shapes'));
    }
    assert(new Set(first.map(round=>round.correct)).size>=2);
  }
});
