(() => {
  'use strict';

  // "Sua marca na folha": o visitante desenha com o dedo (ou escreve), e o desenho vira a máscara
  // do ensaio. Abre por cima de qualquer ambiente, pelo endereço #marca. Nada vai para um servidor.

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

  // "Levar no celular": a folha, o texto e os traços simplificados viajam no próprio endereço
  // (#marca=…), e o celular refaz a impressão. Essa parte do endereço não vai ao servidor.
  const LEAVES = ['pothos', 'guava', 'monstera']; // a ordem faz parte do código: não mudar
  const FORMAT = 1;
  const GRID = 255 / 720; // cada ponto ocupa 2 bytes
  // Do traço mais fiel ao mais simples, até caber num código fácil de ler. [tolerância, versão máxima]
  const DETAIL = [[1.2, 18], [2, 18], [3, 18], [4.5, 20], [7, 22], [10, 25]];
  const SIMPLER = 4; // a partir desta tolerância, avisa que o desenho ficou mais simples

  // Ramer–Douglas–Peucker: descarta pontos que quase não mudam a linha.
  function simplify(points, tolerance) {
    const keep = new Set([0, points.length - 1]);
    const pending = [[0, points.length - 1]];
    while (pending.length) {
      const [from, to] = pending.pop();
      const [ax, ay] = points[from];
      const dx = points[to][0] - ax;
      const dy = points[to][1] - ay;
      const length2 = dx * dx + dy * dy;
      let farthest = 0;
      let index = -1;
      for (let i = from + 1; i < to; i++) {
        const px = points[i][0] - ax;
        const py = points[i][1] - ay;
        const along = length2 ? Math.min(1, Math.max(0, (px * dx + py * dy) / length2)) : 0;
        const distance = Math.hypot(px - along * dx, py - along * dy);
        if (distance > farthest) { farthest = distance; index = i; }
      }
      if (farthest > tolerance) {
        keep.add(index);
        pending.push([from, index], [index, to]);
      }
    }
    return [...keep].sort((a, b) => a - b).map(index => points[index]);
  }

  function encode({ leaf, words, strokes }, tolerance) {
    const text = new TextEncoder().encode(words);
    const bytes = [FORMAT, LEAVES.indexOf(leaf), text.length, ...text];
    const cell = value => Math.min(255, Math.max(0, Math.round(value * GRID)));
    for (const stroke of strokes) {
      const points = simplify(stroke, tolerance).map(([x, y]) => [cell(x), cell(y)])
        .filter(([x, y], i, all) => !i || x !== all[i - 1][0] || y !== all[i - 1][1]);
      // Traço longo vira pedaços de até 255 pontos, emendados no ponto em comum.
      for (let start = 0; start === 0 || start < points.length - 1; start += 254) {
        const part = points.slice(start, start + 255);
        bytes.push(part.length, ...part.flat());
      }
    }
    return btoa(bytes.map(byte => String.fromCharCode(byte)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  // O conteúdo vem de fora (qualquer um pode montar um link): cada campo é conferido.
  function decode(code) {
    try {
      if (!/^[\w-]{4,3000}$/.test(code)) return null;
      const bytes = Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), char => char.charCodeAt(0));
      const leaf = LEAVES[bytes[1]];
      if (bytes[0] !== FORMAT || !leaf || 3 + bytes[2] > bytes.length) return null;
      const words = new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(3, 3 + bytes[2])).replace(/[\u0000-\u001f]/g, '').trim().slice(0, 12);
      const strokes = [];
      for (let at = 3 + bytes[2]; at < bytes.length;) {
        const count = bytes[at++];
        if (!count || at + count * 2 > bytes.length) return null;
        strokes.push(Array.from({ length: count }, (_, i) => [bytes[at + i * 2] / GRID, bytes[at + i * 2 + 1] / GRID]));
        at += count * 2;
      }
      return words || strokes.length ? { leaf, words, strokes } : null;
    } catch {
      return null;
    }
  }

  function pack(drawing) {
    for (const [tolerance, version] of DETAIL) {
      const url = `${window.Takeaway.base}#marca=${encode(drawing, tolerance)}`;
      if (window.QR.plan(url, version)) return { url, version, simpler: tolerance > SIMPLER };
    }
    return null;
  }

  window.Marca = {
    encode,
    decode,
    pack,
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
            <button type="button" class="button button-primary" data-mark-take aria-haspopup="dialog">${icon('image')} Levar no celular</button>
            <button type="button" class="button" data-mark-save>${icon('download')} Salvar imagem</button>
            <button type="button" class="button button-secondary" data-mark-share>${icon('upload')} Compartilhar</button>
            <button type="button" class="button button-secondary" data-mark-again>${icon('reset')} Fazer outra</button>
            <button type="button" class="button button-secondary" data-mark-journal>${icon('book')} Ver no caderno</button>
          </div>
          <p class="mark-credit"></p>
        </div>`;
      const outbox = document.createElement('dialog');
      outbox.className = 'takeaway';
      outbox.setAttribute('aria-labelledby', 'mark-take-title');
      outbox.innerHTML = `
        <h2 id="mark-take-title">Leve a sua marca</h2>
        <p>Aponte a câmera do celular para o código e abra o link. O celular precisa de internet.</p>
        <div class="takeaway-code"></div>
        <p class="takeaway-warning"></p>
        <p class="takeaway-privacy">O desenho vai dentro do código. Nada é enviado a um servidor nosso, e quem fotografar o código também recebe o desenho.</p>
        <button type="button" class="button button-secondary" autofocus>Fechar</button>`;
      document.body.append(dialog, outbox);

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
      let received = false; // desenho que chegou por QR code
      const kiosk = new URLSearchParams(location.search).has('estande');
      const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
      const handheld = window.matchMedia('(max-width: 600px), (pointer: coarse) and (max-height: 520px)');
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
          // Os traços recebidos têm poucos pontos: uma curva entre eles arredondaria as quinas.
          for (let i = 1; received && i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
          for (let i = 1; !received && i < points.length; i++) {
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

      // No aparelho do estande, o destaque é o QR code. No celular da pessoa, salvar a imagem.
      function showResult() {
        const phone = received || (handheld.matches && !kiosk);
        const save = find('[data-mark-save]');
        find('[data-mark-take]').hidden = phone;
        save.hidden = kiosk;
        save.classList.toggle('button-primary', phone);
        save.classList.toggle('button-secondary', !phone);
        find('[data-mark-share]').hidden = !phone || apple || !canShare();
        find('[data-mark-result]').hidden = false;
        title.textContent = received ? 'Sua marca chegou!' : 'A luz revelou a sua marca!';
        lede.textContent = 'Onde você desenhou, a luz não chegou e a folha guardou a cor. O resto desbotou.'
          + (phone ? ' Salve a imagem para ficar com ela.' : ' Leve a imagem no celular ou fotografe a tela.');
      }

      function cardFile() {
        const bytes = Uint8Array.from(atob(card.split(',')[1]), char => char.charCodeAt(0));
        return new File([bytes], 'minha-marca-na-folha.jpg', { type: 'image/jpeg' });
      }
      function canShare() {
        try {
          return Boolean(navigator.canShare?.({ files: [cardFile()] }));
        } catch {
          return false;
        }
      }
      const share = () => navigator.share({ files: [cardFile()] });
      function download() {
        const anchor = document.createElement('a');
        anchor.href = URL.createObjectURL(cardFile());
        anchor.download = 'minha-marca-na-folha.jpg';
        anchor.click();
        setTimeout(() => URL.revokeObjectURL(anchor.href), 60000);
      }

      function clear() {
        received = false;
        outbox.querySelector('.takeaway-code').replaceChildren();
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
          if (result.covered < MIN_COVER && !received) {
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
          find('.mark-credit').innerHTML = `Simulação didática · ${engine.credit(leaf, escape)}`;
          showResult();
          title.focus({ preventScroll: true });
          // Um link recebido não substitui a marca que a pessoa já tem neste aparelho.
          if (received && store.get('mark', null)) return;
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
      // No iPhone, a folha de compartilhamento é o caminho que leva às Fotos.
      find('[data-mark-save]').addEventListener('click', () => {
        if (apple && canShare()) share().catch(error => { if (error.name !== 'AbortError') download(); });
        else download();
      });
      find('[data-mark-share]').addEventListener('click', () => {
        share().catch(error => { if (error.name !== 'AbortError') download(); });
      });
      find('[data-mark-take]').addEventListener('click', () => {
        const link = pack({ leaf, words: input.value.trim(), strokes });
        outbox.querySelector('.takeaway-code').innerHTML = link
          ? window.QR.svg(link.url, link.version).replace('com o seu caderno', 'com o seu desenho')
          : '<p>Este desenho tem traços demais para um QR code. Fotografe a tela para levar com você.</p>';
        outbox.querySelector('.takeaway-warning').textContent = link?.simpler ? 'O desenho tem muitos detalhes. No celular, alguns traços ficam mais simples.' : '';
        outbox.showModal();
      });
      outbox.querySelector('button').addEventListener('click', () => outbox.close());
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

      // code: o que vem depois de #marca= quando o celular lê o QR code do estande.
      return async function open(code) {
        const arrival = code ? decode(code) : null;
        if (code && !arrival) notify('Não foi possível ler este desenho. Gere o QR code outra vez.');
        if (!plants.length || (code && !arrival) || (dialog.open && !arrival)) return;
        clear();
        showDrawing();
        if (arrival) {
          received = true;
          strokes = arrival.strokes;
          input.value = arrival.words;
          title.textContent = 'Sua marca está chegando';
          lede.textContent = 'O celular vai refazer a sua fitotipia.';
          find('[data-mark-drawing]').hidden = true;
        }
        const ready = chooseLeaf(arrival ? arrival.leaf : plants.some(plant => plant.id === 'pothos') ? 'pothos' : plants[0].id);
        if (!dialog.open) dialog.showModal();
        title.focus({ preventScroll: true });
        // O texto usa a fonte do site, que pode ainda não ter sido carregada.
        await Promise.all([ready, document.fonts?.load('700 100px "Space Grotesk"').catch(() => {})]);
        if (!dialog.open || card) return;
        paint();
        if (arrival && received) expose();
      };
    }
  };
})();
