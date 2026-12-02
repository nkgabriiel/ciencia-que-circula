(() => {
  'use strict';

  // "Sua marca na folha": o visitante desenha com o dedo (ou escreve), e o desenho vira a máscara
  // do ensaio. Abre por cima de qualquer ambiente, pelo endereço #marca. Nada sai do aparelho.

  const EXPOSURE = { light: 92, duration: 86, x: 50, y: 50 };
  const BRUSH = 17; // espessura do traço, na escala da folha (720 × 464)
  const MIN_COVER = 220; // pixels de folha protegidos para o desenho aparecer
  const EXPOSE_MS = 1300;
  // Onde o texto cabe em cada folha: centro, inclinação (graus), largura e tamanho máximo da letra.
  const TEXT_SPOT = {
    pothos: { x: 360, y: 232, turn: 0, width: 374, size: 130 },
    guava: { x: 348, y: 228, turn: -68, width: 345, size: 90 },
    monstera: { x: 410, y: 164, turn: -20, width: 225, size: 58 }
  };

  window.Marca = {
    setup({ icon, escape, store, openJournal, storageHint, notify }) {
      const engine = window.Fitotipia;
      const plants = engine?.plants() || [];
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
      const dialog = document.createElement('dialog');
      dialog.className = 'mark';
      dialog.setAttribute('aria-labelledby', 'mark-title');
      dialog.innerHTML = `
        <header class="mark-heading">
          <div><p class="eyebrow">Fitotipia com o seu desenho</p><h2 id="mark-title" tabindex="-1"></h2></div>
          <button type="button" class="journal-close" data-mark-close aria-label="Fechar">×</button>
        </header>
        <p class="mark-lede" id="mark-lede" role="status"></p>
        <div class="mark-stage">
          <img class="mark-leaf" alt="" width="${engine?.size.width}" height="${engine?.size.height}" draggable="false">
          <canvas class="mark-canvas" width="${engine?.size.width}" height="${engine?.size.height}" role="img" aria-label="Área de desenho sobre a folha. Pelo teclado, use o campo de texto."></canvas>
          <img class="mark-print" alt="" width="${engine?.size.width}" height="${engine?.size.height}" draggable="false" hidden>
          <span class="mark-beam" aria-hidden="true"></span>
        </div>
        <div class="mark-tools" data-mark-drawing>
          <div class="mark-leaves" role="group" aria-label="Escolha a folha">
            ${plants.map(plant => `<button type="button" data-mark-leaf="${escape(plant.id)}" aria-pressed="false"><img src="${escape(plant.cut || plant.photo)}" alt="" draggable="false"><span>${escape(plant.name)}</span></button>`).join('')}
          </div>
          <label class="mark-text">Ou escreva <input type="text" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="até 12 letras"></label>
          <div class="mark-actions">
            <button type="button" class="button button-secondary" data-mark-undo>${icon('reset')} Desfazer</button>
            <button type="button" class="button button-secondary" data-mark-clear>Limpar</button>
            <button type="button" class="button button-primary" data-mark-expose>${icon('sun')} Expor à luz</button>
          </div>
        </div>
        <div class="mark-tools" data-mark-result hidden>
          <div class="mark-actions">
            <button type="button" class="button button-primary" data-mark-again>${icon('reset')} Fazer outra</button>
            <button type="button" class="button button-secondary" data-mark-download>${icon('download')} Baixar imagem</button>
            <button type="button" class="button button-secondary" data-mark-journal>${icon('book')} Ver no caderno</button>
          </div>
          <p class="mark-credit"></p>
        </div>`;
      document.body.append(dialog);

      const find = selector => dialog.querySelector(selector);
      const title = find('#mark-title');
      const lede = find('.mark-lede');
      const frame = find('.mark-stage');
      const canvas = find('.mark-canvas');
      const ctx = canvas.getContext('2d');
      const input = find('.mark-text input');
      const exposeButton = find('[data-mark-expose]');
      let leaf = plants[0]?.id;
      let strokes = [];
      let pointer = null;
      let card = '';
      let turn = 0; // invalida uma revelação em andamento quando a janela fecha

      function paint() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = ctx.strokeStyle = '#16211b';
        ctx.lineCap = ctx.lineJoin = 'round';
        ctx.lineWidth = BRUSH;
        for (const points of strokes) {
          ctx.beginPath();
          ctx.moveTo(points[0][0], points[0][1]);
          // Um toque sem arrastar também deixa um ponto.
          if (points.length === 1) ctx.lineTo(points[0][0] + .01, points[0][1]);
          for (let i = 1; i < points.length; i++) {
            const [x, y] = points[i];
            const [px, py] = points[i - 1];
            ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
          }
          const last = points.at(-1);
          ctx.lineTo(last[0], last[1]);
          ctx.stroke();
        }
        const words = input.value.trim();
        if (words) {
          const spot = TEXT_SPOT[leaf] || TEXT_SPOT.pothos;
          const font = size => `700 ${size}px "Space Grotesk", system-ui, sans-serif`;
          ctx.font = font(100);
          ctx.font = font(Math.min(spot.size, 100 * spot.width / ctx.measureText(words).width));
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.save();
          ctx.translate(spot.x, spot.y);
          ctx.rotate(spot.turn * Math.PI / 180);
          ctx.fillText(words, 0, 0);
          ctx.restore();
        }
        const empty = !strokes.length && !words;
        exposeButton.disabled = empty;
        find('[data-mark-clear]').disabled = empty;
        find('[data-mark-undo]').disabled = !strokes.length;
      }

      async function chooseLeaf(id) {
        leaf = id;
        paint();
        dialog.querySelectorAll('[data-mark-leaf]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.markLeaf === id)));
        try {
          // Com luz zero o motor devolve a folha original, no mesmo enquadramento da impressão.
          const src = await engine.print({ leaf: id, light: 0, duration: 0 });
          if (leaf === id) find('.mark-leaf').src = src;
        } catch {
          lede.textContent = 'Não foi possível carregar esta folha. Escolha outra.';
        }
      }

      function showDrawing() {
        turn++;
        card = '';
        frame.classList.remove('is-exposing', 'is-revealed');
        frame.removeAttribute('aria-busy');
        find('.mark-print').hidden = true;
        find('.mark-print').removeAttribute('src');
        find('[data-mark-drawing]').hidden = false;
        find('[data-mark-drawing]').inert = false;
        find('[data-mark-result]').hidden = true;
        title.textContent = 'Desenhe na folha';
        lede.textContent = 'Use o dedo ou o mouse. Seu desenho é a máscara: ele protege a folha da luz.';
      }

      function clear() {
        strokes = [];
        pointer = null;
        input.value = '';
        paint();
      }

      async function expose() {
        if (exposeButton.disabled || frame.hasAttribute('aria-busy')) return;
        const mine = ++turn;
        // O evento close pode atrasar: conferir a janela evita gravar depois da troca de visitante.
        const stale = () => mine !== turn || !dialog.open;
        const tools = find('[data-mark-drawing]');
        pointer = null;
        frame.setAttribute('aria-busy', 'true');
        tools.inert = true;
        try {
          const result = await engine.custom({ ...EXPOSURE, leaf }, canvas);
          if (stale()) return;
          if (result.covered < MIN_COVER) {
            showDrawing();
            lede.textContent = 'O desenho ficou fora da folha. Desenhe por cima dela e exponha de novo.';
            return;
          }
          lede.textContent = 'Expondo à luz…';
          if (!reduced.matches) {
            frame.classList.add('is-exposing');
            await new Promise(resolve => setTimeout(resolve, EXPOSE_MS));
            if (stale()) return;
          }
          const plant = plants.find(item => item.id === leaf);
          const print = find('.mark-print');
          print.src = result.src;
          print.alt = `Folha de ${plant.name} clareada pela luz. O seu desenho continua na cor original da folha.`;
          print.hidden = false;
          card = result.card;
          frame.classList.remove('is-exposing');
          frame.classList.add('is-revealed');
          frame.removeAttribute('aria-busy');
          tools.hidden = true;
          find('[data-mark-result]').hidden = false;
          find('.mark-credit').innerHTML = `Simulação didática · ${engine.credit(leaf, escape)}`;
          title.textContent = 'A luz revelou a sua marca!';
          lede.textContent = 'Onde você desenhou, a luz não chegou e a folha guardou a cor. O resto desbotou. Fotografe a tela para levar com você.';
          title.focus({ preventScroll: true });
          if (!store.set('mark', { id: String(Date.now()), leaf, image: card })) notify(storageHint);
        } catch {
          if (stale()) return;
          showDrawing();
          lede.textContent = 'Não foi possível revelar agora. Tente de novo.';
        }
      }

      function at(event) {
        const box = canvas.getBoundingClientRect();
        return [(event.clientX - box.left) * canvas.width / box.width, (event.clientY - box.top) * canvas.height / box.height];
      }
      canvas.addEventListener('pointerdown', event => {
        if (event.button !== 0 || pointer !== null || frame.hasAttribute('aria-busy') || card) return;
        event.preventDefault();
        input.blur();
        pointer = event.pointerId;
        canvas.setPointerCapture?.(pointer);
        strokes.push([at(event)]);
        paint();
      });
      canvas.addEventListener('pointermove', event => {
        if (event.pointerId !== pointer) return;
        const moves = event.getCoalescedEvents?.() || [];
        strokes.at(-1).push(...(moves.length ? moves : [event]).map(at));
        paint();
      });
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        canvas.addEventListener(type, event => { if (event.pointerId === pointer) pointer = null; });
      }

      input.addEventListener('input', paint);
      input.addEventListener('keydown', event => {
        if (event.key !== 'Enter') return;
        event.preventDefault();
        input.blur();
        expose();
      });
      dialog.querySelectorAll('[data-mark-leaf]').forEach(button => button.addEventListener('click', () => chooseLeaf(button.dataset.markLeaf)));
      find('[data-mark-undo]').addEventListener('click', () => { strokes.pop(); paint(); });
      find('[data-mark-clear]').addEventListener('click', clear);
      exposeButton.addEventListener('click', expose);
      find('[data-mark-again]').addEventListener('click', () => {
        clear();
        showDrawing();
        title.focus({ preventScroll: true });
      });
      find('[data-mark-download]').addEventListener('click', () => {
        const anchor = document.createElement('a');
        anchor.href = card;
        anchor.download = 'minha-marca-na-folha.jpg';
        anchor.click();
      });
      find('[data-mark-journal]').addEventListener('click', () => {
        dialog.close();
        openJournal();
      });
      find('[data-mark-close]').addEventListener('click', () => dialog.close());
      // Ao fechar, nada do desenho fica para a próxima pessoa.
      dialog.addEventListener('close', () => {
        if (dialog.open) return; // já reabriu, e abrir também limpa
        clear();
        showDrawing();
      });

      // Prepara a primeira folha com calma, para ela já estar pronta quando alguém abrir.
      if (plants.length) setTimeout(() => engine.print({ leaf: 'pothos', light: 0, duration: 0 }).catch(() => {}), 1500);

      return function open() {
        if (!plants.length || dialog.open) return;
        clear();
        showDrawing();
        chooseLeaf(plants.some(plant => plant.id === 'pothos') ? 'pothos' : plants[0].id);
        dialog.showModal();
        title.focus({ preventScroll: true });
        // O texto usa a fonte do site, que pode ainda não ter sido carregada.
        document.fonts?.load('700 100px "Space Grotesk"').then(() => { if (dialog.open && !card) paint(); }, () => {});
      };
    }
  };
})();
