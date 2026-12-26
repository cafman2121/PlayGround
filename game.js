"use strict";
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
let W,H,DPR,ground;
const state={started:false,coins:8,day:1,dayTime:0,paused:false,worldX:0,shake:0,night:false,health:3,attackCooldown:0};
const keys={left:false,right:false};
const camera={x:0};
const king={x:0,y:0,vx:0,vy:0,w:30,h:76,dir:1,onGround:true,invuln:0};
let villagers=[],archers=[],coins=[],enemies=[],trees=[],walls=[],particles=[];

function resize(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*DPR;canvas.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0);ground=H*.78;}
addEventListener('resize',resize);resize();

function rand(a,b){return a+Math.random()*(b-a)}
function irand(a,b){return Math.floor(rand(a,b+1))}
function groundY(x){return ground}

function initWorld(){state.worldX=0;camera.x=0;king.x=0;king.y=ground-king.h;king.vx=king.vy=0;king.invuln=0;state.coins=8;state.day=1;state.dayTime=0;state.night=false;state.health=3;state.attackCooldown=0;villagers=[];archers=[];coins=[];enemies=[];particles=[];walls=[];trees=[];
  for(let i=-12;i<13;i++) trees.push({x:i*210+rand(-50,50),type:irand(0,2),s:rand(.8,1.25)});
  for(let i=-8;i<9;i++) walls.push({x:i*90,y:ground,owner:'plain'});
  document.getElementById('coins').textContent=8;document.getElementById('day').textContent=1;updateHearts();
}
initWorld();

function showMessage(text,d=1800){const m=document.getElementById('message');m.textContent=text;m.classList.add('show');clearTimeout(showMessage.t);showMessage.t=setTimeout(()=>m.classList.remove('show'),d)}
function updateHearts(){const el=document.getElementById('hearts');if(el)el.textContent=Array.from({length:3},(_,i)=>i<state.health?'♥':'♡').join(' ')}
function gameOver(){if(!state.started)return;state.started=false;state.paused=true;document.getElementById('merchant').classList.remove('open');document.getElementById('finalText').textContent=`You survived ${state.day} day${state.day===1?'':'s'}`;document.getElementById('gameover').classList.remove('hidden')}

function addCoin(x,y,val=1){coins.push({x,y,vx:rand(-1.5,1.5),vy:rand(-5,-2),val,life:600})}
function spawnEnemy(){const side=Math.random()<.5?-1:1;const dist=900+Math.random()*500;enemies.push({x:camera.x+W/2+side*dist,y:ground-54,vx:0,dir:-side,hp:2+Math.floor(state.day/4),attack:0,stagger:0})}

function startGame(){document.getElementById('start').classList.add('hidden');document.getElementById('gameover').classList.add('hidden');initWorld();state.started=true;state.paused=false;showMessage('BUILD YOUR KINGDOM',2000)}
document.getElementById('play').onclick=startGame;document.getElementById('retry').onclick=startGame;

function hire(type){const cost=type==='worker'?3:6;if(state.coins<cost){showMessage('NOT ENOUGH COINS',1000);return}state.coins-=cost;document.getElementById('coins').textContent=state.coins;
  if(type==='worker')villagers.push({x:king.x+rand(-35,35),y:ground-42,vx:0,dir:king.dir||1,task:irand(0,2),timer:300,chop:0});
  else archers.push({x:king.x+rand(-45,45),y:ground-58,vx:0,dir:king.dir||1,cooldown:rand(20,100)});
  showMessage(type==='worker'?'WORKER HIRED':'ARCHER HIRED',900)
}
document.querySelectorAll('.hire').forEach(b=>b.onclick=()=>hire(b.dataset.type));

addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp',' '].includes(e.key))e.preventDefault();if(e.key==='ArrowLeft'||e.key==='a')keys.left=true;if(e.key==='ArrowRight'||e.key==='d')keys.right=true;if(e.key===' '||e.key==='ArrowUp'||e.key==='w')jump();if(e.key==='x'||e.key==='X'||e.key==='e'||e.key==='E')attack()});
addEventListener('keyup',e=>{if(e.key==='ArrowLeft'||e.key==='a')keys.left=false;if(e.key==='ArrowRight'||e.key==='d')keys.right=false});
addEventListener('blur',()=>{keys.left=false;keys.right=false});
function jump(){if(state.started&&king.onGround){king.vy=-11;king.onGround=false}}
function attack(){if(!state.started||state.attackCooldown>0)return;state.attackCooldown=28;let hit=false;for(const e of enemies){if((e.x-king.x)*king.dir>=-12&&Math.abs(e.x-king.x)<78){e.hp--;e.stagger=24;hit=true;if(e.hp<=0){addCoin(e.x,ground-45,2);state.shake=7}}}if(hit)showMessage('THE KING STRIKES',650)}
function bindMove(id,key){const el=document.getElementById(id);el.addEventListener('pointerdown',e=>{e.preventDefault();keys[key]=true;el.setPointerCapture(e.pointerId)});for(const event of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(event,()=>keys[key]=false)}
bindMove('left','left');bindMove('right','right');
document.getElementById('jump').addEventListener('pointerdown',e=>{e.preventDefault();jump()});
document.getElementById('attack').addEventListener('pointerdown',e=>{e.preventDefault();attack()});

function update(){if(!state.started||state.paused)return;
  const merchant=document.getElementById('merchant');merchant.classList.toggle('open',Math.abs(king.x)<170);
  let ax=0;if(keys.left)ax-=1;if(keys.right)ax+=1;if(ax){king.dir=ax;king.vx+=ax*.55;king.vx=Math.max(-4.2,Math.min(4.2,king.vx))}else king.vx*=.82;
  king.x+=king.vx;king.vy+=.55;king.y+=king.vy;if(king.y>=ground-king.h){king.y=ground-king.h;king.vy=0;king.onGround=true}king.invuln--;state.attackCooldown=Math.max(0,state.attackCooldown-1);
  camera.x+=(king.x-camera.x)*.08;
  state.dayTime+=.00018;if(state.dayTime>=1){state.dayTime=0;state.day++;document.getElementById('day').textContent=state.day;state.coins+=2;document.getElementById('coins').textContent=state.coins;showMessage('DAWN — TAXES COLLECTED',1200)}
  state.night=state.dayTime>.58;document.getElementById('timeIcon').textContent=state.night?'☾':'☀';
  if(state.night&&enemies.length<8&&Math.random()<Math.min(.012,.004+state.day*.00035))spawnEnemy();

  for(const v of villagers){v.timer--;if(v.task===0){let t=coins.find(c=>Math.abs(c.x-v.x)<260&&c.life>100);if(t&&Math.abs(t.x-v.x)>18)v.dir=Math.sign(t.x-v.x),v.x+=v.dir*.65}else if(v.task===1){v.x+=v.dir*.35;if(Math.abs(v.x)>550)v.dir*=-1}else v.x+=Math.sin(v.timer*.04)*.2;if(v.timer<=0){state.coins++;document.getElementById('coins').textContent=state.coins;v.timer=300}}
  for(const c of coins){c.vy+=.28;c.x+=c.vx;c.y+=c.vy;if(c.y>ground-18){c.y=ground-18;c.vy*=-.35;c.vx*=.8}c.life--;if(Math.abs(c.x-king.x)<25&&Math.abs(c.y-(king.y+35))<40){state.coins++;document.getElementById('coins').textContent=state.coins;c.life=-1}}
  coins=coins.filter(c=>c.life>0);
  for(const a of archers){a.cooldown--;if(a.cooldown<=0){let target=enemies.filter(e=>Math.abs(e.x-a.x)<480).sort((p,q)=>Math.abs(p.x-a.x)-Math.abs(q.x-a.x))[0];if(!target&&enemies.length)target=enemies.reduce((p,e)=>Math.abs(e.x-a.x)<Math.abs(p.x-a.x)?e:p);if(target&&Math.abs(target.x-a.x)<520){a.dir=Math.sign(target.x-a.x);particles.push({x:a.x+a.dir*12,y:a.y-15,vx:a.dir*8,vy:-.5,life:55,type:'arrow',enemy:true});a.cooldown=irand(75,120)}}}
  for(const e of enemies){e.stagger--;if(e.stagger<=0){e.dir=king.x<e.x?-1:1;e.vx+=e.dir*.16;e.vx=Math.max(-1.4,Math.min(1.4,e.vx));e.x+=e.vx}else e.vx*=.8;e.x+=e.vx;
    if(Math.abs(e.x-king.x)<28&&Math.abs(e.y-(king.y+20))<45&&king.invuln<=0){king.invuln=100;state.shake=12;state.health--;updateHearts();showMessage(state.health?'THE KING IS WOUNDED':'THE KING HAS FALLEN',900);if(state.health<=0)setTimeout(gameOver,500)}
  }
  for(const p of particles){p.x+=p.vx;p.y+=p.vy;p.life--;if(p.enemy){for(const e of enemies){if(p.type==='arrow'&&Math.abs(p.x-e.x)<18&&Math.abs(p.y-e.y)<45){e.hp--;e.stagger=35;p.life=0;if(e.hp<=0){addCoin(e.x,ground-45,2);state.shake=8;showMessage('RAIDER DEFEATED — 2 COINS',900)}}}}}
  particles=particles.filter(p=>p.life>0);enemies=enemies.filter(e=>e.hp>0);
  if(state.night&&Math.random()<.002&&coins.length<18)addCoin(rand(camera.x-W*.4,camera.x+W*.4),ground-20,1);
}

function sx(worldX){return worldX-camera.x+W/2}
function sky(){const grad=ctx.createLinearGradient(0,0,0,H);let t=state.night?0.6:0;grad.addColorStop(0,state.night?'#0d1b37':'#72aabd');grad.addColorStop(1,state.night?'#26344e':'#d9c18b');ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
  if(state.night){ctx.fillStyle='#f1e6ba';ctx.beginPath();ctx.arc(W*.78,H*.15,24,0,Math.PI*2);ctx.fill();ctx.fillStyle='#0d1b37';ctx.beginPath();ctx.arc(W*.78-10,H*.15-5,24,0,Math.PI*2);ctx.fill();}else{ctx.fillStyle='rgba(255,246,196,.7)';ctx.beginPath();ctx.arc(W*.72,H*.16,36,0,Math.PI*2);ctx.fill()}
  ctx.fillStyle=state.night?'#263752':'#91a9a3';ctx.beginPath();ctx.moveTo(0,ground);for(let i=-1;i<12;i++){let x=i*180-(camera.x*.12%180);ctx.lineTo(x,ground);ctx.quadraticCurveTo(x+90,ground-150-Math.sin(i*7.3)*10,x+180,ground)}ctx.closePath();ctx.fill();
  ctx.fillStyle=state.night?'#1c2c3e':'#759b87';ctx.beginPath();ctx.moveTo(0,ground);for(let i=-1;i<14;i++){let x=i*140-(camera.x*.25%140);ctx.lineTo(x,ground);ctx.quadraticCurveTo(x+70,ground-75-(i%3)*18,x+140,ground)}ctx.closePath();ctx.fill();
}

function drawTree(t){let x=sx(t.x),y=ground;if(x<-100||x>W+100)return;ctx.save();ctx.translate(x,y);ctx.scale(t.s,t.s);ctx.fillStyle=state.night?'#162b24':'#3f5541';ctx.fillRect(-4,-52,8,52);ctx.fillStyle=state.night?'#1e3a2d':'#58724e';ctx.beginPath();ctx.arc(0,-62,31,0,Math.PI*2);ctx.arc(-20,-48,24,0,Math.PI*2);ctx.arc(20,-48,26,0,Math.PI*2);ctx.fill();ctx.restore()}
function drawCastle(){let x=sx(-80),y=ground;ctx.save();ctx.translate(x,y);ctx.fillStyle=state.night?'#1d2b31':'#586158';ctx.fillRect(-115,-105,230,105);ctx.fillStyle=state.night?'#16242a':'#74796c';for(let i=-115;i<115;i+=38){ctx.fillRect(i,-125,28,20);ctx.fillRect(i,-115,28,115)}ctx.fillStyle='#2a3a3d';ctx.fillRect(-28,-52,56,52);ctx.beginPath();ctx.arc(0,-52,28,0,Math.PI);ctx.fill();ctx.fillStyle='#b47f48';ctx.fillRect(-80,-82,18,24);ctx.fillRect(62,-82,18,24);ctx.restore()}
function drawWall(w){let x=sx(w.x),y=ground;if(x<-40||x>W+40)return;ctx.fillStyle=state.night?'#27363a':'#7d806e';ctx.fillRect(x-20,y-24,40,24);ctx.fillStyle=state.night?'#1c292c':'#969783';for(let i=-16;i<20;i+=12)ctx.fillRect(x+i,y-31,8,8)}
function drawPerson(p,type){let x=sx(p.x),y=p.y||ground;if(x<-60||x>W+60)return;ctx.save();ctx.translate(x,y);ctx.scale(p.dir||1,1);ctx.fillStyle=type==='king'?'#24323a':type==='archer'?'#8a9b70':'#9a724b';ctx.fillRect(-8,-38,16,38);ctx.fillStyle=type==='king'?'#b83d32':type==='archer'?'#445c49':'#71806d';ctx.fillRect(-13,-54,26,18);ctx.fillRect(-12,-36,24,36);ctx.fillStyle='#d0a17a';ctx.beginPath();ctx.arc(0,-59,8,0,Math.PI*2);ctx.fill();if(type==='king'){ctx.fillStyle='#9d7d43';ctx.fillRect(-10,-67,20,5);ctx.beginPath();ctx.moveTo(-9,-67);ctx.lineTo(-6,-78);ctx.lineTo(-2,-68);ctx.lineTo(3,-79);ctx.lineTo(7,-67);ctx.fill()}if(type==='archer'){ctx.strokeStyle='#8c6945';ctx.lineWidth=2;ctx.beginPath();ctx.arc(15,-45,13,-1.2,1.2);ctx.stroke()}ctx.restore()}
function drawEnemy(e){let x=sx(e.x),y=e.y;if(x<-60||x>W+60)return;ctx.save();ctx.translate(x,y);ctx.scale(e.dir,1);ctx.fillStyle='#4d4840';ctx.fillRect(-10,-38,20,38);ctx.fillStyle='#302c29';ctx.fillRect(-14,-54,28,16);ctx.fillStyle='#b5a277';ctx.beginPath();ctx.arc(0,-59,9,0,Math.PI*2);ctx.fill();ctx.fillStyle='#c8b28b';ctx.fillRect(-12,-42,24,5);ctx.restore()}

function draw(){update();let shakeX=state.shake?rand(-state.shake,state.shake):0;state.shake*=.85;ctx.save();ctx.translate(shakeX,0);sky();drawCastle();for(const t of trees)drawTree(t);for(const w of walls)drawWall(w);ctx.fillStyle=state.night?'#1a2923':'#4f6548';ctx.fillRect(0,ground,W,H-ground);ctx.fillStyle=state.night?'#26372d':'#6f7655';ctx.fillRect(0,ground,W,5);
  for(const c of coins){let x=sx(c.x);ctx.fillStyle='#efb846';ctx.beginPath();ctx.ellipse(x,c.y,7,10,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#ffe17a';ctx.stroke()}
  for(const v of villagers)drawPerson(v,'worker');for(const a of archers)drawPerson(a,'archer');drawPerson(king,'king');for(const e of enemies)drawEnemy(e);
  ctx.strokeStyle='#9b7b4a';ctx.lineWidth=3;for(const p of particles){let x=sx(p.x);if(p.type==='arrow'){ctx.beginPath();ctx.moveTo(x-p.vx*2,p.y);ctx.lineTo(x,p.y);ctx.stroke()}else {ctx.fillStyle='#b7a15e';ctx.fillRect(x,p.y,2,2)}}
  ctx.restore();requestAnimationFrame(draw)
}
draw();
