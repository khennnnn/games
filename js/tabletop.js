(function () {
  'use strict';
  const D = window.DuoArena;
  const ranks = ['A','K','Q','J'];
  function mount(container, options, cards) {
    const local = options.mode === 'local';
    if (options.mode === 'online') { container.textContent = 'Phiên bản này hỗ trợ AI và chung máy.'; return {restart(){},destroy(){container.textContent='';}}; }
    let turn, scores, round, hands, target, last, selected, done, timer, message, busy;
    const root = document.createElement('section');
    root.className = 'flagship-table ' + (cards ? 'flagship-cards' : 'flagship-wheel');
    container.replaceChildren(root);
    function deal() { return Array.from({length: 5}, () => ranks[Math.floor(Math.random()*4)]); }
    function reset() { clearTimeout(timer); turn=0; scores=[0,0]; round=1; hands=[deal(),deal()]; target=ranks[Math.floor(Math.random()*3)]; last=null; selected=[]; done=false; busy=false; message='Lượt người chơi 1'; render(); }
    function next() { selected=[]; if(scores.some(s=>s>=5)){done=true; message='Người chơi '+(scores[0]>=5?1:2)+' chiến thắng!'; D.SFX.win();} else {turn=1-turn; round++;} render(); }
    function play(indices) { if(done||!indices.length)return; last={player:turn, values:indices.map(i=>hands[turn][i])}; hands[turn]=hands[turn].filter((_,i)=>!indices.includes(i)); if(!hands[turn].length)hands[turn]=deal(); message='Người chơi '+(turn+1)+' đã úp '+indices.length+' lá.'; D.SFX.click(); next(); }
    function challenge() { if(!last||done)return; const truth=last.values.every(v=>v===target||v==='J'); const winner=truth?last.player:turn; scores[winner]++; message='Bài lật: '+last.values.join(', ')+' · Người chơi '+(winner+1)+' +1 điểm'; last=null; target=ranks[Math.floor(Math.random()*3)]; hands=[deal(),deal()]; D.SFX.click(); next(); }
    function spin(choice) { if(done||busy)return; busy=true; const result=choice===0?null:Math.floor(Math.random()*6); const points=choice===0?1:(result<3?2:0); scores[turn]+=points; message=(result===null?'Điểm chắc chắn':'Ô '+(result+1))+' · +'+points+' điểm'; busy=false; D.SFX.click(); next(); }
    function render() {
      clearTimeout(timer);
      const ai=!local&&turn===1&&!done;
      root.innerHTML='<header><small>ARCADE PREMIUM · 2.5</small><h2>'+(cards?'Liar’s Bar — Đấu trí':'Cò quay pha lê')+'</h2><p>Vòng '+round+' · Chạm 5 điểm để thắng</p></header><div class="flagship-score"><strong>P1 · '+scores[0]+'</strong><span>VS</span><strong>P2 · '+scores[1]+'</strong></div><div class="flagship-board">'+(cards?'<div class="flagship-target">Lá mục tiêu: '+target+' · J tự do</div><div class="flagship-hand">'+(ai?'Đối thủ đang suy nghĩ…':hands[turn].map((v,i)=>'<button data-card="'+i+'" aria-pressed="'+selected.includes(i)+'">'+v+'</button>').join(''))+'</div>':'<div class="crystal-wheel" aria-hidden="true">✦</div><p>Chọn điểm chắc chắn hoặc thử vận may bằng điểm ảo.</p>')+'</div><p role="status" class="flagship-message">'+message+'</p><div class="flagship-actions">'+(done?'<button data-act="reset">Chơi lại</button>':ai?'':cards?'<button data-act="play" '+(!selected.length?'disabled':'')+'>Úp bài</button><button data-act="challenge" '+(!last?'disabled':'')+'>Bắt nói dối</button>':'<button data-act="steady">Nhận 1 điểm</button><button data-act="spin">Quay pha lê</button>')+'</div>';
      if(ai) timer=setTimeout(()=>{if(cards){if(last&&Math.random()<0.4)challenge();else play([Math.floor(Math.random()*hands[1].length)]);}else spin(Math.random()<0.5?0:1);},650);
    }
    root.onclick=e=>{const b=e.target.closest('button');if(!b||done&&b.dataset.act!=='reset'||!local&&turn===1&&!done)return;if(b.dataset.card!==undefined){const i=Number(b.dataset.card);if(selected.includes(i))selected=selected.filter(x=>x!==i);else if(selected.length<3)selected.push(i);render();return;}switch(b.dataset.act){case 'reset':reset();break;case 'play':play(selected);break;case 'challenge':challenge();break;case 'steady':spin(0);break;case 'spin':spin(1);break;}};
    reset(); return {restart:reset,destroy(){clearTimeout(timer);root.onclick=null;root.remove();}};
  }
  D.createBuckshotGame=(c,o)=>mount(c,o,false);
  D.createLiarsBarGame=(c,o)=>mount(c,o,true);
})();
