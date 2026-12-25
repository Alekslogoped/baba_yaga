const vocabulary = [
  ["rowan","рябина","рябину",1,"спелая рябина","На ветке висит рябина."],
  ["rice","рис","рис",1,"белый рис","В миске белый рис."],
  ["turnip","репа","репу",1,"жёлтая репа","На столе лежит репа."],
  ["radish","редис","редис",1,"сочный редис","Мила моет редис."],
  ["belt","ремень","ремень",1,"синий ремень","У Димы синий ремень."],
  ["bag","рюкзак","рюкзак",1,"новый рюкзак","У Вани новый рюкзак."],
  ["nut","орех","орех",2,"лесной орех","Белка нашла орех."],
  ["orange","мандарин","мандарин",2,"сладкий мандарин","Маша чистит мандарин."],
  ["cucumber","огурец","огурец",2,"зелёный огурец","На блюде лежит огурец."],
  ["jam","варенье","варенье",2,"малиновое варенье","Бабушка варит варенье."],
  ["cherry","черешня","черешню",2,"спелая черешня","В саду поспела черешня."],
  ["pepper","перец","перец",2,"сладкий перец","Мама купила перец."],
  ["lamp","фонарь","фонарь",3,"уличный фонарь","За окном зажёгся фонарь."],
  ["bubble","пузырь","пузырь",3,"мыльный пузырь","В небо летит пузырь."],
  ["toast","сухарь","сухарь",3,"вкусный сухарь","На блюдце лежит сухарь."],
  ["door","дверь","дверь",3,"синяя дверь","Кот толкает дверь."],
  ["bird","снегирь","снегиря",3,"алый снегирь","На ветку сел снегирь."],
  ["calendar","календарь","календарь",3,"настенный календарь","На стене висит календарь."]
];
const extra = {
  fish:'рыба', ball:'мяч', crayfish:'рак', house:'дом', rose:'роза', banana:'банан',
  drum:'барабан', apple:'яблоко', pear:'груша', plum:'слива', balloon:'шар', umbrella:'зонт'
};
export const targets = vocabulary.map(row => row[0]);
export const food = 'rowan rice turnip radish nut orange cucumber jam cherry pepper toast'.split(' ');
export const picture = id => './assets/images/'+id+'.webp';
const effects = ['#ee897a','#fff5e0','#ffcb50','#ec898a','#83c0dc','#97b2d0','#dfae76','#ffab69','#9bd497','#c885a1','#e67c80','#ff9677'];
export const words = Object.fromEntries([...vocabulary, ...Object.entries(extra)].map(
  ([id,name,acc,pos,phrase,line],i) => [id,{
    id,name,acc,pos,phrase,line,image:picture(id),food:food.includes(id),color:effects[i%effects.length],
    keys:{name:id,find:'find-'+id,phrase:'pair-'+id,line:'line-'+id}
  }]
));
export const choices = [
  ['rice','fish','ball'],['turnip','crayfish','house'],['rowan','rose','banana'],
  ['nut','drum','apple'],['orange','pear','plum'],['lamp','balloon','umbrella']
];
const simple = ['РЯ','РЕ','РИ','РЁ','РЮ'];
export const syllables = [...simple,...simple.map(x=>[x,x,x].join('–')),
  'РЯ–РЕ–РИ','РИ–РЯ–РЕ','РЁ–РЮ–РЯ','АРЬ','ОРЬ','УРЬ','ИРЬ'];
export const spells = [
  'Ри-ри-ри — котелок, вари!', 'Рю-рю-рю — я зелье варю!',
  'Ря-ря-ря — в небе алая заря.', 'Ре-ре-ре — кот сидит на ковре.',
  'Ри-ри-ри — зажигаем фонари.', 'Рю-рю-рю — я варенье варю.'
];
export const modes = {
  story:'Короткая сказка', syllable:'Слоги', word:'Слова', listen:'Слушай и выбирай',
  phrase:'Словосочетания', line:'Предложения', spell:'Чистоговорки', free:'Свободная варка'
};
export const defaults = {
  mode:'story',count:5,pos:0,selected:targets,syllable:syllables.slice(0,13),spell:spells,
  labels:false,voice:true,sounds:true,volume:65,quiet:false,adult:false
};
