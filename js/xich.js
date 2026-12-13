(function(D){
  'use strict';
  const R=D.SkyRoute,{modes,zones,route,finish,step,clamp}=R;
  const names=['Hồng Yến','Lam Phong','Tử Vân','Kim Ô'];
  const details=['Mốc sau 4 bệ · Xích dài 6,4 m','Mốc sau 8 bệ · Xích dài 6 m','Không lưu mốc · Xích dài 5,55 m','Mốc sau 8 bệ · Tính cả thời gian rơi'];
  const tips=['Theo mũi tên trên mặt đá','Canh nhịp mái nhà trượt','Chờ sàn treo về gần','Phanh sớm trên sàn ướt','Giữ Shift để trụ khi có gió','Rời bệ hồng trước khi nó tan','Qua vòng vàng cùng cả đội'];
  const time=t=>String(Math.floor(Math.round(t*100)/6000)).padStart(2,'0')+':'+((Math.round(t*100)%6000)/100).toFixed(2).padStart(5,'0');
  const load=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('windpost.'+key))??fallback;}catch{return fallback;}};
  function save(key,value){try{localStorage.setItem('windpost.'+key,JSON.stringify(value));}catch{}}
  function effects(){
    let wind,filter,bus,ctx,beat=0,foot=0,rattle=0;
    const nodes=new Set();
    function init(){
      if(ctx)return;
      ctx=D.getAudioContext();if(!ctx)return;
      bus=ctx.createGain();bus.connect(D.getAudioMasterBus());
      const b=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),a=b.getChannelData(0);
      for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
      wind=ctx.createBufferSource();wind.buffer=b;wind.loop=true;
      filter=ctx.createBiquadFilter();filter.type='bandpass';filter.Q.value=.7;
      wind.connect(filter);filter.connect(bus);wind.start();
    }
    function tone(hz,to,dur,vol,type='sine',delay=0){
      init();if(!ctx||D.SFX.isMuted()||document.hidden)return;
      const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+delay;
      osc.type=type;osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(to,t+dur);
      gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(vol,t+.012);
      gain.gain.exponentialRampToValueAtTime(.0001,t+dur);
      osc.connect(gain);gain.connect(D.getAudioMasterBus());nodes.add(osc);
      osc.onended=()=>{nodes.delete(osc);gain.disconnect();osc.disconnect();};osc.start(t);osc.stop(t+dur+.02);
    }
    function play(id){
      if(id==='jump')tone(236,579,.19,.066,'triangle');
      if(id==='land')tone(129,37,.24,.13,'triangle');
      if(id==='fall')tone(484,89,.7,.08);
      if(id==='ring'){tone(1447,1420,.19,.032);tone(2348,2290,.2,.026,'sine',.04);}
      if(id==='save'||id==='win'){
        const melody=id==='win'?[392,494,587,784,659,784,988,1175]:[523,659,784,1047];
        melody.forEach((f,i)=>{tone(f,f,.62,.094,'sine',i*.13);tone(f/2,f/2,.42,.05,'triangle',i*.13);});
      }
    }
    return {play,update(zone,p,dt,moving,tension,audible){
      if(audible)init();if(!ctx)return;
      const now=ctx.currentTime;
      const level=audible&&!document.hidden&&!D.Pause.isPaused();
      bus.gain.setTargetAtTime(level?(zone===3?.112:.032+.008*Math.sin(now*1.9)):0,now,.14);
      filter.frequency.setTargetAtTime([470,290,720,3200,955,650,440][zone]+95*Math.sin(now),now,.28);
      if(!level)return;
      if((beat-=dt)<0){
        beat=zone===3?.48:3+Math.random()*3;
        const hz=[1360,332,562,740,1140,1300,1047][zone];
        tone(hz,hz*(zone===3?1.87:1.17),zone===3?.14:.61,.027);
      }
      if(moving&&p.base>=0&&(foot-=dt)<=0){
        foot=.243;
        const f=[144,215,480,108,184,586,344][zone];
        tone(f,f*.5,.115,.08,'triangle');
        if(zone===2)tone(1290,1220,.2,.025);
      }
      if(tension>0&&moving&&(rattle-=dt)<0){rattle=.64-.32*tension;play('ring');}
    },destroy(){wind?.stop();wind?.disconnect();bus?.disconnect();nodes.forEach(o=>o.stop());}};
  }

  D.createWindpost=function(container,opts){
    const N=D.Net,online=opts.mode==='online',guest=online&&opts.netRole==='guest',me=guest?opts.seatIndex:0;
    const count=online?opts.playerCount:1;
    const el=document.createElement('div');el.className='windpost';
    el.innerHTML=`<canvas aria-label="Bảy tầng trời"></canvas>
      <div class="wp-hud" hidden><div class="wp-place"><small></small><strong></strong><progress max="56"></progress></div>
      <div class="wp-clock"></div><div class="wp-stat"></div><div class="wp-msg"></div>
      <div class="wp-chain"></div><div class="wp-help">WASD　Di chuyển　 /　Space　Nhảy　 /　Shift　Trụ　 /　E　Kéo bạn　 /　R　Hồi vị　 /　C　Camera</div></div>
      <div class="wp-panel"></div>
      <details class="wp-config"><summary>Tuỳ chỉnh</summary>
        <label>Đồ họa <select>${['Low','Medium','High','Ultra'].map((n,i)=>`<option value="${i}">${n}</option>`).join('')}</select></label>
        <label>Độ nhạy <input data-opt="sens" type="range" min="20" max="200"></label>
        <label>Hiệu ứng <input data-opt="fx" type="range" max="100"></label>
        <label>Nhạc nền <input data-opt="music" type="range" max="100"></label>
        <button data-do="camera">Đặt lại góc nhìn</button>
      </details>`;
    container.append(el);
    const $=q=>el.querySelector(q),canvas=$('canvas'),panel=$('.wp-panel'),hud=$('.wp-hud');
    const toolbar=document.getElementById('main-topbar'),resize=()=>el.style.setProperty('--bar',toolbar.offsetHeight+'px');
    const observer=new ResizeObserver(resize);observer.observe(toolbar);resize();
    if(!window.THREE||!canvas.getContext('webgl2',{antialias:!D.Perf.lowFx})){
      panel.textContent='Hãy bật WebGL 2 và tăng tốc đồ họa để chơi Xích Cùng Nhau.';
      return {destroy(){observer.disconnect();el.remove();}};
    }
    const world=D.skyScene(canvas),audio=effects(),abort=new AbortController();
    const listen=(node,event,fn)=>node.addEventListener(event,fn,{signal:abort.signal});
    const keys=new Set(),inputs=[],seen=[],seq=[],ids=[],copies=[],vacant=new Set();
    const myId=load('courier',Math.random().toString(36).slice(2,12));save('courier',myId);ids[me]=myId;
    let sens=load('sens',90),low=D.Perf.lowFx,quality=low?0:load('quality',2);
    let mode=0,bot=false,s=null,run=0,revision=0,acc=0,latest=0,packet=0,sendAt=-1,inputAt=-1;
    let angle=0,pitch=.43,distance=6.35,drag=null,previous='',oldPhase='',oldZone=-1,lastJump=0,lastLand=0,lastSave=0,lastFalls=0;
    let call='',ttl=0,raf,rec='',victory=0;
    const config=$('details');
    function options(){
      $('select').value=quality;
      $('[data-opt=sens]').value=sens;
      $('[data-opt=fx]').value=D.SFX.isMuted()?0:D.SFX.getVolume()*100;
      $('[data-opt=music]').value=D.SFX.isBgmEnabled()?D.SFX.getBgmVolume()*100:0;
    }
    options();world.setQuality(quality);
    listen(config,'toggle',options);
    listen(config,'input',e=>{
      const v=+e.target.value;
      switch(e.target.dataset.opt){
        case 'sens':sens=v;save('sens',v);break;
        case 'fx':D.SFX.setVolume(v/100);break;
        case 'music':D.SFX.setBgmVolume(v/100);D.SFX.setBgmEnabled(v>0);break;
      }
    });
    listen($('select'),'change',e=>{quality=+e.target.value;world.setQuality(quality);save('quality',quality);});
    const say=(str,duration=2.1)=>{call=str;ttl=duration;};
    function resetCamera(){angle=0;pitch=.43;distance=6.35;}
    const playing=()=>s&&!s.done&&s.wait<=0;
    function begin(){
      if(guest)return;
      keys.clear();resetCamera();acc=0;sendAt=-1;lastSim=performance.now();
      s=R.create(online?count:bot?2:1,mode,++run);
      s.wait=online?2.5:0;s.people.forEach((p,i)=>{p.bot=i>0&&(!online||vacant.has(i));});
      s.team=online?ids.slice(0,count).sort().join('.'):(bot?'bot':'solo');
      s.assisted=vacant.size>0;
      oldZone=-1;victory=0;config.open=false;copies.length=0;previous='';
    }
    function again(){
      if(guest){say('Chủ phòng chọn lượt leo mới');return;}
      keys.clear();s=null;oldPhase='';previous='';sendAt=-1;rec='';
    }
    function requestReturn(){
      if(!playing())return;
      if(guest){N.send({type:'sky_edge',run:s.run,request:true});say('Đã đề nghị chủ phòng hồi vị');}
      else R.reset(s);
    }
    listen(el,'click',e=>{
      const b=e.target.closest('button');if(!b)return;
      if(!guest&&b.dataset.mode!==undefined){mode=+b.dataset.mode;previous='';sendAt=-1;}
      if(b.dataset.do==='bot'){bot=!bot;previous='';}
      if(b.dataset.do==='start')begin();
      if(b.dataset.do==='again')again();
      if(b.dataset.do==='camera'){resetCamera();config.open=false;}
      if(b.dataset.do==='exit')document.getElementById('btn-back-hub').click();
      b.blur();
    });
    listen(window,'keydown',e=>{
      if(e.ctrlKey||e.altKey||e.metaKey||e.target.closest('input,textarea,select,[contenteditable]')||D.Pause.isMenuOpen()||!playing())return;
      if(!/^(Key[WASDREC]|Space|ShiftLeft|ShiftRight)$/.test(e.code))return;
      e.preventDefault();if(e.repeat)return;
      keys.add(e.code);
      if(guest)sendMove(performance.now());
      if(e.code==='KeyC')resetCamera();
      if(e.code==='KeyR')requestReturn();
      if(e.code==='Space'){
        if(guest)N.send({type:'sky_edge',run:s.run,jump:true});
        else inputs[0]={...inputs[0],jump:true};
      }
    });
    listen(window,'keyup',e=>{if(keys.delete(e.code)&&guest)sendMove(performance.now());});
    listen(window,'blur',()=>{keys.clear();drag=null;});
    listen(canvas,'pointerdown',e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);config.open=false;});
    listen(canvas,'pointermove',e=>{
      if(!drag)return;
      angle-=(e.clientX-drag[0])*sens*.000057;
      pitch=clamp(pitch+(e.clientY-drag[1])*sens*.000045,-.08,1.22);
      drag=[e.clientX,e.clientY];
    });
    listen(canvas,'pointerup',()=>drag=null);
    listen(canvas,'contextmenu',e=>e.preventDefault());
    listen(canvas,'wheel',e=>{e.preventDefault();distance=clamp(distance+Math.sign(e.deltaY)*.55,3,11);});
    function direction(){
      if(D.Pause.isMenuOpen())keys.clear();
      const dx=+keys.has('KeyD')-keys.has('KeyA'),dz=+keys.has('KeyS')-keys.has('KeyW');
      return {x:dx*Math.cos(angle)+dz*Math.sin(angle),z:dz*Math.cos(angle)-dx*Math.sin(angle),
        pull:keys.has('KeyE'),brace:keys.has('ShiftLeft')||keys.has('ShiftRight')};
    }
    if(online){
      N.onMessage(m=>{
        const i=m._fromSeat;
        if(guest){
          if(i!==0||m.type!=='sky_state'||m.rev<=revision)return;
          revision=m.rev;mode=m.mode;latest=performance.now();
          if(m.s?.run!==s?.run||s?.falls!==m.s?.falls){copies.length=0;resetCamera();keys.clear();}
          s=m.s;
        }else if(Number.isInteger(i)&&i>0&&i<count){
          if(m.type==='sky_input'&&Number.isFinite(m.x)&&Number.isFinite(m.z)&&typeof m.uid==='string'){
            if(ids[i]!==m.uid||!seen[i]||performance.now()-seen[i]>1500||m.seq===1)seq[i]=0;
            if(m.seq<=seq[i])return;
            vacant.delete(i);seq[i]=m.seq;seen[i]=performance.now();ids[i]=m.uid.slice(0,12);
            if(!s||m.run!==s.run)return;
            if(s.people[i].bot){s.people[i].bot=false;say(names[i]+' đã trở lại');}
            inputs[i]={x:clamp(m.x,-1.42,1.42),z:clamp(m.z,-1.42,1.42),jump:inputs[i]?.jump,pull:!!m.pull,brace:!!m.brace};
          }else if(m.type==='sky_edge'&&playing()&&m.run===s.run){
            if(m.jump)inputs[i]={...inputs[i],jump:true};
            if(m.request)say(names[i]+' muốn về mốc · R để đồng ý',3);
          }
        }
      });
      if(!guest)N.onPeerLeft(i=>{vacant.add(i);seen[i]=0;seq[i]=0;inputs[i]={};D.Comms?.refreshMembers();});
    }
    function sendMove(now){
      N.send({type:'sky_input',run:s?.run,uid:myId,seq:++packet,...direction()});inputAt=now;
    }
    function advance(now,dt){
      const move=direction();
      if(guest){
        if(now-inputAt>=(playing()?44:280)){
          sendMove(now);
        }
        return;
      }
      if(s&&!s.done){
        inputs[0]={...move,jump:inputs[0]?.jump};
        for(let i=1;i<count;i++){
          if(!seen[i]||now-seen[i]>380)inputs[i]={};
          if((!seen[i]||now-seen[i]>4000)&&!s.people[i].bot){
            vacant.add(i);s.people[i].bot=s.assisted=true;say('Bot thay '+names[i]);
          }
        }
        if(s.wait>0)s.wait=Math.max(0,s.wait-dt);
        else{
          acc+=dt;
          while(acc>=step&&!s.done){
            s.people.forEach((p,i)=>{if(p.bot)inputs[i]=R.pilot(s,i);});
            R.tick(s,inputs);acc-=step;
            for(const u of inputs)if(u)u.jump=false;
          }
        }
      }
      if(online&&now-sendAt>=(playing()?44:145)){
        N.send({type:'sky_state',s,mode,rev:++revision});sendAt=now;
      }
    }
    function record(){
      const kind=online?(s.assisted?'a':'p')+s.people.length:bot?'bot':'solo';
      const key='best.'+s.mode+'.'+kind;
      const best=Math.min(load(key,Infinity),s.time);save(key,best);
      rec='Cá nhân · '+time(best);
      if(online){
        const group='team.'+s.mode+'.'+kind+'.'+s.team;
        const value=Math.min(load(group,Infinity),s.time);save(group,value);
        rec+='　 /　 Nhóm · '+time(value);
      }
      D.Progress.recordMatch('xich',{won:true,timeSec:s.time,score:Math.round(route[finish].y)});
    }
    function menu(ready){
      const bots=online&&s?s.people.filter(p=>p.bot).length:vacant.size;
      const key=[mode,bot,ready,bots,!!s?.done].join('.');
      if(previous===key)return;
      previous=key;
      const best=load('best.'+mode+'.'+(online?(bots?'a':'p')+count:bot?'bot':'solo'),0);
      panel.innerHTML=`<section><small> BƯU TÁ TẦNG MÂY　 /　 ${online?'ĐỘI '+count+' VỊ TRÍ'+(bots?' · '+bots+' BOT':''):'LUYỆN TẬP'}</small>
      <h2>${s?.done?'Chạm đỉnh!':'Xích Cùng Nhau'}</h2>
      ${s?.done?`<h3>${time(s.time)} · ${s.falls} lần hồi vị</h3><p>${rec}</p>`:
        `<div class="wp-modes">${modes.map((n,i)=>`<button ${guest?'disabled':''} class="${i===mode?'on':''}" data-mode="${i}">${n}</button>`).join('')}</div>
        <p>${details[mode]}${best?'　·　Kỷ lục '+time(best):''}</p>
        <div class="wp-guide"><b>WASD</b> Di chuyển　 <b>Space</b> Nhảy　 <b>E</b> Kéo bạn<br><b>Shift</b> Trụ　 <b>R</b> Hồi vị　 <b>Chuột</b> Kéo để xoay, cuộn để zoom</div>`}
      <div class="wp-launch">${guest?'<b>Đợi chủ phòng khởi hành…</b>':s?.done?'<button data-do="again">Chơi lại</button>':
        `<button data-do="start" ${ready<count?'disabled':''}>${ready<count?'Đang tải '+ready+'/'+count:'Khởi hành'}</button>
        ${online?'':'<button data-do="bot">'+(bot?'Đồng hành · Bot':'Một mình · Thêm bot')+'</button>'}`}
        ${s?.done?'<button data-do="exit">Rời đỉnh</button>':''}</div>
      </section>`;
    }
    const text=(q,t)=>{const e=$(q);if(e.textContent!==t)e.textContent=t;};
    const places=$('progress');
    function present(now,dt){
      if(low!==D.Perf.lowFx){low=D.Perf.lowFx;quality=low?0:load('quality',2);world.setQuality(quality);options();}
      if(!s?.done)victory=0;
      if(s?.done&&!victory){victory=now;record();audio.play('win');}
      const phase=!s?'setup':s.done&&now-victory>2600?'end':'play';
      if(phase!==oldPhase){
        panel.hidden=phase==='play';hud.hidden=!panel.hidden;previous='';oldPhase=phase;

      }
      if(!panel.hidden){
        if(!guest)for(let i=1;i<count;i++)if(seen[i]&&now-seen[i]>5000)vacant.add(i);
        const ready=guest?count:1+Array.from({length:count-1},(_,i)=>i+1).filter(i=>vacant.has(i)||seen[i]&&now-seen[i]<5000).length;
        menu(ready);
        audio.update(0,null,dt,false,0,false);
        return;
      }
      const p=s.people[me],zone=Math.min(6,Math.floor(p.high/8));
      D.windpostZone=zone;
      if(guest){
        R.sync(s.time);
        const lag=clamp((now-latest)/1000,0,.085);
        s.people.forEach((a,i)=>{
          if(!copies[i])copies[i]={...a};
          const f=copies[i],w=1-Math.exp(-dt*22);
          for(const k of ['x','y','z']){
            const target=a[k]+a['v'+k]*lag;
            f[k]+=w*(target-f[k]);
          }
          copies[i]={...a,x:f.x,y:f.y,z:f.z};
        });
      }
      world.draw(guest?{...s,people:copies}:s,me,angle,pitch,distance,dt,now/1000);
      if(s.done){
        text('.wp-msg','Đã đến Đỉnh Thiên Giới!');text('.wp-clock',time(s.time));places.value=finish;return;
      }
      if(oldZone!==zone){oldZone=zone;say(tips[zone],3.3);}
      if(lastJump!==p.jump){lastJump=p.jump;if(lastJump)audio.play('jump');}
      if(lastLand!==p.land){lastLand=p.land;if(lastLand)audio.play('land');}
      if(lastSave!==s.save){lastSave=s.save;if(lastSave){audio.play('save');say('Đã lưu mốc '+s.save+' / 56');}}
      if(lastFalls!==s.falls){lastFalls=s.falls;if(lastFalls){say('Trở lại bệ '+s.save);audio.play('fall');}}
      let tension=0;
      for(let i=1;i<s.people.length;i++)tension=Math.max(tension,R.gap(s.people[i-1],s.people[i])/R.lengths[mode]);
      audio.update(zone,p,dt,Math.hypot(p.vx,p.vz)>1,tension,true);
      ttl-=dt;places.value=p.high;
      text('.wp-place small','TẦNG 0'+(zone+1)+' / 07　 ·　 '+modes[mode]);
      text('.wp-place strong',zones[zone]);
      text('.wp-clock',time(s.time));
      text('.wp-stat',Math.max(0,p.y).toFixed(1)+' m　/　Bệ '+p.high+' · 56');
      text('.wp-chain',s.people.length<2?'Mốc '+s.save:s.people.map((a,i)=>(i===me?'Bạn':a.bot?'Bot '+i:names[i])+' '+a.high).join('　·　')+'　 /　Xích '+Math.min(100,Math.round(100*tension))+'%');
      $('.wp-chain').classList.toggle('tight',tension>.94);
      text('.wp-msg',guest&&now-latest>2100?'Đang nối lại…':s.wait>0?'Sẵn sàng　'+Math.ceil(s.wait):ttl>0?call:
        p.base===finish?'Chờ đồng đội về đích':p.base>=0&&s.people.some((a,i)=>Math.abs(i-me)===1&&a.y<p.y-.7&&a.base<0)?'Giữ E để kéo đồng đội lên':s.people.length>1&&p.base<0&&p.air>1?'Gọi đồng đội giữ E':'');
    }
    let last=performance.now();
    function loop(){
      const now=performance.now(),dt=clamp((now-last)/1000,0,.45);last=now;
      if(D.Pause.isPaused()){audio.update(0,null,0,false,0,false);}else{
        if(!document.hidden)present(now,Math.min(dt,.12));
      }
    }
    function draw(){if(!document.hidden)loop();raf=requestAnimationFrame(draw);}
    // Keep the authoritative clock and input heartbeats independent of GPU frame rate.
    let lastSim=performance.now();
    const simulation=setInterval(()=>{
      const now=performance.now();
      if(online||(!document.hidden&&!D.Pause.isPaused()))advance(now,clamp((now-lastSim)/1000,0,2));
      lastSim=now;
    },16);
    listen(document,'visibilitychange',()=>{keys.clear();if(!online)lastSim=performance.now();if(document.hidden)audio.update(0,null,0,false,0,false);});
    raf=requestAnimationFrame(draw);
    return {restart:again,destroy(){
      clearInterval(simulation);abort.abort();cancelAnimationFrame(raf);observer.disconnect();
      if(online){N.onMessage(null);if(!guest)N.onPeerLeft(null);}
      D.windpostZone=0;audio.destroy();world.dispose();el.remove();
    }};
  };
})(window.DuoArena);
