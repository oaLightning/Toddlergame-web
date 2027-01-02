export type Point={x:number;y:number};

export function circleTravel(previous:Point,next:Point,center:Point,minRadius:number){
  const a={x:previous.x-center.x,y:previous.y-center.y};
  const b={x:next.x-center.x,y:next.y-center.y};
  if(Math.min(Math.hypot(a.x,a.y),Math.hypot(b.x,b.y))<minRadius)return 0;
  const delta=Math.atan2(a.x*b.y-a.y*b.x,a.x*b.x+a.y*b.y);
  return Math.abs(delta)<=Math.PI/2?Math.abs(delta):0;
}

export function nearDrop(point:Point,rect:{left:number;top:number;right:number;bottom:number},margin=27){
  return point.x>=rect.left-margin&&point.x<=rect.right+margin&&point.y>=rect.top-margin&&point.y<=rect.bottom+margin;
}

export function pressingMotion(from:Point,to:Point){
  const x=to.x-from.x,y=to.y-from.y;
  return Math.hypot(x,y)<12||(y>=18&&y>=Math.abs(x));
}

export type Rolling={anchor:number;direction:number;strokes:number};
export function rollMotion(previous:Rolling,x:number,strokeWidth:number):Rolling{
  const distance=x-previous.anchor;
  if(Math.abs(distance)<strokeWidth)return previous;
  const direction=Math.sign(distance);
  return {anchor:x,direction,strokes:previous.strokes+Number(direction!==previous.direction)};
}
