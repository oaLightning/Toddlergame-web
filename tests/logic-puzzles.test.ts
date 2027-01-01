import test from 'node:test';
import assert from 'node:assert/strict';
import {logicRoundCount,makeLogicRounds} from '../src/games/logic-puzzles.ts';
import type {LogicToken} from '../src/games/logic-puzzles.ts';

const features=['color','figure','dots'] as const;

function randomFrom(seed:number){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
}

test('the shortest repeating pattern has exactly one continuation among the choices',()=>{
  for(let seed=1;seed<=40;seed++){
    const rounds=makeLogicRounds('pattern',randomFrom(seed));
    assert.equal(rounds.length,logicRoundCount);
    for(const round of rounds){
      const shown=round.board.slice(0,-1) as LogicToken[];
      assert.equal(round.board.at(-1),null);
      const candidates=round.choices.flatMap((choice,index)=>features.every(key=>{
        const values=shown.map(token=>token[key]);
        const period=values.findIndex((_,index)=>{
          const step=index+1;
          return step<=Math.floor(values.length/2)&&values.every((value,i)=>value===values[i%step]);
        })+1;
        assert(period>0);
        return choice[key]===values[values.length%period];
      })?[index]:[]);
      assert.deepEqual(candidates,[round.correct]);
    }
  }
});

test('odd-card rounds contain one outlier across all visible individual features',()=>{
  for(let seed=1;seed<=40;seed++){
    for(const round of makeLogicRounds('odd',randomFrom(seed))){
      const outliers=features.flatMap(key=>{
        const singletons=round.choices.flatMap((token,index)=>
          round.choices.filter(choice=>choice[key]===token[key]).length===1?[index]:[]);
        return singletons;
      });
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
      const possible=round.choices.flatMap((choice,index)=>{
        const tiles=round.board.map(tile=>tile??choice);
        const swap=round.prompt==='matrix-swap';
        const solved=lines.every(line=>{
          const row=lines.map(column=>tiles[line*size+column]);
          const column=lines.map(row=>tiles[row*size+line]);
          const rowKey=swap?'figure':'color', columnKey=swap?'color':'figure';
          return row.every(tile=>tile[rowKey]===row[0][rowKey])
            && column.every(tile=>tile[columnKey]===column[0][columnKey])
            && (round.prompt!=='matrix-dots'||[row,column].every(tiles=>new Set(tiles.map(tile=>tile.dots)).size===size));
        });
        return solved?[index]:[];
      });
      assert.deepEqual(possible,[round.correct]);
    }
  }
});

test('replaying each game reshuffles its colors, figures and answer order',()=>{
  for(const mode of ['pattern','odd','matrix'] as const){
    const first=makeLogicRounds(mode,randomFrom(1));
    const second=makeLogicRounds(mode,randomFrom(2));
    assert.notDeepEqual(first,second);
    assert(first.some(round=>round.figures==='friends'));
    assert(first.some(round=>round.figures==='shapes'));
    assert(new Set(first.map(round=>round.correct)).size>=2);
  }
});
