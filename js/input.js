// Single-pointer gestures. A cancelled drag must never become a tap.
let cancelGesture=null;
export function cancelInput(){cancelGesture?.()}
export function moveable(button,{tap,move,drop,cancel}){
  let touch=null, consumed=false;
  function reset(){
    if(!touch)return;
    const id=touch.pointerId;
    touch=null;cancelGesture=null;
    if(button.hasPointerCapture(id))button.releasePointerCapture(id);
    cancel?.();
  }
  button.onpointerdown=e=>{
    if(button.disabled||!e.isPrimary||e.button!==0||cancelGesture)return;
    consumed=false;
    touch={x:e.clientX,y:e.clientY,pointerId:e.pointerId};
    button.setPointerCapture(e.pointerId);cancelGesture=reset;
  };
  button.onpointermove=e=>{
    if(!touch||touch.pointerId!==e.pointerId)return;
    const dx=e.clientX-touch.x,dy=e.clientY-touch.y;
    if(!consumed && Math.hypot(dx,dy)<7)return;
    consumed=true;move?.(dx,dy,e);
  };
  button.onpointerup=e=>{
    if(!touch||touch.pointerId!==e.pointerId)return;
    if(consumed)drop?.(e);
    reset();
  };
  button.onpointercancel=button.onlostpointercapture=()=>{if(touch){consumed=true;reset()}};
  button.onclick=e=>{
    if(e.detail && (consumed||e.detail>1))return;
    tap();
  };
}
