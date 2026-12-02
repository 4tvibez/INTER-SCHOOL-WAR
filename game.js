"use strict";
const schools=[
{name:"TESHIE TECH",emoji:"🔥",color:"#d99b27",fighters:[["KIDIDON","🥷","Quick and unpredictable"],["BOT","🤖","Strong and steady"],["7 CEDIS","⚡","Fast-footed speedster"],["BLACK","👊","The mysterious challenger"]]},
{name:"TEMA TECH",emoji:"🌊",color:"#3688c9",fighters:[["AKPETESHIE","🥊","Wild and fearless"],["CHOP BAR","🍗","Always hungry for victory"],["DZATA","🦁","The fearless lion"],["KONKONSA","🗣️","Distracts every opponent"]]},
{name:"ATTC",emoji:"⚙️",color:"#b34c3d",fighters:[["ABƐN","🥷","Clever and slippery"],["DONDO","💥","Heavy hitter"],["PAA JOE","👊","Streetwise champion"],["KWASIA","😂","Unpredictable trickster"]]},
{name:"NIMA TECH",emoji:"🐍",color:"#319b73",fighters:[["ALHAJI TROUBLE","🔥","The troublemaker"],["SAKA SAKA","⚡","Lightning quick"],["GIDIGIDI","💪","Hard to stop"],["WAHALA","😈","Brings the chaos"]]},
{name:"KUMASI TECH",emoji:"👑",color:"#a64a43",fighters:[["KWAKU FRIMPONG","🥊","Royal fighter"],["ASANTE BORGA","🦁","Brave warrior"],["OHEMAA KILLER","⚡","Quick and precise"],["KOFI BROKEMAN","😂","Street legend"]]},
{name:"KAPDO TECH",emoji:"💀",color:"#7254a5",fighters:[["BORGA BOY","😎","Stylish challenger"],["SHATTA JUNIOR","🔥","Full of energy"],["KAKALIKA","🐍","Slippery fighter"],["OBOLO","💪","Heavyweight"]]}
];
const $=id=>document.getElementById(id);
const canvas=$("fightCanvas"),ctx=canvas.getContext("2d");
const keys={left:false,right:false,jump:false,block:false,punch:false,kick:false,special:false};
let chosenSchool=null,chosenFighter=null,player=null,cpu=null,raf=0,timerLoop=0,running=false,roundActive=false;
let roundNumber=1,playerRounds=0,cpuRounds=0,timeLeft=60,tournamentIndex=0,opponents=[],soundOn=true,audioCtx=null,lastCpuAction=0,frame=0,roundStartDelay=0;
const floorY=405,gravity=.72;
function show(id){document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));$(id).classList.add("active")}
function renderSchools(){
 const grid=$("schoolGrid");grid.innerHTML="";
 schools.forEach((s,i)=>{const d=document.createElement("button");d.className="card";d.type="button";d.innerHTML='<div class="emoji">'+s.emoji+'</div><h3>'+s.name+'</h3><p>4 fighters • School team</p>';d.onclick=()=>{chosenSchool=s;renderFighters();show("fighters")};grid.appendChild(d)});
}
function renderFighters(){
 $("schoolHeading").textContent=chosenSchool.name+" — CHOOSE YOUR CHAMPION";
 const grid=$("fighterGrid");grid.innerHTML="";
 chosenSchool.fighters.forEach((f,i)=>{const d=document.createElement("button");d.className="card";d.type="button";d.innerHTML='<div class="emoji">'+f[1]+'</div><h3>'+f[0]+'</h3><p>'+f[2]+'</p>';d.onclick=()=>{chosenFighter={name:f[0],emoji:f[1],desc:f[2],school:chosenSchool.name,color:chosenSchool.color,index:i};beginTournament()};grid.appendChild(d)});
}
function beginTournament(){
 opponents=schools.filter(s=>s!==chosenSchool);tournamentIndex=0;playerRounds=0;cpuRounds=0;roundNumber=1;startBattle();
}
function chooseRival(){
 const school=opponents[tournamentIndex];const f=school.fighters[(tournamentIndex+Math.floor(Math.random()*school.fighters.length))%school.fighters.length];
 return {name:f[0],emoji:f[1],desc:f[2],school:school.name,color:school.color};
}
function makeFighter(data,x,side){
 return {...data,x,y:floorY,vx:0,vy:0,hp:100,maxHp:100,face:side==="left"?1:-1,side,block:false,attackType:"",attackFrame:0,cooldown:0,hitStun:0,flash:0,meter:0,grounded:true,walk:0,ko:false,aiThink:0,aiBlock:0};
}
function startBattle(){
 cpu=makeFighter(chooseRival(),730,"right");player=makeFighter(chosenFighter,230,"left");
 playerRounds=0;cpuRounds=0;roundNumber=1;startRound();
}
function startRound(){
 updateArenaLabel();
 running=true;roundActive=false;timeLeft=60;frame=0;lastCpuAction=0;roundStartDelay=100;
 player.hp=100;cpu.hp=100;player.x=230;cpu.x=730;player.y=floorY;cpu.y=floorY;player.vx=cpu.vx=player.vy=cpu.vy=0;
 player.meter=Math.max(0,player.meter-12);cpu.meter=Math.max(0,cpu.meter-12);
 player.block=cpu.block=false;player.attackFrame=cpu.attackFrame=0;player.cooldown=cpu.cooldown=0;player.hitStun=cpu.hitStun=0;player.ko=cpu.ko=false;
 $("p1name").textContent=player.name+" • "+player.school;$("p2name").textContent=cpu.name+" • "+cpu.school;
 $("roundLabel").textContent="ROUND "+roundNumber;$("stageLabel").textContent="TOURNAMENT BATTLE "+(tournamentIndex+1)+" / 5";
 $("roundResult").hidden=true;$("roundBanner").textContent="ROUND "+roundNumber;$("roundBanner").classList.add("show");
 updateHud();show("game");clearInterval(timerLoop);cancelAnimationFrame(raf);
 setTimeout(()=>{$("roundBanner").classList.remove("show");roundActive=true},1300);
 timerLoop=setInterval(()=>{if(!running||!roundActive)return;timeLeft--; $("timer").textContent=timeLeft;if(timeLeft<=0)endRound("time")},1000);
 loop();
}
function updateHud(){
 $("p1health").style.width=Math.max(0,player.hp)+"%";$("p2health").style.width=Math.max(0,cpu.hp)+"%";
 $("p1meter").style.width=player.meter+"%";$("p2meter").style.width=cpu.meter+"%";
 $("p1pips").innerHTML="";$("p2pips").innerHTML="";
 for(let i=0;i<2;i++){let a=document.createElement("span"),b=document.createElement("span");if(i<playerRounds)a.className="won";if(i<cpuRounds)b.className="won";$("p1pips").appendChild(a);$("p2pips").appendChild(b)}
 $("timer").textContent=timeLeft;
}
function sound(freq,duration,type){
 if(!soundOn)return;
 try{audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type||"sawtooth";o.frequency.value=freq;g.gain.setValueAtTime(.055,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+duration)}catch(e){}
}
function toggleSound(){soundOn=!soundOn;$("soundButton").textContent=soundOn?"🔊 SOUND ON":"🔇 SOUND OFF"}
function updateArenaLabel(){
 const isFinal=tournamentIndex===4;
 $("arenaLabel").textContent=isFinal?"🏆 INTER-SCHOOLS CHAMPIONSHIP STADIUM":"🏫 "+cpu.school+" SCHOOL GROUNDS";
}
function drawStage(){
 const isFinal=tournamentIndex===4;
 const rival=cpu?cpu.school:"RIVAL SCHOOL";
 // Sky and distant environment
 const sky=ctx.createLinearGradient(0,0,0,500);
 sky.addColorStop(0,isFinal?"#172d50":"#6b9db8");
 sky.addColorStop(.55,isFinal?"#718da0":"#d4b27c");
 sky.addColorStop(1,"#18251e");
 ctx.fillStyle=sky;ctx.fillRect(0,0,960,500);
 // Sunlight and distant trees
 ctx.fillStyle="#f8d58a";ctx.beginPath();ctx.arc(820,78,34,0,Math.PI*2);ctx.fill();
 for(let i=0;i<13;i++){const x=i*82-15,h=55+(i*37%55);ctx.fillStyle=i%2?"#244b37":"#315c3b";ctx.fillRect(x,260-h,12,h);ctx.beginPath();ctx.arc(x+6,250-h,25,0,Math.PI*2);ctx.fill()}
 if(isFinal){
   // Inter-schools stadium: grandstands, roof, crowd and running track
   ctx.fillStyle="#263b52";ctx.fillRect(0,135,960,210);
   ctx.fillStyle="#101e30";ctx.beginPath();ctx.moveTo(0,150);ctx.lineTo(95,65);ctx.lineTo(865,65);ctx.lineTo(960,150);ctx.closePath();ctx.fill();
   ctx.fillStyle="#d4a84f";ctx.fillRect(0,148,960,9);
   for(let row=0;row<5;row++)for(let i=0;i<64;i++){
     const x=i*15+(row%2)*7,y=180+row*27;
     ctx.fillStyle=["#e7bd5d","#e9e9e9","#c84c45","#4d9bc6","#55a66c"][((i*3+row*7)%5)];
     ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();
   }
   ctx.fillStyle="#e7c16b";ctx.fillRect(275,105,410,38);
   ctx.fillStyle="#172033";ctx.font="900 22px Arial";ctx.textAlign="center";ctx.fillText("GHANA INTER-SCHOOLS",480,132);
   ctx.fillStyle="#a83f37";ctx.fillRect(0,345,960,155);
   ctx.fillStyle="#c9a46a";ctx.fillRect(0,345,960,10);
   ctx.strokeStyle="#f4e5bd";ctx.lineWidth=5;ctx.strokeRect(90,365,780,120);
   ctx.beginPath();ctx.ellipse(480,425,100,52,0,0,Math.PI*2);ctx.stroke();
   ctx.fillStyle="#f4e5bd";ctx.fillRect(72,390,8,52);ctx.fillRect(880,390,8,52);
   ctx.fillStyle="#fff";ctx.font="bold 15px Arial";ctx.fillText("CHAMPIONSHIP ARENA",480,480);
 }else{
   // School compound with classroom blocks, windows and school sign
   ctx.fillStyle="#b6a27b";ctx.fillRect(0,230,960,120);
   ctx.fillStyle="#d7d0b7";ctx.fillRect(70,135,820,210);
   ctx.fillStyle="#9d493b";ctx.fillRect(55,125,850,24);
   ctx.fillStyle="#6f4935";ctx.fillRect(90,165,780,180);
   for(let row=0;row<2;row++)for(let col=0;col<9;col++){
     const x=112+col*84,y=185+row*75;
     ctx.fillStyle="#a8d3df";ctx.fillRect(x,y,48,42);
     ctx.strokeStyle="#e7e0cb";ctx.lineWidth=4;ctx.strokeRect(x,y,48,42);
     ctx.fillStyle="#71533d";ctx.fillRect(x+21,y,5,42);ctx.fillRect(x,y+19,48,4);
   }
   ctx.fillStyle="#e5bd62";ctx.fillRect(310,153,340,32);
   ctx.fillStyle="#29251f";ctx.font="900 19px Arial";ctx.textAlign="center";ctx.fillText(rival+" • SCHOOL",480,176);
   ctx.fillStyle="#276d42";ctx.fillRect(0,345,960,155);
   ctx.fillStyle="#c9a46a";ctx.fillRect(0,345,960,9);
   // painted court markings
   ctx.strokeStyle="#f1e7c9";ctx.lineWidth=4;ctx.strokeRect(90,365,780,120);
   ctx.beginPath();ctx.moveTo(480,365);ctx.lineTo(480,485);ctx.stroke();
   ctx.beginPath();ctx.arc(480,425,54,0,Math.PI*2);ctx.stroke();
   // school flags
   [120,840].forEach((x,i)=>{ctx.fillStyle="#ddd";ctx.fillRect(x,75,5,90);ctx.fillStyle=i?"#e3b13d":"#bd403c";ctx.beginPath();ctx.moveTo(x+5,80);ctx.lineTo(x+55,94);ctx.lineTo(x+5,110);ctx.closePath();ctx.fill()});
 }
 // Ground plane and arena branding
 ctx.fillStyle="#0003";ctx.fillRect(0,345,960,155);
 ctx.fillStyle="#fff";ctx.font="900 42px Arial";ctx.textAlign="center";ctx.shadowColor="#000";ctx.shadowBlur=7;
 ctx.fillText("INTER SCHOOL WAR",480,48);ctx.shadowBlur=0;
 ctx.fillStyle="#ffe2a0";ctx.font="bold 15px Arial";ctx.fillText(isFinal?"THE GRAND FINAL • GHANA":"SCHOOL GROUNDS • GHANA",480,72);
 ctx.font="bold 12px Arial";ctx.fillText(chosenSchool.name,220,112);ctx.fillText(rival,740,112);
}
function drawFighter(f){
 ctx.save();ctx.translate(f.x,f.y);ctx.scale(f.face,1);
 const moving=Math.abs(f.vx)>.3&&f.grounded,air=!f.grounded,att=f.attackFrame>0,hit=f.hitStun>0;
 if(f.flash>0)ctx.globalAlpha=.45;
 ctx.fillStyle="#0008";ctx.beginPath();ctx.ellipse(0,3,35,9,0,0,Math.PI*2);ctx.fill();
 let bob=moving?Math.sin(f.walk*.25)*3:0;
 if(air)bob=-5;
 // legs and feet
 ctx.strokeStyle="#19191e";ctx.lineWidth=15;ctx.lineCap="round";
 ctx.beginPath();ctx.moveTo(-10,-43+bob);ctx.lineTo(-15+(moving?Math.sin(f.walk*.25)*12:0),-13);ctx.stroke();
 ctx.beginPath();ctx.moveTo(10,-43+bob);ctx.lineTo(15+(moving?-Math.sin(f.walk*.25)*12:0),-13);ctx.stroke();
 ctx.fillStyle="#ddd";ctx.fillRect(-28,-15,23,8);ctx.fillRect(7,-15,23,8);
 // body
 ctx.fillStyle=f.color||"#b47a36";ctx.beginPath();ctx.roundRect(-24,-94+bob,48,55,9);ctx.fill();
 ctx.fillStyle="#171923";ctx.fillRect(-24,-50+bob,48,8);
 // chest badge
 ctx.fillStyle="#f5d17b";ctx.beginPath();ctx.arc(0,-77+bob,7,0,Math.PI*2);ctx.fill();
 // head
 ctx.fillStyle="#9a6545";ctx.beginPath();ctx.arc(0,-111+bob,20,0,Math.PI*2);ctx.fill();
 ctx.fillStyle="#19171a";ctx.beginPath();ctx.arc(0,-118+bob,21,Math.PI,Math.PI*2);ctx.fill();
 ctx.fillStyle="#fff";ctx.fillRect(7,-113+bob,4,3);
 // arms / block / attack
 ctx.lineWidth=12;ctx.lineCap="round";ctx.strokeStyle="#9a6545";
 let armX=att?58:27,armY=att?-75:-55;
 if(f.block){ctx.strokeStyle="#69dfff";ctx.beginPath();ctx.moveTo(-17,-82+bob);ctx.lineTo(-32,-119+bob);ctx.moveTo(17,-82+bob);ctx.lineTo(32,-119+bob);ctx.stroke();ctx.strokeStyle="#69dfff";ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,-80+bob,47,-1.8,1.8);ctx.stroke()}
 else{
 ctx.beginPath();ctx.moveTo(-17,-82+bob);ctx.lineTo(-28,-54+bob);ctx.stroke();
 ctx.beginPath();ctx.moveTo(17,-82+bob);ctx.lineTo(armX,armY+bob);ctx.stroke();
 }
 if(att){ctx.strokeStyle=f.attackType==="special"?"#c49aff":"#ffdc78";ctx.lineWidth=5;ctx.beginPath();ctx.arc(55,-75+bob,22,-1.1,1.1);ctx.stroke()}
 if(hit){ctx.fillStyle="#fff";ctx.font="bold 24px Arial";ctx.fillText("✦",28,-105)}
 ctx.scale(f.face,1);ctx.fillStyle="#fff";ctx.font="bold 13px Arial";ctx.textAlign="center";ctx.shadowColor="#000";ctx.shadowBlur=5;ctx.fillText(f.name,0,-150+bob);
 if(f.meter>=100){ctx.fillStyle="#d8a5ff";ctx.font="bold 11px Arial";ctx.fillText("POWER READY",0,-165+bob)}
 ctx.restore();
}
function loop(){if(!running)return;updateGame();drawStage();drawFighter(player);drawFighter(cpu);raf=requestAnimationFrame(loop)}
function updateGame(){
 frame++;if(!roundActive)return;
 updateFighter(player);updateFighter(cpu);player.face=cpu.x>=player.x?1:-1;cpu.face=player.x>=cpu.x?1:-1;
 handlePlayer();handleCpu();separateFighters();
 if(player.hp<=0){player.hp=0;endRound("cpu");return}if(cpu.hp<=0){cpu.hp=0;endRound("player");return}
 updateHud();
}
function updateFighter(f){
 if(f.cooldown>0)f.cooldown--;if(f.attackFrame>0)f.attackFrame--;if(f.hitStun>0)f.hitStun--;if(f.flash>0)f.flash--;
 f.x+=f.vx;f.vx*=.78;if(Math.abs(f.vx)<.15)f.vx=0;
 f.y+=f.vy;if(!f.grounded){f.vy+=gravity;if(f.y>=floorY){f.y=floorY;f.vy=0;f.grounded=true}}
 if(Math.abs(f.vx)>.3)f.walk++;if(f.meter>100)f.meter=100;
}
function handlePlayer(){
 if(player.hitStun>0||player.ko)return;
 player.block=!!keys.block&&player.grounded;
 if(keys.left){player.vx-=.65}if(keys.right){player.vx+=.65}
 player.vx=Math.max(-5,Math.min(5,player.vx));
 if(keys.jump&&player.grounded){player.vy=-13;player.grounded=false;keys.jump=false;sound(260,.08,"sine")}
 if(keys.punch)tryAttack(player,cpu,"punch");
 if(keys.kick)tryAttack(player,cpu,"kick");
 if(keys.special)tryAttack(player,cpu,"special");
}
function handleCpu(){
 if(cpu.hitStun>0||cpu.ko)return;
 const dist=Math.abs(player.x-cpu.x),toward=player.x<cpu.x?-1:1;
 cpu.block=false;
 if(cpu.aiBlock>0){cpu.aiBlock--;cpu.block=true}
 if(dist>112){cpu.vx+=toward*.42}else{cpu.vx*=.7;if(frame-lastCpuAction>24+Math.random()*25){lastCpuAction=frame;let roll=Math.random();if(roll<.17){cpu.aiBlock=18;cpu.block=true}else if(roll<.28&&cpu.meter>=65){tryAttack(cpu,player,"special")}else tryAttack(cpu,player,roll<.7?"punch":"kick")}}
 cpu.vx=Math.max(-3.2,Math.min(3.2,cpu.vx));
}
function tryAttack(a,b,type){
 if(a.cooldown>0||a.attackFrame>0||a.hitStun>0)return;
 if(type==="special"&&a.meter<65)return;
 if(type==="special")a.meter-=65;
 const dist=Math.abs(a.x-b.x),range=type==="kick"?112:type==="special"?135:92;
 a.attackType=type;a.attackFrame=type==="special"?22:14;a.cooldown=type==="special"?75:type==="kick"?38:27;
 if(dist<=range&&Math.abs(a.y-b.y)<90){
   let damage=type==="special"?25:type==="kick"?14:9;
   let blocked=b.block;
   if(blocked)damage=Math.max(2,Math.round(damage*.18));
   b.hp=Math.max(0,b.hp-damage);b.meter=Math.min(100,b.meter+(blocked?8:damage*.9));a.meter=Math.min(100,a.meter+5);
   b.hitStun=blocked?5: type==="special"?20:12;b.flash=blocked?3:8;b.vx=(b.x>a.x?1:-1)*(blocked?2:type==="special"?9:5);
   sound(blocked?150:type==="special"?95:type==="kick"?125:190,blocked?.07:.13,blocked?"triangle":"sawtooth");
 }
}
function separateFighters(){
 let dx=cpu.x-player.x;if(Math.abs(dx)<58){let push=(58-Math.abs(dx))/2;player.x-=Math.sign(dx)*push;cpu.x+=Math.sign(dx)*push}
 player.x=Math.max(35,Math.min(925,player.x));cpu.x=Math.max(35,Math.min(925,cpu.x));
}
function endRound(winner){
 if(!running||!roundActive)return;roundActive=false;
 if(winner==="player")playerRounds++;else if(winner==="cpu")cpuRounds++;else if(player.hp>=cpu.hp)playerRounds++;else cpuRounds++;
 updateHud();sound(winner==="player"?520:130,.35,"triangle");
 const won=playerRounds>=2,lost=cpuRounds>=2;
 $("roundResult").hidden=false;
 if(won||lost){
  $("resultIcon").textContent=won?"🏆":"💀";$("resultTitle").textContent=won?"MATCH WON!":"MATCH LOST";
  $("resultText").textContent=won?player.name+" defeats "+cpu.name+". "+chosenSchool.name+" advances!":" "+cpu.name+" wins this match. Your tournament run is over.";
  $("resultAction").textContent=won?(tournamentIndex===4?"CLAIM CHAMPIONSHIP":"NEXT SCHOOL"):"SEE GAME OVER";
  $("resultAction").onclick=()=>{if(won)advanceTournament();else finishTournament(false)};
 }else{
  $("resultIcon").textContent=playerRounds>cpuRounds?"🥊":"⚡";$("resultTitle").textContent=winner==="player"?"ROUND WON!":"ROUND LOST!";
  $("resultText").textContent="Score: "+playerRounds+" - "+cpuRounds+". First fighter to win two rounds takes the match.";
  $("resultAction").textContent="START ROUND "+(roundNumber+1);$("resultAction").onclick=()=>{roundNumber++;startRound()};
 }
}
function continueAfterRound(){if(playerRounds>=2)advanceTournament();else if(cpuRounds>=2)finishTournament(false);else{roundNumber++;startRound()}}
function advanceTournament(){
 tournamentIndex++;
 if(tournamentIndex>=5){finishTournament(true);return}
 cpu=makeFighter(chooseRival(),730,"right");player=makeFighter(chosenFighter,230,"left");player.meter=25;cpu.meter=20;roundNumber=1;playerRounds=0;cpuRounds=0;startRound();
}
function finishTournament(champion){
 running=false;roundActive=false;clearInterval(timerLoop);cancelAnimationFrame(raf);show("gameover");
 $("gameoverIcon").textContent=champion?"🏆":"💥";$("gameoverTitle").textContent=champion?"SCHOOL CHAMPIONS!":"GAME OVER";
 $("gameoverText").textContent=champion?chosenFighter.name+" has defeated five rival schools and brought the trophy home to "+chosenSchool.name+"!":"The tournament has ended. "+chosenFighter.name+" fought for "+chosenSchool.name+". Train hard and come back stronger!";
 $("championStats").innerHTML="<strong>"+chosenSchool.name+"</strong><br>Fighter: "+chosenFighter.name+"<br>Schools defeated: "+tournamentIndex+" / 5<br>"+(champion?"🏆 TOURNAMENT CHAMPION":"Tournament run complete");
 sound(champion?660:110,.5,"triangle");
}
function restartTournament(){beginTournament()}
function confirmQuit(){if(confirm("Quit this tournament and return to the main menu?")){running=false;roundActive=false;clearInterval(timerLoop);cancelAnimationFrame(raf);show("home")}}
function clearKeys(){Object.keys(keys).forEach(k=>keys[k]=false)}
document.addEventListener("keydown",e=>{
 const k=e.key.toLowerCase();if(["arrowleft","arrowright","arrowup"," "].includes(k))e.preventDefault();
 if(k==="a"||k==="arrowleft")keys.left=true;if(k==="d"||k==="arrowright")keys.right=true;
 if(k==="w"||k==="arrowup")keys.jump=true;if(k==="j")keys.punch=true;if(k==="k")keys.kick=true;if(k==="l")keys.special=true;if(k===" ")keys.block=true;
});
document.addEventListener("keyup",e=>{
 const k=e.key.toLowerCase();if(k==="a"||k==="arrowleft")keys.left=false;if(k==="d"||k==="arrowright")keys.right=false;
 if(k==="w"||k==="arrowup")keys.jump=false;if(k==="j")keys.punch=false;if(k==="k")keys.kick=false;if(k==="l")keys.special=false;if(k===" ")keys.block=false;
});
document.querySelectorAll("[data-key]").forEach(btn=>{
 const k=btn.dataset.key;
 btn.addEventListener("pointerdown",e=>{e.preventDefault();if(k==="jump"){keys.jump=true}else keys[k]=true;btn.setPointerCapture(e.pointerId)});
 const release=()=>{if(k==="jump")keys.jump=false;else keys[k]=false};
 ["pointerup","pointercancel","lostpointercapture","contextmenu"].forEach(ev=>btn.addEventListener(ev,release));
});
window.addEventListener("blur",clearKeys);
document.addEventListener("visibilitychange",()=>{if(document.hidden)clearKeys()});
renderSchools();
