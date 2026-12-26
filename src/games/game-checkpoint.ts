export const gameCheckpoints={
  eggMatch:'toddlergame.egg-match.level',
  castleDefense:'toddlergame.castle-defense.level',
};

export function readCheckpoint(key:string, levels:number) {
  try {
    const saved=Number(window.localStorage.getItem(key));
    return Number.isInteger(saved)&&saved>=0&&saved<levels?saved:0;
  }catch{return 0;}
}

export function saveCheckpoint(key:string, level:number) {
  try { window.localStorage.setItem(key,String(level)); }
  catch { /* The game still works if the browser blocks storage. */ }
}

export function clearGameCheckpoints() {
  try { for(const key of Object.values(gameCheckpoints))window.localStorage.removeItem(key); }
  catch { /* The game still works if the browser blocks storage. */ }
}
