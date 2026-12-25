import {modes,targets,words,syllables,spells,defaults} from './data.js';
import {isWord,poolFor} from './rounds.js';
import {localVoice} from './sound.js';
const $=id=>document.getElementById(id);
const form=$('options'), panel=$('panel'), field=form.elements;
const key='baba-yaga.settings.v1';
const bools={labels:'Подписи к картинкам',voice:'Голос',sounds:'Звуки действий',quiet:'Меньше движения',adult:'Подтверждает взрослый'};
export function readSettings(){
  try{
    const cfg={...defaults,...JSON.parse(localStorage.getItem(key))};
    if(modes[cfg.mode] && poolFor(cfg).length && [5,10,15,20].includes(cfg.count))return cfg;
  }catch{}
  return {...defaults};
}
export function settings({pause,resume,start,skip,end,config,canSkip}){
  for(const [name,title] of Object.entries(modes))field.mode.add(new Option(title,name));
  for(const [name,title] of Object.entries(bools)){
    const label=document.createElement('label');
    label.innerHTML='<input type="checkbox" name="'+name+'">'+title;
    $('toggles').append(label);
  }
  let draft;
  const listName=()=>isWord(draft.mode)?'selected':draft.mode;
  function updateCount(){
    const n=poolFor(draft).length;
    $('n').textContent='Выбрано '+n;
    $('warning').textContent=n?'':isWord(draft.mode)?'Выберите хотя бы одно слово':'Выберите хотя бы один вариант';
    form.querySelector('[type=submit]').disabled=!n;
  }
  function render(){
    const {mode,pos}=draft, isWords=isWord(mode);
    $('position').hidden=!isWords;
    $('amount').hidden=['story','free'].includes(mode);
    $('selection').hidden=!(isWords||mode==='syllable'||mode==='spell');
    const picker=$('picker');
    picker.classList.toggle('wide',mode==='spell');
    picker.replaceChildren();
    const list=isWords?targets.filter(id=>!pos||words[id].pos===pos):
      mode==='spell'?spells:mode==='syllable'?syllables:[];
    for(const id of list){
      const row=document.createElement('label'),box=document.createElement('input');
      box.type='checkbox';box.checked=draft[listName()].includes(id);
      box.onchange=()=>{
        const set=new Set(draft[listName()]);
        if(box.checked)set.add(id);else set.delete(id);
        draft[listName()]=[...set]; updateCount();
      };
      row.append(box);
      if(isWords){
        const img=new Image();img.src=words[id].image;img.alt='';
        row.append(img);
      }
      row.append(isWords?words[id].name:id);picker.append(row);
    }
    updateCount();
  }
  for(const name of ['mode','pos','count'])field[name].onchange=()=>{
    draft[name]=name==='mode'?field[name].value:Number(field[name].value);render();
  };
  for(const name of ['all','clear'])$(name).onclick=()=>{
    for(const check of $('picker').querySelectorAll('input')){
      check.checked=name==='all';check.onchange();
    }
  };
  const full=$('full');
  full.hidden=!document.fullscreenEnabled;
  const fullText=()=>full.textContent=document.fullscreenElement?'Выйти из полного экрана':'На весь экран';
  document.addEventListener('fullscreenchange',fullText);
  full.onclick=async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
    catch{full.textContent='Полный экран недоступен'}
  };
  function open(){
    pause();
    draft={...config()};
    for(const name of ['mode','pos','count','volume'])field[name].value=draft[name];
    for(const name in bools)field[name].checked=draft[name];
    $('controls').hidden=!canSkip();
    $('voiceNote').textContent=(localVoice()?'Для реплик доступен русский голос устройства. ':'Русский голос на устройстве не найден. Прочитайте реплики вслух. ')+'Слоги и чистоговорки повторяйте вместе.';
    render();fullText();panel.showModal();form.querySelector('.scroll').scrollTop=0;
  }
  $('settings').onclick=open;
  $('cancel').onclick=$('back').onclick=()=>{panel.close();resume()};
  panel.oncancel=e=>{e.preventDefault();$('back').click()};
  $('skip').onclick=()=>{panel.close();skip()};
  $('end').onclick=()=>{panel.close();end()};
  form.onsubmit=e=>{
    e.preventDefault();
    if(!poolFor(draft).length)return;
    for(const name in bools)draft[name]=field[name].checked;
    draft.volume=Number(field.volume.value);
    try{localStorage.setItem(key,JSON.stringify(draft))}catch{}
    panel.close();start(draft);
  };
  return open;
}
