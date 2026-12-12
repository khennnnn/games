/* CHƠI ĐÊ • Club games. The host simulates the match, guests send controls. */
(()=>{
'use strict';
const A=window.DuoArena, N=A.Net, fx=A.SFX;
const heads=new Image();
heads.src='assets/mascots.webp';
const games={
  sanphui:{act:['Sút','Chuyền','Lướt'],tip:'Giữ sút để lấy lực, nhả để đá. Hướng lên hoặc xuống để sút xoáy. Lướt áp sát để cướp bóng.',label:'Bóng đá · 3 phút'},
  daovui:{act:['Nhảy','Đẩy','Lướt'],tip:'Nhảy né chướng ngại, đẩy đối thủ khỏi sàn và lướt qua khoảng trống. Tích điểm qua 5 vòng để giành cúp.',label:'Cúp đảo · 5 vòng'},
  tauhoa:{act:['Làm việc','Tiếp nước','Lướt'],tip:'Đứng gần cây hoặc đá để thu hoạch. Đến ô vàng để nối ray. Lấy nước tại ao rồi trở lại đầu máy để làm mát. Khi chơi với AI, bạn cần tự bắc cầu.',label:'Đồng đội · 4 chặng'}
};
const pads=[
  ['KeyA','KeyD','KeyW','KeyS','Space','KeyE','KeyQ'],
  ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','Period','Comma'],
  ['KeyJ','KeyL','KeyI','KeyK','KeyU','KeyO','KeyY'],
  ['Numpad4','Numpad6','Numpad8','Numpad5','Numpad0','Numpad1','Numpad2']
];
const names=['Cáo','Gấu trúc','Husky','Hổ'], colors=['#ff4963','#30bcff','#b88aff','#ffcd46'];
const {sin,cos,hypot,min,max,abs,round,floor,PI}=Math, tau=2*PI;
const clamp=(n,a,b)=>max(a,min(b,n)), rand=n=>floor(Math.random()*n);
const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const clock=t=>floor(Math.ceil(max(0,t))/60)+':'+String(Math.ceil(max(0,t))%60).padStart(2,'0');
A.createPitch=(el,o)=>mount(el,o,'sanphui');
A.createIsles=(el,o)=>mount(el,o,'daovui');
A.createRails=(el,o)=>mount(el,o,'tauhoa');

function mount(el,o,id){
  const pitch=id==='sanphui', islands=id==='daovui', train=id==='tauhoa';
  const online=o.mode==='online', guest=online&&o.netRole==='guest', local=o.mode==='local', me=guest?o.seatIndex:0;
  const meta=A.getGameMeta(id), game=games[id], roster=online?N.peers.slice():[];
  let humans=online?o.playerCount:local?2:1, teamSize=2, theme=0, face=0;
  const labels=['WASD · Space / E / Q','← ↑ ↓ → · Enter / . / ,','IJKL · U / O / Y','Num 4865 · 0 / 1 / 2'];
  el.innerHTML='<div class="game-shell club"><div class="club-bar"><strong></strong><span></span><button class="btn-sm">Điều khiển</button></div>'+
   '<div class="canvas-wrap club-stage"><canvas></canvas><div class="club-panel"></div></div>'+
   '<div class="club-pad"><div class="club-stick"><i></i></div>'+game.act.map((s,i)=>'<button data-action="'+i+'">'+s+'</button>').join('')+'</div>'+
   '<div class="club-help hidden">'+game.tip+'<br>'+game.act.join(' / ')+'<br>'+labels.map((v,i)=>'P'+(i+1)+' · '+v).join('<br>')+'</div></div>';
  const get=q=>el.querySelector(q), canvas=get('canvas'), ctx=canvas.getContext('2d',{alpha:false}), panel=get('.club-panel');
  const bar=get('.club-bar strong'), hint=get('.club-bar span'), stage=get('.club-stage');
  const W=960,H=540;
  function resize(){A.fitCanvas(canvas,ctx,stage,W,H,{fitControls:true,maxScale:1.65});}
  get('.club-bar button').onclick=e=>{e.target.blur();get('.club-help').classList.toggle('hidden')};
  const keys={}, taps=new Set(), cleanup=[];
  const control=A.createKeyInput(keys,{onDown:(code,e)=>{if(!e.repeat){taps.add(code);sendEdge()}}});
  const stick=get('.club-stick'), thumb=stick.firstChild;
  let joy=[0,0], pointer=null;
  function aim(e){
    if(e.pointerId!==pointer)return;
    const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
    let d=max(r.width*.32,hypot(x,y));
    joy=[x/d,y/d]; thumb.style.transform='translate('+joy[0]*r.width*.27+'px,'+joy[1]*r.height*.27+'px)';
  }
  function sendEdge(){
    if(!dead&&guest&&S?.phase==='play'&&S.delay<=0)sync(performance.now())
  }
  function neutral(){joy=[0,0];pointer=null;thumb.style.transform='';taps.clear();Object.keys(keys).forEach(k=>keys[k]=false)}
  stick.onpointerdown=e=>{pointer=e.pointerId;stick.setPointerCapture(pointer);aim(e);sendEdge()};
  stick.onpointermove=aim;
  stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(pointer===e.pointerId){pointer=null;joy=[0,0];thumb.style.transform='';sendEdge()}};
  el.querySelectorAll('[data-action]').forEach(b=>{
    const k=pads[0][4+Number(b.dataset.action)];
    cleanup.push(A.bindHoldButton(b,()=>{keys[k]=true;taps.add(k);sendEdge()},()=>{keys[k]=false;sendEdge()}));
  });
  window.addEventListener('blur',neutral);window.addEventListener('resize',resize);
  const back=document.createElement('canvas');back.width=W;back.height=H;
  let c=ctx, cached=null, now=0, S=null, view=[], bits=[], lastSound=0, soundNo=0, roundId=0, panelKey='', lastBar='', lastHint='';
  const dot=(x,y,r,fill,ry=r)=>{c.fillStyle=fill;c.beginPath();c.ellipse(x,y,max(0,r),max(0,ry),0,0,tau);c.fill()};
  function box(x,y,w,h,fill,r=0,stroke='',lw=2){
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
    if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
  }
  function path(points,fill,stroke,width=1,closed=true){
    c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    if(closed)c.closePath();if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
  }
  const line=(a,b,x,y,col,w)=>path([a,b,x,y],null,col,w,false);
  function grad(y,h,a,b){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
  function text(s,x,y,size=16,col='white',align='center'){
    c.font='800 '+size+'px "Plus Jakarta Sans", sans-serif';c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)
  }
  function scene(key,draw){
    if(cached!==key){c=back.getContext('2d');draw();cached=key;c=ctx}
    c.drawImage(back,0,0)
  }
  function burst(x,y,col,count){
    if(A.Perf.lowFx)count=min(count,5);
    for(let i=0;i<count&&bits.length<130;i++)bits.push({x,y,u:rand(340)-170,v:-rand(320),life:.4+rand(55)/100,col:col||colors[i%4]})
  }
  const sounds={kick:'bootBall',goal:'terraces',go:'whistle',jump:'jump',bump:'bounce',dash:'dash',drop:'splash',coin:'gem',wood:'chop',stone:'stoneClink',rail:'lever',water:'splash',win:'win',lose:'die'};
  function hear(e){
    if(!e||lastSound>=e.n)return;
    lastSound=e.n;
    if(document.hidden)return;
    let type=e.type;
    if(guest&&S.phase==='end'&&(type==='win'||type==='lose')){
      if(pitch)type=S.score[S.players[me].team]>=S.score[1-S.players[me].team]?'win':'lose';
      if(islands)type=S.players[me].points===max(...S.players.map(p=>p.points))?'win':'lose'
    }
    if(now-(soundTimes[type]??-1)>.055){fx[sounds[type]]?.();soundTimes[type]=now}
    burst(e.x,e.y,e.col,type==='goal'||type==='win'?84:10)
  }
  const soundTimes={};
  function event(type,p,col){
    const e={type,x:p.x,y:p.y,col,n:++soundNo};
    hear(e);
    if(!online)return;
    // Keep short simultaneous actions audible through a dropped snapshot.
    S.sounds.push(e);
    if(S.sounds.length>5)S.sounds.shift()
  }
  function avatar(p,x,y,scale=1){
    const color=colors[p.color], moving=hypot(p.u,p.v),z=p.z||0;
    if(p.dash>0&&!A.Perf.lowFx){
      const length=clamp(moving*.095,15,63);
      for(const offset of [-13,0,13]){
        const a=x-p.dy*offset,b=y+p.dx*offset-16;
        line(a,b,a-p.dx*length,b-p.dy*length,colors[pitch?p.team:p.color]+'bb',5);
        line(a,b,a-p.dx*length*.65,b-p.dy*length*.65,'#ffffffb3',2)
      }
    }
    c.save();c.translate(x,y);c.scale(scale,scale);
    dot(1,3,18,'#09203455',6);dot(0,1,13,'#0a193955',4);
    if(!p.bot){c.beginPath();c.ellipse(0,1,20,8,0,0,tau);c.strokeStyle=p.i===me?'white':color;c.lineWidth=2;c.stroke()}
    const stride=sin(now*17+p.i)*min(1,moving/120);
    c.translate(0,-z);c.rotate(clamp(p.u*.00046,-.18,.18));
    if(p.stun>0)c.rotate(.35*sin(now*30));
    const shirt=pitch?colors[p.team]:color;
    for(let s of [-1,1]){
      dot(s*7+stride*3,-4+stride*s*4,6,'#18203d',4.7);
      dot(s*7+stride*3,-5+stride*s*4,5,'#eef7ff',2.8);
      dot(s*14,-13-stride*s*6,5,shirt,6);dot(s*15,-11-stride*s*6,4,'#fff2dc')
    }
    box(-12,-27,24,21,grad(-27,21,shirt,'#132249'),8,'#121526',1.5);
    box(-11,-14,22,4,color,1);
    c.translate(0,-35-abs(stride)*3+sin(now*4+p.i)*1.3);
    if(heads.naturalWidth){
      c.save(); c.beginPath();c.ellipse(0,0,23,21,0,0,tau);c.clip();
      c.drawImage(heads,(p.face%2)*192,floor(p.face/2)*192,192,192,-23,-23,46,46);c.restore();
    }else dot(0,0,19,shirt);
    c.restore();
    const top=y-z*scale-66*scale;
    box(x-17,top-9,34,18,'#090d22df',7,color,1.6);
    text(p.bot?'AI':('P'+(p.i+1)),x,top,12,color);
    if(p.cd>0)box(x-15,top+10,30*min(1,p.cd/1.7),3,'#ffe053',1);
    if(p.charge>0){
      box(x-24,y+11,48,8,'#111834dd',4);
      box(x-22,y+13,44*p.charge,4,p.charge>.75?'#ff8345':'#ffe765',2)
    }
  }
  function input(i){
    const k=pads[i], held=j=>!!(keys[k[j]]||taps.has(k[j]));
    let x=Number(held(1))-Number(held(0)),y=Number(held(3))-Number(held(2));
    if(i===0){
      if(!local){x+=+!!keys.ArrowRight-!!keys.ArrowLeft;y+=+!!keys.ArrowDown-!!keys.ArrowUp}
      if(pointer!==null)[x,y]=joy;
    }
    const d=max(1,hypot(x,y));
    return [round(x/d*100),round(y/d*100),+held(4),+held(5),+held(6)]
  }
  const remote=[], lastInput=[], pressed=[], latest=[], votes=new Set();
  let prevInput='',lastSent=0,lastState=0,packet=0,rx=-1,remoteAt=performance.now(), frame=0, last=0,acc=0,dead=false;
  function controls(p){
    let k;
    if(p.bot)k=pitch?footballAI(p):islands?islandAI(p):railAI(p);
    else if(online&&p.i!==0)k=remote[p.i]||[0,0,0,0,0];
    else k=input(p.i);
    let [x,y,a,b,d]=k,prev=lastInput[p.i]||[],pulse=pressed[p.i]||[];
    lastInput[p.i]=k;pressed[p.i]=[];
    return {x:x/100,y:y/100,a,b,d,one:a&&!prev[2]||pulse[2],two:b&&!prev[3]||pulse[3],three:d&&!prev[4]||pulse[4],up:!a&&prev[2]}
  }
  function go(p,x,y,act=0,alt=0,dash=0){
    const d=max(12,hypot(x-p.x,y-p.y));
    return [(x-p.x)*100/d,(y-p.y)*100/d,+act,+alt,+dash]
  }
  function move(p,k,dt,v){
    for(const key of ['cd','stun','dash','cool'])p[key]=max(0,p[key]-dt);
    if(p.stun<=0){
      if(hypot(k.x,k.y)>.18){p.dx=k.x;p.dy=k.y}
      if(k.three&&!p.cd){
        p.dash=.16;p.cd=1.65;p.u=p.dx*v*2.55;p.v=p.dy*v*2.55;event('dash',p,colors[p.color])
      }
      if(!p.dash){const f=1-Math.exp(-dt*18);p.u+=(k.x*v-p.u)*f;p.v+=(k.y*v-p.v)*f}
    }else{p.u*=1-dt*4;p.v*=1-dt*4}
    p.x+=p.u*dt;p.y+=p.v*dt
  }
  function contain(p,l=62,r=898,t=96,b=498){p.x=clamp(p.x,l,r);p.y=clamp(p.y,t,b)}
  function separate(){
    for(const a of S.players)for(const b of S.players){
      if(b.i<=a.i||a.out||b.out||abs(a.z-b.z)>18)continue;
      const d=dist(a,b);if(d>=34)continue;
      const x=(a.x-b.x)/(d||1)||(!d?1:0),y=(a.y-b.y)/(d||1),over=(34-d)*.5;
      a.x+=x*over;b.x-=x*over;a.y+=y*over;b.y-=y*over
    }
  }
  function start(){
    if(guest)return;
    if(online&&pitch){
      theme=roster[0]?.field||0;
      teamSize=humans===2&&(roster[0]?.team??0)!==(roster[1]?.team??1)?1:2;
    }
    const count=pitch?max(humans,2*teamSize):islands?4:max(2,humans);
    const sides=[0,0];
    const players=Array.from({length:count},(_,i)=>{
      const seat=roster.find(p=>p.seat===i);
      let team=seat?.team??i%2;
      if(sides[team]>=count/2)team=1-team;
      if(i>=humans&&sides[team]>sides[1-team])team=1-team;
      sides[team]++;
      return {i,team,face:seat?.face??(i+face)%4,color:seat?.color??i,bot:i>=humans,
        x:0,y:0,z:0,u:0,v:0,dx:team?-1:1,dy:0,cd:0,dash:0,cool:0,stun:0,points:0}
    });
    const taken=new Set();
    for(const p of players){
      while(taken.has(p.color))p.color=(p.color+1)%4;
      taken.add(p.color)
    }
    S={round:++roundId,sounds:[],players,theme,time:180,t:0,delay:3,banner:'',phase:'play',votes:0};
    votes.clear();displayBall=null;view=[];bits=[];neutral();lastInput.length=0;remote.length=0;pressed.length=0;
    latest.fill(performance.now());for(let i=1;i<humans;i++)latest[i]=performance.now();
    if(pitch){S.score=[0,0];kickoff()}
    if(islands){S.order=shuffle([0,1,2,3,4]);S.stage=0;initIsland()}
    if(train){S.stage=0;S.speed=1;S.capacity=1;initRail()}
    panelKey='';lastState=0;refresh();resize();
  }
  function finish(title,detail,success=true){
    if(S.phase==='end')return;
    S.phase='end';S.title=title;S.detail=detail;event(success?'win':'lose',{x:480,y:280});lastState=0
  }
  function setup(){
    panel.classList.remove('hidden');
    panel.innerHTML='<div class="club-menu"><img src="assets/'+id+'.webp" alt=""><div><small>'+game.label+'</small><h2>'+meta.title+'</h2><p>'+game.tip+'</p>'+
      (local?'<label>Người chơi <select id="club-count"><option>2</option><option>3</option><option>4</option></select></label>':'')+
      '<label>P1 <select id="club-mascot">'+names.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')+'</select></label>'+
      (pitch?'<label>Sân <select id="club-field"><option>Sân cỏ</option><option>Phố đêm</option><option>Bãi biển</option></select></label><label>Đội <select id="club-team"><option>2v2</option><option>1v1</option></select></label>':'')+
      '<p>'+game.act.join(' · ')+'<br>'+labels.slice(0,humans).join('<br>')+'</p><button id="club-start">Bắt đầu</button></div></div>';
    if(local){get('#club-count').value=humans;get('#club-count').onchange=e=>{humans=+e.target.value;setup()}}
    get('#club-mascot').value=face;get('#club-mascot').onchange=e=>face=+e.target.value;
    if(pitch){
      get('#club-field').selectedIndex=theme;get('#club-field').onchange=e=>theme=e.target.selectedIndex;
      get('#club-team').disabled=humans>2;get('#club-team').selectedIndex=humans<=2?2-teamSize:0;
      get('#club-team').onchange=e=>teamSize=2-e.target.selectedIndex
    }
    get('#club-start').onclick=()=>{if(humans>2)teamSize=2;fx.click();start()};
    resize()
  }
  function refresh(){
    const key=S?S.round+S.phase+S.stage:'wait';
    if(key===panelKey)return;
    panelKey=key;
    if(!S){panel.innerHTML='<b>Đang đồng bộ trận đấu…</b>';return}
    if(S.phase==='play'){panel.classList.add('hidden');panel.replaceChildren();requestAnimationFrame(resize);return}
    panel.classList.remove('hidden');
    const end=S.phase==='end';
    let choices=end?['Chơi lại']:train?['Bình nước lớn','Động cơ chạy chậm hơn']:['Vòng tiếp theo'];
    if(guest)choices=end?['Đề nghị chơi lại']:['Chờ chủ phòng'];
    panel.innerHTML='<div class="club-summary"><small>'+game.label+'</small><h2></h2><p></p>'+
       choices.map((s,i)=>'<button data-next="'+i+'">'+s+'</button>').join('')+
       (end&&!online?'<button class="club-again">Đổi thiết lập</button>':'')+'</div>';
    get('.club-summary h2').textContent=S.title;get('.club-summary p').textContent=S.detail;
    panel.querySelectorAll('[data-next]').forEach(b=>{
      b.disabled=guest&&!end;
      b.onclick=()=>{
        if(guest){requestReplay();b.disabled=true;b.textContent='Đã đề nghị';return}
        if(end){start();return}
        S.stage++;S.phase='play';S.delay=3;S.sounds=[];bits=[];view=[];
        if(islands)initIsland();else{if(+b.dataset.next)S.speed*=.86;else S.capacity+=.32;initRail()}
        lastState=0;refresh()
      }
    });
    if(get('.club-again'))get('.club-again').onclick=()=>{S=null;panelKey='';setup()}
  }
  function requestReplay(){N.send({type:'club_again',round:S?.round,force:1})}
  function restart(){if(guest){requestReplay();A.toast('Đã đề nghị chủ phòng chơi lại');return}if(S)start();else setup()}


  // Sân Phủi — possession, charged shots and curved passes
  function kickoff(){
    const lanes=[0,0];
    S.players.forEach(p=>{
      const l=lanes[p.team]++;
      Object.assign(p,{x:p.team?660+l*130:300-l*130,y:l?388:262,dx:p.team?-1:1,dy:0,
        u:0,v:0,cd:0,charge:0,dash:0,stun:0})
    });
    S.ball={x:480,y:292,u:0,v:0,spin:0,owner:-1,lock:0,rot:0,from:-1};
    S.delay=3
  }
  function footballAI(p){
    const b=S.ball, enemy=p.team?60:900, home=W-enemy, holder=S.players[b.owner];
    const mate=S.players.find(m=>m.team===p.team&&m!==p), dir=p.team?-1:1;
    if(b.owner===p.i){
      const near=S.players.some(m=>m.team!==p.team&&dist(m,p)<75);
      const shoot=abs(enemy-p.x)<285 || near;
      const pass=near&&mate&&(mate.x-p.x)*dir>60&&abs(enemy-p.x)>210;
      return go(p,enemy,292+55*sin(p.i*5+floor(S.t)),shoot&&p.charge<.69,!!pass,!shoot&&p.cd<=0)
    }
    if(holder?.team===p.team)return go(p,clamp(b.x+dir*135,140,820),b.y>300?180:406);
    if(mate&&dist(mate,b)<dist(p,b)-12&&abs(home-b.x)>100)
      return go(p,home+(b.x-home)*.21,clamp(292+(b.y-292)*.53,212,372));
    return go(p,b.x+b.u*.11,b.y+b.v*.11,0,0,dist(p,b)<80&&dist(p,b)>42&&p.cd<=0)
  }
  function football(dt,inputs){
    const b=S.ball;
    S.time-=dt;
    if(S.time<=0){
      const [a,d]=S.score;finish(a===d?'Hòa!':(a>d?'Đội đỏ':'Đội xanh')+' chiến thắng',a+'  –  '+d+'   ·   '+['Sân cỏ','Phố đêm','Bãi biển'][S.theme],a===d||S.players[me].team===(a>d?0:1));return
    }
    b.lock=max(0,b.lock-dt);
    for(const p of S.players){
      const k=inputs[p.i];
      move(p,k,dt,p.i===b.owner?178:210);
      contain(p,63,897,103,491);
      if(b.owner!==p.i)p.charge=0;
      if(p.dash&&b.owner>=0&&p.team!==S.players[b.owner].team&&dist(p,S.players[b.owner])<43&&!b.lock){
        const old=S.players[b.owner];old.stun=.29;old.u=p.dx*174;old.v=p.dy*174;
        b.owner=p.i;b.lock=.35;p.dash=0;event('bump',p,colors[p.team])
      }
    }
    separate();
    for(const p of S.players)contain(p,63,897,103,491);
    const owner=S.players[b.owner];
    if(owner){
      const p=owner,k=inputs[p.i],dir=p.team?-1:1;
      b.x=clamp(p.x+dir*19,53,907);b.y=p.y+5*sin(S.t*15);
      b.rot+=p.u*dt*.07;
      if(k.a||k.one){p.charge=min(1,p.charge+dt*1.25);p.aim=k.y}
      if(k.two||(!k.a&&p.charge>0)||p.charge>=1){
        const mate=k.two&&S.players.find(m=>m!==p&&m.team===p.team);
        const tx=mate?mate.x+mate.u*.17:k.two?b.x+p.dx*210:dir>0?914:46;
        const ty=mate?mate.y+mate.v*.17:k.two?b.y+p.dy*210:292+k.y*67;
        const angle=Math.atan2(ty-b.y,tx-b.x);
        const speed=k.two?520:490+460*p.charge;
        b.u=cos(angle)*speed;b.v=sin(angle)*speed;
        b.spin=k.two?0:k.y*dir*1.38*p.charge;
        b.from=p.i;b.owner=-1;b.lock=.23;p.charge=0;event('kick',b,'#fff')
      }
    }else{
      const a=b.spin*dt, u=b.u;
      b.u=(b.u*cos(a)-b.v*sin(a))*Math.exp(-1.06*dt);
      b.v=(b.v*cos(a)+u*sin(a))*Math.exp(-1.06*dt);
      b.spin*=Math.exp(-2.3*dt);b.rot+=b.u*dt*.08;b.x+=b.u*dt;b.y+=b.v*dt;
      if(b.y<98||b.y>496){b.y=clamp(b.y,98,496);b.v*=-.79;event('bump',b)}
      for(const x of [46,914])for(const y of [218,370]){
        const dx=b.x-x,dy=b.y-y,d=hypot(dx,dy)||1,q=(b.u*dx+b.v*dy)/d;
        if(d<15&&q<0){b.u-=dx/d*q*1.8;b.v-=dy/d*q*1.8;event('bump',b)}
      }
      if((b.x<56||b.x>904)&&abs(b.y-294)>=76){b.u*=-.8;b.x=clamp(b.x,56,904);event('bump',b)}
      if(b.x<39||b.x>921){
        const team=b.x>921?0:1;S.score[team]++;S.banner=(team?'ĐỘI XANH':'ĐỘI ĐỎ')+' GHI BÀN!';
        event('goal',{x:team?94:866,y:290});kickoff();S.delay=1.5;return
      }
      let closest=25;
      for(const p of S.players){
        if(p.stun>0||b.lock>0&&b.from===p.i)continue;
        const d=dist(p,b);
        if(d<closest){b.owner=p.i;closest=d}
      }
      if(b.owner>=0){b.u=b.v=0;b.lock=.24}
    }
  }
  function stadium(){
    const night=S.theme===1,sand=S.theme===2;
    box(0,0,W,H,night?'#10102c':sand?'#219eb8':'#163249');
    for(let i=0;i<1900;i++){
      const x=rand(W),y=rand(60);
      dot(x,y,rand(3)+1,['#fff4d9','#ff425c','#60dfff','#334e72','#2c2a41'][rand(5)])
    }
    box(0,0,W,65,grad(0,65,'#080f2f30','#071124b8'));
    for(let i=0;i<8;i++){
      box(i*120,54,119,23,i%2?'#133059':'#492da0',3);
      text(i%2?'SÂN PHỦI':'CHƠI ĐÊ',60+i*120,65,12,'#f7f4ff')
    }
    const tint=night?'#c2faff':sand?'#fffde8':'#ecffe3';
    box(23,77,914,444,night?'#203453':sand?'#d3984e':'#126d50',18);
    for(let i=0;i<12;i++){
      const palette=night?['#224868','#205477']:sand?['#f2c879','#ebbd71']:['#239961','#2ba868'];
      box(46+i*72.34,87,73,420,palette[i%2])
    }
    for(let i=0;i<13000;i++)box(48+rand(861),88+rand(417),rand(4)+1,1.4,i%2?'#fff2':'#0001');
    box(46,87,868,420,'transparent',0,tint,3);
    line(480,87,480,507,tint,3);
    dot(480,294,78,'transparent');c.strokeStyle=tint;c.lineWidth=3;c.stroke();dot(480,294,5,tint);
    for(let i=0;i<2;i++){
      c.save();if(i){c.translate(960,0);c.scale(-1,1)}
      box(46,168,128,252,'transparent',0,tint,3);
      box(46,218,54,152,'transparent',0,tint,3);
      dot(143,294,4,tint);box(9,218,37,152,colors[i]+'99',4,'white',4);
      for(let y=226;y<370;y+=9)line(10,y,46,y,'#ffffff70',1);
      for(let x=18;x<46;x+=9)line(x,218,x,370,'#ffffff70',1);
      for(let y of [218,370]){dot(46,y,7,'#10172d');dot(46,y-2,5,'white')}
      c.restore()
    }
    if(night)for(let x of [60,900])for(let y of [84,510])A.drawGlow(c,x,y,'#45ffff',170)
  }
  function drawPitch(){
    scene('field'+S.theme,stadium);
    const b=displayBall;
    if(hypot(b.u,b.v)>410){
      for(let j=4;j>0;j--)line(b.x,b.y-4,b.x-b.u*.024*j,b.y-4-b.v*.024*j,'#fff5ba44',13-j*2)
    }
    const owner=view[b.owner];
    if(owner){
      c.beginPath();c.ellipse(owner.x,owner.y,25+sin(now*5)*2,10,0,0,tau);
      c.strokeStyle='#fff091';c.lineWidth=2.6;c.stroke();
      if(owner.charge>.06){
        const dir=owner.team?-1:1;
        const angle=Math.atan2(292+(owner.aim||0)*67-b.y,dir>0?914-b.x:46-b.x);
        for(let j=1;j<=5;j++)dot(b.x+cos(angle)*j*13,b.y-3+sin(angle)*j*13,3,'#fff7becc')
      }
    }
    drawPlayers();
    dot(b.x+2,b.y+4,13,'#0c133a66',6);
    c.save();c.translate(b.x,b.y-4);c.rotate(b.rot);
    dot(0,0,12,'#15202b');dot(0,0,10.8,grad(-11,22,'white','#bbd6ec'));
    for(let i=0;i<5;i++){c.rotate(tau/5);dot(0,10,2.8,'#172349');line(0,3,0,9,'#17234988',.8)}
    path([0,-5,5,-1,3,4,-3,4,-5,-1],'#122240');c.restore();
    box(302,8,356,43,'#0b1128ed',15,'#ffffff38');
    text('ĐỎ   '+S.score[0],378,29,22,'#ff7386');text(clock(S.time),480,29,22);
    text(S.score[1]+'   XANH',584,29,22,'#67d5ff')
  }


  // The host owns the clock. Snapshots always include results so a missed packet heals.
  function simulate(dt){
    if(!S||S.phase!=='play')return;
    if(S.delay>0){
      S.delay-=dt;
      if(S.delay<=0){S.banner='';taps.clear();pressed.length=0;lastInput.length=0}
      return
    }
    S.t+=dt;
    if(online)for(let i=1;i<humans;i++){
      const p=S.players[i];if(!p)continue;
      const age=performance.now()-latest[i];if(age>600)remote[i]=null;
      p.bot=age>3400
    }
    const k=S.players.map(controls);taps.clear();
    if(pitch)football(dt,k);else if(islands)islandStep(dt,k);else railStep(dt,k)
  }
  if(online)N.onMessage(m=>{
    if(dead)return;
    const i=m._fromSeat;
    if(guest){
      if(m.type!=='club_state'||i!==0||!m.state||m.serial<=rx||m.game!==id)return;
      const first=!S, fresh=first||S.round!==m.state.round||S.stage!==m.state.stage;
      if(fresh){view=[];bits=[];displayBall=null;prevInput='';neutral()}
      rx=m.serial;remoteAt=performance.now();S=m.state;
      const queue=S.sounds||[];
      if(first&&queue.length)lastSound=queue.at(-1).n;
      for(const e of queue)hear(e);
      refresh()
    }else if(i>0&&i<humans&&S){
      if(m.type==='club_input'&&Array.isArray(m.keys)&&m.round===S.round&&m.stage===S.stage){
        const key=m.keys.slice(0,5).map((v,j)=>j<2?clamp(+v||0,-100,100):Number(!!v));
        const edge=pressed[i]||[];
        for(let j=2;j<5;j++)if(key[j]&&!remote[i]?.[j])edge[j]=1;
        pressed[i]=edge;remote[i]=key;latest[i]=performance.now()
      }
      if(m.type==='club_again'&&m.round===S.round){votes.add(i);S.votes=votes.size;A.toast('P'+(i+1)+' muốn chơi lại')}
    }
  });
  function sync(ms){
    if(!online||!S)return;
    if(guest){
      if(S.phase!=='play')return;
      const keys=input(0);taps.clear();
      const value=keys.join(',');
      if(value!==prevInput||ms-lastSent>200){
        N.send({type:'club_input',round:S.round,stage:S.stage,keys,force:keys.slice(2).join('')!==prevInput.split(',').slice(2).join('')?1:0});
        prevInput=value;lastSent=ms
      }
    }else if(ms-lastState>(S.phase!=='play'?550:N.isP2P()?43:65)||!lastState){
      const data=JSON.parse(JSON.stringify(S,(_,n)=>typeof n==='number'&&!Number.isInteger(n)?round(n*100)/100:n));
      N.send({type:'club_state',game:id,state:data,serial:++packet,force:S.phase!=='play'?1:0});lastState=ms
    }
  }
  let displayBall=null;
  function blend(old,p,f){
    if(!guest)return p;
    if(!old||p.out||p.out!==old.out||dist(old,p)>120||S.delay>0||S.phase!=='play')return {...p};
    const lead=clamp((performance.now()-remoteAt)/1000+.021,0,.075);
    let x=p.x,y=p.y;
    if(!train&&!p.stun&&!p.dash){
      x+=p.u*lead;y+=p.v*lead;
      if(p.i!=null){
        x=clamp(x,pitch?63:50,pitch?897:910);y=clamp(y,pitch?103:115,pitch?491:483)
      }else{x=clamp(x,39,921);y=clamp(y,98,496)}
    }
    return {...p,x:old.x+(x-old.x)*f,y:old.y+(y-old.y)*f}
  }
  function drawPlayers(scale=1){view.slice().sort((a,b)=>a.y-b.y).forEach(p=>{if(!p.out)avatar(p,p.x,p.y,scale)})}
  let countTick=0;
  function render(dt){
    const tick=max(0,Math.ceil(S.delay));
    if(tick!==countTick){
      countTick=tick;
      if(!tick&&(pitch||train))fx.whistle();else fx.countdown(!tick);
    }
    const f=1-Math.exp(-dt*32);
    view=guest?S.players.map((p,i)=>blend(view[i],p,f)):S.players;c=ctx;
    if(pitch){
      displayBall=blend(displayBall,S.ball,f);
      const carrier=view[S.ball.owner];
      if(guest&&carrier){
        displayBall.x=carrier.x+(carrier.team?-19:19);
        displayBall.y=carrier.y+S.ball.y-S.players[carrier.i].y
      }
      drawPitch()
    }
    else if(islands)drawIsland();else drawRail();
    for(let i=bits.length-1;i>=0;i--){
      const q=bits[i];q.x+=q.u*dt;q.v+=680*dt;q.y+=q.v*dt;q.life-=dt;
      if(q.life<=0){bits.splice(i,1);continue}
      dot(q.x,q.y,3,q.col,2+sin(now*7+i)*1.5)
    }
    if(S.delay>0&&S.phase==='play'){
      const title=S.banner||(pitch?'Khai cuộc':islands?isleNames[S.order[S.stage]]:zones[S.stage]);
      box(250,183,460,116,'#0d1032dd',25,'#ffffff44');
      text(title,480,212,24,'#ffdf65');text(Math.ceil(S.delay),480,262,44)
    }
    const replay=online&&!guest&&S.phase==='end'&&get('.club-summary [data-next="0"]');
    if(!guest&&online&&replay&&S.phase==='end'&&S.votes){
      const caption='Chơi lại · '+S.votes+' đề nghị';
      if(replay.textContent!==caption)replay.textContent=caption
    }
    const label=pitch?['Sân cỏ','Phố đêm','Bãi biển'][S.theme]:islands?'Vòng '+(S.stage+1)+'/5 · '+isleNames[S.order[S.stage]]:'Ga '+(S.stage+1)+'/4 · '+zones[S.stage];
    const info=guest&&performance.now()-remoteAt>2300?'Đang chờ chủ phòng…':
      (online?'P'+(me+1)+' · '+names[S.players[me].face]+' · '+o.roomCode+'  ·  ':'')+
      (pitch?'Giữ sút lấy lực · Lướt cướp bóng':islands?isleRules[S.order[S.stage]]:S.hint);
    if(label!==lastBar){bar.textContent=lastBar=label}
    if(info!==lastHint){hint.textContent=lastHint=info}
  }
  let lastPanelFrame=0;
  function loop(ms){
    if(dead)return;
    frame=requestAnimationFrame(loop);
    let dt=last?min(.08,(ms-last)/1000):0;last=ms;
    if(A.Pause.isPaused()||!S){taps.clear();return}
    now=ms/1000;
    if(!guest){
      acc+=dt;
      while(acc>=1/60){simulate(1/60);acc-=1/60}
      refresh()
    }
    sync(ms);
    if(S.phase!=='play'&&ms-lastPanelFrame<80)return;
    lastPanelFrame=ms;render(dt)
  }

  // Đảo Náo Loạn
  const isleNames=['Sàn sụp đổ','Vòng xoay','Tranh vương miện','Phủ màu','Đua vượt rào'];
  const isleRules=['Rời ô nứt trước khi chìm','Nhảy qua thanh hồng · Giữ 3 tim','Giữ vương miện lâu nhất','Chạy trên ô để đổi màu','Chạy sang phải · Nhảy qua rào'];
  const tile=i=>({x:84+i%12*72,y:144+floor(i/12)*62});
  const cell=p=>floor((p.x-48)/72)+floor((p.y-113)/62)*12;
  function initIsland(){
    const m=S.order[S.stage];
    S.m=m;S.tiles=Array(72).fill(-1);S.time=m===4?26:30;S.elapsed=0;S.angle=0;
    S.crown=-1;S.ground={x:480,y:294};S.banner=isleNames[m];S.lock=0;S.fallen=0;
    S.posts=[252,466,676].map((x,i)=>({x,phase:rand(6),i}));
    S.players.forEach((p,i)=>{
      Object.assign(p,{u:0,v:0,x:m===4?100:i%2?732:228,y:m===4?162+i*90:i>1?386:202,
        z:0,dash:0,held:0,jump:0,life:3,value:0,out:false,respawn:0,stun:0,cd:0,cool:0,immune:0,push:0,dx:i%2&&m!==4?-1:1,dy:0})
    })
  }
  function armDistance(p,a){
    const x=p.x-480,y=(p.y-294)*1.22;
    return hypot(y*cos(a)-x*sin(a),max(0,abs(x*cos(a)+y*sin(a))-460))
  }
  function islandAI(p){
    let dest=tile((p.i*19+floor(S.elapsed*1.4)*13)%72),jump=false,dash=false;
    const enemies=S.players.filter(q=>q!==p&&!q.out).sort((a,b)=>dist(a,p)-dist(b,p));
    const near=enemies[0];
    if(S.m===0||S.m===3){
      const target=S.m===0?-1:p.i;
      let best=Infinity;
      for(let i=0;i<72;i++){
        if(S.tiles[i]===target&&S.m===3||S.m===0&&S.tiles[i]!==-1)continue;
        const q=tile(i),d=dist(q,p)+sin(i*9+p.i*23)*32;
        if(d<best){dest=q;best=d}
      }
      if(S.m===0)jump=S.tiles[cell(p)]>0&&S.tiles[cell(p)]<.27;
    }else if(S.m===1){
      dest=tile([27,32,39,44][p.i]);jump=armDistance(p,S.angle+.32)<31&&S.elapsed>1
    }else if(S.m===2){
      if(S.crown===p.i){dest=tile([13,22,58,49][floor(S.elapsed/1.45)%4]);dash=near&&dist(near,p)<84}
      else {dest=S.players[S.crown]||S.ground;dash=dist(p,dest)>160}
    }else{
      dest={x:898,y:162+p.i*90};
      jump=S.posts.some(r=>r.x-p.x>21&&r.x-p.x<62&&hitsPost(p,r));
    }
    return go(p,dest.x,dest.y,jump&&p.z===0,!!near&&dist(near,p)<62&&!p.cool,dash&&!p.cd)
  }
  function hitsPost(p,r){return abs(p.y-(280+125*sin(S.elapsed*1.7+r.phase)))>49}
  function fall(p){
    if(p.out)return;
    p.out=true;p.value=S.elapsed;event('drop',p,'#9ffcff');
    if(S.m>=2){
      if(S.crown===p.i){S.crown=-1;S.ground={x:480,y:294}}
      p.respawn=1.1;
      if(S.m!==4)p.value=p.held||0
    }
  }
  function islandStep(dt,inputs){
    const m=S.m;S.elapsed+=dt;S.time-=dt;S.lock=max(0,S.lock-dt);
    if(m===1)S.angle+=dt*(1.45+S.elapsed*.064);
    if(m===0)for(let i=0;i<72;i++)if(S.tiles[i]>0)S.tiles[i]=max(0,S.tiles[i]-dt);
    for(const p of S.players){
      if(p.out){
        if(p.respawn>0&&(p.respawn-=dt)<=0)Object.assign(p,{out:false,x:m===4?100:480,y:162+p.i*90,z:0,u:0,v:0,immune:1});
        continue
      }
      const k=inputs[p.i];
      p.immune=max(0,p.immune-dt);p.push=max(0,p.push-dt);
      move(p,k,dt,m===4?170:188);
      if(k.one&&!p.z&&!p.stun){p.jump=385;event('jump',p,colors[p.color])}
      if(p.z>0||p.jump>0){p.jump-=dt*1350;p.z=max(0,p.z+p.jump*dt);if(!p.z)p.jump=0}
      if(k.two&&!p.cool&&!p.stun){
        p.cool=.86;p.push=.21;
        for(const q of S.players){
          const d=max(1,dist(p,q));if(q===p||q.out||q.immune||q.z>25||d>74)continue;
          q.stun=.29;q.immune=.54;q.u=(q.x-p.x)*420/d;q.v=(q.y-p.y)*420/d;
          if(S.crown===q.i&&S.lock<=0){S.crown=p.i;S.lock=.72;event('coin',p)}
          else event('bump',q,colors[p.color])
        }
      }
      if(p.x<48||p.x>911||p.y<113||p.y>=485){
        if(p.stun&&!p.z){fall(p);continue}
        contain(p,50,910,115,483)
      }
      const i=cell(p);
      if(m===0&&!p.z){
        if(S.tiles[i]===-1)S.tiles[i]=.87;
        if(S.tiles[i]===0){fall(p);continue}
      }
      if(m===1&&p.z<24&&!p.immune&&S.elapsed>1&&armDistance(p,S.angle)<19){
        p.life--;p.immune=1.12;p.stun=.21;p.u=-100*sin(S.angle);p.v=100*cos(S.angle);
        event('bump',p);if(!p.life)fall(p)
      }
      if(m===2){
        if(S.crown<0&&dist(p,S.ground)<37){S.crown=p.i;S.lock=.5;event('coin',p)}
        if(S.crown===p.i){p.held=(p.held||0)+dt;p.value=p.held}
      }
      if(m===3&&!p.z)S.tiles[i]=p.i;
      if(m===4){
        for(const r of S.posts)if(abs(p.x-r.x)<17&&p.z<27&&hitsPost(p,r)&&!p.immune){
          p.x=r.x-24;p.u=-262;p.stun=.23;p.dash=0;event('bump',p)
        }
        p.value=p.x;
        if(p.x>=865){p.value=999;S.time=0}
      }
    }
    separate();
    if(m===3){
      S.players.forEach(p=>p.value=0);
      for(const i of S.tiles)if(i>=0)S.players[i].value++
    }
    if(m<2){
      const active=S.players.filter(p=>!p.out);
      active.forEach(p=>p.value=S.elapsed+p.life*.001);
      if(active.length<=1)S.time=0
    }
    if(S.time<=0){
      const order=S.players.slice().sort((a,b)=>b.value-a.value);
      for(const p of order)p.points+=[5,3,2,1][order.findIndex(q=>q.value===p.value)];
      const rank=order.slice().sort((a,b)=>b.points-a.points);
      const full=rank.map(p=>playerName(p)+'   ·   '+p.points+' điểm').join('\n');
      if(S.stage===4){
        const winners=rank.filter(p=>p.points===rank[0].points);
        finish('Cúp đảo · '+winners.map(playerName).join(' & '),full,winners.some(p=>p.i===me))
      }else{
        S.phase='break';S.title=isleNames[m]+' · '+order.filter(p=>p.value===order[0].value).map(playerName).join(' & ');S.detail=full;
        event('coin',order[0]);lastState=0
      }
    }
  }
  function playerName(p){return (p.bot?'AI ':'P'+(p.i+1)+' ')+names[p.face]}
  function crown(x,y){
    c.save();c.translate(x,y);
    path([-17,-13,-8,-4,0,-18,9,-4,18,-13,14,8,-14,8],grad(-14,24,'#ffff95','#ff9714'),'#873d28',2);
    for(const [a,b] of [[-17,-13],[0,-18],[18,-13]])dot(a,b,3,'#fff991');
    box(-15,4,30,5,'#ffd930',2);dot(0,0,4,'#ff3987');c.restore()
  }
  const floorArt=new Map();
  function floorTile(base){
    if(floorArt.has(base))return floorArt.get(base);
    const art=document.createElement('canvas'), screen=c;
    art.width=74;art.height=75;c=art.getContext('2d');
    box(2,12,70,61,'#282c83',10);
    box(2,2,70,60,base,10,'#b9e9ff88',2);
    box(3,3,68,58,grad(3,58,'#ffffff26','#11115c24'),9);
    box(8,5,58,4,'#ffffff44',2);
    line(13,59,61,59,'#1011533d',2);
    c=screen;floorArt.set(base,art);return art
  }
  function drawIsland(){
    scene('ocean',()=>{
      box(0,0,W,H,grad(0,H,'#167ed6','#31ead4'));
      for(let i=0;i<275;i++){
        const x=rand(W),y=rand(H);line(x,y,x+4+rand(22),y,'#fff3',2)
      }
      for(let i=0;i<5;i++){
        const x=rand(W),y=rand(80);dot(x,y,45,'#69ded0',17);dot(x,y-3,38,'#ffe7a2',14);dot(x,y-6,29,'#5fbe59',12)
      }
    });
    for(let i=0;i<15;i++)dot((i*137+now*14)%W,520+sin(now*2+i)*5,10,'#ffffff66',1.7);
    for(let i=0;i<72;i++){
      const q=tile(i),v=S.tiles[i],x=q.x-35,y=q.y-30;
      if(S.m===0&&v===0)continue;
      const base=S.m===0&&v>0?(v<.35?'#ff4369':'#ffb73d'):S.m===3&&v>=0?colors[S.players[v].color]:
        S.m===4&&i%12===11?(floor(i/12)%2?'#172351':'white'):(i+floor(i/12))%2?'#5e63cf':'#7279e8';
      c.drawImage(floorTile(base),x-2,y-2);
      if(S.m===0&&v>0)path([x+22,y,x+40,y+23,x+28,y+32,x+47,y+60],null,'#872845',3,false)
    }
    if(S.m===1){
      c.save();c.translate(480,294);c.scale(1,.82);c.rotate(S.angle);c.lineCap='round';
      line(-460,12,460,12,'#17264f77',23);line(-460,0,460,0,'#ad146b',24);line(-460,-3,460,-3,'#ff4299',18);
      for(let j=-450;j<460;j+=45)line(j,-9,j+5,4,'#ffdeec',8);
      dot(0,0,26,'#ff9022');dot(0,-6,21,'#ffda42');c.restore()
    }
    if(S.m===4)for(const r of S.posts){
      const y=280+125*sin(S.elapsed*1.7+r.phase);
      for(const [a,b] of [[114,y-49],[y+49,484]]){
        if(b<=a)continue;
        box(r.x-10,a,20,b-a,'#ff446d',7,'#832452',3);
        for(let j=a+7;j<b-6;j+=25)box(r.x-9,j,18,7,'white',2)
      }
    }
    for(const p of view)if(p.push>0&&!p.out){
      dot(p.x,p.y-12,75-p.push*180,'#fff2',40);c.strokeStyle=colors[p.color];c.lineWidth=4;c.stroke()
    }
    drawPlayers(.94);
    if(S.m===2){
      const owner=view[S.crown];crown(owner?owner.x:480,(owner?owner.y-90-owner.z:288)+3*sin(now*4))
    }
    box(421,16,118,54,'#141336ef',17);text(clock(S.time),480,43,24);
    S.players.forEach((p,i)=>{
      const x=[25,219,554,748][i];
      box(x,17,183,52,'#181641ec',15,colors[p.color]);
      text(playerName(p),x+12,33,14,colors[p.color],'left');
      const stat=p.out?'Rơi khỏi sàn':S.m===1?p.life+' tim':S.m===2?p.value.toFixed(1)+' s':S.m===3?p.value+' ô':S.m===4?round(clamp((p.x-100)/765,0,1)*100)+'%':'Đang trụ';
      text(stat,x+12,54,13,'white','left');text(p.points,x+160,43,22)
    })
  }

  // Chuyến Tàu Hỗn Loạn
  const zones=['Rừng thông','Cát vàng','Đèo băng','Núi lửa'];
  const iso=(a,b)=>({x:480+(a-b-3)*42,y:96+(a+b)*19});
  const world=n=>iso(n%14,floor(n/14));
  const river=n=>n%14===6||n%14===11;
  const cost=()=>river(S.track[S.built])?2:1;
  function initRail(){
    const track=[], nodes=[];
    const bends=shuffle([1,2,3,4,5,7,8,9,10,12]).slice(0,5);
    let row=3+rand(2);
    for(let a=0;a<14;a++){
      track.push(a+row*14);
      if(bends.includes(a)){
        row+=row<=2?1:row>=5?-1:rand(2)*2-1;
        track.push(a+row*14)
      }
    }
    const ponds=[3,8,12].map((a,i)=>a+14*(i===1?0:7));
    for(let a=0;a<14;a++){
      if(river(a))continue;
      const free=shuffle(Array.from({length:8},(_,j)=>a+j*14).filter(n=>!track.includes(n)&&!ponds.includes(n)));
      for(let j=0;j<3;j++)nodes.push({n:free[j],kind:(a+j)%2?'wood':'stone',wait:0});
    }
    Object.assign(S,{track,nodes,ponds,progress:0,built:4,heat:0,wood:2,stone:2,
      banner:zones[S.stage],hint:'Nối ray ở ô vàng · Tiếp nước tại ao xanh',arrived:false});
    S.players.forEach((p,i)=>Object.assign(p,world(track[3+i]),{u:0,v:0,cool:0,water:false,cd:0,dash:0,work:0}));
    S.train=world(track[0]);cached=null
  }
  function closest(p,items){
    let best=Infinity,res;
    for(const q of items){const d=dist(p,q);if(d<best){res=q;best=d}}
    return res
  }
  function railAI(p){
    const need=S.track[S.built], can=need!=null&&S.wood>=cost()&&S.stone;
    let q,work=true;
    if(p.water||S.heat>70&&!S.players.some(b=>b.water)){
      q=p.water?S.train:closest(p,S.ponds.map(world));work=false
     }else if(can&&river(need)&&!online){
      if(S.wood>=4&&S.stone>=3)return go(p,S.train.x+50,S.train.y+22);
      const kind=S.wood<4?'wood':'stone';
      q=closest(p,S.nodes.filter(n=>!n.wait&&n.kind===kind).map(n=>world(n.n)))
    }else if(can)q=world(need);
    else if(need==null||S.built-S.progress>7)return go(p,S.train.x+48,S.train.y+30);
    else{
      const kind=S.wood<cost()?'wood':'stone';
      q=closest(p,S.nodes.filter(n=>!n.wait&&n.kind===kind).map(n=>world(n.n)))
    }
    if(!q)return [0,0,0,0,0];
    const d=dist(p,q);
    return go(p,q.x,q.y,d<19&&work,d<30&&!work,!p.cd&&d>175)
  }
  function targetAt(p){
    const n=S.track[S.built];
    if(n!=null&&dist(p,world(n))<38)return {n,kind:'rail'};
    let best=47,node;
    for(const q of S.nodes){
      if(q.wait)continue;
      const d=dist(p,world(q.n));if(d<best){node=q;best=d}
    }
    return node
  }
  function railStep(dt,inputs){
    for(const n of S.nodes)if(n.wait)n.wait=max(0,n.wait-dt);
    S.heat+=dt*(3.15+.37*S.stage)/S.capacity;
    if(S.heat>=100)return finish('Đầu máy quá nóng','Lấy nước ở ao xanh rồi tiếp nước cạnh đầu máy. Đã nối '+S.built+'/'+S.track.length+' ô ray.',false);
    S.progress+=dt*(S.built===S.track.length?1.15:(.267+S.stage*.034)*S.speed);
    if(S.progress>=S.built-1){
      if(S.built<S.track.length)return finish('Hết đường ray','Đã nối '+S.built+'/'+S.track.length+' ô. Dự trữ gỗ để bắc cầu qua sông.',false);
      if(S.stage===3)return finish('Về ga an toàn!','Cả đội đã vượt qua 4 vùng đất · '+clock(S.t)+' · '+S.players.map(p=>playerName(p)+' × '+p.points).join('   '));
      S.phase='break';S.title='Qua '+zones[S.stage]+'!';
      S.detail='Chọn nâng cấp cho cả đội trước khi tới '+zones[S.stage+1]+'.';event('win',S.train);lastState=0;return
    }
    const i=floor(S.progress),a=world(S.track[i]),b=world(S.track[i+1]),f=S.progress-i;
    S.train={x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,left:b.x<a.x};
    for(const p of S.players){
      const k=inputs[p.i];move(p,k,dt,p.bot?135:207);
      const x=(p.x-480)/42+3,y=(p.y-96)/19;
      Object.assign(p,iso(clamp((x+y)/2,-.28,13.28),clamp((y-x)/2,-.28,7.28)));
      p.work=max(0,p.work-dt);
      if(p.cool)continue;
      if(k.b||k.two){
        if(p.water&&dist(p,S.train)<69){
          p.water=false;S.heat=max(0,S.heat-66);p.points++;
        }else if(!p.water&&dist(p,closest(p,S.ponds.map(world)))<55)p.water=true;
        else continue;
        p.cool=.35;event('water',p,'#6deaff')
      }else if(k.a||k.one){
        const q=targetAt(p);if(!q)continue;
        if(q.kind==='rail'){
          if(S.wood<cost()||S.stone<1||p.bot&&!online&&cost()===2)continue;
          S.wood-=cost();S.stone--;S.built++;p.points+=2
        }else{
          if(S[q.kind]>=10)continue;
          S[q.kind]=min(10,S[q.kind]+2);q.wait=9;p.points++
        }
        p.work=.29;p.cool=p.bot?1.67:.44;
        event(q.kind,world(q.n),q.kind==='rail'?'#ffe857':q.kind==='wood'?'#e9a96d':'#bcd4ff')
      }
    }
    S.hint=S.heat>65?'Nóng! Tiếp nước ở ao rồi ở đầu máy':S.built===S.track.length?'Tàu tăng tốc · Giữ mát đầu máy':(river(S.track[S.built])?'Bạn bắc cầu':'Nối ray')+' · '+cost()+' gỗ + 1 đá'
  }

  const palettes=[
    ['#103c5c','#26a4a0','#aadc62','#79be54','#155944','#2e9562','#78df64'],
    ['#8b3f43','#fab461','#ffe5a2','#ebad5c','#11654f','#269769','#95de67'],
    ['#133765','#74bbda','#f5fcff','#addae8','#236582','#4e9bb3','#f2ffff'],
    ['#331937','#bc524e','#936578','#604059','#562843','#a43b4f','#ff9559']
  ];
  function rhomb(x,y,w,h,fill,stroke,lw){
    path([x-w,y,x,y-h,x+w,y,x,y+h],fill,stroke,lw)
  }
  function terrain(){
    const pal=palettes[S.stage];
    box(0,0,W,H,grad(0,H,pal[0],pal[1]));
    for(let i=0;i<40;i++){
      const x=i*139%960,y=i*257%510;
      line(x,y,x+18+i%18,y,'#ffffff12',3)
    }
    for(let n=0;n<112;n++){
      const {x,y}=world(n),v=river(n),lava=S.stage===3&&v;
      if(n%14===13||n>=98){
        path([x-42,y,x,y+19,x+42,y,x+42,y+21,x,y+40,x-42,y+21],'#493248');
        path([x-42,y,x,y+19,x,y+36,x-42,y+17],v?'#288abe':'#995543');
        path([x-42,y,x,y+19,x+42,y,x+42,y+8,x,y+27,x-42,y+8],v?'#40cae3':'#835440')
      }
      rhomb(x,y,43,20,v?(lava?'#ff692e':'#32c2ed'):grad(y-19,36,pal[2],pal[3]),'#133b3822',.9);
      if(v){
        for(let j=-1;j<=1;j++)line(x-10+j*8,y+j*6,x+2+j*8,y+5+j*6,lava?'#ffde58':'#c6faff',2)
      }else if(!S.track.includes(n)){
        for(let i=0;i<3;i++){
          const u=x+((n*13+i*15)%42-21),v=y+((n*9+i*19)%14-7);
          line(u,v,u+2,v-3,'#34582d50',2);
          dot(u+3,v-1,1.5,n%4?'#fff6c15c':'#fff1a8')
        }
      }
    }
    for(const n of S.ponds){
      const {x,y}=world(n);
      dot(x,y,34,'#367569',16);dot(x,y,31,grad(y-13,27,'#077cdb','#63faff'),13);
      line(x-21,y+2,x-6,y+5,'#c2ffff',2);line(x+3,y-5,x+15,y-3,'white',2);
      path([x,y-40,x+8,y-27,x+6,y-20,x,y-17,x-6,y-20,x-8,y-27],'#08c9ff','white',2)
    }
  }
  function grove(node){
    const {x,y}=world(node.n),pal=palettes[S.stage];
    c.save();c.translate(x,y);
    if(view.some(p=>abs(p.x-x)<31&&p.y<y&&p.y>y-60))c.globalAlpha=.45;
    if(node.wait)c.scale(.45,.26);
    dot(6,1,24,'#1127314d',7);
    if(node.kind==='wood'){
      box(-5,-21,10,24,'#773c2a',2);box(-4,-19,3,20,'#b6703e');
      for(let j=0;j<3;j++){
        const w=23-j*4,h=-10-j*12;
        path([-w,h,0,h-28,w,h,0,h+6],pal[4]);
        path([-w,h,0,h-28,0,h+5],pal[5]);
        path([-w,h,0,h-28,-5,h-8],pal[6]);
        if(S.stage===2)path([-w,h,0,h-28,w,h,4,h-6,-7,h-2,-10,h-6],'#efffff')
      }
    }else{
      for(const [i,j,r] of [[-5,0,17],[12,4,11]]){
        path([i-r,j,i-r*.8,j-r,i,j-r*1.55,i+r*.8,j-r,i+r,j,i,j+4],'#46506a');
        path([i-r,j,i-r*.8,j-r,i,j-r*.74,i,j+4],'#8991a5');
        path([i-r*.8,j-r,i,j-r*1.55,i+r*.8,j-r,i,j-r*.74],'#d0ddeb');
        path([i,j-r*.74,i+r*.8,j-r,i+r*.2,j],'#677694')
      }
    }
    c.restore()
  }
  function tracks(){
    const route=S.track.map(world);
    for(let i=1;i<route.length;i++){
      const a=route[i-1],b=route[i];
      if(i>=S.built){
        for(let j=1;j<=4;j++)dot(a.x+(b.x-a.x)*j/4,a.y+(b.y-a.y)*j/4,2.6,'#33294682');
        continue
      }
      const bridge=river(S.track[i])||river(S.track[i-1]);
      line(a.x,a.y,b.x,b.y,'#32223f66',bridge?24:17);
      const v=b.x>a.x?-1:1;
      for(let j=0;j<4;j++){
        const x=a.x+(b.x-a.x)*j/4,y=a.y+(b.y-a.y)*j/4,d=bridge?13:9;
        line(x-v*d,y-7,x+v*d,y+7,'#734031',bridge?10:6);
        line(x-v*d,y-8,x+v*d,y+6,'#d19258',bridge?7:3)
      }
      for(const j of [-5,5]){
        line(a.x,a.y+j,b.x,b.y+j,'#2e2638',5);
        line(a.x,a.y+j-1,b.x,b.y+j-1,'#edefed',2)
      }
    }
    const station=route.at(-1);
    line(station.x,station.y,station.x,station.y-60,'#472742',4);
    path([station.x,station.y-60,station.x+32,station.y-51,station.x,station.y-40],'#ff3854','white',2);
    const next=route[S.built];
    if(next){
      const {x,y}=next;
      rhomb(x,y,39,18,'#ffc338a9','#fff379',3);
      const h=y-29+4*sin(5*now);
      path([x-11,h,x+11,h,x,h+12],'#fff879','#824200',2)
    }
  }
  function engine(){
    const {x,y,left}=S.train;
    c.save();c.translate(x,y);if(left)c.scale(-1,1);
    dot(0,0,41,'#1c143866',11);
    c.transform(1,.2,0,1,0,-4);
    const hot=S.heat>75;
    for(let i=0;i<5;i++){
      const f=(S.t*.9+i*.2)%1;
      dot(13-f*29,-47-f*34,4+10*f,hot?'rgba(255,120,62,'+(1-f)+')':'rgba(255,255,255,'+(1-f)*.8+')')
    }
    box(-32,-20,67,17,'#251c39',5);
    box(-32,-50,29,37,grad(-48,40,'#ff5141','#aa123c'),4,'#671332');
    box(-26,-44,17,16,grad(-43,14,'#a2ffff','#247bb3'),3,'#ffb54d');
    box(-36,-55,36,8,'#1b2746',4);
    box(10,-47,10,22,'#302445');box(6,-49,18,7,'#efb74f',2);
    box(-5,-33,36,23,grad(-33,23,'#fe5751','#8d1537'),6,'#701333');
    for(let i=0;i<25;i+=12)box(i,-33,4,22,'#ffae3f',1);
    dot(30,-21,9,'#1d253b',12);dot(32,-21,6,'#ffbb44',8);dot(33,-22,4,'#fffc9e',5);
    for(let j=-22;j<30;j+=21){
      dot(j,-4,10,'#18162c');dot(j,-4,7,'#7893ab');dot(j,-4,4,'#323047');
      dot(j+4*cos(now*5),-4+4*sin(now*5),2,'#fff4ce')
    }
    c.restore()
  }
  function drawRail(){
    scene('rail'+S.round+'-'+S.stage,terrain);
    tracks();S.nodes.forEach(grove);engine();
    for(let j=0;j<(A.Perf.lowFx?12:40);j++){
      const x=(j*167+sin(now+j)*16+960)%960,y=(j*53+now*(S.stage===3?-36:26)+5400)%540;
      dot(x,y,j%2+1,['#fffea471','#ffebae8f','#ffffffbd','#ffaf42'][S.stage])
    }
    const player=view[me],q=targetAt(player);
    if(q){const {x,y}=world(q.n);rhomb(x,y,32,15,'#ffffff24','white',2)}
    drawPlayers(.86);
    for(const p of view){
      if(p.water){box(p.x+14,p.y-25,15,17,'#147bbd',4,'#f4f7ff');dot(p.x+21,p.y-24,8,'#5afaff',3)}
      if(p.work>0){const x=p.x+24+sin(p.work*12)*8;line(p.x+9,p.y-9,x,p.y-34,'#794839',5);line(x-7,p.y-38,x+8,p.y-31,'#f5e1a3',7)}
    }
    box(16,12,307,51,'#0f1933e8',15,'#ffffff42');
    text('Gỗ  '+S.wood,61,37,19,'#ffce93');text('Đá  '+S.stone,146,37,19,'#bbddff');text('Ray  '+S.built+'/'+S.track.length,251,37,18);
    box(660,12,282,51,'#0f1933e8',15,'#ffffff42');
    text('Nhiệt  '+round(S.heat)+'%',724,37,17,S.heat>66?'#ff8076':'white');
    box(784,30,138,14,'#293d5b',7);box(784,30,min(138,1.38*S.heat),14,S.heat>66?'#ff594b':'#40deec',7);
    const action=player.water?'Tiếp nước cho tàu':q?.kind==='rail'?(S.wood<cost()?'Thiếu gỗ':!S.stone?'Thiếu đá':cost()===2?'Bắc cầu':'Đặt ray'):q?.kind==='wood'?'Chặt cây':q?'Khai thác đá':'Tới ô vàng';
    box(16,481,215,42,'#0f1933dd',12);text(action,123,501,17,'#ffe884')
  }

  bar.textContent=meta.title;hint.textContent=game.label;
  if(online){if(guest)refresh();else start()}else setup();
  resize();frame=requestAnimationFrame(loop);
  return {restart,destroy(){
    dead=true;cancelAnimationFrame(frame);control.destroy();cleanup.forEach(fn=>fn());
    window.removeEventListener('blur',neutral);window.removeEventListener('resize',resize);
    if(online)N.onMessage(null)
  }}
}
})();
