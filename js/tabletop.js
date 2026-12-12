(function () {
  'use strict';

  const D = window.DuoArena;
  const ranks = ['A', 'K', 'Q', 'J'];
  const goal = 5;
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const deal = () => Array.from({ length: 5 }, () => pick(ranks));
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
      drop() { play(490,126,.14,.145,0,true);play(141,64,.13,.12); },
      turn() { play(523,523,.34,.045);play(784,784,.41,.032,.09); },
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

  function scorePlate(i,label) {
    return '<div class="at-seat seat-'+i+'"><div><b>'+label+'</b><strong>0</strong></div>'+
      '<span>'+ '<i></i>'.repeat(goal) +'</span></div>';
  }

  function parlor() {
    return '<div class="at-cast">'+[0,1].map(i=>
      '<div class="at-actor actor-'+i+'"><div class="at-person"></div></div>').join('')+
      '</div><div class="at-table-edge"></div><div class="at-target"><small>Mục tiêu</small><strong></strong></div>'+
      '<div class="at-pile"></div>';
  }

  function mount(container, options) {
    const local = options.mode === 'local';
    const name = seat => seat===1&&!local ? 'AI' : local ? 'Người chơi '+(seat+1) : 'Bạn';
    const id="liarsbar";
    const root=document.createElement('section');
    const fx=soundSet();
    root.className="atelier at-den";
    root.setAttribute('aria-label',D.getGameMeta(id).title);
    root.innerHTML='<div class="at-camera"><div class="at-environment"></div>'+
      parlor()+'<div class="at-dust" aria-hidden="true"></div></div>'+
      '<div class="at-shade"></div><div class="at-hud">'+scorePlate(0,name(0))+scorePlate(1,name(1))+'</div>'+
      '<div class="at-callout" role="status" aria-live="polite"></div>'+
      '<div class="at-hand"></div><div class="at-footer"><div class="at-status"></div>'+
      '<div class="at-actions"></div></div><div class="at-finale" hidden></div>';
    container.replaceChildren(root);
    const get=s=>root.querySelector(s);
    const actions=get('.at-actions'), hand=get('.at-hand'), pile=get('.at-pile');
    const status=get('.at-status'), message=get('.at-callout'), finale=get('.at-finale');
    const seats=[...root.querySelectorAll('.at-seat')];
    const actors=[...root.querySelectorAll('.at-person')];
    const dust=get('.at-dust');
    if(!motion.matches&&!D.Perf.lowFx) {
      for(let n=0;n<32;n++) {
        const speck=document.createElement('i');
        speck.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*100+
          '%;animation-delay:-'+Math.random()*14+'s;animation-duration:'+(7+Math.random()*10)+'s';
        dust.append(speck);
      }
    }
    let turn, scores, hands, target, last, selected, done, phase;
    let timer=null, task=null, remaining, deadline, dead=false;
    const paused=()=>D.Pause.isPaused()||document.hidden;
    function stopTimer() {
      clearTimeout(timer);
      timer=null;
    }
    function runTimer() {
      if (dead||paused()||!task||timer!==null) return;
      deadline=performance.now()+remaining;
      timer=setTimeout(()=>{
        timer=null;
        const complete=task;
        task=null;
        complete();
      },remaining);
    }
    function schedule(fn,delay) {
      stopTimer();
      task=fn;
      remaining=motion.matches && ['call','throw','flip'].includes(phase)?200:delay;
      runTimer();
    }
    function pauseChanged() {
      root.classList.toggle('at-paused',paused());
      for(const anim of root.getAnimations?.({subtree:true}) || []) {
        if(anim.transitionProperty) paused()?anim.pause():anim.play();
      }
      if(paused()) {
        fx.stop();
        if(timer!==null) {
          remaining=Math.max(0,deadline-performance.now());
          stopTimer();
        }
      } else {
        runTimer();
      }
    }
    const unsubscribe=D.Pause.onChange(pauseChanged);
    document.addEventListener('visibilitychange',pauseChanged);

    function stage(value) {
      root.dataset.phase=phase=value;
      root.dataset.turn=turn;
      actions.replaceChildren();
      status.textContent='';
      hand.replaceChildren();
      message.textContent='';
    }
    function hud() {
      seats.forEach((el,i)=>{
        el.classList.toggle('active',!done&&phase!=='result'&&i===turn);
        el.querySelector('strong').textContent=scores[i];
        el.querySelectorAll('i').forEach((mark,j)=>mark.classList.toggle('lit',j<scores[i]));
        el.setAttribute('aria-label',name(i)+' · '+scores[i]+' điểm'+(turn===i?' · đang chơi':''));
      });
    }
    function reset() {
      stopTimer();task=null;
      fx.stop();
      turn=0;
      scores=[0,0];
      selected=new Set();
      done=false;
      last=null;
      finale.hidden=true;
      finale.replaceChildren();
      root.removeAttribute('data-winner');
      hands=[deal(),deal()];
      target=pick(ranks.slice(0,3));
      pile.replaceChildren();
      actors.forEach(a=>a.dataset.mood='watch');
      render(true);
    }

    function render(dealing=false) {
      const ai=!local&&turn===1;
      stage(ai?'think':'ready');
      hud();
      get('.at-target strong').textContent=target;
      if(ai) {
        message.textContent='AI đang cân nhắc…';
      } else {
        status.textContent=last?'Đối thủ úp '+last.values.length+' lá '+target+' · J thay mọi lá':'Chọn 1–3 lá · J thay mọi lá';
        hand.innerHTML=hands[turn].map((rank,i)=>
          '<button type="button" data-card="'+i+'" aria-label="Lá '+rank+'" aria-pressed="false" style="--n:'+i+
          ';--spread:'+(i-(hands[turn].length-1)/2)+'">'+cardFace(rank)+'</button>').join('');
        hand.classList.toggle('at-deal',dealing);
        if(dealing)fx.slip();
        actions.innerHTML=button('play','Úp bài')+button('challenge','Bắt nói dối',true);
        actions.firstChild.disabled=true;
        actions.lastChild.disabled=!last;
        actions.lastChild.title='Thắng +1 điểm. Thua mất ngẫu nhiên 1–2 điểm, tối thiểu còn 0.';
      }
      if(ai)schedule(aiMove,950);
    }
    function next(dealing=false) {
      selected.clear();
      fx.turn();
      if(local) {
        stage('pass');
        hud();
        status.textContent='Bài đã được che · Chuyển máy cho '+name(turn).toLowerCase();
        actions.innerHTML=button('reveal','Xem bài của tôi');
      } else render(dealing);
    }
    function finish(winner) {
      done=true;
      stage('end');
      hud();
      finale.innerHTML='<div><img class="at-poster" alt="" src="assets/atelier/'+id+'-poster.webp">'+
        '<section><small>Kết quả trận đấu</small><h2>'+name(winner)+' thắng!</h2><strong>'+scores.join(' – ')+
        '</strong>'+button('reset','Chơi lại')+'</section></div>';
      finale.hidden=false;
      finale.querySelector('button').focus({preventScroll:true});
    }
    function play(indices) {
      if(!indices.size)return;
      const source=[...indices].map(i=>hand.querySelector('[data-card="'+i+'"]')?.getBoundingClientRect());
      last={player:turn,values:[...indices].map(index=>hands[turn][index])};
      hands[turn]=hands[turn].filter((_,index)=>!indices.has(index));
      if(!hands[turn].length) hands[turn]=deal();
      stage('throw');
      hand.classList.remove('at-deal');
      message.textContent=name(turn)+' úp '+indices.size+' lá '+target;
      fx.slip();
      pile.innerHTML=last.values.map((_,i)=>
        '<div class="at-thrown" style="--index:'+i+';--fan:'+(i-(indices.size-1)/2)+'"><div class="at-flip"><div class="at-back"></div></div></div>').join('');
      [...pile.children].forEach((card,i)=>{
        const dest=card.getBoundingClientRect();
        const from=source[i]||actors[turn].getBoundingClientRect();
        card.style.setProperty('--dx',from.left+from.width/2-dest.left-dest.width/2+'px');
        card.style.setProperty('--dy',from.top+from.height*.64-dest.top-dest.height/2+'px');
        card.classList.add('in-flight');
      });
      schedule(()=>{
        fx.drop();
        schedule(()=>{turn=1-turn;next(!local)},375);
      },370+50*(indices.size-1));
    }

    function challenge() {
      const truthful=last.values.every(value=>value===target||value==='J');
      const winner=truthful?last.player:turn;
      stage('call');
      message.textContent=name(turn)+' bắt nói dối!';
      fx.doubt();
      fx.pulse();
      schedule(()=>{
        fx.pulse();
        schedule(reveal,470);
      },570);
      function reveal() {
        stage('flip');
        message.textContent='Kiểm tra hạng '+target;
        const spread=[...pile.children];
        function turnCard(i) {
          const card=spread[i];
          const rank=last.values[i];
          card.querySelector('.at-flip').insertAdjacentHTML('beforeend',cardFace(rank));
          card.classList.add('open');
          if(rank!==target && rank!=='J') card.classList.add('false-rank');
          fx.flip(i);
          if(i+1<spread.length) schedule(()=>turnCard(i+1),280);
          else schedule(verdict,620);
        }
        turnCard(0);
      }
      function verdict() {
          const loser=1-winner;
          const lost=Math.min(scores[loser],pick([1,2]));
          scores[loser]-=lost;
          scores[winner]++;
          stage('result');
          root.dataset.winner=winner;
          actors.forEach((el,i)=>el.dataset.mood=i===winner?'smile':'shock');
          message.textContent=(truthful?'Nói thật':'Lộ tẩy')+' · '+name(winner)+' +1';
          status.textContent=name(loser)+(lost?' −'+lost+' điểm':' giữ 0 điểm')+' · Mục tiêu '+target+' · J thay mọi lá';
          const won=scores[winner]>=goal;
          fx.award(local||winner===0,won);
          hud();
          schedule(()=>{
            if(won)return finish(winner);
            delete root.dataset.winner;
            actors.forEach(el=>el.dataset.mood='watch');
            last=null;
            target=pick(ranks.slice(0,3));
            hands=[deal(),deal()];
            turn=winner;
            pile.replaceChildren();
            next(true);
          },2100);
      }
    }

    function aiMove() {
      if(last&&Math.random()<.29+last.values.length*.095)return challenge();
      const honest=hands[1].map((v,i)=>v===target||v==='J'?i:-1).filter(i=>i>=0);
      const n=Math.random()<.35?2:1;
      if(honest.length&&Math.random()<.74)play(new Set(honest.slice(0,n)));
      else play(new Set(hands[1].map((_,i)=>i).slice(-n)));
    }

    root.addEventListener('click',event=>{
      const el=event.target.closest('button');
      if(!el||el.disabled||paused()||D.Pause.isMenuOpen())return;
      if(el.dataset.card!==undefined&&phase==='ready') {
        const i=Number(el.dataset.card);
        if(selected.has(i)) selected.delete(i);
        else if(selected.size<3) selected.add(i);
        else return;
        el.setAttribute('aria-pressed',String(selected.has(i)));
        const playButton=actions.firstChild;
        playButton.disabled=!selected.size;
        playButton.textContent=selected.size?'Úp '+selected.size+' lá':'Úp bài';
        fx.select();
        return;
      }
      switch(el.dataset.act) {
        case 'reset':reset();break;
        case 'reveal':render(true);break;
        case 'play':play(selected);break;
        case 'challenge':challenge();break;
      }
    });

    const topBar=document.querySelector('.topbar');
    const resize=()=>root.style.setProperty('--bar',(topBar?.offsetHeight||0)+'px');
    const observer=new ResizeObserver(resize);
    if(topBar)observer.observe(topBar);
    resize();
    reset();
    return {
      restart:reset,
      destroy(){
        dead=true;
        stopTimer();
        observer.disconnect();
        document.removeEventListener('visibilitychange',pauseChanged);
        unsubscribe();
        fx.stop();
        root.remove();
      }
    };
  }
  D.createLiarsBarGame=(container,options)=>mount(container,options);
})();
