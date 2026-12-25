import {picture,words} from './data.js';
import {moveable} from './input.js';
export const $=id=>document.getElementById(id);
export const scene=$('scene'), tray=$('tray'), special=$('special'), pot=$('pot');
export function button(parent,label,fn,cls=''){
  const b=document.createElement('button');
  b.textContent=label;b.className=cls;b.onclick=fn;parent.append(b);
  return b;
}
export function prompt(text,lead=''){
  $('prompt').textContent=text;$('lead').textContent=lead;
  $('talk').className=text.length>24?'long':text.length>15?'medium':'';
}
export function mark(index){
  [...tray.children].forEach((node,i)=>node.classList.toggle('mark',index===i));
}
export function showItems(ids,{labels=false,tokens=false,choose}={}){
  tray.replaceChildren();
  for(const [index,id] of ids.entries()){
    const word=words[id],token=tokens||!word.food;
    const slot=document.createElement('div');slot.className='place';
    slot.innerHTML='<img class="mat" src="'+picture('mat')+'" alt="">';
    const item=button(slot,'',null,'item');
    item.setAttribute('aria-label',word.name);item.dataset.id=id;
    item.innerHTML='<span class="art'+(token?' token':'')+'" data-id="'+id+'"><img src="'+word.image+'" alt=""></span>';
 
    if(labels){
      const label=document.createElement('label');label.textContent=word.name;slot.append(label);
    }
    if(choose){
      let ghost,kept=false;
      moveable(item,{
        tap:()=>choose(index,false),
        move(dx,dy,e){
          if(!ghost){
            ghost=makeGhost(item);scene.append(ghost);
            if(!token)item.classList.add('gone');
          }
          ghost.style.transform='translate('+dx+'px,'+dy+'px)';
          pot.classList.toggle('over',over(e));
        },
        drop(e){
          if(over(e))kept=choose(index,true,ghost);
        },
        cancel(){
          pot.classList.remove('over');
          if(!kept){ghost?.remove();item.classList.remove('gone')}
          kept=false;ghost=null;
        }
      });
    }else item.disabled=true;
    tray.append(slot);
  }
}
function over(e){
  const r=pot.getBoundingClientRect();
  return e.clientX>=r.left-12&&e.clientX<=r.right+12&&e.clientY>=r.top-15&&e.clientY<=r.bottom+8;
}
export function makeGhost(item){
  const src=item.querySelector('img'), r=src.getBoundingClientRect(),s=scene.getBoundingClientRect();
  const ghost=src.cloneNode();ghost.className='ghost';
  Object.assign(ghost.style,{left:r.left-s.left+'px',top:r.top-s.top+'px',width:r.width+'px',height:r.height+'px'});
  return ghost;
}
export function hover(ghost){
  const r=$('liquid').getBoundingClientRect(),s=scene.getBoundingClientRect();
  const w=Math.min(s.width*.145,s.height*.235);
  Object.assign(ghost.style,{transform:'',left:(r.left+r.width/2-s.left-w/2)/s.width*100+'%',top:(r.top-s.top-w*.92)/s.height*100+'%',width:w/s.width*100+'%',height:w/s.height*100+'%'});
}
export function sink(item,ghost,reduced){
  ghost ||= makeGhost(item);
  const s=scene.getBoundingClientRect(),r=$('liquid').getBoundingClientRect();
  const x=r.left+r.width/2-s.left,y=r.top+r.height*.65-s.top;
  if(!item.querySelector('.token'))item.classList.add('gone');
  $('air').append(ghost);
  const g=ghost.getBoundingClientRect(), scale=Math.min(1,r.width*.75/g.width);
  const dx=x-(g.left+g.width/2-s.left),dy=y-(g.bottom-s.top);
  if(!reduced){
    ghost.animate([
      {transform:'none'},
      {transform:'translate('+dx+'px,'+(dy-s.height*.045)+'px) scale('+scale+')',offset:.64},
      {transform:'translate('+dx+'px,'+(dy+g.height*.26)+'px) scale(.12)',opacity:.2}
    ],{duration:600,fill:'forwards',easing:'ease-in-out'});
    ghost.style.transformOrigin='50% 100%';
  }else ghost.remove();
}
export function prop(id,label,action){
  const node=button(special,'',action,'prop '+id);
  node.setAttribute('aria-label',label);
  if(id==='coal')node.innerHTML='<svg viewBox="0 0 220 160"><defs><radialGradient id="heat"><stop stop-color="#fff3a8"/><stop offset=".55" stop-color="#eaa553"/><stop offset="1" stop-color="#8c4d39"/></radialGradient></defs><path d="M20 121Q17 93 50 72Q44 95 61 93Q53 61 89 36Q97 59 103 63Q123 48 115 5Q159 22 162 80Q177 72 176 62Q214 118 166 139Q80 166 20 121" fill="url(#heat)"/><path d="M37 132L52 95L87 78L110 117L103 146Z M110 146L116 117L149 84L181 108L176 133L146 147Z" fill="#69413b" stroke="#f6b45a" stroke-width="4" stroke-linejoin="round"/><path d="M52 96L78 113L103 146M121 117L151 126L171 109" fill="none" stroke="#e98d49" stroke-width="4"/></svg>';
  else if(id==='scrollpaper')node.textContent='Произнести заклинание';
  else node.innerHTML='<img src="'+picture(id)+'" alt="">';
  return node;
}
