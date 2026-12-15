'use strict';
// PERSONALIZACIÓN: fecha de inicio en hora de Colombia (UTC-5).
const START = { year: 2025, month: 5, day: 15, hour: 0, minute: 0, second: 0 };
const OFFSET = -5 * 3600000;
const $ = id => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width: 600px)');
const scenes = ['welcome', 'letter', 'garden'];
let current = 'welcome', busy = false, revealTimer;
const wait = ms => new Promise(resolve => setTimeout(resolve, reduced.matches ? 0 : ms));

// Pétalos ambientales; los retrasos negativos hacen que ya estén presentes al cargar.
function ambient() {
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < 28; i++) {
    const el = document.createElement('i');
    el.className = 'ambient-piece' + (i % 7 === 0 ? ' ambient-heart' : i % 4 === 0 ? ' spark' : '');
    if (i % 7 === 0) el.textContent = '♡';
    el.style.cssText = `--left:${Math.random()*100}%;--size:${4+Math.random()*11}px;--duration:${13+Math.random()*16}s;--delay:${-Math.random()*28}s;--drift:${Math.random()*150-75}px;--opacity:${.22+Math.random()*.42}`;
    fragment.append(el);
  }
  $('ambient').append(fragment);
}
ambient();
function heart(x,y) {
  if (reduced.matches) return;
  const el = document.createElement('span');
  el.className = 'touch-heart'; el.textContent = '♡'; el.setAttribute('aria-hidden','true');
  el.style.left = `${x}px`; el.style.top = `${y}px`; document.body.append(el);
  el.addEventListener('animationend', () => el.remove(), {once:true});
}
document.addEventListener('pointerdown', e => { if (!e.target.closest('button')) heart(e.clientX,e.clientY); });
function burst(element) {
  const r = element.getBoundingClientRect();
  for (let i=0;i<9;i++) setTimeout(() => heart(r.left+r.width/2+(Math.random()-.5)*r.width,r.top+r.height/2+(Math.random()-.5)*r.height), i*70);
}

// Música local: sustituye el MP3 incluido por vuestra canción, conservando el nombre.
const audio = $('music'), musicButton = $('music-toggle');
let musicWanted = false, attempted = false, fade;
function musicUI(playing) {
  musicButton.setAttribute('aria-pressed', String(playing));
  musicButton.setAttribute('aria-label', playing ? 'Pausar música' : 'Activar música');
  musicButton.title = playing ? 'Pausar música' : 'Activar música';
}
async function playMusic() {
  attempted = true; musicWanted = true;
  if (!audio.getAttribute('src')) audio.src = audio.dataset.src;
  clearInterval(fade); audio.volume = 0;
  try {
    await audio.play();
    if (!musicWanted) { audio.pause(); return; }
    musicUI(true); $('music-status').textContent = 'Música activada.';
    let level = 0;
    fade = setInterval(() => { level = Math.min(.40, level + .025); audio.volume = level; if(level >= .40) clearInterval(fade); }, 100);
  } catch (err) {
    if (!musicWanted) return;
    musicWanted = false; musicUI(false);
    $('music-status').textContent = 'No se pudo reproducir la música. Puedes intentarlo otra vez.';
    musicButton.title = 'No se pudo reproducir. Toca para reintentar.';
  }
}
function stopMusic() { musicWanted = false; clearInterval(fade); audio.pause(); musicUI(false); }
musicButton.addEventListener('click', () => musicWanted ? stopMusic() : playMusic());
// El clic sobre el sobre (o cualquier otra interacción inicial) autoriza la reproducción.
document.addEventListener('click', e => { if (!attempted && !e.target.closest('#music-toggle')) playMusic(); });

