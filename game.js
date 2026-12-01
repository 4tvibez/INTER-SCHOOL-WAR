const schools=[
{name:"TESHIE TECH",emoji:"🔥",fighters:[["KIDIDON","🥷","Quick and unpredictable"],["BOT","🤖","Strong and steady"],["7 CEDIS","⚡","Fast-footed speedster"],["BLACK","👊","The mysterious challenger"]]},
{name:"TEMA TECH",emoji:"🌊",fighters:[["AKPETESHIE","🥊","Wild and fearless"],["CHOP BAR","🍗","Always hungry for victory"],["DZATA","🦁","The fearless lion"],["KONKONSA","🗣️","Distracts every opponent"]]},
{name:"ATTC",emoji:"⚙️",fighters:[["ABƐN","🥷","Clever and slippery"],["DONDO","💥","Heavy hitter"],["PAA JOE","👊","Streetwise champion"],["KWASIA","😂","Unpredictable trickster"]]},
{name:"NIMA TECH",emoji:"🐍",fighters:[["ALHAJI TROUBLE","🔥","The troublemaker"],["SAKA SAKA","⚡","Lightning quick"],["GIDIGIDI","💪","Hard to stop"],["WAHALA","😈","Brings the chaos"]]},
{name:"KUMASI TECH",emoji:"👑",fighters:[["KWAKU FRIMPONG","🥊","Royal fighter"],["ASANTE BORGA","🦁","Brave warrior"],["OHEMAA KILLER","⚡","Quick and precise"],["KOFI BROKEMAN","😂","Street legend"]]},
{name:"KAPDO TECH",emoji:"💀",fighters:[["BORGA BOY","😎","Stylish challenger"],["SHATTA JUNIOR","🔥","Full of energy"],["KAKALIKA","🐍","Slippery fighter"],["OBOLO","💪","Heavyweight"]]}
];
let chosenSchool,chosenFighter,player,cpu,keys={},running=false,frame=0,timeLeft=60,timerLoop,raf,lastCpu=0;
const $=id=>document.getElementById(id);
function show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));$(id).classList.add('active')}
function renderSchools(){ $('schoolGrid').innerHTML='';schools.forEach((s,i)=>{let d=document.createElement('div');d.className='card';d.innerHTML=`<div class="emoji">${s.emoji}</div><h3>${s.name}</h3><p>${s.fighters.length} fighters</p>`;d.onclick=()=>{chosenSchool=s;renderFighters();show('fighters')};$('schoolGrid').append(d)})}
function renderFighters(){$('schoolHeading').textContent=chosenSchool.name+' — CHOOSE YOUR FIGHTER';$('fighterGrid').innerHTML='';chosenSchool.fighters.forEach((f,i)=>{let d=document.createElement('div');d.className='card';d.innerHTML=`<div class="emoji">${f[1]}</div><h3>${f[0]}</h3><p>${f[2]}</p>`;d.onclick=()=>{chosenFighter={name:f[0],emoji:f[1],school:chosenSchool.name,desc:f[2]};startFight()};$('fighterGrid').append(d)})}
const canvas=$('fightCanvas'),ctx=canvas.getContext('2d');
function makeFighter(data,x,side){return {...data,x,y:320,hp:100,face:side==='left'?1:-1,attack:0,attackType:'',cool:0,block:false,hitFlash:0,side}}
function startFight(){let rivals=schools.filter(s=>s!==chosenSchool),rs=rivals[Math.floor(Math.random()*rivals.length)],rf=rs.fighters[Math.floor(Math.random()*rs.fighters.length)];player=makeFighter(chosenFighter,220,'left');cpu=makeFighter({name:rf[0],emoji:rf[1],school:rs.name},680,'right');player.face=1;cpu.face=-1;timeLeft=60;running=true;$('p1name').textContent=chosenFighter.name+' • '+chosenSchool.name;$('p2name').textContent=cpu.name+' • '+rs.name;$('p1health').style.width='100%';$('p2health').style.width='100%';$('result').style.display='none';$('timer').textContent=timeLeft;show('game');clearInterval(timerLoop);timerLoop=setInterval(()=>{if(!running)return;timeLeft--; $('timer').textContent=timeLeft;if(timeLeft<=0)finishFight()},1000);cancelAnimationFrame(raf);loop()}
function drawArena(){let g=ctx.createLinearGradient(0,0,0,430);g.addColorStop(0,'#252b42');g.addColorStop(.6,'#3b2631');g.addColorStop(1,'#15151b');ctx.fillStyle=g;ctx.fillRect(0,0,900,430);
ctx.fillStyle='#17151a';ctx.fillRect(0,310,900,120);ctx.strokeStyle='#b78a3a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,310);ctx.lineTo(900,310);ctx.stroke();
ctx.fillStyle='#ffffff12';for(let i=0;i<9;i++){ctx.fillRect(i*115+15,90,4,220)}
ctx.fillStyle='#ffbd3530';ctx.font='bold 44px Arial';ctx.textAlign='center';ctx.fillText('INTER SCHOOL WAR',450,75);
ctx.fillStyle='#ffffff18';ctx.font='bold 18px Arial';ctx.fillText('SCHOOL SHOWDOWN',450,105)}
function drawFighter(f){ctx.save();ctx.translate(f.x,f.y);ctx.scale(f.face,1);if(f.hitFlash>0)ctx.globalAlpha=.55;
ctx.fillStyle='#08080a';ctx.beginPath();ctx.ellipse(0,5,36,9,0,0,Math.PI*2);ctx.fill();
let attacking=f.attack>0,arm=attacking?55:25;
ctx.fillStyle=f.side==='left'?'#d18b54':'#9b754f';ctx.beginPath();ctx.arc(0,-103,23,0,Math.PI*2);ctx.fill();
ctx.fillStyle='#17131a';ctx.beginPath();ctx.arc(0,-112,23,Math.PI,Math.PI*2);ctx.fill();
ctx.fillStyle=f.side==='left'?'#e1a02e':'#4679c7';ctx.fillRect(-23,-80,46,55);
ctx.fillStyle='#222';ctx.fillRect(-20,-26,16,29);ctx.fillRect(5,-26,16,29);
ctx.fillStyle='#d9d9df';ctx.fillRect(-24,0,22,7);ctx.fillRect(4,0,22,7);
ctx.strokeStyle=f.block?'#8be9ff':'#d18b54';ctx.lineWidth=12;ctx.lineCap='round';
ctx.beginPath();ctx.moveTo(-17,-68);ctx.lineTo(-arm,-52);ctx.stroke();
ctx.beginPath();ctx.moveTo(17,-68);ctx.lineTo(attacking?65:28,-(attacking?66:47));ctx.stroke();
ctx.fillStyle='#fff';ctx.font='bold 13px Arial';ctx.textAlign='center';ctx.scale(f.face,1);ctx.fillText(f.name,0,-145);
if(f.block){ctx.strokeStyle='#7de5ff';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,-65,48,-1.4,1.4);ctx.stroke()}
if(f.attack>0){ctx.fillStyle=f.attackType==='special'?'#c38bff':'#ffdf75';ctx.font='bold 24px Arial';ctx.fillText(f.attackType==='special'?'✦':f.attackType==='kick'?'➤':'✊',f.face*65,-85)}
ctx.restore()}
function loop(){if(!running)return;update();drawArena();drawFighter(player);drawFighter(cpu);raf=requestAnimationFrame(loop)}
function update(){frame++;player.face=cpu.x>player.x?1:-1;cpu.face=player.x>cpu.x?1:-1;
if(keys.left)player.x-=3.5;if(keys.right)player.x+=3.5;player.x=Math.max(45,Math.min(855,player.x));
player.block=!!keys.block;
if(player.cool>0)player.cool--;if(cpu.cool>0)cpu.cool--;if(player.attack>0)player.attack--;if(cpu.attack>0)cpu.attack--;if(player.hitFlash>0)player.hitFlash--;if(cpu.hitFlash>0)cpu.hitFlash--;
if(keys.punch)attack(player,cpu,'punch',7,13);if(keys.kick)attack(player,cpu,'kick',11,19);if(keys.special)attack(player,cpu,'special',19,27);
if(frame-lastCpu>35){lastCpu=frame;let dist=Math.abs(cpu.x-player.x);if(dist>105)cpu.x+=cpu.x>player.x?-2.1:2.1;else if(Math.random()<.65){if(Math.random()<.2)cpu.block=true;else attack(cpu,player,Math.random()<.5?'kick':'punch',Math.random()<.5?8:12,Math.random()<.5?13:18)}}
if(cpu.x<player.x+65&&cpu.x>player.x)cpu.x=player.x+65;if(player.x<cpu.x&&player.x>cpu.x-65)player.x=cpu.x-65;
$('p1health').style.width=player.hp+'%';$('p2health').style.width=cpu.hp+'%';if(player.hp<=0||cpu.hp<=0)finishFight()}
function attack(a,b,type,damage,range){if(!keys[type]&&a===player)return;if(a.cool>0)return;let dist=Math.abs(a.x-b.x);if(dist<range+45){a.attack=12;a.attackType=type;a.cool=type==='special'?65:type==='kick'?34:25;if(!b.block){b.hp=Math.max(0,b.hp-damage);b.hitFlash=8}}else{a.attack=8;a.attackType=type;a.cool=type==='special'?65:20}}
function finishFight(){if(!running)return;running=false;clearInterval(timerLoop);cancelAnimationFrame(raf);let won=player.hp>cpu.hp;$('resultTitle').textContent=won?'🏆 VICTORY!':'💥 DEFEAT!';$('resultText').textContent=won?chosenFighter.name+' has won the battle for '+chosenSchool.name+'!':'The opponent takes this round. Your school can fight back!';$('result').style.display='block';drawArena();drawFighter(player);drawFighter(cpu)}
function rematch(){startFight()}
function quitFight(){running=false;clearInterval(timerLoop);cancelAnimationFrame(raf);show('schools')}
document.addEventListener('keydown',e=>{let k=e.key.toLowerCase();if(['arrowleft','arrowright',' '].includes(k))e.preventDefault();if(k==='a'||k==='arrowleft')keys.left=true;if(k==='d'||k==='arrowright')keys.right=true;if(k==='j')keys.punch=true;if(k==='k')keys.kick=true;if(k==='l')keys.special=true;if(k===' ')keys.block=true});
document.addEventListener('keyup',e=>{let k=e.key.toLowerCase();if(k==='a'||k==='arrowleft')keys.left=false;if(k==='d'||k==='arrowright')keys.right=false;if(k==='j')keys.punch=false;if(k==='k')keys.kick=false;if(k==='l')keys.special=false;if(k===' ')keys.block=false});
document.querySelectorAll('[data-key]').forEach(btn=>{let k=btn.dataset.key;btn.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true});['pointerup','pointerleave','pointercancel'].forEach(ev=>btn.addEventListener(ev,()=>keys[k]=false))});
renderSchools();
