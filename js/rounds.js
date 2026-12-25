import {choices, words, food, syllables, spells} from './data.js';

export function shuffle(input) {
  const a = [...input];
  for(let i=a.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [a[i],a[j]] = [a[j],a[i]];
  }
  return a;
}
export function cycle(pool,n) {
  if(!pool.length) throw Error('Выберите хотя бы один вариант');
  const result=[];
  while(result.length<n){
    const next=shuffle(pool);
    if(next.length>1 && result.at(-1)===next[0]) next.push(next.shift());
    result.push(...next);
  }
  return result.slice(0,n);
}
export const isWord = mode => ['word','phrase','line'].includes(mode);
export function poolFor(cfg){
  if(isWord(cfg.mode)) return cfg.selected.filter(id=>words[id] && (!cfg.pos || words[id].pos===cfg.pos));
  if(cfg.mode==='listen') return choices.map(a=>a[0]);
  if(cfg.mode==='spell'||cfg.mode==='syllable') return cfg[cfg.mode];
  return food;
}
export function rounds(cfg, replay=false){
  const items=[];
  let lastListen=-1;
  function add(mode,values){
    for(const target of values){
      const task={mode,target};
      if(mode==='word'){
        const others=shuffle(food.filter(id=>id!==target)).slice(0,2);
        task.ids=shuffle([target,...others]);
      }
      if(mode==='listen'){
        const set=choices.find(a=>a[0]===target);
        task.ids=shuffle(set);
        if(task.ids.indexOf(target)===lastListen) task.ids.unshift(task.ids.pop());
        lastListen=task.ids.indexOf(target);
      }
      items.push(task);
    }
  }
  if(cfg.mode==='story'){
    const five=['rowan','rice','turnip','nut','orange'];
    add('word',replay?shuffle(five):five);
    if(!replay) items[0].ids=['turnip','rice','rowan'];
    add('syllable',[syllables[5],syllables[7],syllables[6]]);
    add('listen',['rice','turnip']);
    add('phrase',['rowan','rice']);
    add('spell',spells.slice(0,2));
  } else if(cfg.mode==='free') items.push({mode:'free',ids:shuffle(food).slice(0,3)});
  else add(cfg.mode, cycle(poolFor(cfg),cfg.count));
  items.push({mode:'broom'});
  return items;
}
export function refill(ids,index){
  const next=[...ids];
  next[index]=shuffle(food.filter(id=>!ids.includes(id)))[0];
  return next;
}
