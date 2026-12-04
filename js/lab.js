(() => {
  'use strict';

  const masks = [
    { id: 'mariposa', name: 'Mariposa' },
    { id: 'lua', name: 'Lua' },
    { id: 'ramo', name: 'Ramo' }
  ].map(mask => ({ ...mask, src: 'assets/lab-mask-' + mask.id + '.png' }));

  const steps = [
    { title: 'Folha', text: 'A pesquisadora recolhe a folha e a coloca na bandeja.', time: 2000 },
    { title: 'Máscara', text: 'O pesquisador entrega a máscara. Ela coloca a silhueta em contato com a folha.', time: 2200 },
    { title: 'Vidro', text: 'Os dois baixam o vidro para manter a folha e a máscara juntas.', time: 2200 },
    { title: 'Luz', text: 'Ela desloca a prensa e ele acende a lâmpada. As partes descobertas recebem mais luz.', time: 2500 },
    { title: 'Revelação', text: 'Eles retiram o vidro e a máscara. A área protegida conserva mais cor.', time: 2650 }
  ];

  const defaults = { leaf: 'pothos', mask: 'mariposa', light: 86, duration: 76, x: 50, y: 50 };
  const specimenWidth = 720;
  const specimenHeight = 464;
  const boardInset = .065;
  const maskAspect = 384 / 320;
  const maskScale = { pothos: .66, monstera: .49, guava: .34 };
  const images = new Map();
  const developed = new WeakMap();
  const number = (value, fallback, min = 0, max = 100) => typeof value === 'number' && Number.isFinite(value)
    ? Math.round(Math.min(max, Math.max(min, value))) : fallback;

  function activityMarkup(title = 'Bancada em atividade') {
    return `<section class="lab-demo lab-panel" aria-label="Bancada em atividade">
              <header class="lab-panel-heading">
                <div><p class="lab-kicker">Processo em pixel art</p><h2 tabindex="-1">${title}</h2></div>
                <button type="button" class="lab-play" data-play>Reproduzir</button>
              </header>
              <div class="lab-scene" data-step="0" aria-hidden="true">
                <div class="lab-window"><i></i><i></i><i></i></div>
                <div class="lab-shelf"><i></i><i></i><i></i><i></i></div>
                <div class="lab-station"><i></i><i></i><i></i></div>
                <div class="lab-lamp"><i></i></div><div class="lab-beam"></div>
                <div class="lab-table"><i></i><i></i><i></i><i></i></div>
                <div class="lab-tray"><i class="lab-mini-leaf"></i><i class="lab-mini-mask"></i><i class="lab-glass"></i></div>
                <div class="lab-actor lab-actor-a"><i class="lab-sprite"></i><i class="lab-held-leaf"></i><i class="lab-held-paper"></i><i class="lab-held-glass"></i></div>
                <div class="lab-actor lab-actor-b"><i class="lab-sprite"></i><i class="lab-held-paper"></i><i class="lab-held-glass"></i></div>
                <div class="lab-reveal-detail" hidden><img alt="" width="160" height="104"></div>
              </div>
              <div class="lab-steps" aria-label="Etapas da demonstração">
                ${steps.map((step, index) => `<button type="button" data-demo-step="${index}" aria-pressed="${index === 0}"><span>${index + 1}</span> ${step.title}</button>`).join('')}
              </div>
              <p class="lab-scene-caption" data-demo-caption aria-live="polite">${steps[0].text}</p>
            <div class="lab-activity-tail"><p class="lab-activity-run" data-activity-run hidden></p><button class="lab-text-button" type="button" data-activity-result hidden>Ver resultado</button></div>
            </section>`;
  }

  function paintActivity(root, stage, playing) {
    const scene=root.querySelector('.lab-scene');
    const changed=scene.dataset.step!==String(stage);
    scene.dataset.step=String(stage);
    scene.toggleAttribute('data-playing',playing);
    scene.toggleAttribute('data-perform',(playing || changed) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    root.querySelector('[data-demo-caption]').textContent=steps[stage].text;
    for(const button of root.querySelectorAll('[data-demo-step]')) {
      button.setAttribute('aria-pressed',String(Number(button.dataset.demoStep)===stage));
    }
    root.querySelector('[data-play]').textContent=playing?'Pausar':stage===steps.length-1?'Rever':'Reproduzir';
  }

  function attachActivity(root, {autoplay=false}={}) {
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let playing=false, stage=0, timer, complete;
    const result=root.querySelector('[data-activity-result]');
    function finish() {
      clearTimeout(timer);
      playing=false;
      stage=steps.length-1;
      paintActivity(root,stage,playing);
      result.hidden=true;
      const callback=complete;
      complete=null;
      callback?.();
    }
    function draw(next=stage) {
      clearTimeout(timer);
      stage=next;
      paintActivity(root,stage,playing);
      if(playing) timer=setTimeout(()=>stage===steps.length-1?finish():draw(stage+1),steps[stage].time);
    }
    root.addEventListener('click',event=>{
      const button=event.target.closest('button');
      if(!button) return;
      if(button.hasAttribute('data-play')) {
        playing=!playing;
        draw(playing && stage===steps.length-1 ? 0 : stage);
      } else if(button.hasAttribute('data-demo-step')) {
        playing=false;
        draw(Number(button.dataset.demoStep));
      } else if(button===result && complete) finish();
    });
    function start({label='', light, onFinish}={}) {
      complete=onFinish || null;
      const settings=root.querySelector('[data-activity-run]');
      settings.hidden=!label;
      settings.textContent=label;
      root.querySelector('.lab-scene').style.setProperty('--activity-light',Number.isFinite(light)?String(light/100):'1');
      result.hidden=!complete;
      stage=0;
      playing=!reduced;
      if(!playing && complete) return finish();
      draw(0);
    }
    paintActivity(root,0,false);
    if(autoplay) start();
    return {start,stop(){clearTimeout(timer);}};
  }

  function plantList() {
    return Array.isArray(window.Botany) ? window.Botany : [];
  }

  function getPlant(id) {
    return plantList().find(plant => plant.id === id) || plantList()[0];
  }

  function getMask(id) {
    return masks.find(mask => mask.id === id) || masks[0];
  }

  function footprint(run) {
    const width = maskScale[run.leaf] || .45;
    return { width, height: width * (specimenWidth / specimenHeight) / maskAspect };
  }

  // Exposição exagerada: com luz e tempo perto do máximo, a folha seca e escurece,
  // até sob a máscara, e o desenho some. 0 = nada; 1 = folha toda queimada.
  // O limite fica acima de todos os ensaios fixos do site (Expedição 91×78, desenho 92×86).
  const BURN_FROM = .82;
  function scorch(run) {
    const amount = (run.light * run.duration / 10000 - BURN_FROM) / (1 - BURN_FROM);
    return amount > 0 ? Math.min(1, amount) : 0;
  }

  function settings(config) {
    return {
      leaf: getPlant(config?.leaf || defaults.leaf)?.id,
      mask: getMask(config?.mask).id,
      light: number(config?.light, defaults.light),
      duration: number(config?.duration, defaults.duration),
      x: number(config?.x, defaults.x, 15, 85),
      y: number(config?.y, defaults.y, 15, 85)
    };
  }

  function credit(plant, escape, revealed = false) {
    const title = escape(plant.author || plant.credit || 'Ver arquivo original');
    const source = plant.source ? '<a href="' + escape(plant.source) + '" target="_blank" rel="noopener">' + title + '</a>' : title;
    const license = plant.licenseUrl ? '<a href="' + escape(plant.licenseUrl) + '" target="_blank" rel="noopener">' + escape(plant.license) + '</a>' : escape(plant.license);
    return 'Foto de ' + source + (license ? ' · ' + license : '') + (revealed ? ' · Recorte e simulação' : ' · Recorte digital');
  }

  function specimen(run, escape, stencil = false) {
    const plant = getPlant(run.leaf);
    const mask = getMask(run.mask);
    const src = escape(plant.cut || plant.photo);
    const size = footprint(run);
    const style = '--mask-x:' + run.x + '%;--mask-y:' + run.y + '%;--mask-w:' + (size.width * 100) + '%;--mask-h:' + (size.height * 100) + '%;';
    return '<div class="lab-material" style="' + style + '">' +
      '<img class="lab-leaf-photo" src="' + src + '" alt="' + escape(plant.alt || 'Folha original de ' + plant.name) + '" draggable="false">' +
      (stencil ? '<img class="lab-stencil" src="' + mask.src + '" alt="" draggable="false">' : '') +
      '</div>';
  }

  function imageFrom(src) {
    if (!images.has(src)) {
      images.set(src, new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => {
          images.delete(src);
          reject(new Error('Falha ao carregar ' + src));
        };
        image.src = src;
      }));
    }
    return images.get(src);
  }

  function surface(height = specimenHeight) {
    const canvas = document.createElement('canvas');
    canvas.width = specimenWidth;
    canvas.height = height;
    return canvas;
  }

  // cover: canvas do tamanho da folha, com um desenho que substitui a máscara (js/mark.js).
  async function reveal(run, cover) {
    const plant = getPlant(run.leaf);
    const [leaf, mask] = await Promise.all([imageFrom(plant.cut || plant.photo), imageFrom(getMask(run.mask).src)]);
    const canvas = surface();
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const drawingWidth = canvas.width * (1 - 2 * boardInset);
    const drawingHeight = canvas.height * (1 - 2 * boardInset);
    const scale = Math.min(drawingWidth / leaf.naturalWidth, drawingHeight / leaf.naturalHeight);
    const width = leaf.naturalWidth * scale;
    const height = leaf.naturalHeight * scale;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(leaf, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
    const dose = 1 - Math.exp(-4.8 * run.light * run.duration / 10000);
    const burn = scorch(run);
    let covered = 0; // pixels da folha protegidos

    if (dose > 0) {
      const pattern = surface();
      const patternCtx = pattern.getContext('2d', { willReadFrequently: true });
      const size = footprint(run);
      patternCtx.imageSmoothingQuality = 'high';
      if (cover) patternCtx.drawImage(cover, 0, 0, canvas.width, canvas.height);
      else patternCtx.drawImage(mask,
        canvas.width * boardInset + (run.x / 100 - size.width / 2) * drawingWidth,
        canvas.height * boardInset + (run.y / 100 - size.height / 2) * drawingHeight,
        size.width * drawingWidth, size.height * drawingHeight
      );

      const original = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const pixels = original.data;
      const coverage = patternCtx.getImageData(0, 0, canvas.width, canvas.height).data;
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 3] > 127 && coverage[i + 3] > 127) covered++;
        if (pixels[i + 3] === 0) continue;
        if (coverage[i + 3] < 255) {
          const exposure = dose * (1 - coverage[i + 3] / 255);
          // Keep the leaf's original alpha and its light/dark texture as pigments fade.
          const tone = .2126 * pixels[i] + .7152 * pixels[i + 1] + .0722 * pixels[i + 2] - 110;
          pixels[i] += exposure * (229 + .38 * tone - pixels[i]);
          pixels[i + 1] += exposure * (196 + .51 * tone - pixels[i + 1]);
          pixels[i + 2] += exposure * (132 + .5 * tone - pixels[i + 2]);
        }
        if (burn) {
          // Queimada: a folha inteira puxa para um marrom seco, e o contraste do desenho some.
          const tone = .2126 * pixels[i] + .7152 * pixels[i + 1] + .0722 * pixels[i + 2] - 110;
          const amount = burn * (coverage[i + 3] > 127 ? .9 : 1);
          pixels[i] += amount * (122 + .3 * tone - pixels[i]);
          pixels[i + 1] += amount * (84 + .26 * tone - pixels[i + 1]);
          pixels[i + 2] += amount * (48 + .18 * tone - pixels[i + 2]);
        }
      }
      ctx.putImageData(original, 0, 0);
    }
    return { canvas, covered, src: canvas.toDataURL('image/webp', .94) };
  }

  function developedResult(run) {
    if (!developed.has(run)) {
      developed.set(run, reveal(run).catch(error => {
        developed.delete(run);
        throw error;
      }));
    }
    return developed.get(run);
  }

  async function exportResult(run, revealed) {
    const plant = getPlant(run.leaf);
    const { canvas } = revealed || await developedResult(run);
    const board = surface(520);
    const ctx = board.getContext('2d');
    ctx.fillStyle = '#293c31';
    ctx.fillRect(0, 0, board.width, specimenHeight);
    ctx.drawImage(canvas, 0, 0);
    ctx.fillStyle = '#eae4d3';
    ctx.fillRect(0, 464, board.width, 56);
    ctx.fillStyle = '#274533';
    ctx.font = '700 15px sans-serif';
    ctx.fillText('FITOTIPIA · SIMULAÇÃO DIDÁTICA · ' + plant.name.toUpperCase(), 18, 486);
    ctx.font = '13px sans-serif';
    ctx.fillText('Foto de ' + (plant.author || plant.credit || 'Wikimedia Commons') + ' · ' + (plant.license || '') + ' · Recorte e simulação', 18, 506, 680);
    return board.toDataURL('image/jpeg', .88);
  }

  // Motor de simulação compartilhado com outros ambientes (expedição e desafio).
  const sharedPrints = new Map();
  window.Fitotipia = {
    masks,
    activity:{markup:activityMarkup,paint:paintActivity,attach:attachActivity,steps},
    plants: plantList,
    settings,
    // Dose relativa de luz (0 a 1) usada na simulação: depende do produto luz × tempo.
    dose: run => 1 - Math.exp(-4.8 * run.light * run.duration / 10000),
    // Quanto a folha queimou por excesso de exposição (0 a 1).
    scorch: config => scorch(settings(config)),
    // Folha com a transparência posicionada, antes da exposição (mesmo visual da bancada).
    mount: (config, escape) => specimen(settings(config), escape, true),
    size: { width: specimenWidth, height: specimenHeight },
    // Cartão do ensaio com crédito, igual ao que vai para a galeria.
    card: config => exportResult(settings(config)),
    credit: (leaf, escape) => credit(getPlant(leaf), escape, true),
    // Impressão com um desenho livre no lugar da máscara.
    async custom(config, cover) {
      const run = settings(config);
      const result = await reveal(run, cover);
      return { ...result, card: await exportResult(run, result) };
    },
    print(config) {
      const run = settings(config);
      const key = [run.leaf, run.mask, run.light, run.duration, run.x, run.y].join('|');
      if (!sharedPrints.has(key)) {
        sharedPrints.set(key, reveal(run).then(result => result.src, error => {
          sharedPrints.delete(key);
          throw error;
        }));
      }
      return sharedPrints.get(key);
    }
  };

  window.Rooms ||= {};
  window.Rooms.lab = (root, api) => {
    const { escape, icon, store } = api;
    if (!plantList().length) {
      root.innerHTML = '<header class="room-intro"><h1>Bancada de fitotipia</h1><p role="status">As fotografias da bancada estão indisponíveis.</p></header>';
      return;
    }
    const config = settings(store.get('lab-settings-photo', null));
    const example = { ...settings(defaults), id: 'exemplo' };
    const lowLight = { ...example, id: 'luz-baixa', light: 14 };
    const transfer = store.get('observatoryLight', null);
    const transferredLeaf = store.get('museumLeaf', null);
    const fromTrail = store.get('leafOrigin', null) === 'trail';
    const museumPlant = plantList().find(plant => plant.id === transferredLeaf);
    const receivedLight = typeof transfer === 'number' && Number.isFinite(transfer);
    if (receivedLight) {
      config.light = number(transfer, defaults.light);
      store.set('observatoryLight', null);
    }
    if (museumPlant) {
      if (config.leaf !== museumPlant.id) {
        config.leaf = museumPlant.id;
        config.x = 50;
        config.y = 50;
      }
      store.set('museumLeaf', null);
      store.set('leafOrigin', null);
    }
    const previous = store.get('lab-history-photo', []);
    let history = Array.isArray(previous) ? previous.filter(run => Number.isInteger(run?.id)).slice(0, 3).map(run => ({ ...settings(run), id: run.id })) : [];
    let selected = history[0]?.id;
    let baseline = history[1]?.id || 'original';

    root.innerHTML = `
      <section class="lab-room">
        <div class="lab-top">
          <header class="room-intro">
            <p class="eyebrow">${icon('lab')} Laboratório virtual</p>
            <h1>Bancada de fitotipia</h1>
            <p class="room-lede">Veja como a luz imprime imagens em folhas. Monte um ensaio e compare suas tentativas.</p>
          </header>
          <div class="lab-top-actions">
            <button class="button button-secondary" type="button" data-show-example>${icon('image')} Ver antes e depois</button>
            <button class="button button-primary lab-submit" type="submit" form="lab-setup">${icon('sun')} Simular exposição</button>
          </div>
        </div>

        <div class="lab-layout">
            ${activityMarkup()}

          <form class="lab-controls lab-panel" id="lab-setup">
            <header class="lab-panel-heading"><div><p class="lab-kicker">Seleção do ensaio</p><h2 id="lab-materials-title" tabindex="-1">Materiais e exposição</h2></div></header>
            <fieldset class="lab-fieldset">
              <legend>1. Escolha a folha</legend>
              <div class="lab-options">
                ${plantList().map(plant => `<label class="lab-option"><input type="radio" name="leaf" value="${escape(plant.id)}" ${config.leaf === plant.id ? 'checked' : ''}><img src="${escape(plant.cut || plant.photo)}" alt="" draggable="false"><span>${escape(plant.name)}</span></label>`).join('')}
              </div>
              <p class="lab-scientific" data-scientific></p>
              <p class="lab-museum-transfer" data-museum-transfer ${museumPlant ? '' : 'hidden'}>${icon('leaf')} ${fromTrail ? 'Folha coletada na trilha da Expedição.' : 'Folha escolhida no museu.'}</p>
            </fieldset>
            <fieldset class="lab-fieldset">
              <legend>2. Escolha a imagem</legend>
              <div class="lab-options">
                ${masks.map(mask => `<label class="lab-option lab-option-mask"><input type="radio" name="mask" value="${mask.id}" ${config.mask === mask.id ? 'checked' : ''}><img src="${mask.src}" alt="" draggable="false"><span>${mask.name}</span></label>`).join('')}
              </div>
              <p class="lab-help"><a href="#marca">Ou desenhe a sua imagem com o dedo</a></p>
            </fieldset>
            <fieldset class="lab-fieldset lab-light">
              <legend>3. Ajuste a exposição</legend>
              <label for="lab-light">Intensidade da luz <output id="lab-light-value" for="lab-light">${config.light}%</output></label>
              <input type="range" id="lab-light" min="0" max="100" value="${config.light}">
              <label for="lab-duration">Tempo de exposição <output id="lab-duration-value" for="lab-duration">${config.duration}/100</output></label>
              <input type="range" id="lab-duration" min="0" max="100" value="${config.duration}">
              <p class="lab-help">Tempo e luz em escalas relativas.</p>
              <p class="lab-transfer" data-light-transfer ${receivedLight ? '' : 'hidden'}>${icon('observatory')} Luz trazida do observatório.</p>
            </fieldset>
            <button type="submit" class="button button-primary lab-simulate-in-panel">${icon('sun')} Simular exposição</button>
          </form>

          <section class="lab-editor lab-panel" aria-labelledby="lab-editor-title">
            <header class="lab-panel-heading">
              <div><p class="lab-kicker">Montagem</p><h2 id="lab-editor-title">Posicione a transparência</h2></div>
              <button type="button" class="lab-text-button" data-center>Centralizar</button>
            </header>
            <div class="lab-plate lab-mount" tabindex="0" role="group" aria-label="Área para posicionar a transparência" aria-describedby="lab-position-instructions"></div>
            <p class="lab-help" id="lab-position-instructions">Toque, arraste ou use as setas do teclado sobre a bancada.</p>
            <p class="lab-credit" data-leaf-credit></p>
            <button class="button button-primary lab-submit-editor" type="submit" form="lab-setup">${icon('sun')} Simular exposição</button>
          </section>
        </div>

        <section class="lab-results lab-panel" aria-labelledby="lab-results-title">
          <header class="lab-panel-heading">
            <div><p class="lab-kicker" data-result-kicker>Exemplo do modelo didático</p><h2 id="lab-results-title" tabindex="-1">Da folha à impressão</h2></div>
          </header>
          <p class="lab-result-note" data-result-note></p>
          <div class="lab-print-controls" hidden>
            <label>Referência<select data-compare></select></label>
            <label>Ensaio<select data-result></select></label>
          </div>
          <div class="lab-prints" data-prints></div>
          <div class="lab-print-key">
            <span><i class="lab-chip lab-chip-covered"></i>Área protegida</span>
            <span><i class="lab-chip lab-chip-open"></i>Área exposta e desbotada</span>
          </div>
          <footer class="lab-output" hidden>
            <button type="button" class="button button-secondary" data-download>${icon('download')} Baixar ensaio</button>
            <button type="button" class="button button-primary" data-gallery>${icon('gallery')} Levar à galeria</button>
            <p class="lab-help" data-export-status role="status"></p>
          </footer>
        </section>

        <section class="lab-trial" aria-labelledby="lab-trial-title">
          <div class="lab-trial-copy">
            <p class="lab-kicker">Ensaio guiado · modelo didático</p>
            <h2 id="lab-trial-title">O que muda com mais luz?</h2>
            <p>A folha de jiboia, a máscara de mariposa e o tempo são os mesmos nas duas amostras. Deslize a divisão para comparar duas intensidades de luz na escala do modelo.</p>
          </div>
          <div class="lab-trial-instrument">
            <div class="lab-trial-badges"><span><b>A</b> Menos luz · ${lowLight.light}%</span><span><b>B</b> Mais luz · ${example.light}%</span></div>
            <div class="lab-trial-image" role="group" aria-label="A mesma folha com menos luz à esquerda e mais luz à direita. A imagem da mariposa aparece com mais contraste onde a exposição é maior." aria-busy="true">
              <img data-trial-image="low" width="${specimenWidth}" height="${specimenHeight}" alt="" draggable="false" hidden>
              <img data-trial-image="high" width="${specimenWidth}" height="${specimenHeight}" alt="" draggable="false" hidden>
              <span class="lab-trial-divider" aria-hidden="true"><i></i></span>
              <p class="lab-trial-status" role="status">Preparando as amostras…</p>
            </div>
            <div class="lab-trial-controls">
              <button type="button" data-trial-position="100" aria-label="Mostrar só a amostra A, com menos luz" aria-pressed="false">A</button>
              <input type="range" min="0" max="100" value="50" data-trial-range aria-label="Posição da divisão entre as amostras A e B" aria-valuetext="Metade de cada amostra">
              <button type="button" data-trial-position="0" aria-label="Mostrar só a amostra B, com mais luz" aria-pressed="false">B</button>
            </div>
            <p class="lab-credit">${credit(getPlant(example.leaf), escape, true)}</p>
          </div>
          <div class="lab-trial-context">
            <p class="lab-trial-reading"><strong>Repare no contorno.</strong> Com mais luz, o fundo clareia mais e a mariposa se destaca.</p>
            <div class="lab-trial-actions">
              <button class="button button-primary" type="button" data-save-trial disabled>${icon('gallery')} Guardar comparação</button>
              <button class="button button-secondary" type="button" data-open-setup>Montar outro ensaio</button>
            </div>
          </div>
        </section>

        <aside class="lab-science lab-panel">
          <div class="lab-science-copy">
            <header class="lab-panel-heading"><div><p class="lab-kicker">Fitotipia na prática</p><h2>O que a luz muda?</h2></div></header>
            <p>Na folha de maracujá da fotografia, a luz clareou as áreas expostas. Onde a máscara protegeu a folha, ficaram mais pigmentos. O retrato aparece nesse contraste, com as nervuras visíveis nos dois tons.</p>
            <p>O modelo digital ilustra o desbotamento com valores relativos. Na prática, o resultado depende da espécie, da condição da folha e da exposição.</p>
          </div>
          <figure class="lab-real">
            <img src="assets/real-fitotipia.webp" width="817" height="1350" loading="lazy" alt="Retrato de um músico Salasaka revelado no tecido da folha de maracujá, com nervuras visíveis na imagem.">
            <figcaption>Fitotipia real em folha de maracujá. <a href="https://doi.org/10.3390/jzbg6030041" target="_blank" rel="noopener">Larrea Solórzano et al. (2025), fig. 1</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>.</figcaption>
          </figure>
        </aside>
      </section>`;

    const find = selector => root.querySelector(selector);
    const form = find('#lab-setup');
    const mount = find('.lab-mount');
    const comparator = find('.lab-trial-image');
    const comparatorRange = find('[data-trial-range]');
    const comparatorButtons = [...root.querySelectorAll('[data-trial-position]')];
    const saveTrial = find('[data-save-trial]');
    const activityNode=find('.lab-demo');
    const activity=attachActivity(activityNode);
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let active = true;
    let dragging = null;
    let trialPointer = null;

    function setComparison(position) {
      comparatorRange.value = String(position);
      comparator.style.setProperty('--lab-divider', position + '%');
      const value = position === 50 ? 'Metade de cada amostra' : position === 0 ? 'Só a amostra B' : position === 100 ? 'Só a amostra A' : position + '% da amostra A';
      comparatorRange.setAttribute('aria-valuetext', value);
      comparatorButtons.forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.trialPosition) === position)));
    }

    function compareAt(event) {
      const bounds = comparator.getBoundingClientRect();
      if (bounds.width) setComparison(number(100 * (event.clientX - bounds.left) / bounds.width, 50));
    }

    comparatorRange.addEventListener('input', () => setComparison(Number(comparatorRange.value)));
    comparatorButtons.forEach(button => button.addEventListener('click', () => setComparison(Number(button.dataset.trialPosition))));
    comparator.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      trialPointer = event.pointerId;
      comparator.setPointerCapture?.(event.pointerId);
      compareAt(event);
    });
    comparator.addEventListener('pointermove', event => {
      if (trialPointer === event.pointerId) compareAt(event);
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      comparator.addEventListener(type, event => {
        if (trialPointer === event.pointerId) trialPointer = null;
      });
    }

    Promise.all([developedResult(lowLight), developedResult(example)]).then(results => {
      if (!active) return;
      root.querySelectorAll('[data-trial-image]').forEach((image, index) => {
        image.src = results[index].src;
        image.hidden = false;
      });
      comparator.setAttribute('aria-busy', 'false');
      comparator.querySelector('.lab-trial-status').hidden = true;
      saveTrial.disabled = false;
    }, () => {
      if (!active) return;
      comparator.setAttribute('aria-busy', 'false');
      comparator.querySelector('.lab-trial-status').textContent = 'Não foi possível preparar as amostras.';
    });

    function drawMount() {
      const plant = getPlant(config.leaf);
      mount.innerHTML = specimen(config, escape, true);
      find('[data-leaf-credit]').innerHTML = credit(plant, escape);
      find('[data-scientific]').textContent = plant.scientific;
    }

    function reposition(x, y) {
      config.x = number(x, 50, 15, 85);
      config.y = number(y, 50, 15, 85);
      const material = mount.querySelector('.lab-material');
      material.style.setProperty('--mask-x', config.x + '%');
      material.style.setProperty('--mask-y', config.y + '%');
    }

    function atPointer(event) {
      const bounds = mount.querySelector('.lab-material').getBoundingClientRect();
      reposition(100 * (event.clientX - bounds.left) / bounds.width, 100 * (event.clientY - bounds.top) / bounds.height);
    }

    function save() {
      store.set('lab-settings-photo', { ...config });
    }

    mount.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      dragging = event.pointerId;
      mount.setPointerCapture?.(event.pointerId);
      mount.focus({ preventScroll: true });
      atPointer(event);
    });
    mount.addEventListener('pointermove', event => {
      if (dragging === event.pointerId) atPointer(event);
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      mount.addEventListener(type, event => {
        if (dragging !== event.pointerId) return;
        dragging = null;
        save();
      });
    }
    mount.addEventListener('keydown', event => {
      const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
      if (!direction) return;
      event.preventDefault();
      reposition(config.x + direction[0] * (event.shiftKey ? 10 : 3), config.y + direction[1] * (event.shiftKey ? 10 : 3));
      save();
    });
    find('[data-center]').addEventListener('click', () => {
      reposition(50, 50);
      save();
    });
    form.addEventListener('change', event => {
      const input = event.target;
      if (input.name === 'leaf' || input.name === 'mask') {
        config[input.name] = input.value;
        if (input.name === 'leaf') find('[data-museum-transfer]').hidden = true;
        drawMount();
      }
      save();
    });
    for (const key of ['light', 'duration']) {
      const control = find('#lab-' + key);
      control.addEventListener('input', () => {
        config[key] = Number(control.value);
        find('#lab-' + key + '-value').textContent = config[key] + (key === 'light' ? '%' : '/100');
        if (key === 'light') find('[data-light-transfer]').hidden = true;
      });
    }

    function printCard(run, original, sample) {
      const plant = getPlant(run.leaf);
      const mask = getMask(run.mask);
      const label = original ? 'Antes · folha original' : sample ? 'Depois · impressão revelada' : 'Ensaio ' + run.id + ' · impressão revelada';
      const conditions = original ? plant.name : plant.name + ' · ' + mask.name + ' · Luz ' + run.light + '% · Tempo ' + run.duration + '/100';
      const description = scorch(run)
        ? 'Folha de ' + plant.name + ' queimada pelo excesso de luz e tempo: escureceu inteira e a silhueta de ' + mask.name.toLowerCase() + ' quase sumiu.'
        : run.light && run.duration
        ? 'Folha de ' + plant.name + ' com a silhueta de ' + mask.name.toLowerCase() + ' preservada e pigmentos clareados nas áreas que receberam luz.'
        : 'Folha de ' + plant.name + ' que mantém a cor original, com exposição zero.';
      const view = original ? specimen(run, escape) : '<div class="motion-before" aria-hidden="true">' + specimen(run, escape) + '</div><img class="lab-developed" width="' + specimenWidth + '" height="' + specimenHeight +
        '" data-developed-run="' + run.id + '" alt="' + escape(description) + '" hidden><p class="lab-plate-status" role="status">Revelando impressão…</p>';
      return '<figure class="lab-print"><figcaption><strong>' + label + '</strong><span>' + escape(conditions) +
        '</span></figcaption><div class="lab-plate lab-photo-plate">' + view +
        '</div><p class="lab-credit">' + credit(plant, escape, !original) + '</p></figure>';
    }

    function fillResults(runs) {
      for (const image of root.querySelectorAll('[data-developed-run]')) {
        const run = runs.find(item => String(item.id) === image.dataset.developedRun);
        const status = image.nextElementSibling;
        developedResult(run).then(result => {
          if (!active || !image.isConnected) return;
          image.src = result.src;
          image.hidden = false;
          status.hidden = true;
        }, () => {
          if (active && image.isConnected) status.textContent = 'Não foi possível revelar a impressão.';
        });
      }
    }

    function drawResults() {
      const sample = !selected;
      const run = history.find(item => item.id === selected) || example;
      const other = history.find(item => item.id === baseline);
      const options = history.map(item => '<option value="' + item.id + '">Ensaio ' + item.id + ' · ' + escape(getPlant(item.leaf).name) + '</option>').join('');
      const compare = find('[data-compare]');
      const result = find('[data-result]');
      find('[data-result-kicker]').textContent = sample ? 'Exemplo do modelo didático' : 'Histórico de até 3 ensaios';
      const controlled = other && run.light !== other.light && ['leaf', 'mask', 'duration', 'x', 'y'].every(key => run[key] === other[key]);
      find('[data-result-note]').textContent = scorch(run)
        ? 'A folha queimou! Com luz e tempo perto do máximo, ela secou e escureceu até sob a máscara, e o desenho quase sumiu. Na fitotipia real, exposição demais também estraga a folha. Tente com menos luz ou menos tempo.'
        : controlled
        ? 'Neste par, só a intensidade da luz muda. Compare o contraste entre a figura protegida e a área exposta.'
        : run.light && run.duration
          ? 'A luz clareia a superfície exposta. Onde a máscara protegeu a folha, o desenho conserva a cor e as nervuras.'
          : 'Com a exposição zerada, toda a folha conserva a cor original.';
      find('.lab-print-controls').hidden = sample;
      find('.lab-output').hidden = sample;
      compare.innerHTML = '<option value="original">Folha original</option>' + options;
      result.innerHTML = options;
      compare.value = String(baseline);
      if (selected) result.value = String(selected);
      find('[data-prints]').innerHTML = printCard(other || run, !other, sample) + printCard(run, false, sample);
      fillResults(other ? [run, other] : [run]);
    }

    function focusResults() {
      const title = find('#lab-results-title');
      title.focus({ preventScroll: true });
      title.scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : 'smooth' });
    }

    find('[data-compare]').addEventListener('change', event => {
      baseline = event.target.value === 'original' ? 'original' : Number(event.target.value);
      drawResults();
    });
    find('[data-result]').addEventListener('change', event => {
      selected = Number(event.target.value);
      drawResults();
    });
    find('[data-show-example]').addEventListener('click', focusResults);
    find('[data-open-setup]').addEventListener('click', () => {
      const title = find('#lab-materials-title');
      title.focus({ preventScroll: true });
      title.scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : 'smooth' });
    });

    saveTrial.addEventListener('click', () => {
      const sameConditions = (a, b) => ['leaf', 'mask', 'duration', 'light', 'x', 'y'].every(key => a[key] === b[key]);
      const existingLow = history.find(run => sameConditions(run, lowLight));
      const existingHigh = history.find(run => sameConditions(run, example));
      if (existingLow && existingHigh) {
        baseline = existingLow.id;
        selected = existingHigh.id;
      } else {
        const next = (history[0]?.id || 0) + 1;
        const first = { ...lowLight, id: next };
        const second = { ...example, id: next + 1 };
        developed.set(first, developedResult(lowLight));
        developed.set(second, developedResult(example));
        history = [second, first, ...history].slice(0, 3);
        baseline = first.id;
        selected = second.id;
        store.set('lab-history-photo', history);
      }
      drawResults();
      focusResults();
    });

    form.addEventListener('submit', event => {
      event.preventDefault();
      const run = { ...config, id: (history[0]?.id || 0) + 1 };
      baseline = history[0]?.id || 'original';
      history = [run, ...history].slice(0, 3);
      selected = run.id;
      save();
      store.set('lab-history-photo', history);
      drawResults();
      activityNode.querySelector('h2').focus({preventScroll:true});
      activityNode.scrollIntoView({block:'nearest',behavior:reduced?'instant':'smooth'});
      activity.start({
        label:`${getPlant(run.leaf).name} · ${getMask(run.mask).name} · Luz ${run.light}% · Tempo ${run.duration}/100`,
        light:run.light, onFinish:focusResults
      });
    });

    for (const action of ['download', 'gallery']) {
      const button = find('[data-' + action + ']');
      button.addEventListener('click', async () => {
        const run = history.find(item => item.id === selected);
        if (!run) return;
        button.disabled = true;
        const status = find('[data-export-status]');
        status.textContent = 'Preparando o ensaio…';
        try {
          const image = await exportResult(run);
          if (!active) return;
          if (action === 'download') {
            const anchor = document.createElement('a');
            anchor.href = image;
            anchor.download = 'fitotipia-ensaio-' + run.id + '.jpg';
            anchor.click();
            status.textContent = 'Imagem pronta para baixar.';
          } else {
            const plant = getPlant(run.leaf);
            const draft = {
              image, run: settings(run), leaf: plant.name, mask: getMask(run.mask).name,
              exposure: 'Luz ' + run.light + '% · Tempo ' + run.duration + '/100',
              credit: plant.credit || plant.author, source: plant.source,
              license: plant.license, licenseUrl: plant.licenseUrl
            };
            const saved = store.set('draft', draft);
            if (saved || store.get('draft', null)?.image === image) api.go('gallery');
            else status.textContent = 'Não foi possível guardar o ensaio para a galeria. ' + api.storageHint;
          }
        } catch {
          if (active) status.textContent = 'Não foi possível preparar a imagem. Tente novamente.';
        } finally {
          button.disabled = false;
        }
      });
    }

    drawMount();
    drawResults();
    if (receivedLight || museumPlant) save();
    return () => { active = false; activity.stop(); };
  };
})();
