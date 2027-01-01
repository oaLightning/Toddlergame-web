import type { LogicMode } from '../types';
import type prompts from '../content/puzzle-prompts.json';

type LogicPrompt = keyof typeof prompts.logic;

export const logicColors = [
  {name:'ורוד', fill:'#f4a9cb', ink:'#8d385d'},
  {name:'סגול', fill:'#c6a7ee', ink:'#5f3d91'},
  {name:'כחול', fill:'#98ccf6', ink:'#245d8f'},
  {name:'טורקיז', fill:'#90dccc', ink:'#18645b'},
  {name:'צהוב', fill:'#f9d17d', ink:'#8b550a'},
  {name:'כתום', fill:'#f4a276', ink:'#8b4429'},
] as const;

export const logicShapes = [
  ['circle','עיגול'],['square','ריבוע'],['triangle','משולש'],
  ['diamond','מעוין'],['star','כוכב'],['heart','לב'],
] as const;

export const logicFriends = [
  ['bluey','בלואי'],['bingo','בינגו'],['elsa','אלזה'],['olaf','אולף'],
  ['moana','מואנה'],['pua','פואה'],['shrek','שרק'],['donkey','חמור'],
] as const;

export type LogicToken = {color:number; figure:number; dots:number};
type Feature = keyof LogicToken;
type Random = ()=>number;
type Palette = Record<Feature,number[]>;
export type LogicTileRound = {
  mode:Exclude<LogicMode,'order'>;
  prompt:LogicPrompt;
  figures:'shapes'|'friends';
  board:(LogicToken|null)[];
  columns:number;
  choices:LogicToken[];
  companions?:LogicToken[];
  correct:number;
};
export type OrderClue =
  | {kind:'seat'; friend:number; seat:number}
  | {kind:'left'|'next'|'just-left'; first:number; second:number};
export type OrderRound = {
  mode:'order'; size:number; clues:OrderClue[]; choices:number[][]; correct:number;
};
export type LogicRound = LogicTileRound|OrderRound;

const indices=(length:number)=>Array.from({length},(_,index)=>index);
const pick=<T>(items:readonly T[],random:Random)=>items[Math.floor(random()*items.length)];
function shuffled<T>(items:readonly T[],random:Random):T[]{
  const order=[...items];
  for(let i=order.length-1;i>0;i--){
    const other=Math.floor(random()*(i+1));
    [order[i],order[other]]=[order[other],order[i]];
  }
  return order;
}

function options(answer:LogicToken,features:Feature[],palette:Palette,count:number,random:Random){
  const alternatives=features.map(feature=>shuffled(palette[feature].filter(value=>value!==answer[feature]),random)
    .map(value=>({...answer,[feature]:value})));
  const close=alternatives.map(set=>set[0]);
  const extra=shuffled(alternatives.flatMap(set=>set.slice(1)),random);
  const choices=shuffled([answer,...close,...extra].slice(0,count),random);
  return {choices,correct:choices.indexOf(answer)};
}

function pattern(level:number,palette:Palette,random:Random){
  const {color,figure}=palette;
  if(level>=logicChallengeStart){
    const marked=level>=16;
    const colorPeriod=level>=20?3:2;
    const figurePeriod=level>=20?2:3;
    const dotPeriod=level>=20?3:2;
    const missing=pick([1,2,3,4,5],random);
    const row=indices(7).map((index):LogicToken=>({
      color:color[index%colorPeriod], figure:figure[index%figurePeriod],
      dots:marked?palette.dots[(index+1)%dotPeriod]:0,
    }));
    const prompt:LogicPrompt=marked?'pattern-gap-dots':'pattern-gap';
    const features:Feature[]=marked?['color','figure','dots']:['color','figure'];
    return {prompt,board:row.map((tile,index)=>index===missing?null:tile),columns:row.length,
      ...options(row[missing],features,palette,4,random)};
  }
  const phase=Math.floor(level/3);
  const colorFirst=phase===0;
  const figureOnly=phase===1;
  const repeat=figureOnly?pick([[0,0,1],[0,1,1]],random):[0,1,2];
  const shown=colorFirst?4+level%2:6;
  const prompts:LogicPrompt[]=['pattern-color','pattern-figure','pattern-both','pattern-two'];
  const tokenAt=(index:number):LogicToken=>({
    color:color[figureOnly?0:phase===2?index%3:index%2],
    figure:figure[colorFirst?0:repeat[index%3]],
    dots:0,
  });
  const answer=tokenAt(shown);
  const features:Feature[]=colorFirst?['color']:figureOnly?['figure']:['color','figure'];
  return {prompt:prompts[phase],board:[...indices(shown).map(tokenAt),null],columns:shown+1,
    ...options(answer,features,palette,level<6?3:4,random)};
}

