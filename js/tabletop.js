(function () {
  'use strict';

  const D = window.DuoArena;
  const ranks = ['A', 'K', 'Q', 'J'];
  const goal = 5;
  const wheelValues = [2, 2, 2, 0, 0, 0];
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const deal = () => Array.from({ length: 5 }, () => pick(ranks));

  function mount(container, options, cards) {
    const local = options.mode === 'local';
    const name = seat => seat === 1 && !local ? 'AI' : 'Người chơi ' + (seat + 1);
    const title = cards ? 'Liar’s Bar — Đấu trí' : 'Cò quay pha lê';
    const root = document.createElement('section');
    root.className = 'flagship-table ' + (cards ? 'flagship-cards' : 'flagship-wheel');
    root.innerHTML = '<header><h2>' + title + '</h2><p>Ai đạt ' + goal + ' điểm trước sẽ thắng.</p></header>' +
      '<div class="flagship-score"><strong></strong><strong></strong></div>' +
      '<div class="flagship-board">' +
        (cards ? '<p class="flagship-target"></p><div class="flagship-hand"></div>' :
          '<div class="crystal-wheel-frame" aria-hidden="true"><div class="crystal-wheel">' +
            wheelValues.map((value, index) =>
              '<span style="--sector:' + (index * 60 + 30) + 'deg">' + value + '</span>').join('') +
          '</div></div><p>Nhận 1 điểm chắc chắn hoặc quay để nhận 0 hay 2 điểm.</p>') +
      '</div><p role="status" class="flagship-message"></p><div class="flagship-actions"></div>';
    container.replaceChildren(root);

    const scoreLabels = root.querySelectorAll('.flagship-score strong');
    const message = root.querySelector('.flagship-message');
    const actions = root.querySelector('.flagship-actions');
    const hand = root.querySelector('.flagship-hand');
    const targetLabel = root.querySelector('.flagship-target');
    const wheel = root.querySelector('.crystal-wheel');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let turn, scores, hands, target, last, selected, done, handoff, result, angle;
    let timer, task, remaining, deadline;

    function stopTimer() {
      clearTimeout(timer);
      timer = null;
    }

    function runTimer() {
      if (D.Pause.isPaused() || !task || timer !== null) return;
      deadline = performance.now() + remaining;
      timer = setTimeout(() => {
        timer = null;
        const complete = task;
        task = null;
        complete();
      }, remaining);
    }

    function schedule(fn, delay) {
      task = fn;
      remaining = delay;
      runTimer();
    }

    const unsubscribe = D.Pause.onChange(() => {
      if (D.Pause.isPaused() && timer !== null) {
        remaining = Math.max(0, deadline - performance.now());
        stopTimer();
      } else {
        runTimer();
      }
    });

    function reset() {
      stopTimer();
      task = null;
      turn = 0;
      scores = [0, 0];
      hands = cards ? [deal(), deal()] : null;
      target = cards ? pick(ranks.slice(0, 3)) : null;
      last = null;
      selected = new Set();
      done = false;
      handoff = false;
      result = '';
      angle = 0;
      if (wheel) {
        wheel.classList.remove('is-spinning');
        wheel.style.transform = '';
      }
      render();
    }

    function next(winner) {
      selected.clear();
      if (winner !== undefined && scores[winner] >= goal) {
        done = true;
        result += ' · ' + name(winner) + ' thắng!';
        D.SFX.win();
      } else {
        turn = 1 - turn;
        handoff = cards && local;
      }
      render(true);
    }

    function play(indices) {
      if (!indices.size) return;
      last = { player: turn, values: [...indices].map(index => hands[turn][index]) };
      hands[turn] = hands[turn].filter((_, index) => !indices.has(index));
      if (!hands[turn].length) hands[turn] = deal();
      result = name(turn) + ' đã úp ' + indices.size + ' lá.';
      D.SFX.click();
      next();
    }

    function challenge() {
      const truthful = last.values.every(value => value === target || value === 'J');
      const winner = truthful ? last.player : turn;
      scores[winner]++;
      result = 'Bài lật ' + last.values.join(', ') + ' · ' + name(winner) + ' +1 điểm';
      last = null;
      target = pick(ranks.slice(0, 3));
      hands = [deal(), deal()];
      D.SFX.click();
      next(winner);
    }

    function score(points, label) {
      scores[turn] += points;
      result = name(turn) + ' · ' + label + ' · +' + points + ' điểm';
      next(turn);
    }

    function spin() {
      const sector = Math.floor(Math.random() * wheelValues.length);
      const animate = !motion.matches && !D.Perf.lowFx;
      const destination = (360 - (sector * 60 + 30)) % 360;
      angle += (destination - angle % 360 + 360) % 360 + (animate ? 720 : 0);
      wheel.classList.toggle('is-spinning', animate);
      wheel.style.transform = 'rotate(' + angle + 'deg)';
      D.SFX.click();
      if (!animate) {
        score(wheelValues[sector], 'Ô ' + (sector + 1));
        return;
      }
      result = 'Vòng quay đang chạy…';
      schedule(() => score(wheelValues[sector], 'Ô ' + (sector + 1)), 520);
      render();
    }

    function aiMove() {
      if (!cards) {
        if (Math.random() < 0.5) spin();
        else score(1, 'Điểm chắc chắn');
        return;
      }
      if (last && Math.random() < 0.4) challenge();
      else {
        const honest = hands[1].map((value, index) => value === target || value === 'J' ? index : -1)
          .filter(index => index >= 0);
        const index = honest.length && Math.random() < 0.75 ? pick(honest) : Math.floor(Math.random() * hands[1].length);
        play(new Set([index]));
      }
    }

    function render(moveFocus) {
      const ai = !local && turn === 1 && !done;
      const spinning = !cards && wheel.classList.contains('is-spinning') && !!task;
      scoreLabels.forEach((label, seat) => {
        label.textContent = name(seat) + ' · ' + scores[seat];
        label.classList.toggle('is-active', !done && seat === turn);
      });
      message.textContent = [result, done ? '' : ai ? (spinning ? '' : 'AI đang suy nghĩ…') : 'Lượt ' + name(turn).toLowerCase()]
        .filter(Boolean).join(' · ');
      if (cards) {
        targetLabel.textContent = 'Lá mục tiêu ' + target + ' · J thay được mọi lá';
        hand.innerHTML = done || ai || handoff
          ? (handoff ? 'Bài đã được che. Hãy chuyển máy cho người chơi tiếp theo.' : '')
          : hands[turn].map((value, index) =>
            '<button type="button" data-card="' + index + '" aria-label="Lá ' + value + '" aria-pressed="false">' +
            '<span>' + value + '</span><span aria-hidden="true">♦</span></button>').join('');
      }
      actions.innerHTML = done ? '<button type="button" data-act="reset">Chơi lại</button>'
        : spinning || ai ? ''
          : handoff ? '<button type="button" data-act="reveal">Xem bài của tôi</button>'
            : cards ? '<button type="button" data-act="play" disabled>Úp bài</button>' +
              '<button type="button" data-act="challenge"' + (last ? '' : ' disabled') + '>Bắt nói dối</button>'
              : '<button type="button" data-act="steady">Nhận 1 điểm</button>' +
                '<button type="button" data-act="spin">Quay pha lê</button>';
      if (moveFocus) (root.querySelector('button:not(:disabled)') || root).focus({ preventScroll: true });
      if (ai && !task) schedule(aiMove, 650);
    }

    root.tabIndex = -1;
    root.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button || D.Pause.isMenuOpen()) return;
      if (button.dataset.card !== undefined) {
        const index = Number(button.dataset.card);
        if (selected.has(index)) selected.delete(index);
        else if (selected.size < 3) selected.add(index);
        button.setAttribute('aria-pressed', String(selected.has(index)));
        actions.querySelector('[data-act="play"]').disabled = !selected.size;
        return;
      }
      switch (button.dataset.act) {
        case 'reset': reset(); break;
        case 'reveal': handoff = false; render(true); break;
        case 'play': play(selected); break;
        case 'challenge': challenge(); break;
        case 'steady': D.SFX.click(); score(1, 'Điểm chắc chắn'); break;
        case 'spin': spin(); break;
      }
    });

    reset();
    return {
      restart: reset,
      destroy() {
        stopTimer();
        task = null;
        unsubscribe();
        root.remove();
      }
    };
  }

  D.createBuckshotGame = (container, options) => mount(container, options, false);
  D.createLiarsBarGame = (container, options) => mount(container, options, true);
})();
