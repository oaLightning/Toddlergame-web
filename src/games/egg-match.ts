export const eggColors = [
  {name:'ורודה',fill:'#f7b8d2',outline:'#983d67'},
  {name:'צהובה',fill:'#ffda86',outline:'#8e540a'},
  {name:'ירוקה',fill:'#b3e8c9',outline:'#286b56'},
  {name:'סגולה',fill:'#d8c2f8',outline:'#684390'},
  {name:'כחולה',fill:'#a9d7ff',outline:'#285b95'},
];

export const eggShapes = [
  {name:'עגולה',path:'M50 9 C30 9 12 36 12 59 C12 80 28 91 50 91 S88 80 88 59 C88 36 70 9 50 9Z'},
  {name:'ארוכה',path:'M50 4 C34 4 27 33 25 55 C23 78 33 96 50 96 S77 78 75 55 C73 33 66 4 50 4Z'},
  {name:'מחודדת',path:'M50 5 C44 5 16 45 16 65 C16 82 30 92 50 92 S84 82 84 65 C84 45 56 5 50 5Z'},
];

export const eggPatterns = [
  {name:'נקודות',path:'M40 45 a5 5 0 1 0 0 .1 M60 56 a5 5 0 1 0 0 .1 M44 68 a4 4 0 1 0 0 .1'},
  {name:'פסים',path:'M39 43 L63 48 M37 54 L62 59 M40 65 L58 69'},
  {name:'חצים',path:'M41 65 L50 42 L59 65 M45 55 H55 M36 59 V65 M64 51 V57'},
  {name:'גלים',path:'M36 46 Q43 38 50 46 T64 46 M36 56 Q43 48 50 56 T64 56 M36 66 Q43 58 50 66 T64 66'},
];

export type Egg = {color:number;shape:number;pattern:number;angle:number};
export type Rule = 'color' | 'shape' | 'pattern' | 'combo' | 'colorShape' | 'rotate' | 'rotateShape' | 'all';
export type Round = {rule:Rule;target:Egg;choices:Egg[]};
export const rules:Rule[]=['color','shape','pattern','combo','colorShape','rotate','rotateShape','all'];

const shapes=eggColors.flatMap((_,color)=>eggShapes.flatMap((_,shape)=>eggPatterns.map((_,pattern)=>({color,shape,pattern,angle:0}))));
const features = {
  color:['color'], shape:['shape'], pattern:['pattern'], combo:['color','pattern'],
  colorShape:['color','shape'], rotate:['pattern'], rotateShape:['shape','pattern'],
  all:['color','shape','pattern'],
} as const;

export function eggMatches(candidate:Egg, target:Egg, rule:Rule) {
  return features[rule].every(key=>candidate[key]===target[key]);
}

function sample<T>(items:readonly T[], random:()=>number) {
  return items[Math.floor(random()*items.length)];
}

function shuffle<T>(items:readonly T[], random:()=>number) {
  const result=[...items];
  for(let i=result.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}

export function makeEggRound(rule:Rule,random=Math.random,size=rules.indexOf(rule)<3?4:6,previous?:Egg):Round {
  const keys=features[rule];
  const seeds=previous?shapes.filter(egg=>!eggMatches(egg,previous,rule)):shapes;
  const target=sample(seeds,random);
  const plain=rule==='color'||rule==='shape'||rule==='colorShape';
  const rotated=rule==='rotate'||rule==='rotateShape'||rule==='all';
  const candidates=plain?shapes.filter(egg=>egg.pattern===0):shapes;
  // Aim for one distractor per clue that comes close but misses that clue.
  const almost=keys.length>1?keys.map(key=>sample(candidates.filter(egg=>
    keys.every(feature=>feature===key?egg[feature]!==target[feature]:egg[feature]===target[feature])),random)):[];
  const other=candidates.filter(egg=>!almost.includes(egg)&&!eggMatches(egg,target,rule));
  const answer=sample(candidates.filter(egg=>eggMatches(egg,target,rule)),random);
  const choices=shuffle([answer,...almost,...shuffle(other,random).slice(0,size-almost.length-1)],random);
  const display=(egg:Egg,angle:number)=>({...egg,pattern:plain?-1:egg.pattern,angle});
  return {rule,target:display(target,0),choices:choices.map(egg=>display(egg,rotated?sample([90,180,270],random):0))};
}

export function makeEggLevels(random=Math.random):Round[]{
  const levels:Round[]=[];
  for(const rule of rules){
    for(let difficulty=0;difficulty<3;difficulty++){
      const previous=levels.at(-1);
      const size=rules.indexOf(rule)<3?(difficulty===0?3:4):6;
      levels.push(makeEggRound(rule,random,size,previous?.rule===rule?previous.target:undefined));
    }
  }
  return levels;
}

export const eggLevelCount=rules.length*3;
