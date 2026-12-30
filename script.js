const family={
 "year":"2027",
 "invites":["Ата и Мамака","Гайса и Майра","Дети"],
 "stories":["Ата и Мамака за столом. Пора наливать чай в самые красивые пиалы!","Гайса и Майра принесли мандарины. На весь дом пахнет праздником!","Дети уже здесь! Один мандарин таинственно исчез, а на столе осталась горка ароматных корочек."],
 "letter":["Ата, Мамака, Гайса, Майра и наши любимые дети!","Как хорошо, когда в прихожей целая гора обуви, на кухне звенят пиалы, а из комнаты то и дело доносится «Идите скорее, мы вас ждём!»","Ата и Мамака, будьте здоровы и живите долго-долго. Пусть внуки ещё много раз услышат ваши истории и однажды расскажут их своим детям.","Гайса и Майра, пусть в новом году получится то, о чём вы давно мечтали. А вы, ребята, растите счастливыми и почаще зовите взрослых играть вместе с вами!","И пусть на вопрос «Когда увидимся?» мы всё чаще отвечаем «Давайте сегодня!»"]
}
;
(async function(){
const q=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),root=document.documentElement;
let config=family;
if(location.protocol!=='file:'){try{const res=await fetch('./config.json');if(res.ok)config={...family,...await res.json()}}catch{}}
let current=0,clear=false,lit=false,guests=new Set();
const scenes=all('.scene');
q('#size').onclick=function(){let b=root.classList.toggle('large');this.textContent=b?'А−':'А+';this.setAttribute('aria-pressed',b);this.setAttribute('aria-label',b?'Вернуть размер':'Увеличить шрифт')};
q('#motion').onclick=function(){let b=root.classList.toggle('still');this.setAttribute('aria-pressed',b);this.setAttribute('aria-label',b?'Продолжить анимацию':'Пауза')};
if(matchMedia('(prefers-reduced-motion: reduce)').matches)q('#motion').click()
function go(n){
 current=n;scenes.forEach((el,i)=>el.hidden=i!==n)
 all('.step').forEach((s,i)=>{s.classList.toggle('current',i===n);if(i===n)s.setAttribute('aria-current','step');else s.removeAttribute('aria-current')})
 q('#chapter-number').textContent='0'+(n+1)+' / 04';
 scenes[n].querySelector('h1,h2').focus({preventScroll:true});window.scrollTo(0,0)
}
all('[data-go]').forEach(el=>el.onclick=()=>go(Number(el.dataset.go)))
q('#brand').onclick=()=>go(0)
const hint=q('#hint').textContent,story=q('#story').textContent,shine=q('#shine').textContent,last=q('#last').innerHTML;
function wipe(){clear=true;q('#window').classList.add('clear');q('#hint').textContent='Вот он, наш дом! В окнах уже горит свет. Осталось собрать всех за столом.';q('#wipe').textContent='Войти в дом'}
q('#wipe').onclick=()=>clear?go(1):wipe();
const pane=q('#window'),brush=q('#stroke');
let lastPoint=null,dist=0;
function erase(e){
 if(clear)return;
 const pt=pane.querySelector('svg').createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;
 const pos=pt.matrixTransform(pane.querySelector('svg').getScreenCTM().inverse());
 const x=Math.round(pos.x),y=Math.round(pos.y);
 const d=brush.getAttribute('d')||'';
 if(!lastPoint){brush.setAttribute('d',d+' M'+x+' '+y+'l.1 0');dist+=20}
 else{const delta=Math.hypot(lastPoint.x-x,lastPoint.y-y);if(delta<4)return;dist+=delta;brush.setAttribute('d',d+'L'+x+' '+y)}
 lastPoint={x,y};if(dist>240)wipe();
}
pane.onpointerdown=e=>{if(clear)return;lastPoint=null;pane.setPointerCapture(e.pointerId);erase(e)};
pane.onpointermove=e=>{if(lastPoint&&e.buttons)erase(e)};
pane.onpointerup=()=>{if(lastPoint)wipe();lastPoint=null};
pane.onpointercancel=()=>{lastPoint=null};
if(!window.PointerEvent)pane.onclick=wipe;

function invite(i){
 if(guests.has(i)){q('#story').textContent=config.stories[i];return}
 guests.add(i);q('#guests'+i).classList.add('in')
 const b=all('#guests button')[i];b.setAttribute('aria-pressed','true');b.textContent=config.invites[i]
 q('#story').textContent=guests.size===3?'Все в сборе! Кто-то подливает чай, кто-то чистит мандарины, а за столом уже звучит первый тост.':config.stories[i]
 if(guests.size===3)q('#gather').textContent='Прочитать поздравление'
}
config.invites.forEach((s,i)=>{let b=document.createElement('button');b.textContent=s;b.setAttribute('aria-pressed','false');b.onclick=()=>invite(i);q('#guests').appendChild(b)})
q('#gather').onclick=()=>guests.size===3?go(2):config.invites.forEach((_,i)=>{if(!guests.has(i))invite(i)})
config.letter.forEach(s=>{let p=document.createElement('p');p.textContent=s;q('#greeting-text').appendChild(p)})
q('#paper-year').textContent=config.year
function light(){
 lit=true;q('#skyview').classList.add('lit');q('#last').innerHTML='Пусть дома<br><em>всегда ждут!</em>'
 q('#shine').textContent='Пусть в новом году у каждого из нас будет время на самое дорогое — побыть вместе.'
 q('#lightup').hidden=true;q('#adjust').hidden=false
}
q('#lightup').onclick=light;
function tint(v){q('#tone').value=v;q('#curtain').style.filter='hue-rotate('+v+'deg)'}
q('#tone').oninput=e=>tint(e.target.value)
function paint(e){const r=q('#skyview').getBoundingClientRect();tint(Math.max(0,Math.min(240,Math.round(240*(e.clientX-r.left)/r.width))))}
q('#skyview').onpointerdown=e=>{light();paint(e)}
q('#skyview').onpointermove=e=>{if(lit&&e.buttons)paint(e)}
q('#skyview').onclick=light
q('#reset').onclick=()=>{
 dist=0;lastPoint=null;brush.removeAttribute("d");clear=lit=false;guests.clear();q('#window').classList.remove('clear');q('#skyview').classList.remove('lit');
 q('#hint').textContent=hint;q('#wipe').textContent='Стереть иней';q('#story').textContent=story;q('#gather').textContent='Позвать всех'
 all('#guests button').forEach((b,i)=>{b.textContent=config.invites[i];b.setAttribute('aria-pressed','false');q('#guests'+i).classList.remove('in')})
 q('#last').innerHTML=last;q('#shine').textContent=shine;q('#lightup').hidden=false;q('#adjust').hidden=true;tint(0);go(0)
}
go(0)
})();