async function go(next) {
  const old = $(current); old.classList.add('leaving');
  await wait(550); old.hidden = true; old.classList.remove('leaving');
  current = next; const section = $(next); section.hidden = false;
  window.scrollTo({top:0, behavior:'instant'});
  section.querySelector('h1,h2').focus({preventScroll:true});
  if (next === 'garden') renderGarden();
}
async function openLetter() {
  if (busy || current !== 'welcome') return;
  busy = true; $('open-letter').disabled = true; $('envelope').disabled = true;
  $('envelope').classList.add('opening'); burst($('envelope'));
  await wait(2000); await go('letter'); busy = false;
}
$('envelope').addEventListener('click',openLetter);
$('open-letter').addEventListener('click',openLetter);
$('show-garden').addEventListener('click', async () => {
  if (busy || current !== 'letter') return;
  busy = true; burst($('show-garden')); await go('garden'); busy = false;
});
$('replay').addEventListener('click', async () => {
  if (busy || current !== 'garden') return;
  busy = true; clearTimeout(revealTimer); $('garden-finale').classList.remove('revealed');
  $('envelope').classList.remove('opening'); $('envelope').disabled = false; $('open-letter').disabled = false;
  await go('welcome'); $('flower-art').replaceChildren(); busy = false;
});

// Cada punto de las letras es una flor SVG real, no texto sobrepuesto.
const glyphs = {
  T:['11111','00100','00100','00100','00100','00100','00100'],
  E:['11111','10000','10000','11110','10000','10000','11111'],
  A:['01110','11011','10001','11111','10001','10001','10001'],
  M:['10001','11011','10101','10101','10001','10001','10001'],
  O:['01110','11011','10001','10001','10001','11011','01110']
};
const palettes = [
  ['#fce2ec','#e88eaf','#c34d7a'], ['#fffefa','#f5dce4','#d6a5b7'],
  ['#f6b7ce','#df6895','#a93564'], ['#f9c5d5','#f095b4','#ce557b'],
  ['#f3a6b0','#dc637c','#b53659']
];
const gradients = palettes.map((p,i)=>`<linearGradient id="petal${i}" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="${p[0]}"/><stop offset=".55" stop-color="${p[1]}"/><stop offset="1" stop-color="${p[2]}"/></linearGradient>`).join('');
function flower(x,y,scale,color,delay,angle=0) {
  const p=palettes[color];
  return `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(2)}) scale(${scale.toFixed(3)})" style="--delay:${delay.toFixed(2)}s;--sway:${(2.6+Math.random()*2).toFixed(2)}s"><g class="flower-grow"><g class="flower-sway">
    <path class="flower-stem" d="M0 0 Q-2 -10 0 -23" stroke="#668967" stroke-width="1.45" stroke-linecap="round" fill="none"/>
    <g class="flower-leaves"><path d="M0 -4 Q-11 -6 -11 -15 Q-4 -14 0 -6Z" fill="#7fa37b"/><path d="M0 -9 Q10 -20 11 -15 Q9 -8 0 -5Z" fill="#91ae80"/><path d="M0 -5 Q-5 -10 -9 -13" fill="none" stroke="#c0d0a4" stroke-width=".5"/></g>
    <g class="flower-bloom"><path d="M0 -20 Q-12 -22 -11 -36 Q-5 -34 0 -28 Q6 -35 11 -36 Q12 -23 0 -20Z" fill="url(#petal${color})" stroke="${p[2]}" stroke-width=".45"/><path d="M0 -20 Q-9 -25 -5 -38 Q0 -36 5 -39 Q10 -26 0 -20Z" fill="url(#petal${color})" stroke="${p[2]}" stroke-opacity=".45" stroke-width=".4"/><path d="M0 -21 Q-7 -27 -10 -33 Q-9 -22 0 -20 Q9 -23 10 -33 Q6 -26 0 -21Z" fill="${p[1]}" opacity=".78"/><path d="M-3 -34Q-5 -28 -1 -24" fill="none" stroke="#fff" stroke-width=".7" opacity=".58" stroke-linecap="round"/></g>
  </g></g></g>`;
}
function renderGarden() {
  clearTimeout(revealTimer); $('garden-finale').classList.remove('revealed');
  const svg=$('flower-art'); const narrow=mobile.matches;
  const w=narrow?390:820,h=narrow?410:330;
  svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
  let markup=`<defs>${gradients}<radialGradient id="halo"><stop stop-color="#fffdf1" stop-opacity=".9"/><stop offset="1" stop-color="#fffdf1" stop-opacity="0"/></radialGradient><linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c7d2a9" stop-opacity="0"/><stop offset="1" stop-color="#a1b58a" stop-opacity=".30"/></linearGradient></defs><ellipse cx="${w/2}" cy="${h*.38}" rx="${w*.47}" ry="${h*.46}" fill="url(#halo)"/><path d="M0 ${h-38} Q${w*.25} ${h-75} ${w*.5} ${h-36} T${w} ${h-38} V${h} H0Z" fill="url(#ground)"/>`;
  // Luces de fondo, sin interferir con la lectura de las letras.
  for(let i=0;i<44;i++){
    const x=Math.random()*w,y=10+Math.random()*(h-35),r=.8+Math.random()*2.2;
    markup+=`<circle cx="${x}" cy="${y}" r="${r}" fill="#fffdf8" opacity="${.35+Math.random()*.5}"/>`;
    if(i%8===0) markup+=`<path d="M${x-4} ${y}h8m-4 -4v8" stroke="#fff" stroke-width=".85" opacity=".8"/>`;
  }
  // Borde de tulipanes más grandes, nacidos en la base del jardín.
  const count=narrow?19:34;
  for(let i=0;i<count;i++){
    const x=8+i*(w-16)/(count-1),y=h+3+Math.random()*8;
    const edge=(i<3 || i>count-4);
    markup+=flower(x,y,(edge?1.2:.67)+Math.random()*.55,i%5,.06+Math.random()*.55,(Math.random()-.5)*17);
  }
  const lines=narrow?['TE','AMO']:['TE AMO'];
  const step=narrow?20:23.8;
  const size=narrow?.78:.88;
  lines.forEach((line,li)=>{
    const units=[...line].reduce((sum,c)=>sum+(c===' '?3:6),0)-1;
    const left=(w-(units-1)*step)/2;
    let cursor=0;
    [...line].forEach((c,ci)=>{
      if(c===' '){cursor+=3;return;}
      glyphs[c].forEach((row,ri)=>[...row].forEach((on,co)=>{
        if(on!=='1')return;
        const x=left+(cursor+co)*step;
        const y=(narrow?52+li*164:84)+ri*step;
        const delay=.55+(6-ri)*.13+li*.35+ci*.08+Math.random()*.17;
        // Más rosas y rojos que blancos para mantener el contraste de la frase.
        const color=(ri+co+ci)%9===0?1:[0,2,3,4][(ri*3+co+ci)%4];
        markup+=flower(x,y,size,color,delay,(Math.random()-.5)*5);
      }));
      cursor+=6;
    });
  });
  svg.innerHTML=markup;
  const finish=()=>{ $('garden-finale').classList.add('revealed'); if(!reduced.matches) burst($('garden-frame')); };
  revealTimer=setTimeout(finish,reduced.matches?0:3400);
}
mobile.addEventListener('change',()=>{if(current==='garden' && !$('garden').hidden) renderGarden();});

