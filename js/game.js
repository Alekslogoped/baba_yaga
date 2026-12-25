import {words,picture,syllables,spells} from './data.js';
import {rounds,refill} from './rounds.js';
import {settings,readSettings} from './settings.js';
import {cancelInput,moveable} from './input.js';
import {playable,say,stop,effect,unlock} from './sound.js';
import {$,scene,tray,special,pot,button,prompt,showItems,mark,hover,sink,prop} from './scene.js';

let cfg=readSettings(), tasks=[], cursor=0, task, phase, errors, heat, hovering;
let paused=false, speech=[], retriesDone, hintTimer;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const quiet=()=>cfg.quiet||reduced.matches;
const actions=$('actions'),repeat=$('repeat');
const timers=new Set();
function delay(ms,fn){
  const job={ms,fn};
  timers.add(job);schedule(job);return job;
}
function schedule(job){
  job.at=performance.now();
  job.id=setTimeout(()=>{timers.delete(job);job.fn()},job.ms);
}
function discard(job){
  if(!job)return;
  clearTimeout(job.id);timers.delete(job);
}
function pause(){
  paused=true;stop();cancelInput();mark();scene.classList.add('paused');
  scene.getAnimations({subtree:true}).forEach(a=>a.pause());
  for(const t of timers){clearTimeout(t.id);t.ms=Math.max(0,t.ms-performance.now()+t.at)}
}
function resume(){
  paused=false;scene.classList.remove('paused');
  scene.getAnimations({subtree:true}).forEach(a=>{if(a.playState==='paused')a.play()});
  for(const t of timers)schedule(t);
  if(phase==='intro')show();
}
function reset(){
  stop();cancelInput();
  for(const t of timers)discard(t);
  scene.getAnimations({subtree:true}).forEach(a=>{if(!a.animationName)a.cancel()});
  scene.classList.remove('paused');
  paused=false;errors=0;speech=[];retriesDone=null;
  hovering?.remove();hovering=null;
  for(const node of [tray,actions,$('air'),special])node.replaceChildren();
  pot.disabled=true;pot.firstChild.hidden=true;
  $('granny').classList.remove('happy');$('liquid').className='';
  $('cat').src=picture('cat');repeat.hidden=true;
}
function showMotion(){scene.classList.toggle('quiet',quiet())}
reduced.addEventListener('change',showMotion);
showMotion();
window.addEventListener('pointerdown',unlock,{once:true});
window.addEventListener('keydown',unlock,{once:true});
function refreshVoice(){
  repeat.hidden=!playable(speech,cfg);
  if(task?.mode==='listen'&&phase==='pick'&&!errors){
    prompt('Где мягкий звук [р’]?',repeat.hidden?task.ids.map(id=>words[id].name).join(' · '):'Кот перепутал картинки!');
  }
}
window.speechSynthesis?.addEventListener?.('voiceschanged',refreshVoice);
function speakAgain(){
  if(!paused)say(speech,cfg,mark,retriesDone);
}
repeat.onclick=speakAgain;
function announce(text,lead='',seq=[{text}],done){
  prompt(text,lead);speech=seq;retriesDone=done;
  stop();mark();refreshVoice();speakAgain();
}
function home(){
  reset();scene.dataset.mode='home';task=null;phase='home';heat=0;cursor=0;
  $('liquid').style.removeProperty('--tone');$('hearth').style.opacity=0;
  showItems(['turnip','rice','rowan']);
  prompt('Сварим зелье?');
  speech=[{text:'Сварим зелье?',key:'welcome'}];refreshVoice();
  button(actions,'Начать',()=>start(cfg));
}
function start(next,replay=false){
  unlock();reset();cfg=next;showMotion();heat=0;cursor=0;
  $('hearth').style.opacity=0;$('liquid').style.removeProperty('--tone');
  tasks=rounds(cfg,replay);
  const intro='Ох, моя метла теперь только пол подметает! Поможешь мне сварить зелье для полёта?';
  const seq=[{text:intro,key:'intro'}];
  if(cfg.mode==='story'&&!replay&&playable(seq,cfg)){
    phase='intro';showItems(['turnip','rice','rowan']);
    button(actions,'Пропустить',show);
    announce('Поможешь мне сварить зелье?','Метла разучилась летать!',seq,()=>{if(phase==='intro')show()});
    if(phase==='intro')delay(12500,show);
  }else show();
}
function advance(){
  if(cursor+1>=tasks.length)return final();
  cursor++;show();
}
function show(){
  reset();task=tasks[cursor];phase='pick';
  const {mode,target,ids}=task, w=words[target];
  scene.dataset.mode=mode;
  if(ids){
    showItems(ids,{labels:cfg.labels,tokens:mode==='listen',choose});
    if(mode==='word')announce('Найди '+w.acc,'',[{text:'Найди '+w.acc,key:w.keys.find}]);
    if(mode==='listen'){
      $('cat').src=picture('awake');
      listen();
    }
    if(mode==='free'){
      announce('Что добавим?');
      button(special,'Готово',advance,'chip');
    }
  }else if(mode==='broom'){
    announce('Коснись метлы!','Зелье готово!');
    prop('broom','Проверить метлу',fly);
  }else exercise();
}
function listen(){
  const seq=[{text:'Кот перепутал картинки! Послушай слова. Где мягкий звук?',key:'listen'},
    ...task.ids.map((id,index)=>({text:words[id].name,index,key:id}))];
  announce('Где мягкий звук [р’]?','Кот перепутал картинки!',seq);
}
function choose(index,direct,ghost){
  if(paused||phase!=='pick')return false;
  const id=task.ids[index], w=words[id], answer=words[task.target];
  const item=tray.children[index].querySelector('button');
  discard(hintTimer);mark();
  if(answer && id!==task.target){
    errors++;actions.replaceChildren();
    if(task.mode==='listen'){
      listen();
      prompt('Послушаем ещё раз?',playable(speech,cfg)?'Это '+w.name:task.ids.map(id=>words[id].name).join(' · '));
    }else announce('Это '+w.name+'. Поищем '+answer.acc+'?');
    if(errors>=2)button(actions,'Подсказать?',()=>{
      stop();discard(hintTimer);mark(task.ids.indexOf(task.target));
      hintTimer=delay(1600,()=>mark());
    },'light');
    return false;
  }
  phase='speak';actions.replaceChildren();special.replaceChildren();
  tray.querySelectorAll('button').forEach(b=>b.disabled=true);
  if(direct){hovering=ghost;hover(ghost)}
  else item.classList.add('picked');
  announce('Скажи «'+w.name+'»','',[{text:'Скажи',key:'say'},{text:w.name,key:id}]);
  const complete=()=>pour(item,index);
  if(cfg.adult){
    button(actions,'Дальше',complete).focus({preventScroll:true});
  }else{
    pot.disabled=false;pot.firstChild.hidden=false;
    pot.onclick=complete;
    pot.focus({preventScroll:true});
  }
  return true;
}
function pour(item,index){
  if(phase!=='speak'||paused)return;
  phase='animate';pot.disabled=true;pot.firstChild.hidden=true;
  actions.replaceChildren();stop();repeat.hidden=true;
  const id=task.ids[index], w=words[id];
  sink(item,hovering,quiet());
  delay(quiet()?20:465,()=>{
    $('air').replaceChildren();
    const first=cursor===0&&id==='rowan'&&task.mode==='word';
    announce(first?'Первая ягодка в котле!':'В котле!');
    $('liquid').style.setProperty('--tone',w.color);
    $('liquid').className=id==='rice'?'milk':'splash';
    $('granny').classList.add('happy');effect(id,cfg);
    delay(first?(playable(speech,cfg)?2000:1180):850,()=>{
      if(task.mode==='free'){
        task.ids=refill(task.ids,index);show();
      }else advance();
    });
  });
}
function exercise(){
  const {mode,target}=task;
  let node;
  if(mode==='syllable'||mode==='spell'){
    const syl=mode==='syllable';
    const key=mode+'-'+(1+(syl?syllables:spells).indexOf(target));
    const text=target;
    announce(text,syl?'Повторите вместе и коснитесь уголька':'Повторите вместе и коснитесь свитка',[{key,text,manual:true}]);
    node=prop(syl?'coal':'scrollpaper',syl?'Разжечь огонь':'Произнести заклинание',act);
    if(!syl)effect('paper',cfg);
  }else{
    const w=words[target],text=w[mode];
    announce(text,'Повтори и помешай зелье',[{text,key:w.keys[mode]}]);
    showItems([target]);
    tray.firstChild.style.marginRight='47%';
    node=prop('spoon','Помешать зелье',act);
    moveable(node,{tap:act,move:(dx,dy)=>{
      node.style.translate=Math.max(-scene.clientWidth*.35,Math.min(scene.clientWidth*.15,dx))+'px '+Math.max(-scene.clientHeight*.47,Math.min(scene.clientHeight*.07,dy))+'px';
    },drop:act,cancel:()=>node.style.translate=''});
  }
  function act(){
    if(phase!=='pick'||paused)return;
    node.disabled=true;phase='speak';
    if(cfg.adult)button(actions,'Дальше',finish).focus({preventScroll:true});
    else finish();
  }
  function finish(){
    if(phase!=='speak'||paused)return;
    phase='animate';stop();actions.replaceChildren();repeat.hidden=true;
    if(mode==='syllable')$('hearth').style.opacity=Math.min(++heat/3,1);
    if(mode==='phrase'||mode==='line'){
      node.classList.add('mixing');$('liquid').className='swirl';effect('stir',cfg);
    }else{
      $('liquid').className='splash';
      $('granny').classList.add('happy');
    }
    delay(quiet()?300:900,advance);
  }
}
function fly(){
  if(phase!=='pick'||paused)return;
  phase='animate';stop();repeat.hidden=true;
  const broom=special.querySelector('.broom');
  broom.disabled=true;
  if(!quiet()){
    broom.classList.add('flying');
    const cast=document.createElement('div');cast.className='cast';
    cast.innerHTML='<img src="'+picture('spoon')+'" alt="">';special.append(cast);
  }
  delay(quiet()?150:1900,final);
}
function final(){
  reset();phase='final';scene.dataset.mode='final';
  $('cat').src=picture('awake');
  const broom=prop('broom','Летающая метла',null);broom.disabled=true;broom.classList.add('aloft');
  special.insertAdjacentHTML('beforeend','<div class="award"><div class="seal"><img src="'+picture('rowan')+'" alt=""></div>Знаток волшебных слов</div>');
  announce('Метла снова летает!','Получилось!',[{text:'Получилось! Метла снова летает! Спасибо за помощь!',key:'final'}]);
  button(actions,'Ещё раз',()=>start(cfg,true));
  button(actions,'Выбрать задание',openPanel,'light');
}
const openPanel=settings({
  pause,resume,start,config:()=>cfg,canSkip:()=>!['home','final'].includes(phase),
  skip:()=>phase==='intro'?show():advance(),end:home
});
home();
window.addEventListener('load',()=>{
  for(const id of [...Object.keys(words),'awake','broom','spoon']){
    const img=new Image();img.fetchPriority='low';img.src=picture(id);
  }
});