function oddPairs(level:number,palette:Palette,random:Random){
  const focus:Feature[]=level<16?['color']:level<20?['figure']:['color','dots'];
  const prompt:LogicPrompt=level<16?'odd-pair-color':level<20?'odd-pair-figure':'odd-pair-two';
  const changed=pick(focus,random);
  const pairs=indices(5).map(index=>{
    const token={color:pick(palette.color,random),figure:pick(palette.figure,random),dots:pick(palette.dots,random)};
    const other={...token};
    for(const feature of ['color','figure','dots'] as const){
      if(focus.includes(feature)&&!(index===0&&feature===changed))continue;
      other[feature]=pick(palette[feature].filter(value=>value!==token[feature]),random);
    }
    return {token,other,odd:index===0};
  });
  const mixed=shuffled(pairs,random);
  return {prompt,board:[],columns:2,choices:mixed.map(pair=>pair.token),
    companions:mixed.map(pair=>pair.other),correct:mixed.findIndex(pair=>pair.odd)};
}

function oddOneOut(level:number,palette:Palette,random:Random){
  if(level>=logicChallengeStart)return oddPairs(level,palette,random);
  const phase=Math.floor(level/3);
  const features:Feature[]=['color','figure','dots'];
  const differing=phase<3?features[phase]:pick(features,random);
  const prompts:LogicPrompt[]=['odd-color','odd-figure','odd-dots','odd-secret'];
  const count=phase===0?4:phase===3?6:5;
  const ordinary=indices(count-1).map((_,index):LogicToken=>{
    const pair=index%2;
    return {
      color:palette.color[differing==='color'||phase===0?0:pair],
      figure:palette.figure[differing==='figure'||phase===0?0:pair],
      dots:phase<2?0:palette.dots[differing==='dots'?0:pair],
    };
  });
  const answer={...pick(ordinary,random),[differing]:palette[differing][differing==='dots'||phase===0?1:2]};
  const choices=shuffled([...ordinary,answer],random);
  return {prompt:prompts[phase],board:[],columns:phase===3?3:count===5?3:2,
    choices,correct:choices.indexOf(answer)};
}

function matrix(level:number,palette:Palette,random:Random){
  const columns=level<6?2:3;
  const swap=level>=3&&level<6;
  const rotatedColors=level>=logicChallengeStart;
  const rotatedFigures=level>=16;
  const marked=level>=9&&(!rotatedColors||level>=20);
  const missing=level<3?3:Math.floor(random()*columns*columns);
  const grid=indices(columns*columns).map((index):LogicToken=>{
    const row=Math.floor(index/columns), column=index%columns;
    return {
      color:palette.color[rotatedColors?(row+column)%columns:swap?column:row],
      figure:palette.figure[rotatedFigures?(row+2*column)%columns:swap?row:column],
      dots:marked?palette.dots[rotatedColors?column:(row+column)%columns]:0,
    };
  });
  const prompt:LogicPrompt=rotatedFigures?(marked?'matrix-cycle-dots':'matrix-cycle-two'):
    rotatedColors?'matrix-cycle-color':marked?'matrix-dots':swap?'matrix-swap':'matrix-basic';
  const features:Feature[]=marked?['color','figure','dots']:['color','figure'];
  const visiblePalette=rotatedColors?{...palette,color:palette.color.slice(0,columns),figure:palette.figure.slice(0,columns)}:palette;
  return {prompt,board:grid.map((tile,index)=>index===missing?null:tile),columns,
    ...options(grid[missing],features,visiblePalette,columns===2?3:4,random)};
}

