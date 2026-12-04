(() => {
  'use strict';

  // Rodada relâmpago: três jogos de 30 segundos para quem tem pouco tempo (ou pouca idade).
  // Abre por cima de qualquer ambiente, pelo Desafio, pela tela de chamada ou pelo endereço #relampago.
  // Os recordes ficam na chave 'quick' e saem junto com o "Novo visitante".

  const SECONDS = 30;
  const GAMES = {
    folha: {
      name: 'Que folha é essa?', icon: 'leaf', penalty: 2,
      intro: 'Veja a silhueta e toque no nome da planta. Depois de alguns acertos, aparece só um pedaço da folha.',
      learn: 'Botânicos reconhecem as espécies pela forma, pela margem, pelas nervuras e pelas manchas da folha.'
    },
    prensa: {
      name: 'Monte a prensa', icon: 'layers', penalty: 1,
      intro: 'Monte o pedido na ordem certa: vidro de baixo, folha, máscara e vidro de cima.',
      learn: 'A ordem importa: a máscara precisa encostar na folha, e o vidro segura as duas juntas e deixa a luz passar.'
    },
    sol: {
      name: 'Onde bate sol?', icon: 'sun', penalty: 2,
      intro: 'Olhe de que lado está o sol e toque na folha que não fica na sombra de uma árvore ou da cabana.',
      learn: 'A sombra cai do lado oposto ao sol. Para a fitotipia funcionar, a folha precisa receber luz direta.'
    }
  };

  // Como reconhecer cada folha, dito na hora do erro.
  const CLUES = {
    monstera: 'a costela-de-adão: recortes na borda e furos no meio',
    guava: 'a goiabeira: folha alongada, com nervuras laterais quase paralelas',
    pothos: 'a jiboia: forma de coração, ponta fina e manchas claras'
  };

  const shuffle = list => {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  const pick = list => list[Math.floor(Math.random() * list.length)];

  // Pontos onde há folha em cada recorte (em %), para o "pedaço da folha" nunca mostrar só o fundo
  // nem só o meio da folha, que fica todo preto na silhueta.
  function leafPoints(src) {
    return new Promise(resolve => {
      const image = new Image();
      image.onload = () => {
        const width = 50;
        const height = Math.max(1, Math.round(width * image.naturalHeight / image.naturalWidth));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext('2d', { willReadFrequently: true });
        context.drawImage(image, 0, 0, width, height);
        const data = context.getImageData(0, 0, width, height).data;
        const inside = [];
        const edge = [];
        const solid = (x, y) => x >= 0 && y >= 0 && x < width && y < height && data[(y * width + x) * 4 + 3] > 200;
        const near = (x, y, radius) => {
          for (let dy = -radius; dy <= radius; dy++) for (let dx = -radius; dx <= radius; dx++) if (!solid(x + dx, y + dy)) return true;
          return false;
        };
        for (let y = 0; y < height; y++) {
          for (let x = 0; x < width; x++) {
            if (!solid(x, y)) continue;
            const point = [100 * (x + .5) / width, 100 * (y + .5) / height];
            // Textura: folha em volta toda. Silhueta: perto da margem ou de um furo, onde a forma aparece.
            if (!near(x, y, 2)) inside.push(point);
            if (near(x, y, 5) && !near(x, y, 2)) edge.push(point);
          }
        }
        resolve({ inside, edge });
      };
      image.onerror = () => resolve({ inside: [], edge: [] });
      image.src = src;
    });
  }

  window.Quick = {
    setup({ icon, escape, store }) {
      const engine = window.Fitotipia;
      const plants = window.Botany || [];
      const masks = engine?.masks || [];
      if (plants.length < 3 || masks.length < 2) return null;

      const dialog = document.createElement('dialog');
      dialog.className = 'quick';
      dialog.setAttribute('aria-labelledby', 'quick-title');
      dialog.innerHTML = `
        <header class="quick-heading">
          <div><p class="eyebrow">${icon('challenge')} Rodada relâmpago · 30 segundos</p><h2 id="quick-title" tabindex="-1"></h2></div>
          <button type="button" class="journal-close" data-quick-close aria-label="Fechar">×</button>
        </header>
        <div class="quick-body"></div>
        <p class="quick-live" role="status" aria-live="polite"></p>`;
      document.body.append(dialog);
      const title = dialog.querySelector('#quick-title');
      const body = dialog.querySelector('.quick-body');
      const live = dialog.querySelector('.quick-live');

      const points = new Map();
      let pointsReady = null;
      const loadPoints = () => pointsReady ||= Promise.all(plants.map(async plant => points.set(plant.id, await leafPoints(plant.cut))));

      const readBest = () => {
        const saved = store.get('quick', null);
        return Object.fromEntries(Object.keys(GAMES).map(id => [id, Number.isInteger(saved?.[id]) && saved[id] > 0 ? Math.min(saved[id], 999) : 0]));
      };

      // Estado da partida
      let game = null; // id do jogo
      let score = 0;
      let left = 0; // milissegundos
      let lastTick = 0;
      let timer = 0;
      let waitTimer = 0;
      let locked = false;
      let round = null;
      let hud = null;

      function stop() {
        clearInterval(timer);
        clearTimeout(waitTimer);
        timer = 0;
        waitTimer = 0;
        locked = false;
      }

      function show(heading, markup) {
        stop();
        title.textContent = heading;
        body.innerHTML = markup;
        live.textContent = '';
      }

      function menu() {
        game = null;
        const best = readBest();
        show('Escolha um jogo', `
          <p class="quick-lede">Cada jogo dura 30 segundos. Acerte o máximo que puder. Errar custa alguns segundos.</p>
          <div class="quick-menu">
            ${Object.entries(GAMES).map(([id, item]) => `<button type="button" data-quick-game="${id}">
              <span class="quick-menu-icon" aria-hidden="true">${icon(item.icon)}</span>
              <strong>${item.name}</strong>
              <small>${best[id] ? `Recorde neste aparelho: ${best[id]}` : 'Ainda sem recorde'}</small>
            </button>`).join('')}
          </div>`);
        title.focus({ preventScroll: true });
      }

      function intro(id) {
        game = id;
        const item = GAMES[id];
        show(item.name, `
          <div class="quick-intro">
            <span class="quick-intro-icon" aria-hidden="true">${icon(item.icon)}</span>
            <p>${item.intro}</p>
            <p class="quick-rule">Errar tira ${item.penalty} ${item.penalty > 1 ? 'segundos' : 'segundo'} do relógio.</p>
            <div class="quick-actions">
              <button type="button" class="button button-primary" data-quick-start>Começar</button>
              <button type="button" class="button button-secondary" data-quick-menu>Outro jogo</button>
            </div>
          </div>`);
        if (id === 'folha') loadPoints();
        title.focus({ preventScroll: true });
      }

      async function start() {
        if (game === 'folha') await loadPoints();
        if (!dialog.open) return;
        score = 0;
        left = SECONDS * 1000;
        show(GAMES[game].name, `
          <div class="quick-hud">
            <span class="quick-clock" aria-hidden="true"><i></i></span>
            <span class="quick-time" aria-label="Tempo restante"></span>
            <span class="quick-score">Pontos: <strong>0</strong></span>
          </div>
          <div class="quick-game quick-game-${game}"></div>`);
        hud = {
          bar: body.querySelector('.quick-clock i'),
          time: body.querySelector('.quick-time'),
          score: body.querySelector('.quick-score strong'),
          area: body.querySelector('.quick-game')
        };
        draw();
        next();
        lastTick = performance.now();
        timer = setInterval(tick, 100);
      }

      function draw() {
        const seconds = Math.ceil(left / 1000);
        hud.time.textContent = `${seconds} s`;
        hud.bar.style.width = `${Math.max(0, 100 * left / (SECONDS * 1000))}%`;
        hud.bar.parentElement.classList.toggle('is-ending', left <= 5000);
        hud.score.textContent = score;
      }

      function tick() {
        const now = performance.now();
        // Com a aba escondida o relógio para, e não desconta o tempo fora da tela.
        if (document.visibilityState === 'visible') left -= Math.min(now - lastTick, 250);
        lastTick = now;
        if (left <= 0) return finish();
        draw();
      }

      function next() {
        locked = false;
        if (game === 'folha') leafRound();
        else if (game === 'prensa') pressRound();
        else sunRound();
      }

      function bump(text) {
        const mark = document.createElement('span');
        mark.className = 'quick-bump';
        mark.textContent = text;
        hud.area.append(mark);
        setTimeout(() => mark.remove(), 900);
      }

      function hit(message, wait = 450) {
        window.Sound?.play('hit');
        score++;
        draw();
        bump('+1');
        live.textContent = message;
        locked = true;
        waitTimer = setTimeout(() => { if (timer) next(); }, wait);
      }

      function miss(message, then = null, wait = 900) {
        window.Sound?.play('miss');
        left -= GAMES[game].penalty * 1000;
        bump(`−${GAMES[game].penalty} s`);
        hud.area.classList.remove('is-wrong');
        void hud.area.offsetWidth;
        hud.area.classList.add('is-wrong');
        live.textContent = message;
        if (left <= 0) return finish();
        draw();
        if (then) {
          locked = true;
          waitTimer = setTimeout(() => { if (timer) then(); }, wait);
        }
      }

      function finish() {
        const best = readBest();
        const record = score > best[game];
        if (record) store.set('quick', { ...best, [game]: score });
        if (record && score) window.Sound?.play('win');
        const id = game;
        const item = GAMES[id];
        show(item.name, `
          <div class="quick-end">
            <p class="quick-end-label">Tempo esgotado!</p>
            <p class="quick-end-score"><strong>${score}</strong> ${score === 1 ? 'ponto' : 'pontos'}</p>
            <p class="quick-end-best">${record ? (best[id] ? 'Novo recorde neste aparelho!' : 'Primeiro recorde neste aparelho!') : `Recorde neste aparelho: ${best[id]}`}</p>
            <p class="quick-learn">${item.learn}</p>
            <div class="quick-actions">
              <button type="button" class="button button-primary" data-quick-start>Jogar de novo</button>
              <button type="button" class="button button-secondary" data-quick-menu>Outro jogo</button>
              <a class="button button-secondary" href="#desafio" data-quick-close>Ir para o Desafio</a>
            </div>
          </div>`);
        game = id;
        live.textContent = `Tempo esgotado. ${score} ${score === 1 ? 'ponto' : 'pontos'}.`;
        title.focus({ preventScroll: true });
      }

      // Jogo 1: Que folha é essa? Silhueta inteira, depois um pedaço dela, depois a textura em cinza.
      let lastLeaf = '';
      function leafRound() {
        const choices = plants.filter(plant => plant.id !== lastLeaf);
        const plant = pick(choices);
        lastLeaf = plant.id;
        const stage = score < 3 ? 'whole' : score < 6 ? 'piece' : pick(['piece', 'texture']);
        const spots = points.get(plant.id)?.[stage === 'texture' ? 'inside' : 'edge'] || [];
        const [x, y] = stage === 'whole' || !spots.length ? [50, 50] : pick(spots);
        const zoom = stage === 'whole' ? .86 : stage === 'piece' ? (score < 9 ? 1.7 : 2.3) : 2.4;
        const turn = Math.round(Math.random() * 360);
        const flip = Math.random() < .5 ? -1 : 1;
        const hint = stage === 'whole' ? 'Que folha tem esta silhueta?' : stage === 'piece' ? 'Só um pedaço da silhueta. De que folha é?' : 'Nervuras e manchas de perto. De que folha é?';
        round = { answer: plant.id };
        hud.area.innerHTML = `
          <p class="quick-prompt">${hint}</p>
          <div class="quick-leaf-view" aria-hidden="true">
            <img class="quick-leaf-${stage === 'texture' ? 'texture' : 'shadow'}" src="${escape(plant.cut)}" alt="" draggable="false"
              style="--x:${x}%;--y:${y}%;--zoom:${zoom};--turn:${turn}deg;--flip:${flip}">
          </div>
          <div class="quick-options">
            ${shuffle(plants).map(item => `<button type="button" data-quick-leaf="${escape(item.id)}"><img src="${escape(item.cut)}" alt="" draggable="false"><span>${escape(item.name)}</span></button>`).join('')}
          </div>`;
      }

      function answerLeaf(button) {
        const plant = plants.find(item => item.id === round.answer);
        hud.area.querySelector(`[data-quick-leaf="${round.answer}"]`)?.classList.add('is-right');
        if (button.dataset.quickLeaf === round.answer) return hit(`Isso! ${plant.name}.`);
        button.classList.add('is-wrong-choice');
        miss(`Era ${CLUES[plant.id] || plant.name}.`, next, 1800);
      }

      // Jogo 2: Monte a prensa. O pedido sorteia uma folha e uma máscara; as peças embaralham a cada rodada.
      function pressRound() {
        const leaf = pick(plants);
        const mask = pick(masks);
        round = { leaf: leaf.id, mask: mask.id, step: 0 };
        const pieces = shuffle([
          { kind: 'glass', id: 'glass', label: 'Vidro', image: '' },
          ...plants.map(item => ({ kind: 'leaf', id: item.id, label: item.name, image: item.cut })),
          ...masks.map(item => ({ kind: 'mask', id: item.id, label: `Máscara ${item.name}`, image: item.src }))
        ]);
        hud.area.innerHTML = `
          <p class="quick-prompt">Pedido: <strong>${escape(leaf.name)}</strong> com a máscara <strong>${escape(mask.name)}</strong></p>
          <div class="quick-press" aria-label="Prensa"><span class="quick-press-empty">Prensa vazia</span></div>
          <p class="quick-step"></p>
          <div class="quick-shelf">
            ${pieces.map(piece => `<button type="button" data-quick-piece="${piece.kind}:${escape(piece.id)}">${piece.image ? `<img src="${escape(piece.image)}" alt="" draggable="false">` : '<i class="quick-glass-icon" aria-hidden="true"></i>'}<span>${escape(piece.label)}</span></button>`).join('')}
          </div>`;
        pressStep();
      }

      const pressSteps = ['Primeiro, o vidro de baixo.', 'Agora a folha do pedido.', 'Agora a máscara do pedido.', 'Feche com o vidro de cima.'];
      function pressStep() {
        hud.area.querySelector('.quick-step').textContent = `Passo ${round.step + 1} de 4 · ${pressSteps[round.step]}`;
      }

      function answerPiece(button) {
        const [kind, id] = button.dataset.quickPiece.split(':');
        const want = ['glass', 'leaf', 'mask', 'glass'][round.step];
        const right = kind === want && (kind === 'glass' || id === round[kind]);
        if (!right) {
          const why = round.step === 0 ? 'A prensa começa pelo vidro de baixo, que é a base.'
            : round.step === 1 ? (kind === 'leaf' ? 'Essa não é a folha do pedido.' : 'A folha vem logo depois do vidro de baixo.')
            : round.step === 2 ? (kind === 'mask' ? 'Essa não é a máscara do pedido.' : 'A máscara vai em cima da folha.')
            : 'Falta fechar com o vidro de cima.';
          return miss(why);
        }
        const press = hud.area.querySelector('.quick-press');
        press.querySelector('.quick-press-empty')?.remove();
        const layer = document.createElement('span');
        layer.className = `quick-layer quick-layer-${round.step === 3 ? 'top' : kind}`;
        if (kind !== 'glass') layer.innerHTML = `<img src="${escape(button.querySelector('img').getAttribute('src'))}" alt="" draggable="false">`;
        press.append(layer);
        round.step++;
        if (round.step < 4) {
          pressStep();
          live.textContent = pressSteps[round.step];
          return;
        }
        press.classList.add('is-done');
        hud.area.querySelector('.quick-step').textContent = 'Prensa pronta! Próximo pedido…';
        hit('Prensa pronta!', 650);
      }

      // Jogo 3: Onde bate sol? Grade vista de cima, com árvores e a cabana. A sombra só aparece depois da resposta.
      const COLS = 6;
      const ROWS = 4;
      const CELL = 100;
      const PAD = 60;
      const DIRS = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
      const key = (x, y) => `${x},${y}`;

      function sunLayout() {
        for (let attempt = 0; attempt < 60; attempt++) {
          const [sx, sy] = pick(DIRS);
          const cells = shuffle(Array.from({ length: COLS * ROWS }, (_, i) => [i % COLS, Math.floor(i / COLS)]));
          const blockers = cells.slice(0, 3 + Math.floor(Math.random() * 2)).map(([x, y], index) => ({ x, y, kind: index === 0 && Math.random() < .5 ? 'cabin' : 'tree' }));
          const taken = new Set(blockers.map(item => key(item.x, item.y)));
          const shade = new Set();
          for (const item of blockers) {
            for (let k = 1; k <= 2; k++) {
              const x = item.x - sx * k;
              const y = item.y - sy * k;
              if (x >= 0 && y >= 0 && x < COLS && y < ROWS && !taken.has(key(x, y))) shade.add(key(x, y));
            }
          }
          const free = cells.filter(([x, y]) => !taken.has(key(x, y)));
          const near = ([x, y]) => blockers.some(item => Math.max(Math.abs(item.x - x), Math.abs(item.y - y)) <= 1);
          const shaded = free.filter(([x, y]) => shade.has(key(x, y)));
          // A folha ao sol fica perto de uma árvore (do lado do sol), para a escolha não ser óbvia.
          const sunny = free.filter(([x, y]) => !shade.has(key(x, y)) && near([x, y]));
          const wrong = score < 4 ? 1 : 2;
          if (shaded.length < wrong || !sunny.length) continue;
          const options = shuffle([{ cell: pick(sunny), sun: true }, ...shuffle(shaded).slice(0, wrong).map(cell => ({ cell, sun: false }))]);
          return { sx, sy, blockers, shade, options };
        }
        return null;
      }

      const tree = (x, y) => `<g class="quick-tree"><ellipse cx="${x}" cy="${y + 30}" rx="10" ry="5" fill="#00000022"/><rect x="${x - 6}" y="${y + 6}" width="12" height="26" rx="3" fill="#7a5231"/><circle cx="${x}" cy="${y - 6}" r="30" fill="#3f7d4a"/><circle cx="${x - 11}" cy="${y - 14}" r="13" fill="#5c9a5b"/><circle cx="${x + 12}" cy="${y - 2}" r="11" fill="#336b3e"/></g>`;
      const cabin = (x, y) => `<g class="quick-cabin"><rect x="${x - 32}" y="${y - 8}" width="64" height="40" fill="#b9814d"/><path d="M${x - 40} ${y - 6} L${x} ${y - 38} L${x + 40} ${y - 6} Z" fill="#8b4a33"/><rect x="${x - 9}" y="${y + 10}" width="18" height="22" fill="#5b3522"/></g>`;
      const sunMark = (x, y) => `<g class="quick-sun"><circle cx="${x}" cy="${y}" r="24" fill="#ffd34f"/>${Array.from({ length: 8 }, (_, i) => {
        const a = i * Math.PI / 4;
        return `<path d="M${x + Math.cos(a) * 31} ${y + Math.sin(a) * 31}L${x + Math.cos(a) * 42} ${y + Math.sin(a) * 42}" stroke="#f0a92a" stroke-width="6" stroke-linecap="round"/>`;
      }).join('')}</g>`;

      function sunRound() {
        const layout = sunLayout();
        if (!layout) return sunRound();
        round = layout;
        const width = COLS * CELL + PAD * 2;
        const height = ROWS * CELL + PAD * 2;
        const center = ([x, y]) => [PAD + x * CELL + CELL / 2, PAD + y * CELL + CELL / 2];
        const sx = width / 2 + layout.sx * (width / 2 - 30);
        const sy = height / 2 + layout.sy * (height / 2 - 30);
        const side = { '-1,-1': 'no canto de cima, à esquerda', '0,-1': 'em cima', '1,-1': 'no canto de cima, à direita', '-1,0': 'à esquerda', '1,0': 'à direita', '-1,1': 'no canto de baixo, à esquerda', '0,1': 'embaixo', '1,1': 'no canto de baixo, à direita' }[key(layout.sx, layout.sy)];
        const letters = ['A', 'B', 'C'];
        hud.area.innerHTML = `
          <p class="quick-prompt">O sol está ${side}. Qual folha pega sol?</p>
          <div class="quick-field">
            <svg viewBox="0 0 ${width} ${height}" aria-hidden="true">
              <rect x="0" y="0" width="${width}" height="${height}" rx="18" fill="#cfe3a4"/>
              <rect x="${PAD}" y="${PAD}" width="${COLS * CELL}" height="${ROWS * CELL}" fill="#a9cf7c"/>
              ${Array.from({ length: COLS * ROWS }, (_, i) => (i % COLS + Math.floor(i / COLS)) % 2 ? `<rect x="${PAD + (i % COLS) * CELL}" y="${PAD + Math.floor(i / COLS) * CELL}" width="${CELL}" height="${CELL}" fill="#a2c875"/>` : '').join('')}
              <g class="quick-shade">${[...layout.shade].map(cell => {
                const [x, y] = cell.split(',').map(Number);
                return `<rect x="${PAD + x * CELL}" y="${PAD + y * CELL}" width="${CELL}" height="${CELL}" fill="#203a2c" opacity=".42"/>`;
              }).join('')}</g>
              ${layout.blockers.map(item => (item.kind === 'cabin' ? cabin : tree)(...center([item.x, item.y]))).join('')}
              ${sunMark(sx, sy)}
            </svg>
            ${layout.options.map((option, index) => {
              const [cx, cy] = center(option.cell);
              return `<button type="button" class="quick-spot" data-quick-spot="${index}" style="left:${100 * cx / width}%;top:${100 * cy / height}%" aria-label="Folha ${letters[index]}"><img src="${escape(plants[index % plants.length].cut)}" alt="" draggable="false"><b>${letters[index]}</b></button>`;
            }).join('')}
          </div>`;
      }

      function answerSpot(button) {
        const option = round.options[Number(button.dataset.quickSpot)];
        const field = hud.area.querySelector('.quick-field');
        field.classList.add('is-revealed');
        const right = hud.area.querySelector(`[data-quick-spot="${round.options.findIndex(item => item.sun)}"]`);
        right?.classList.add('is-right');
        if (option.sun) return hit('Isso! Essa folha está fora da sombra.', 1000);
        button.classList.add('is-wrong-choice');
        miss('Essa folha ficou na sombra. A sombra cai do lado oposto ao sol.', next, 1600);
      }

      dialog.addEventListener('click', event => {
        const target = event.target;
        if (target.closest('[data-quick-close]')) {
          if (target.closest('a[data-quick-close]')) dialog.close();
          else { event.preventDefault(); dialog.close(); }
          return;
        }
        const choice = target.closest('[data-quick-game]');
        if (choice) return intro(choice.dataset.quickGame);
        if (target.closest('[data-quick-start]')) return start();
        if (target.closest('[data-quick-menu]')) return menu();
        if (locked || !timer) return;
        const leaf = target.closest('[data-quick-leaf]');
        if (leaf) return answerLeaf(leaf);
        const piece = target.closest('[data-quick-piece]');
        if (piece) return answerPiece(piece);
        const spot = target.closest('[data-quick-spot]');
        if (spot) return answerSpot(spot);
      });
      dialog.addEventListener('close', () => {
        // O evento chega depois do fechamento; se a janela já foi reaberta, não apaga a partida nova.
        if (dialog.open) return;
        stop();
        body.innerHTML = '';
      });

      return function open(id) {
        if (!dialog.open) dialog.showModal();
        if (GAMES[id]) intro(id);
        else menu();
      };
    }
  };
})();
