import test from 'node:test';
import assert from 'node:assert/strict';
import {circleTravel,nearDrop,pressingMotion,rollMotion} from '../src/games/kitchen-motion.ts';

test('stirring tracks a circle and ignores passes through the center',()=>{
  const center={x:50,y:50};
  const circle=Array.from({length:17},(_,i)=>{
    const angle=i*Math.PI/8;
    return {x:50+28*Math.cos(angle),y:50+28*Math.sin(angle)};
  });
  const total=circle.slice(1).reduce((sum,p,i)=>sum+circleTravel(circle[i],p,center,12),0);
  assert(Math.abs(total-2*Math.PI)<.01);
  assert.equal(circleTravel({x:30,y:50},center,center,12),0);
  assert.equal(circleTravel({x:30,y:50},{x:70,y:50},center,12),0);
});

test('rolling needs back-and-forth strokes, not distance traveled in one direction',()=>{
  let roll={anchor:50,direction:0,strokes:0};
  for(const x of [75,100,140,190])roll=rollMotion(roll,x,25);
  assert.equal(roll.strokes,1);
  roll=rollMotion(roll,150,25);
  roll=rollMotion(roll,180,25);
  assert.equal(roll.strokes,3);
});

test('dropping allows a near miss and pressing allows a downward swipe or tap',()=>{
  const bounds={left:20,right:80,top:100,bottom:170};
  assert(nearDrop({x:95,y:105},bounds));
  assert(!nearDrop({x:120,y:105},bounds));
  assert(pressingMotion({x:5,y:5},{x:8,y:6}));
  assert(pressingMotion({x:5,y:5},{x:8,y:50}));
  assert(!pressingMotion({x:5,y:5},{x:75,y:20}));
});