// Diferencia de calendario real: meses/años completos, luego días y reloj.
function timestamp(y,m,d,h=0,min=0,s=0){ return Date.UTC(y,m-1,d,h,min,s)-OFFSET; }
function anniversary(months){
  const n=START.month-1+months, y=START.year+Math.floor(n/12), m=((n%12)+12)%12+1;
  const day=Math.min(START.day,new Date(Date.UTC(y,m,0)).getUTCDate());
  return timestamp(y,m,day,START.hour,START.minute,START.second);
}
function updateCounter(){
  const now=Date.now(), local=new Date(now+OFFSET), initial=anniversary(0);
  let months=Math.max(0,(local.getUTCFullYear()-START.year)*12+local.getUTCMonth()-(START.month-1));
  if(months>0 && anniversary(months)>now) months--;
  const seconds=Math.max(0,Math.floor((now-Math.max(initial,anniversary(months)))/1000));
  const values={years:Math.floor(months/12),months:months%12,days:Math.floor(seconds/86400),hours:Math.floor(seconds/3600)%24,minutes:Math.floor(seconds/60)%60,seconds:seconds%60};
  for(const el of document.querySelectorAll('[data-time]')){const key=el.dataset.time;el.textContent=String(values[key]).padStart(['hours','minutes','seconds'].includes(key)?2:1,'0');}
}
updateCounter(); setInterval(updateCounter,1000);
