(() => {
  'use strict';

  // Desafio da fitotipia: jogo por fases. Em cada fase o visitante tenta reproduzir
  // uma impressão-alvo montando o ensaio. A nota compara as duas imagens pixel a pixel.

  const PHASES = [
    {
      id: 'luz', name: 'Luz certa', goal: 'Acerte a intensidade da luz',
      text: 'A folha, a imagem, a posição e o tempo já estão iguais aos do alvo. Ajuste só a luz e exponha.',
      target: { leaf: 'pothos', mask: 'mariposa', x: 50, y: 50, light: 40, duration: 50 },
      start: { light: 90 },
      edit: ['light'],
      scale: 26,
      learn: 'Mais luz desbota mais os pigmentos da área exposta. A área protegida pela máscara conserva a cor, e a imagem nasce desse contraste.'
    },
    {
      id: 'dose', name: 'Luz e tempo', goal: 'Combine luz e tempo',
      text: 'Agora você controla a luz e o tempo de exposição. Chegue ao mesmo tom do alvo.',
      target: { leaf: 'pothos', mask: 'lua', x: 50, y: 50, light: 75, duration: 40 },
      start: { light: 30, duration: 30 },
      edit: ['light', 'duration'],
      scale: 26,
      learn: 'Várias combinações funcionam. No modelo, o que conta é a dose: luz × tempo. Muita luz por pouco tempo dá um resultado parecido com pouca luz por mais tempo.'
    },
    {
      id: 'posicao', name: 'Mão firme', goal: 'Posicione a transparência',
      text: 'Arraste a transparência sobre a folha até o desenho ficar no mesmo lugar do alvo. Luz e tempo já estão certos.',
      target: { leaf: 'monstera', mask: 'mariposa', x: 36, y: 40, light: 70, duration: 60 },
      start: { x: 62, y: 60 },
      edit: ['position'],
      scale: 36,
      learn: 'A imagem só se forma onde há folha. Recortes, furos e nervuras passam a fazer parte da composição.'
    },
    {
      id: 'escolha', name: 'Olho de botânico', goal: 'Descubra a folha e a imagem',
      text: 'Observe o contorno da folha e a silhueta protegida no alvo. Escolha a folha e a transparência certas.',
      target: { leaf: 'guava', mask: 'lua', x: 50, y: 50, light: 60, duration: 60 },
      start: { leaf: 'pothos', mask: 'mariposa' },
      edit: ['leaf', 'mask'],
      scale: 26,
      learn: 'Cada espécie tem forma, nervuras e margem próprias. Reconhecer essas características é o primeiro passo de uma identificação botânica.'
    },
    {
      id: 'mestre', name: 'Mestre da fitotipia', goal: 'Reproduza o ensaio completo',
      text: 'Folha, imagem, posição, luz e tempo: monte tudo para reproduzir o alvo.',
      target: { leaf: 'monstera', mask: 'mariposa', x: 60, y: 46, light: 50, duration: 70 },
      start: { leaf: 'pothos', mask: 'lua', x: 50, y: 50, light: 30, duration: 30 },
      edit: ['leaf', 'mask', 'position', 'light', 'duration'],
      scale: 40,
      learn: 'Você controlou todas as variáveis de um ensaio. Num experimento real, mudar uma variável por vez ajuda a entender o efeito de cada uma.'
    }
  ];

  // Nota de semelhança (0 a 100) e estrelas. Cada fase tem uma escala (scale): a diferença
  // média de cor que leva a nota a zero. Valores calibrados em testes, ver context.md.
  const SAMPLE = { width: 180, height: 116 };

  // Três níveis com as mesmas cinco fases. Cada nível guarda as próprias estrelas;
  // o Normal continua na chave 'challenge', que o Caderno e o QR leem.
  const LEVELS = {
    junior: {
      name: 'Júnior', note: 'Menos controles, mais tolerância, só estrelas.', key: 'challenge-junior',
      limits: [60, 75, 88], tolerance: 1.5, step: 10, numbers: true, percent: false, hints: true, random: false,
      edit: { mestre: ['leaf', 'mask', 'light'] }
    },
    normal: {
      name: 'Normal', note: 'O desafio como foi pensado.', key: 'challenge',
      limits: [70, 85, 95], tolerance: 1, step: 1, numbers: true, percent: true, hints: true, random: false, edit: {}
    },
    mestre: {
      name: 'Mestre', note: 'Alvo sorteado, sem números e sem dicas.', key: 'challenge-mestre',
      limits: [80, 90, 97], tolerance: .85, step: 1, numbers: false, percent: true, hints: false, random: true, edit: {}
    }
  };

  // Alvo sorteado do nível Mestre: muda as variáveis que a pessoa controla, sem queimar a folha.
  function randomTarget(phase, plants, masks) {
    const pick = list => list[Math.floor(Math.random() * list.length)];
    const range = (min, max, step) => min + step * Math.floor(Math.random() * ((max - min) / step + 1));
    const target = { ...phase.target };
    if (phase.edit.includes('light')) target.light = range(25, 85, 5);
    if (phase.edit.includes('duration')) target.duration = range(25, 85, 5);
    if (phase.edit.includes('position')) { target.x = range(32, 68, 2); target.y = range(32, 68, 2); }
    if (phase.edit.includes('leaf')) target.leaf = pick(plants).id;
    if (phase.edit.includes('mask')) target.mask = pick(masks).id;
    return target;
  }
  const starText = count => '★'.repeat(count) + '☆'.repeat(3 - count);
  // Mesmas estrelas, uma por elemento, para entrarem em sequência (css/motion.css).
  const starSpans = (count, from = 0) => Array.from(starText(count), (star, index) => `<i class="motion-star" style="--i:${from + index}">${star}</i>`).join('');

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = src;
    });
  }

  async function samplePixels(src) {
    const image = await loadImage(src);
    const canvas = document.createElement('canvas');
    canvas.width = SAMPLE.width;
    canvas.height = SAMPLE.height;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.drawImage(image, 0, 0, SAMPLE.width, SAMPLE.height);
    return context.getImageData(0, 0, SAMPLE.width, SAMPLE.height).data;
  }

  // Diferença média de cor entre as duas impressões, só onde há folha em alguma delas.
  // Onde só uma das imagens tem folha (formas diferentes), conta como diferença máxima.
  function difference(a, b) {
    let total = 0;
    let counted = 0;
    for (let i = 0; i < a.length; i += 4) {
      const leafA = a[i + 3] > 40;
      const leafB = b[i + 3] > 40;
      if (!leafA && !leafB) continue;
      counted++;
      if (leafA !== leafB) { total += 255; continue; }
      total += (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2])) / 3;
    }
    return counted ? total / counted : 255;
  }

  function similarity(diff, scale) {
    return Math.max(0, Math.min(100, Math.round(100 * (1 - diff / scale))));
  }

  window.Rooms ||= {};
  window.Rooms.challenge = (root, api) => {
    const { escape, icon, store } = api;
    const engine = window.Fitotipia;
    if (!engine || !engine.plants().length) {
      root.innerHTML = '<header class="room-intro"><h1>Desafio da fitotipia</h1><p role="status">O motor da simulação não está disponível. Recarregue a página.</p></header>';
      return;
    }

    let levelId = LEVELS[store.get('challenge-level', 'normal')] ? store.get('challenge-level', 'normal') : 'normal';
    let level = LEVELS[levelId];
    const loadBest = () => {
      const saved = store.get(level.key, null);
      return { saved, best: PHASES.map((_, index) => {
        const value = saved?.best?.[index];
        return Number.isInteger(value) && value >= 0 && value <= 3 ? value : 0;
      }) };
    };
    let { saved, best } = loadBest();
    const stars = score => level.limits.filter(limit => score >= limit).length;
    let current = null; // fase com os ajustes do nível (e o alvo sorteado no Mestre)
    // Fases liberadas: a primeira e cada uma depois de uma fase vencida.
    const unlocked = () => {
      const firstOpen = best.findIndex(value => value === 0);
      return firstOpen === -1 ? PHASES.length - 1 : firstOpen;
    };
    let phaseIndex = Math.min(Number.isInteger(saved?.phase) ? saved.phase : 0, unlocked());
    let finished = false;
    let config = null;
    let attempts = 0;
    let busy = false;
    let active = true;
    let dragging = null;
    let exposeTimer = 0;
    let rainTimer = 0;
    const targetPixels = new Map();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function persist() {
      store.set(level.key, { phase: phaseIndex, best: [...best], total: best.reduce((sum, value) => sum + value, 0) });
    }

    function prepare(index) {
      const base = PHASES[index];
      const phase = { ...base, edit: level.edit[base.id] || base.edit, scale: base.scale * level.tolerance };
      if (level.random) phase.target = randomTarget(phase, engine.plants(), engine.masks);
      phase.key = `${levelId}:${base.id}:${JSON.stringify(phase.target)}`;
      return phase;
    }

    function plant(id) {
      return engine.plants().find(item => item.id === id) || engine.plants()[0];
    }

    function credit(id) {
      const item = plant(id);
      return `Foto de <a href="${escape(item.source)}" target="_blank" rel="noopener">${escape(item.author)}</a> · <a href="${escape(item.licenseUrl)}" target="_blank" rel="noopener">${escape(item.license)}</a> · recorte e simulação`;
    }

    function phaseConfig(phase) {
      const start = { ...phase.start };
      // Sem controle sobre uma variável, ela começa igual à do alvo (ex.: tempo na fase 5 do Júnior).
      for (const key of ['light', 'duration']) if (!phase.edit.includes(key)) delete start[key];
      if (!phase.edit.includes('position')) { delete start.x; delete start.y; }
      if (!phase.edit.includes('leaf')) delete start.leaf;
      if (!phase.edit.includes('mask')) delete start.mask;
      return engine.settings({ ...phase.target, ...start });
    }

    root.innerHTML = `
      <section class="challenge-room">
        <header class="room-intro">
          <p class="eyebrow">${icon('challenge')} Jogo por fases</p>
          <h1>Desafio da fitotipia</h1>
          <p class="room-lede">Reproduza cada impressão-alvo montando o ensaio na bancada. Quanto mais parecida, mais estrelas.</p>
        </header>
        ${api.openQuick ? `<aside class="quick-strip" aria-label="Rodada relâmpago">
          <p><strong>Só tem 30 segundos?</strong> Jogue uma rodada relâmpago.</p>
          <div class="quick-strip-games">
            <button type="button" data-quick-open="folha">${icon('leaf')} Que folha é essa?</button>
            <button type="button" data-quick-open="prensa">${icon('layers')} Monte a prensa</button>
            <button type="button" data-quick-open="sol">${icon('sun')} Onde bate sol?</button>
          </div>
        </aside>` : ''}
        <div class="challenge-levels" role="group" aria-label="Nível do desafio">
          ${Object.entries(LEVELS).map(([id, item]) => `<button type="button" data-level="${id}"><strong>${item.name}</strong><span>${item.note}</span></button>`).join('')}
        </div>
        <ol class="challenge-phases" aria-label="Fases do desafio"></ol>
        <div class="challenge-stage" aria-live="polite"></div>
        <p class="challenge-note">Simulação didática: os valores de luz e tempo são relativos. Para estudar cada etapa com calma, use o <a href="#laboratorio">Laboratório</a>.</p>
      </section>`;

    const phaseList = root.querySelector('.challenge-phases');
    const stage = root.querySelector('.challenge-stage');
    root.querySelector('.quick-strip')?.addEventListener('click', event => {
      const game = event.target.closest('[data-quick-open]');
      if (game) api.openQuick(game.dataset.quickOpen);
    });

    function drawLevels() {
      for (const button of root.querySelectorAll('[data-level]')) button.setAttribute('aria-pressed', String(button.dataset.level === levelId));
    }

    function drawPhaseList() {
      drawLevels();
      const open = unlocked();
      phaseList.innerHTML = PHASES.map((phase, index) => {
        const locked = index > open;
        const current = !finished && index === phaseIndex;
        return `<li><button type="button" data-phase="${index}"${locked ? ' disabled' : ''}${current ? ' aria-current="step"' : ''}>
          <span class="challenge-phase-number">${locked ? '🔒' : index + 1}</span>
          <span class="challenge-phase-name">${phase.name}</span>
          <span class="challenge-phase-stars" aria-label="${best[index]} de 3 estrelas">${starText(best[index])}</span>
        </button></li>`;
      }).join('');
    }

    function controls(phase) {
      const parts = [];
      if (phase.edit.includes('leaf')) {
        parts.push(`<fieldset class="lab-fieldset"><legend>Folha</legend><div class="lab-options">${engine.plants().map(item => `<label class="lab-option"><input type="radio" name="challenge-leaf" value="${escape(item.id)}"${config.leaf === item.id ? ' checked' : ''}><img src="${escape(item.cut || item.photo)}" alt="" draggable="false"><span>${escape(item.name)}</span></label>`).join('')}</div></fieldset>`);
      }
      if (phase.edit.includes('mask')) {
        parts.push(`<fieldset class="lab-fieldset"><legend>Transparência</legend><div class="lab-options">${engine.masks.map(mask => `<label class="lab-option lab-option-mask"><input type="radio" name="challenge-mask" value="${mask.id}"${config.mask === mask.id ? ' checked' : ''}><img src="${mask.src}" alt="" draggable="false"><span>${mask.name}</span></label>`).join('')}</div></fieldset>`);
      }
      const sliders = [['light', 'Intensidade da luz', '%'], ['duration', 'Tempo de exposição', '/100']].filter(([key]) => phase.edit.includes(key));
      if (sliders.length) {
        parts.push(`<fieldset class="lab-fieldset lab-light"><legend>Exposição</legend>${sliders.map(([key, label, unit]) => `<label for="challenge-${key}">${label} <output id="challenge-${key}-value" for="challenge-${key}"${level.numbers ? '' : ' hidden'}>${config[key]}${unit}</output></label><input type="range" id="challenge-${key}" data-slider="${key}" data-unit="${unit}" min="0" max="100" step="${level.step}" value="${config[key]}"${level.numbers ? '' : ` aria-valuetext="${key === 'light' ? 'Luz' : 'Tempo'} sem número no nível Mestre"`}>`).join('')}</fieldset>`);
      }
      const fixed = [];
      if (!phase.edit.includes('light')) fixed.push(level.numbers ? `Luz ${config.light}%` : 'Luz');
      if (!phase.edit.includes('duration')) fixed.push(level.numbers ? `Tempo ${config.duration}/100` : 'Tempo');
      if (fixed.length) parts.push(`<p class="challenge-fixed">${icon('check')} Já iguais ao alvo: ${fixed.join(' · ')}</p>`);
      return parts.join('');
    }

    // Folha coletada na Expedição (posição 4 do registro da trilha). Quando ela é a folha do alvo,
    // a fase lembra disso. No Mestre não, porque lá não há dicas.
    function trailNote(phase) {
      const saved = store.get('expedition-lua', []);
      const leaf = Array.isArray(saved) ? saved[4] : '';
      if (!level.hints || !leaf || phase.target.leaf !== leaf) return '';
      return `<p class="challenge-trail">${icon('leaf')} ${phase.edit.includes('leaf') ? 'Dica: você já coletou esta folha na trilha da Expedição.' : 'Esta é a folha que você coletou na trilha da Expedição.'}</p>`;
    }

    function drawPhase(focusTitle = false) {
      const phase = current;
      const movable = phase.edit.includes('position');
      stage.innerHTML = `
        <div class="challenge-board">
          <section class="challenge-card challenge-target" aria-labelledby="challenge-phase-title">
            <p class="challenge-kicker">${level.name} · Fase ${phaseIndex + 1} de ${PHASES.length} · ${phase.name}</p>
            <h2 id="challenge-phase-title" tabindex="-1">${phase.goal}</h2>
            <p>${level.random ? 'Alvo sorteado: compare as cores e o desenho e descubra como ele foi feito. Aqui não há números nem dicas.' : level.edit[phase.id] ? 'No nível Júnior, o tempo e a posição já estão certos. Escolha a folha, a transparência e a luz.' : phase.text}</p>
            ${trailNote(phase)}
            <figure class="challenge-figure">
              <figcaption><span class="challenge-tag">Alvo</span></figcaption>
              <div class="lab-plate lab-photo-plate"><img class="lab-developed" data-target-image width="${engine.size.width}" height="${engine.size.height}" alt="Impressão-alvo da fase ${phaseIndex + 1}" hidden><p class="lab-plate-status" role="status">Preparando o alvo…</p></div>
            </figure>
            <p class="lab-credit">${credit(phase.target.leaf)}</p>
          </section>
          <section class="challenge-card challenge-bench" aria-labelledby="challenge-bench-title">
            <div class="challenge-bench-head">
              <div><p class="challenge-kicker">Tentativa ${attempts + 1}</p><h2 id="challenge-bench-title">Sua bancada</h2></div>
              <figure class="challenge-mini-target" aria-hidden="true"><img data-mini-target alt=""><figcaption>Alvo</figcaption></figure>
            </div>
            <div class="lab-plate challenge-mount${movable ? ' lab-mount' : ''}"${movable ? ' tabindex="0" role="group" aria-label="Área para posicionar a transparência" aria-describedby="challenge-move-help"' : ''}>${engine.mount(config, escape)}<span class="challenge-beam" aria-hidden="true"></span></div>
            ${movable ? '<p class="lab-help" id="challenge-move-help">Toque, arraste ou use as setas do teclado sobre a folha.</p>' : ''}
            <p class="lab-credit" data-bench-credit>${credit(config.leaf)}</p>
            <form class="challenge-controls">${controls(phase)}
              <button type="submit" class="button button-primary challenge-expose">${icon('sun')} Expor à luz</button>
            </form>
          </section>
        </div>
        <section class="challenge-card challenge-result" hidden aria-labelledby="challenge-result-title"></section>`;

      const targetImage = stage.querySelector('[data-target-image]');
      engine.print(phase.target).then(src => {
        if (!active || !targetImage.isConnected) return;
        targetImage.src = src;
        targetImage.hidden = false;
        stage.querySelector('[data-mini-target]').src = src;
        targetImage.nextElementSibling.hidden = true;
      }, () => {
        if (active && targetImage.isConnected) targetImage.nextElementSibling.textContent = 'Não foi possível preparar o alvo.';
      });

      wireBench(phase);
      drawPhaseList();
      if (focusTitle) stage.querySelector('#challenge-phase-title').focus({ preventScroll: true });
    }

    function redrawMount() {
      const mount = stage.querySelector('.challenge-mount');
      mount.querySelector('.lab-material').outerHTML = engine.mount(config, escape);
      stage.querySelector('[data-bench-credit]').innerHTML = credit(config.leaf);
    }

    function wireBench(phase) {
      const form = stage.querySelector('.challenge-controls');
      const mount = stage.querySelector('.challenge-mount');

      form.addEventListener('change', event => {
        const input = event.target;
        if (input.name === 'challenge-leaf') { config.leaf = input.value; redrawMount(); }
        if (input.name === 'challenge-mask') { config.mask = input.value; redrawMount(); }
      });
      form.addEventListener('input', event => {
        const key = event.target.dataset.slider;
        if (!key) return;
        config[key] = Number(event.target.value);
        stage.querySelector(`#challenge-${key}-value`).textContent = config[key] + event.target.dataset.unit;
      });
      form.addEventListener('submit', event => {
        event.preventDefault();
        expose();
      });

      if (!phase.edit.includes('position')) return;
      const place = (x, y) => {
        config.x = Math.round(Math.min(85, Math.max(15, x)));
        config.y = Math.round(Math.min(85, Math.max(15, y)));
        const material = mount.querySelector('.lab-material');
        material.style.setProperty('--mask-x', config.x + '%');
        material.style.setProperty('--mask-y', config.y + '%');
      };
      const atPointer = event => {
        const bounds = mount.querySelector('.lab-material').getBoundingClientRect();
        place(100 * (event.clientX - bounds.left) / bounds.width, 100 * (event.clientY - bounds.top) / bounds.height);
      };
      mount.addEventListener('pointerdown', event => {
        if (event.button !== 0 || busy) return;
        dragging = event.pointerId;
        mount.setPointerCapture?.(event.pointerId);
        mount.focus({ preventScroll: true });
        atPointer(event);
      });
      mount.addEventListener('pointermove', event => { if (dragging === event.pointerId) atPointer(event); });
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        mount.addEventListener(type, event => { if (dragging === event.pointerId) dragging = null; });
      }
      mount.addEventListener('keydown', event => {
        const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
        if (!step) return;
        event.preventDefault();
        const size = event.shiftKey ? 10 : 2;
        place(config.x + step[0] * size, config.y + step[1] * size);
      });
    }

    // Dicas a partir das diferenças entre o ensaio e o alvo, da mais importante para a menor.
    function hints(phase, run) {
      const target = engine.settings(phase.target);
      const list = [];
      if (engine.scorch(run) > 0) list.push(`A folha queimou: luz e tempo demais escureceram até a parte protegida. Use ${phase.edit.includes('duration') && phase.edit.includes('light') ? 'menos luz ou menos tempo' : phase.edit.includes('duration') ? 'menos tempo' : 'menos luz'}.`);
      if (run.leaf !== target.leaf) list.push('A folha não é a mesma do alvo. Compare o contorno, os recortes e as nervuras.');
      if (run.mask !== target.mask) list.push('A silhueta protegida é outra. Olhe com atenção o desenho que ficou mais verde no alvo.');
      const dx = target.x - run.x;
      const dy = target.y - run.y;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        const where = [Math.abs(dx) > 3 ? (dx > 0 ? 'para a direita' : 'para a esquerda') : '', Math.abs(dy) > 3 ? (dy > 0 ? 'para baixo' : 'para cima') : ''].filter(Boolean).join(' e ');
        list.push(`Mova a transparência ${where}.`);
      }
      const doseGap = engine.dose(run) - engine.dose(target);
      if (Math.abs(doseGap) > .025 && !engine.scorch(run)) {
        const both = phase.edit.includes('light') && phase.edit.includes('duration');
        const onlyTime = !phase.edit.includes('light') && phase.edit.includes('duration');
        list.push(doseGap > 0
          ? `Sua folha clareou mais que o alvo: use ${both ? 'menos luz ou menos tempo' : onlyTime ? 'menos tempo' : 'menos luz'}.`
          : `Faltou exposição: aumente ${both ? 'a luz ou o tempo' : onlyTime ? 'o tempo' : 'a luz'}.`);
      }
      return list;
    }

    async function pixelsFor(run, key) {
      if (key && targetPixels.has(key)) return targetPixels.get(key);
      const result = samplePixels(await engine.print(run));
      if (key) targetPixels.set(key, result);
      return result;
    }

    async function expose() {
      if (busy) return;
      busy = true;
      attempts++;
      const phase = current;
      const run = engine.settings(config);
      const button = stage.querySelector('.challenge-expose');
      const mount = stage.querySelector('.challenge-mount');
      button.disabled = true;
      button.textContent = 'Expondo…';
      mount.classList.add('is-exposing');
      try {
        const wait = new Promise(resolve => { exposeTimer = setTimeout(resolve, reduced ? 0 : 900); });
        const [targetData, runData, runSrc, targetSrc, beforeSrc] = await Promise.all([
          pixelsFor(phase.target, phase.key), pixelsFor(run), engine.print(run), engine.print(phase.target), engine.print({ ...run, light: 0 }), wait
        ]);
        if (!active) return;
        const score = similarity(difference(targetData, runData), phase.scale);
        const earned = stars(score);
        const improved = earned > best[phaseIndex];
        const opened = best[phaseIndex] === 0 && earned > 0 && phaseIndex < PHASES.length - 1;
        best[phaseIndex] = Math.max(best[phaseIndex], earned);
        persist();
        window.Sound?.play(earned === 3 ? 'win' : earned ? 'hit' : 'miss');
        showResult({ phase, run, score, earned, improved, opened, runSrc, targetSrc, beforeSrc });
      } catch {
        if (active) {
          const result = stage.querySelector('.challenge-result');
          result.innerHTML = '<p role="status">Não foi possível revelar a impressão. Tente expor de novo.</p>';
          result.hidden = false;
        }
      } finally {
        busy = false;
        if (active) {
          mount.classList.remove('is-exposing');
          const again = stage.querySelector('.challenge-expose');
          if (again) { again.disabled = false; again.innerHTML = `${icon('sun')} Expor de novo`; }
          const kicker = stage.querySelector('.challenge-bench .challenge-kicker');
          if (kicker) kicker.textContent = `Tentativa ${attempts + 1}`;
        }
      }
    }

    function showResult({ phase, run, score, earned, improved, opened, runSrc, targetSrc, beforeSrc }) {
      const pass = level.limits[0];
      const passed = score >= pass;
      const last = phaseIndex === PHASES.length - 1;
      const burned = engine.scorch(run) > 0;
      // Mestre: sem dicas, exceto quando a folha queima (consequência visível, não pista).
      const tips = passed && earned === 3 ? [] : level.hints ? hints(phase, run) : burned ? hints(phase, run).slice(0, 1) : [];
      const closeness = earned === 3 ? 'Igualzinho ao alvo' : earned === 2 ? 'Muito parecido' : earned === 1 ? 'Parecido' : 'Ainda diferente';
      const answer = level.random && passed ? ` O alvo era: ${escape(plant(phase.target.leaf).name)}, luz ${phase.target.light}%, tempo ${phase.target.duration}/100.` : '';
      const verdict = earned === 3 ? 'Perfeito!' : passed ? 'Fase concluída!' : score >= 50 ? 'Quase lá' : 'Ainda longe';
      const result = stage.querySelector('.challenge-result');
      result.innerHTML = `
        <div class="challenge-result-head">
          <div><p class="challenge-kicker">Resultado da tentativa ${attempts}</p><h2 id="challenge-result-title" tabindex="-1">${verdict}</h2></div>
          <p class="challenge-score"><span class="challenge-score-stars" aria-hidden="true">${starSpans(earned)}</span><span>${level.percent ? `<strong>${score}%</strong> de semelhança` : `<strong>${closeness}</strong>`}</span></p>
        </div>
        <div class="challenge-meter" role="img" aria-label="${level.percent ? `Semelhança de ${score}%, ` : ''}${earned} de 3 estrelas"><i style="width:${score}%"></i>${level.limits.map(limit => `<b style="left:${limit}%"></b>`).join('')}</div>
        <div class="challenge-compare">
          <figure><figcaption>Alvo</figcaption><div class="lab-plate lab-photo-plate"><img class="lab-developed" src="${targetSrc}" alt="Impressão-alvo"></div></figure>
          <figure><figcaption>Sua impressão</figcaption><div class="lab-plate lab-photo-plate"><div class="motion-before" aria-hidden="true"><img class="lab-developed" src="${beforeSrc}" alt=""></div><img class="lab-developed" src="${runSrc}" alt="Sua impressão: ${escape(plant(run.leaf).name)}, luz ${run.light}%, tempo ${run.duration}/100"></div></figure>
        </div>
        ${earned < 3 && (level.hints || tips.length) ? `<div class="challenge-diagnosis"><p class="challenge-diagnosis-title">${passed ? 'Para chegar às 3 estrelas' : 'O que ajustar'}</p>
          ${tips.length ? `<ul class="challenge-tips">${tips.map(tip => `<li>${tip}</li>`).join('')}</ul>` : '<p class="challenge-tips-close">Está bem perto do alvo. Faça um ajuste fino e exponha de novo.</p>'}</div>` : ''}
        ${passed ? `<p class="challenge-learn"><strong>O que você aprendeu:</strong> ${phase.learn}${answer}</p>` : `<p class="challenge-learn">${level.percent ? `Você precisa de pelo menos ${pass}%` : 'Você precisa de pelo menos 1 estrela'} para liberar a próxima fase. Ajuste e exponha de novo.</p>`}
        ${improved && earned ? `<p class="challenge-record">Novo recorde nesta fase: ${starText(earned)}</p>` : ''}
        <div class="challenge-actions">
          ${passed ? `<button type="button" class="button button-primary" data-next>${last ? `${icon('check')} Ver resultado final` : `Próxima fase ${icon('arrow')}`}</button>` : ''}
          <button type="button" class="button button-secondary" data-retry>${icon('reset')} Ajustar e tentar de novo</button>
        </div>`;
      result.hidden = false;
      drawPhaseList();
      if (opened) {
        phaseList.querySelector(`[data-phase="${phaseIndex + 1}"]`).classList.add('motion-call');
        result.querySelector('[data-next]').classList.add('motion-call');
      }
      if (earned === 3) leafRain();
      const title = result.querySelector('#challenge-result-title');
      title.focus({ preventScroll: true });
      result.scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : 'smooth' });
    }

    // Chuva curta de folhas ao tirar 3 estrelas (css/motion.css). Some sozinha.
    function leafRain() {
      document.querySelector('.motion-rain')?.remove();
      clearTimeout(rainTimer);
      if (reduced) return;
      const rain = document.createElement('div');
      rain.className = 'motion-rain';
      rain.setAttribute('aria-hidden', 'true');
      rain.innerHTML = Array.from({ length: 26 }, (_, index) => icon('leaf').replace('<svg ',
        `<svg style="--x:${(index * 37 + 5) % 100}%;--s:${20 + index * 7 % 18}px;--d:${(.5 + index * 13 % 10 / 10).toFixed(1)}s;--w:${index % 2 ? 44 : -44}px" `)).join('');
      document.body.append(rain); // fora de #room: a transição de entrada mudaria a referência do position: fixed
      rainTimer = setTimeout(() => rain.remove(), 4200);
    }

    function goTo(index) {
      phaseIndex = index;
      finished = false;
      attempts = 0;
      current = prepare(phaseIndex);
      config = phaseConfig(current);
      persist();
      drawPhase(true);
      stage.querySelector('.challenge-board').scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : 'smooth' });
    }

    function drawFinal() {
      finished = true;
      const total = best.reduce((sum, value) => sum + value, 0);
      const max = PHASES.length * 3;
      const message = total === max ? 'Pontuação máxima! Você domina as variáveis da fitotipia.'
        : total >= 11 ? 'Excelente! Você entendeu como luz, tempo, folha e posição formam a imagem.'
        : 'Bom trabalho! Volte às fases com menos estrelas e tente melhorar.';
      stage.innerHTML = `
        <section class="challenge-card challenge-final" aria-labelledby="challenge-final-title">
          <p class="challenge-kicker">Desafio concluído · nível ${level.name}</p>
          <h2 id="challenge-final-title" tabindex="-1">${total} de ${max} estrelas</h2>
          <p>${message}</p>
          <ol class="challenge-final-list">${PHASES.map((phase, index) => `<li><span>${index + 1}. ${phase.name}</span><span aria-label="${best[index]} de 3 estrelas">${starSpans(best[index], index * 1.5)}</span></li>`).join('')}</ol>
          <div class="challenge-actions">
            <button type="button" class="button button-primary" data-restart>${icon('reset')} Jogar de novo</button>
            <a class="button button-secondary" href="#laboratorio">${icon('lab')} Estudar no Laboratório</a>
          </div>
          <p class="lab-help">Suas estrelas aparecem no Caderno de campo.</p>
        </section>`;
      drawPhaseList();
      stage.querySelector('#challenge-final-title').focus({ preventScroll: true });
    }

    // #room é compartilhado por todos os ambientes: este ouvinte precisa sair junto com o jogo.
    function onClick(event) {
      const button = event.target.closest('button');
      if (!button || !root.contains(button) || busy) return;
      if (button.dataset.phase !== undefined) return goTo(Number(button.dataset.phase));
      if (button.hasAttribute('data-retry')) {
        stage.querySelector('.challenge-result').hidden = true;
        const bench = stage.querySelector('.challenge-bench');
        bench.scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : 'smooth' });
        (bench.querySelector('.challenge-mount[tabindex]') || bench.querySelector('input, button')).focus({ preventScroll: true });
        return;
      }
      if (button.hasAttribute('data-next')) {
        if (phaseIndex === PHASES.length - 1) { drawFinal(); return; }
        return goTo(phaseIndex + 1);
      }
      if (button.hasAttribute('data-restart')) return goTo(0);
      if (button.dataset.level && button.dataset.level !== levelId) {
        levelId = button.dataset.level;
        level = LEVELS[levelId];
        store.set('challenge-level', levelId);
        ({ saved, best } = loadBest());
        return goTo(Math.min(Number.isInteger(saved?.phase) ? saved.phase : 0, unlocked()));
      }
    }
    root.addEventListener('click', onClick);

    current = prepare(phaseIndex);
    config = phaseConfig(current);
    drawPhase();
    return () => {
      active = false;
      clearTimeout(exposeTimer);
      clearTimeout(rainTimer);
      document.querySelector('.motion-rain')?.remove();
      root.removeEventListener('click', onClick);
    };
  };
})();