function transform(level:number,palette:Palette,random:Random){
  const features=['color','figure','dots'] as const;
  const first:LogicToken={color:palette.color[0],figure:palette.figure[0],dots:palette.dots[0]};
  const example={...first}, question={...first}, answer={...first};
  const phase=Math.floor(level/3);
  const changed=phase<3?[features[phase]]:shuffled(features,random).slice(0,phase>=4?2:1);
  for(const key of features){
    if(changed.includes(key)){
      example[key]=palette[key][1];
      answer[key]=example[key];
    }else{
      question[key]=palette[key][2];
      answer[key]=question[key];
    }
  }
  const prompts:LogicPrompt[]=['transform-color','transform-figure','transform-dots','transform-rule','transform-two','transform-two'];
  return {prompt:prompts[phase],board:[first,example,question,null],columns:2,
    ...options(answer,[...features],palette,level<6?3:4,random)};
}

export function orderClueMatches(lineup:readonly number[],clue:OrderClue){
  if(clue.kind==='seat')return lineup[clue.seat]===clue.friend;
  const left=lineup.indexOf(clue.first),right=lineup.indexOf(clue.second);
  if(clue.kind==='left')return left<right;
  if(clue.kind==='next')return Math.abs(left-right)===1;
  return right-left===1;
}

function arrangements(people:number[]):number[][]{
  if(people.length<2)return [people];
  return people.flatMap(person=>arrangements(people.filter(other=>other!==person)).map(rest=>[person,...rest]));
}

function orderPuzzle(level:number,random:Random):OrderRound{
  const size=level<3?2:level<logicChallengeStart?3:4;
  const answer=shuffled(indices(logicFriends.length),random).slice(0,size);
  const [a,b,c,d]=answer;
  const left=(first:number,second:number):OrderClue=>({kind:'left',first,second});
  const next=(first:number,second:number):OrderClue=>({kind:'next',first,second});
  const seat=(friend:number,position:number):OrderClue=>({kind:'seat',friend,seat:position});
  let plan:OrderClue[];
  switch(Math.floor(level/3)){
    case 0: plan=[left(a,b)]; break;
    case 1: plan=[seat(b,1),left(a,c)]; break;
    case 2: plan=[left(a,b),left(b,c)]; break;
    case 3: plan=[seat(a,0),next(a,b)]; break;
    case 4: plan=pick([[seat(a,0),next(a,b),left(c,d)],[seat(d,3),next(c,d),left(a,b)]],random); break;
    default: plan=[seat(b,1),left(a,c),left(b,d),{kind:'just-left',first:c,second:d}];
  }
  const clues=shuffled(plan,random);
  const distractors=shuffled(arrangements(answer),random)
    .filter(lineup=>!clues.every(clue=>orderClueMatches(lineup,clue)))
    .map(lineup=>({lineup,score:clues.filter(clue=>orderClueMatches(lineup,clue)).length}))
    .sort((a,b)=>b.score-a.score)
    .slice(0,level<6?2:3).map(candidate=>candidate.lineup);
  const choices=shuffled([answer,...distractors],random);
  return {mode:'order',size,clues,choices,correct:choices.indexOf(answer)};
}

const makeRound={pattern,odd:oddOneOut,matrix,transform};
export const logicChallengeStart=12;
export const logicRoundCount=24;
export function makeLogicRounds(mode:LogicMode,random=Math.random):LogicRound[]{
  if(mode==='order')return indices(18).map(level=>orderPuzzle(level,random));
  return indices(mode==='transform'?18:logicRoundCount).map(level=>{
    const figures=level>=3&&level%3===1?'friends':'shapes';
    const palette={
      color:shuffled(indices(logicColors.length),random),
      figure:shuffled(indices(figures==='friends'?logicFriends.length:logicShapes.length),random),
      dots:shuffled([1,2,3],random),
    };
    return {mode,figures,...makeRound[mode](level,palette,random)};
  });
}
