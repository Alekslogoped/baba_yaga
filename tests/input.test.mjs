import {test} from 'node:test';
import assert from 'node:assert/strict';
import {moveable, cancelInput} from '../js/input.js';
test('жест, отмена и повторные клики',()=>{
  const button={setPointerCapture(){},hasPointerCapture(){return false}};
  let drops=0,taps=0,moves=0;
  moveable(button,{drop(){drops++},tap(){taps++},move(){moves++}});
  const e={button:0,pointerId:2,isPrimary:true,clientX:5,clientY:5,detail:1};
  button.onpointerdown(e);button.onpointerup(e);button.onclick(e);
  button.onclick({...e,detail:2});
  assert.equal(taps,1);
  button.onpointerdown(e);button.onpointermove({...e,clientX:35});button.onpointerup(e);button.onclick(e);
  assert.deepEqual([moves,drops,taps],[1,1,1]);
  button.onpointerdown(e);button.onpointercancel();button.onpointerup(e);button.onclick(e);
  button.onpointerdown(e);cancelInput();button.onpointerup(e);
  assert.deepEqual([drops,taps],[1,1]);
  button.onclick({detail:0});assert.equal(taps,2);
});
