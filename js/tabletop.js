(function () {
  'use strict';

  const D = window.DuoArena;
  const ranks = ['A', 'K', 'Q', 'J'];
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const button = (action, text, alt=false) =>
    '<button type="button" class="at-button'+(alt?' secondary':'')+'" data-act="'+action+'">'+text+'</button>';

  // Each impact has a short transient and a softer pitched resonance.
  function soundSet() {
    let noise;
    const nodes = new Map();
    function play(freq, end, duration, volume, delay=0, paper=false) {
      if (D.SFX.isMuted() || document.hidden || D.Pause.isPaused() || !D.SFX.getVolume()) return;
      const ctx = D.getAudioContext();
      if (!ctx || ctx.state !== 'running') return;
      const at = ctx.currentTime + delay;
      const gain = ctx.createGain();
      const source = paper ? ctx.createBufferSource() : ctx.createOscillator();
      if (paper && !noise) {
        noise = ctx.createBuffer(1,ctx.sampleRate*.55,ctx.sampleRate);
        const values = noise.getChannelData(0);
        for(let i=0;i<values.length;i++) values[i] = Math.random()*2-1;
      }
      const filter = paper ? ctx.createBiquadFilter() : source;
      if(paper) {
        source.buffer=noise;
        filter.type='bandpass';
        filter.Q.value=1.25;
        source.connect(filter);
      }
      filter.frequency.setValueAtTime(freq,at);
      filter.frequency.exponentialRampToValueAtTime(end,at+duration);
      gain.gain.value=.0001;
      gain.gain.setValueAtTime(.0001,at);
      gain.gain.linearRampToValueAtTime(volume,at+Math.min(.01,duration*.12));
      gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
      filter.connect(gain);
      gain.connect(D.getAudioMasterBus());
      nodes.set(source,gain);
      source.onended=()=>{
        nodes.delete(source);
        source.disconnect(); gain.disconnect();
        if(paper) filter.disconnect();
      };
      source.start(at);
      source.stop(at+duration+.01);
    }
    return {
      stop() {
        for(const [source,gain] of nodes) {
          const now=source.context.currentTime;
          const level=gain.gain.value;
          gain.gain.cancelScheduledValues(now);
          gain.gain.setValueAtTime(level,now);
          gain.gain.setTargetAtTime(.0001,now,.008);
          source.stop(now+.04);
        }
        nodes.clear();
      },
      select() { play(1900,4100,.081,.095,0,true); },
      slip() { play(3400,790,.22,.146,0,true);play(1200,2450,.086,.095,.053,true); },
      drop() { play(490,126,.14,.145,0,true);play(141,64,.13,.12);play(330,305,.21,.043,.015); },
      turn() { play(523,523,.34,.045);play(784,784,.41,.032,.09); },
      tick() { play(1380,530,.075,.056); play(2800,1200,.063,.07,0,true); },
      pulse() { play(95,42,.25,.15);play(81,36,.19,.11,.145); },
      flip(i) { play(1400+250*i,490,.16,.13,0,true);play(420+105*i,310,.12,.05); },
      doubt() { play(105,47,.76,.18);play(220,170,.59,.085);play(140,410,.48,.15,.08,true); },
      award(ok,done) {
        const notes=ok ? (done?[392,494,587,784,988]:[523,784]) : [293,220,146];
        notes.forEach((n,i)=>{play(n,n,.72,.073,.095*i);play(n*2.004,n*2,.33,.019,.095*i);});
      }
    };
  }

  function cardFace(rank) {
    return '<span class="at-face rank-'+rank+'"><b>'+rank+'</b><i></i><b>'+rank+'</b></span>';
  }

  const cast = [
    {name:'Cáo', style:'Lắt léo', bluff:.49, doubt:.24},
    {name:'Cú', style:'Thận trọng', bluff:.17, doubt:.19},
    {name:'Linh miêu', style:'Táo bạo', bluff:.56, doubt:.31},
    {name:'Lửng', style:'Đa nghi', bluff:.28, doubt:.42}
  ];
  const shuffle = list => {
    for(let i=list.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [list[i],list[j]]=[list[j],list[i]];
    }
    return list;
  };
  const positions = [13,36,64,87];
  const name = i=>cast[i].name;

  function mount(container, options) {
    if(options.mode==='local') throw Error('Mỗi người cần một phiên riêng.');
    const online=options.mode==='online';
    const guest=online && options.netRole==='guest', me=guest?options.seatIndex:0;
    const net=D.Net, fx=soundSet();
    const root=document.createElement('section');
    root.className='atelier at-den';
    root.setAttribute('aria-label',D.getGameMeta('liarsbar').title);
    root.innerHTML='<div class="at-camera"><div class="at-environment"></div><div class="at-cast"></div>'+
      '<div class="at-table-edge"></div><div class="at-dust" aria-hidden="true"></div></div>'+
      '<div class="at-shade"></div><div class="at-hud"></div><div class="at-target"></div>'+
      '<div class="at-pile"></div><div class="at-callout" role="status"></div><div class="at-hand"></div>'+
      '<div class="at-footer"><div class="at-status"></div><div class="at-actions"></div></div>'+
      '<div class="at-scene" hidden></div><div class="at-finale" hidden></div>';
    container.replaceChildren(root);
    const get=q=>root.querySelector(q);
    const actions=get('.at-actions'), hand=get('.at-hand'), pile=get('.at-pile');
    const status=get('.at-status'), message=get('.at-callout'), finale=get('.at-finale');
    const scene=get('.at-scene'), hud=get('.at-hud'), actors=get('.at-cast');
    if(!motion.matches&&!D.Perf.lowFx) {
      for(let n=0;n<32;n++) {
        const speck=document.createElement('i');
        speck.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*100+
          '%;animation-delay:-'+Math.random()*14+'s;animation-duration:'+(7+Math.random()*10)+'s';
        get('.at-dust').append(speck);
      }
    }

    const humans=online?options.playerCount:1;
    const occupied=online?Math.min(4,humans+(options.botCount||0)):4;
    let s, hands=[], hidden=[], history=[], rev=0, dead=false;
    const selected=new Set(), cues=new Set();
    const frozen=()=>!online && (document.hidden || D.Pause.isPaused());
    function resume(cue) {
      if(frozen() || cue.id!=null) return;
      cue.start=performance.now();
      cue.id=setTimeout(()=>{
        cues.delete(cue);
        if(!dead) cue.fn();
      },cue.ms);
    }
    function after(ms,fn) {
      const cue={ms,fn};
      cues.add(cue);
      resume(cue);
    }
    function clearCues() {
      for(const c of cues) clearTimeout(c.id);
      cues.clear();
    }
    function pauseChanged() {
      root.classList.toggle('at-paused',frozen());
      if(document.hidden||D.Pause.isMenuOpen()) fx.stop();
      for(const c of cues) {
        if(!frozen()) resume(c);
        else if(c.id!=null) {
          clearTimeout(c.id);
          c.id=null;
          c.ms=Math.max(0,c.ms-(performance.now()-c.start));
        }
      }
    }
    const unsubscribe=D.Pause.onChange(pauseChanged);
    document.addEventListener('visibilitychange',pauseChanged);

    // Only the dealer advances the game. Private hands and unrevealed values stay out of s.
    const seats=[0,1,2,3];
    const bot=i=>i<occupied && (i>=humans || absent.has(i));
    const valid=rank=>rank===s.target || rank==='J';
    const next=i=>{
      do { i=(i+1)%s.alive.length; } while(!s.alive[i]);
      return i;
    };
    function start() {
      fx.stop();
      history=seats.map(()=>({caught:0,checks:0}));
      s={occupied,alive:seats.map(i=>i<occupied),risk:seats.map(()=>1),round:0,turn:0};
      deal();
    }
    function deal() {
      const deck=shuffle([...('AAAAAAKKKKKKQQQQQQJJ')]);
      hands=s.alive.map(live=>live?deck.splice(0,5):[]);
      hidden=[];
      s.count=hands.map(h=>h.length);
      s.target=pick(ranks.slice(0,3));
      s.round++;
      s.dealId=rev+1;
      s.last=null;
      delete s.verdict;
      ready();
    }
    function phase(key,ms,fn) {
      s.phase=key;
      s.rev=++rev;
      s.bots=seats.map(bot);
      render();
      if(online) publish();
      if(fn) after(ms,fn);
    }
    function ready() {
      const i=s.turn;
      if(bot(i)) phase('ready',1050+Math.random()*950,()=>think(i));
      else if(online) phase('ready',30000,()=>think(i));
      else phase('ready');
    }
    function action(i,act,ids) {
      if(s.phase!=='ready'||i!==s.turn) return;
      if(act==='challenge' && s.last) return challenge();
      if(act!=='play'||!Array.isArray(ids)||!ids.length||ids.length>3||
         new Set(ids).size!==ids.length||!ids.every(n=>Number.isInteger(n)&&hands[i][n])) return;
      hidden=ids.map(n=>hands[i][n]);
      hands[i]=hands[i].filter((_,n)=>!ids.includes(n));
      s.count[i]=hands[i].length;
      s.last={seat:i,n:ids.length};
      phase('throw',720,()=>{
        s.turn=next(i);
        if(!s.count[i]) challenge();
        else ready();
      });
    }
    function challenge() {
      const accused=s.last.seat;
      phase('call',930,()=>{
        const truth=hidden.every(valid);
        history[accused].checks++;
        if(!truth) history[accused].caught++;
        s.last.cards=hidden;
        phase('flip',1100+hidden.length*160,()=>{
          const tested=truth?s.turn:accused;
          s.verdict={tested,truth,lead:truth?accused:s.turn,level:s.risk[tested]};
          phase('trial',2950,()=>{
            const out=Math.random()*3<s.risk[tested];
            s.verdict.out=out;
            if(out) s.alive[tested]=false;
            else s.risk[tested]++;
            phase('result',2000,()=>{
              s.turn=s.verdict.lead;
              if(s.alive.filter(Boolean).length===1) phase('end');
              else deal();
            });
          });
        });
      });
    }
    // Bots reason from their own hand, public counts and previously exposed bluffs.
    function think(i) {
      const style=cast[i], cards=hands[i];
      const good=shuffle(cards.map((_,k)=>k).filter(k=>valid(cards[k])));
      const bad=shuffle(cards.map((_,k)=>k).filter(k=>!valid(cards[k])));
      if(s.last) {
        const {seat,n}=s.last, log=history[seat];
        const evidence=(log.caught+1)/(log.checks+2)-.5;
        const doubt=style.doubt+.17*(n-1)+.12*good.length+.45*evidence+
          (good.length?0:.14)-.11*(s.risk[i]-1);
        if(Math.random()<doubt) return challenge();
      }
      const bluff=bad.length && (!good.length || Math.random()<style.bluff/s.risk[i]);
      const pool=bluff?bad:good;
      const cap=bluff?2:3;
      const amount=Math.min(pool.length,cap,1+Math.floor(Math.random()*cap));
      action(i,'play',pool.slice(0,amount));
    }

    // The room transport broadcasts to all seats. Seal each hand for its owner.
    const absent=new Set(), seen=seats.map(()=>Date.now()), keys=[], sent=[];
    const rsa={name:'RSA-OAEP',hash:'SHA-256'};
    let hostMissing=false, privateKey, publicKey, privateHand=[], privateId='', lastHost=Date.now(), heartbeat;
    const handId=i=>s.dealId+'-'+s.count[i];
    function publish() {
      net.send({type:'lb_table',table:s});
      for(let i=1;i<humans;i++) if(!bot(i)) sendHand(i);
    }
    async function sendHand(i) {
      const key=keys[i], id=handId(i);
      if(!key || sent[i]===id || !hands[i].length) return;
      sent[i]=id;
      try {
        const data=new TextEncoder().encode(hands[i].join(''));
        const sealed=await crypto.subtle.encrypt(rsa,key,data);
        if(!dead && handId(i)===id && keys[i]===key)
          net.send({type:'lb_hand',to:i,id,bytes:Array.from(new Uint8Array(sealed))});
      } catch {sent[i]=null;}
    }
    function sync() {
      if(dead||!publicKey) return;
      const need=!s || (s.count[me]>0 && privateId!==handId(me));
      net.send({type:'lb_sync',rev:s?.rev||0,key:need?publicKey:null});
    }
    async function join() {
      try {
        const pair=await crypto.subtle.generateKey({...rsa,modulusLength:2048,
          publicExponent:new Uint8Array([1,0,1])},false,['encrypt','decrypt']);
        privateKey=pair.privateKey;
        publicKey=await crypto.subtle.exportKey('jwk',pair.publicKey);
        sync();
      } catch {notice('Cần HTTPS để nhận bài riêng');}
    }
    function setAway(i,value) {
      if(i<1 || i>=humans || absent.has(i)===value) return;
      if(value) absent.add(i);
      else absent.delete(i);
      if(s.phase==='ready' && s.turn===i) ready();
      else {
        s.bots=seats.map(bot);
        renderSeats();
        publish();
      }
    }
    function validTable(t) {
      const four=(list,check)=>Array.isArray(list)&&list.length===4&&list.every(check);
      const flag=v=>typeof v==='boolean';
      return t && Number.isSafeInteger(t.rev) && Number.isSafeInteger(t.round) && Number.isSafeInteger(t.dealId) &&
        ['ready','throw','call','flip','trial','result','end'].includes(t.phase) &&
        seats.includes(t.turn) && ranks.includes(t.target) && four(t.bots,flag) && four(t.alive,flag) &&
        four(t.count,n=>Number.isInteger(n)&&n>=0&&n<=5) && four(t.risk,n=>[1,2,3].includes(n)) &&
        (!t.last? t.phase==='ready' : seats.includes(t.last.seat) && [1,2,3].includes(t.last.n) &&
          (!t.last.cards || Array.isArray(t.last.cards) && t.last.cards.length===t.last.n &&
            t.last.cards.every(r=>ranks.includes(r)))) &&
        (!['trial','result','end'].includes(t.phase) ||
          seats.includes(t.verdict?.tested) && [1,2,3].includes(t.verdict.level));
    }
    async function receive(m) {
      const i=m._fromSeat;
      if(dead || !Number.isInteger(i) || i<0 || i>=humans) return;
      if(guest) {
        if(i!==0) return;
        if(m.type==='lb_table'||m.type==='lb_ack') {
          lastHost=Date.now();
          if(hostMissing && s) {
            hostMissing=false;
            if(s.phase==='end') render();
            else finale.hidden=true;
          }
        }
        if(m.type==='lb_table' && validTable(m.table) && m.table.rev>=(s?.rev||0)) {
          if(s && m.table.rev===s.rev) {
            s.bots=m.table.bots;
            renderSeats();
            return;
          }
          s=m.table;
          render();
        }
        if(m.type==='lb_hand' && m.to===me && privateKey && m.bytes?.length===256) {
          try {
            const plain=await crypto.subtle.decrypt(rsa,privateKey,new Uint8Array(m.bytes));
            if(dead||!s||m.id!==handId(me)||m.id===privateId) return;
            const cards=[...new TextDecoder().decode(plain)];
            if(cards.length!==s.count[me]||!cards.every(r=>ranks.includes(r))) return;
            privateHand=cards;
            privateId=m.id;
            renderHand();
          } catch { /* A new key is announced on the next sync after rejoining. */ }
        }
        return;
      }
      if(!i) return;
      if(m.type==='lb_sync') {
        seen[i]=Date.now();
        setAway(i,false);
        if(m.rev!==s.rev) net.send({type:'lb_table',table:s});
        else net.send({type:'lb_ack'});
        if(m.key) {
          try {
            const key=await crypto.subtle.importKey('jwk',m.key,rsa,false,['encrypt']);
            if(dead) return;
            keys[i]=key;
            sent[i]=null;
            sendHand(i);
          } catch { /* Ignore malformed public keys. */ }
        }
      } else if(m.type==='lb_move' && m.rev===s.rev && !bot(i)) {
        action(i,m.act,m.ids);
      }
    }
    function connect() {
      net.onMessage(receive);
      if(guest) {
        status.textContent='Đang kết nối với bàn…';
        join();
      } else {
        net.onPeerLeft(i=>setAway(i,true));
        start();
      }
      heartbeat=setInterval(()=>{
        if(guest) {
          sync();
          if(!hostMissing && Date.now()-lastHost>22000) {
            hostMissing=true;
            notice('Mất kết nối với chủ phòng');
          }
        } else {
          for(let i=1;i<humans;i++) if(Date.now()-seen[i]>11000) setAway(i,true);
        }
      },2200);
    }

    function portrait(i,mood='') {
      return '<div class="at-person role-'+i+'" data-mood="'+mood+'"></div>';
    }
    function renderSeats() {
      const {phase,turn,verdict:v}=s;
      const focus=v && phase!=='end'?v.tested:turn;
      const pos=s.occupied===2?[32,68]:s.occupied===3?[18,50,82]:positions;
      if(!actors.childElementCount) actors.innerHTML=seats.map(i=>
        '<div class="at-actor" style="left:'+pos[i]+'%">'+portrait(i)+'</div>').join('');
      get('.at-camera').style.setProperty('--pan',(50-pos[focus])*.048+'%');
      hud.innerHTML=seats.map(i=>{
        const live=s.alive[i], active=i===focus && live;
        const actor=actors.children[i];
        actor.hidden=i>=s.occupied;
        if(actor.hidden) return '';
        actor.style.left=pos[i]+'%';
        actor.classList.toggle('gone',!live);
        actor.classList.toggle('active',active);
        actor.firstChild.dataset.mood=phase==='end'?'smile':v?
          (i===v.tested?'shock':i===v.lead?'smile':''):phase==='call'&&i===s.last.seat?'shock':'';
        const label=s.bots[i]?'Bot · '+cast[i].style:i===me?'Bạn':'Người '+(i+1);
        return '<div class="at-seat'+(active?' active':'')+(live?'':' gone')+'" style="left:'+pos[i]+'%">'+
          '<div><b>'+name(i)+'</b><strong>'+(live?s.count[i]+' lá':'Đã loại')+'</strong></div>'+
          '<span>'+label+'<em title="Nguy cơ bị loại '+s.risk[i]+'/3">'+
          seats.slice(0,3).map(j=>'<i class="'+(j<s.risk[i]?'lit':'')+'"></i>').join('')+'</em></span></div>';
      }).join('');
    }
    const mine=()=>s && s.phase==='ready'&&!s.bots[s.turn]&&(s.turn===me);
    function renderHand() {
      hand.replaceChildren();
      actions.replaceChildren();
      if(s.phase!=='ready') return;
      const playing=mine();
      const who=name(s.turn);
      const waiting=!s.alive[me]?'Đang xem · ':'';
      const hint=s.count[s.turn]<=3?'Úp hết bài sẽ bị lật ngay':'Chọn 1–3 lá · J thay mọi hạng';
      status.textContent=playing?hint:waiting+who+' đang suy nghĩ…';
      if(!s.alive[me]) return;
      const cards=guest?(privateId===handId(me)?privateHand:[]):hands[me];
      if(!cards.length) {
        status.textContent='Đang nhận bài riêng…';
        return;
      }
      hand.classList.toggle('at-deal',s.last==null);
      hand.innerHTML=cards.map((rank,i)=>'<button type="button" data-card="'+i+'" aria-pressed="false" '+
        (playing?'':'disabled ')+'aria-label="Lá '+(i+1)+' · '+rank+'" style="--spread:'+(i-(cards.length-1)/2)+
        ';--n:'+i+'">'+cardFace(rank)+'</button>').join('');
      if(!playing) return;
      actions.innerHTML=button('play','Úp bài · Enter')+button('challenge','Thách thức · C',true);
      actions.firstChild.disabled=true;
      actions.lastChild.disabled=!s.last;
    }
    function renderPile() {
      const {last,phase}=s;
      if(!last) {pile.replaceChildren();return;}
      if(phase==='throw'||!pile.childElementCount||last.cards) {
        const dx=parseFloat(actors.children[last.seat].style.left)-50;
        pile.innerHTML=Array.from({length:last.n},(_,j)=>
          '<div class="at-thrown'+(phase==='throw'?' in-flight':'')+
          (last.cards&&!valid(last.cards[j])?' false-rank':'')+'" style="--index:'+j+';--fan:'+(j-(last.n-1)/2)+
          ';--dx:'+dx+'cqw;--dy:-16cqh"><div class="at-flip"><span class="at-back"></span>'+
          (last.cards?cardFace(last.cards[j]):'')+'</div></div>').join('');
      }
      if(phase==='flip') Array.from(pile.children).forEach((el,j)=>after(80+j*160,()=>{
        el.classList.add('open');
        fx.flip(j);
      }));
    }
    function cinematic() {
      const v=s.verdict, result=s.phase==='result';
      const mood=result&&!v.out?'smile':'shock';
      scene.hidden=false;
      scene.className='at-scene '+(result?(v.out?'banished':'safe'):'testing');
      scene.innerHTML='<div class="at-close">'+portrait(v.tested,mood)+'</div>'+
        '<div class="at-relic"><div></div></div><section><small>'+
        (v.truth?'Nói thật · Thách thức sai':'Lời nói dối bị lật tẩy')+'</small><h2>'+
        name(v.tested)+(result?(v.out?' rời bàn':' an toàn')+'!':' thử vận')+'</h2><p>'+
        (result?(v.out?'Đồng hồ đã khép cổng':'Vượt qua thử thách'):'Đồng hồ cát · Nguy cơ bị loại '+v.level+'/3')+
        '</p></section>';
      if(result) {
        fx.award(!v.out,false);
        if(v.out) {
          fx.doubt();
          if(!motion.matches && !D.Perf.lowFx) {
            const sparks=document.createElement('div');
            sparks.className='at-sparks';
            for(let i=0;i<30;i++) {
              const mote=document.createElement('i');
              mote.style.cssText='--x:'+(Math.random()-.5)*34+'cqw;--y:'+(Math.random()-.5)*45+
                'cqh;animation-delay:'+(240+Math.random()*360)+'ms';
              sparks.append(mote);
            }
            scene.append(sparks);
          }
        }
      } else {
        [0,740,1360,1900,2330,2660].forEach(ms=>after(ms,()=>{fx.tick();fx.pulse();}));
      }
    }
    function notice(title,controls=button('leave','Về thư viện')) {
      finale.hidden=false;
      finale.innerHTML='<div><img class="at-poster" src="assets/atelier/liarsbar-poster.webp" alt="">'+
        '<section><small>Liar’s Bar · Đấu trí</small><h2>'+title+'</h2>'+controls+'</section></div>';
    }
    function render() {
      clearCues();
      selected.clear();
      const {phase,turn,last,target}=s;
      D.liarsTension=['call','flip','trial'].includes(phase);
      root.dataset.phase=phase;
      root.classList.toggle('at-clock',online && phase==='ready' && !s.bots[turn]);
      scene.hidden=finale.hidden=true;
      get('.at-target').innerHTML='<small>Vòng '+s.round+'</small><strong>'+target+'</strong>';
      status.textContent='';
      message.textContent=last?name(last.seat)+' nhận có '+last.n+' lá '+target:'Hạng cần đánh · '+target;
      renderSeats();
      renderHand();
      renderPile();
      switch(phase) {
        case 'ready':
          if(!last) fx.slip();
          if(mine()) fx.turn();
          break;
        case 'throw':
          fx.slip();
          after(340,fx.drop);
          break;
        case 'call':
          message.textContent=name(turn)+' thách thức '+name(last.seat)+'!';
          fx.doubt();
          break;
        case 'flip':
          message.textContent='Kiểm chứng · '+last.n+' lá '+target;
          break;
        case 'trial': case 'result':
          cinematic();
          break;
        case 'end':
          fx.award(turn===me,true);
          notice(name(turn)+(turn===me?' · Bạn thắng!':' thắng!'),
            '<p>Trụ lại sau '+s.round+' vòng đấu</p>'+
            (guest?'<small>Chờ chủ phòng chơi lại</small>':button('reset','Chơi lại'))+
            button('leave','Về thư viện',true));
          break;
      }
    }

    function restart() {
      if(online) {
        if(!guest && s.phase==='end') start();
        else D.toast('Chủ phòng có thể chơi lại khi kết thúc trận.');
        return;
      }
      start();
    }
    function move(act) {
      if(!mine()||hostMissing||!hand.childElementCount) return;
      const ids=[...selected];
      if(act==='play'&&!ids.length||act==='challenge'&&!s.last) return;
      if(guest) net.send({type:'lb_move',act,ids,rev:s.rev});
      else action(s.turn,act,ids);
    }
    function click(e) {
      const el=e.target.closest('button');
      if(!el||el.disabled||D.Pause.isMenuOpen()) return;
      const act=el.dataset.act;
      if(act==='leave') return document.getElementById('btn-back-hub').click();
      if(act==='reset') return restart();
      if(!mine()) return;
      if(el.hasAttribute('data-card')) {
        const i=Number(el.dataset.card);
        if(selected.has(i)) selected.delete(i);
        else if(selected.size<3) selected.add(i);
        else return;
        el.setAttribute('aria-pressed',String(selected.has(i)));
        actions.firstChild.disabled=!selected.size;
        actions.firstChild.textContent=(selected.size?'Úp '+selected.size+' lá':'Úp bài')+' · Enter';
        fx.select();
      } else move(act);
    }
    function keydown(e) {
      if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||D.Pause.isMenuOpen()||!mine()||
         e.target.closest('input,textarea,select,[contenteditable],button:not(.at-hand button)')) return;
      if(/^[1-5]$/.test(e.key)) hand.children[Number(e.key)-1]?.click();
      else if(e.code==='KeyC') move('challenge');
      else if(e.key==='Enter') move('play');
      else return;
      e.preventDefault();
    }
    root.addEventListener('click',click);
    document.addEventListener('keydown',keydown);
    const topBar=document.querySelector('.topbar');
    const resize=()=>root.style.setProperty('--bar',(topBar?.offsetHeight||0)+'px');
    const observer=new ResizeObserver(resize);
    if(topBar) observer.observe(topBar);
    resize();
    if(online) connect();
    else restart();
    return {
      restart,
      destroy() {
        dead=true;
        D.liarsTension=false;
        clearCues();
        clearInterval(heartbeat);
        if(online) {net.onMessage(null);net.onPeerLeft(null);}
        observer.disconnect();
        document.removeEventListener('keydown',keydown);
        document.removeEventListener('visibilitychange',pauseChanged);
        unsubscribe();
        fx.stop();
        root.remove();
      }
    };
  }
  D.createLiarsBarGame=mount;
})();
