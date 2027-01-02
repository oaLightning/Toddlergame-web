// The CSS rule handles browsers that honor overscroll-behavior at the root.
// Some mobile browsers still begin their refresh gesture at the top boundary.
export function preventPullToRefresh(root:HTMLElement){
  let start: {id:number; x:number; y:number; target:Element} | undefined;

  function scrollCanMoveUp(target:Element){
    for(let element:Element|null=target;element;element=element.parentElement){
      if(element.scrollTop>1&&(
        element===document.scrollingElement||/auto|scroll|overlay/.test(getComputedStyle(element).overflowY)
      ))return true;
    }
    return (document.scrollingElement?.scrollTop??0)>1;
  }

  root.addEventListener('touchstart',event=>{
    start=undefined;
    if(event.touches.length!==1||!(event.target instanceof Element))return;
    const touch=event.touches[0];
    start={id:touch.identifier,x:touch.clientX,y:touch.clientY,target:event.target};
  },{passive:true});

  root.addEventListener('touchmove',event=>{
    if(!start||event.touches.length!==1){start=undefined;return;}
    const touch=event.touches[0],down=touch.clientY-start.y;
    if(touch.identifier===start.id&&down>8&&down>Math.abs(touch.clientX-start.x)&&
        event.cancelable&&!scrollCanMoveUp(start.target))event.preventDefault();
  },{passive:false});

  const clear=()=>{start=undefined;};
  root.addEventListener('touchend',clear,{passive:true});
  root.addEventListener('touchcancel',clear,{passive:true});
}
