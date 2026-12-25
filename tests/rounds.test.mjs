import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {words, targets, choices, defaults, modes, food} from '../js/data.js';
import {poolFor,rounds,refill} from '../js/rounds.js';
test('все картинки и три позиции звука',()=>{
  assert.equal(Object.keys(words).length,30);
  for(const w of Object.values(words))assert.ok(existsSync(new URL('../'+w.image,import.meta.url)),w.image);
  for(const pos of [1,2,3])assert.equal(poolFor({...defaults,mode:'word',pos}).length,6);
  assert.equal(words.rowan.acc,'рябину');
});
test('порядок первой сказки',()=>{
  const tasks=rounds(defaults);
  assert.deepEqual(tasks[0].ids,['turnip','rice','rowan']);
  assert.deepEqual(tasks.slice(0,5).map(t=>t.target),['rowan','rice','turnip','nut','orange']);
  assert.deepEqual(tasks.slice(5,8).map(t=>t.target),['РЯ–РЯ–РЯ','РИ–РИ–РИ','РЕ–РЕ–РЕ']);
  assert.deepEqual(tasks.slice(8).map(t=>t.mode),['listen','listen','phrase','phrase','spell','spell','broom']);
});
test('одна цель из трёх в слуховых заданиях',()=>{
  for(const ids of choices)assert.deepEqual(ids.filter(id=>targets.includes(id)),[ids[0]]);
  for(let run=0;run<60;run++){
    let pos=-1;
    for(const {ids,target} of rounds({...defaults,mode:'listen',count:20}).slice(0,-1)){
      assert.notEqual(ids.indexOf(target),pos);pos=ids.indexOf(target);
      assert.deepEqual(ids.filter(id=>targets.includes(id)),[target]);
    }
  }
});
test('20 заданий с одним и двумя словами',()=>{
  for(const selected of [['lamp'],['lamp','rice']]){
    for(const mode of ['word','phrase','line']){
      const tasks=rounds({...defaults,mode,count:20,selected}).slice(0,-1);
      assert.equal(tasks.length,20);
      tasks.forEach(({target,ids},i)=>{
        assert.ok(selected.includes(target));
        if(i && selected.length>1)assert.notEqual(tasks[i-1].target,target);
        if(ids){assert.equal(new Set(ids).size,3);assert.ok(ids.includes(target))}
      });
    }
  }
  assert.throws(()=>rounds({...defaults,mode:'word',selected:[]}));
});
test('все режимы и длины, замена одного ингредиента',()=>{
  for(const mode in modes)for(const count of [5,10,15,20]){
    const tasks=rounds({...defaults,mode,count});
    assert.equal(tasks.length,mode==='story'?15:mode==='free'?2:count+1);
    assert.equal(tasks.at(-1).mode,'broom');
  }
  let set=food.slice(0,3);
  for(let i=0;i<100;i++){
    const a=refill(set,i%3);
    assert.equal(a.filter(id=>set.includes(id)).length,2);
    assert.equal(new Set(a).size,3);set=a;
  }
});
