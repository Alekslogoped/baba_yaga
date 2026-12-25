// Add verified local files here, e.g. 'find-rowan': 'find-rowan.mp3'.
export const recordings = {};
const synth=window.speechSynthesis;
export function localVoice(){
  const ru=synth?.getVoices().filter(v=>v.localService && /^ru\b/i.test(v.lang)) || [];
  return ru.find(v=>/milena|irina|svetlana|tatiana|katya|мария|ирина/i.test(v.name)) || ru[0];
}
let ctx, clip, generation=0, current, effects=[];
export function unlock(){
  try{
    ctx ||= new AudioContext();
    if(ctx.state==='suspended') ctx.resume().catch(()=>{});
  }catch{}
}
export function stop(){
  generation++;
  if(current){current.onend=current.onerror=null;current=null}
  synth?.cancel();
  if(clip){clip.onended=clip.onerror=null;clip.pause();clip=null}
  effects.forEach(x=>{try{x.stop()}catch{}});
  effects=[];
}
export function playable(seq,cfg){
  return cfg.voice && cfg.volume>0 && seq.length>0 && seq.every(p=>recordings[p.key] || (!p.manual && localVoice()));
}
export function say(seq,cfg,mark,done){
  stop();
  if(!playable(seq,cfg)) return false;
  const id=generation;
  let n=0;
  function next(){
    if(generation!==id) return;
    const part=seq[n++];
    mark(part?.index);
    if(!part) return done?.();
    const file=recordings[part.key];
    if(file){
      clip=new Audio('./assets/audio/'+file);
      clip.volume=cfg.volume/100;
      clip.onended=next;
      clip.onerror=()=>{if(id===generation){stop();mark();done?.()}};
      const playing=clip;playing.play().catch(()=>playing.onerror?.());
    }else{
      current=new SpeechSynthesisUtterance(part.text);
      current.voice=localVoice();current.lang='ru-RU';current.volume=cfg.volume/100;
      current.rate=.88;current.onend=next;current.onerror=next;
      synth.speak(current);
    }
  }
  next();
  return true;
}
export function effect(type,cfg){
  if(!cfg.sounds||!ctx||!cfg.volume)return;
  const start=ctx.currentTime, gain=ctx.createGain(), v=cfg.volume/100;
  gain.connect(ctx.destination);
  gain.gain.setValueAtTime(.0001,start);
  gain.gain.exponentialRampToValueAtTime((type==='paper'?.033:.105)*v+.0001,start+.03);
  gain.gain.exponentialRampToValueAtTime(.0001,start+.34);
  let sound;
  if(type==='paper'){
    const buf=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.35),ctx.sampleRate);
    const a=buf.getChannelData(0);
    for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(.65+.35*Math.sin(i*.001));
    sound=ctx.createBufferSource();sound.buffer=buf;
    const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=1350;
    sound.connect(filter);filter.connect(gain);
  }else{
    sound=ctx.createOscillator();
    sound.frequency.setValueAtTime(type==='nut'?220:330,start);
    sound.frequency.exponentialRampToValueAtTime(690,start+.066);
    sound.frequency.exponentialRampToValueAtTime(155,start+.2);
    sound.connect(gain);
  }
  effects.push(sound);
  sound.onended=()=>{gain.disconnect();effects=effects.filter(x=>x!==sound)};
  sound.start();sound.stop(start+.35);
}
