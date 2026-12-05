(() => {
  'use strict';

  const paths = {
    portal: '<path d="M3 10.5 12 3l9 7.5V21H3z"/><path d="M9 21v-7h6v7"/>',
    museum: '<path d="m3 9 9-5 9 5H3Zm2 3v5m5-5v5m4-5v5m5-5v5M3 21h18"/>',
    lab: '<path d="M9 3h6m-5 0v7l-5.5 8.2A1.8 1.8 0 0 0 6 21h12a1.8 1.8 0 0 0 1.5-2.8L14 10V3M8 15h8"/><path d="M10 18h.01m3-1h.01"/>',
    challenge: '<path d="M8 21h8m-4-4v4M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M7 6H4.5a2.5 2.5 0 0 0 2.6 4M17 6h2.5a2.5 2.5 0 0 1-2.6 4"/>',
    game: '<path d="M7.5 7h9a4 4 0 0 1 3.9 3.2l1.1 5.7a2.2 2.2 0 0 1-3.8 1.9L15 15H9l-2.7 2.8a2.2 2.2 0 0 1-3.8-1.9l1.1-5.7A4 4 0 0 1 7.5 7Z"/><path d="M8 10v4m-2-2h4m5 0h.01m3 1h.01"/>',
    observatory: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
    gallery: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.2"/><path d="m4 17 4.5-4.5 3.5 3.2 4.2-5.2L21 16"/>',
    leaf: '<path d="M20.5 3.5C10 3.2 4.2 7.1 5 13.8c.8 6.5 8 6.3 11.7 2.4 3.1-3.4 3.8-8.4 3.8-12.7ZM3 21c3.4-4.5 6.4-7.3 10.1-9.6"/>',
    sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2.2m0 14.6v2.2M2.5 12h2.2m14.6 0h2.2M5.3 5.3l1.6 1.6m10.2 10.2 1.6 1.6m0-13.4-1.6 1.6M6.9 17.1l-1.6 1.6"/><path d="M12 9.5a2.5 2.5 0 0 1 2.5 2.5" opacity=".55"/>',
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    upload: '<path d="M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5"/>',
    download: '<path d="M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5"/>',
    reset: '<path d="M4 11a8 8 0 1 1 2 6m-2-6V5m0 6h6"/>',
    book: '<path d="M4 5h7l1 2 1-2h7v14h-7l-1 1-1-1H4zm8 2v13"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m3 17 5-5 4 4 4-5 5 6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 10.5v5m0-8h.01"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    chevron: '<path d="m10 6 6 6-6 6"/>',
    map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15"/>',
    layers: '<path d="m3 8 9-5 9 5-9 5-9-5Zm0 4 9 5 9-5M3 16l9 5 9-5"/>',
    sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6m2.5-8.5a7.5 7.5 0 0 1 0 11"/>',
    mute: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="m16 9.5 5 5m0-5-5 5"/>',
  };

  const rooms = [
    {id:'portal', hash:'portal', nav:'Portal', title:'Portal de entrada', text:'Volte ao começo e veja os ambientes do seu percurso.', action:'Você está aqui'},
    {id:'museum', hash:'museu', nav:'Museu', title:'Museu digital', text:'Visite o acervo com o professor Delton, examine fósseis e teste o telescópio.', action:'Explorar o museu'},
    {id:'lab', hash:'laboratorio', nav:'Laboratório', title:'Laboratório virtual', text:'Monte a experiência, regule a luz e revele sua impressão.', action:'Fazer um experimento'},
    {id:'challenge', hash:'desafio', nav:'Desafio', title:'Desafio da fitotipia', text:'Reproduza impressões-alvo em cinco fases e ganhe estrelas.', action:'Aceitar o desafio'},
    {id:'game', hash:'expedicao', nav:'Expedição', title:'Expedição botânica', text:'Explore a trilha em pixel art, monte uma prensa e revele uma impressão.', action:'Começar a trilha'},
    {id:'observatory', hash:'observatorio', nav:'Observatório', title:'Observatório ambiental', text:'Investigue como a vegetação, o solo e a sombra se relacionam na cidade.', action:'Observar o ambiente'},
    {id:'gallery', hash:'galeria', nav:'Galeria', title:'Galeria Ciência que Circula', text:'Monte uma exposição em 8 bits e registre o que você descobriu.', action:'Montar a exposição'},
  ];

  const stage = document.querySelector('#conteudo');
  const root = document.querySelector('#room');
  const menu = document.querySelector('#menu-toggle');
  const nav = document.querySelector('#routes');
  const journal = document.querySelector('#journal');
  const journalOpen = document.querySelector('#journal-open');
  const desktop = window.matchMedia('(min-width: 891px)');
  const memory = Object.create(null);
  const storagePrefix = 'ciencia-circula:';
  const journalKeys = new Set(['museum-observed', 'lab-history-photo', 'fieldNote', 'galleryEntries', 'draft', 'gameDiscoveries', 'gameCompleted', 'gameScore', 'challenge', 'challenge-junior', 'challenge-mestre', 'mark', 'album']);
  const challengeKeys = [['challenge', 'Normal'], ['challenge-junior', 'Júnior'], ['challenge-mestre', 'Mestre']];
  const visitSteps = [
    {key:'museu', icon:'leaf', title:'Observe uma folha', cue:'Escolha um detalhe no herbário e anote o que viu.'},
    {key:'laboratorio', icon:'lab', title:'Teste a luz', cue:'Compare duas exposições mantendo a mesma folha e máscara.'},
    {key:'galeria', icon:'gallery', title:'Conte a descoberta', cue:'Registre o que mudou e veja seu resultado no mural.'},
  ];
  let current = null;
  let cleanup = null;

  function icon(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (paths[name] || paths.leaf) + '</svg>';
  }

  function escape(value) {
    return String(value ?? '').replace(/[&<>"']/g, character =>
      ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[character]);
  }

  const store = {
    get(key, fallback) {
      if (Object.hasOwn(memory, key)) return memory[key];
      try {
        const value = localStorage.getItem(storagePrefix + key);
        return value === null ? fallback : JSON.parse(value);
      } catch {
        return fallback;
      }
    },
    set(key, value, {durable = false} = {}) {
      let saved = true;
      try {
        localStorage.setItem(storagePrefix + key, JSON.stringify(value));
      } catch {
        saved = false;
      }
      if (saved || !durable) memory[key] = value;
      if (window.Album?.KEYS.has(key)) checkAlbum();
      if (key === 'visited' || journalKeys.has(key)) updateJourney();
      return saved;
    },
  };

  function go(id) {
    const room = rooms.find(item => item.id === id);
    if (room) location.hash = room.hash;
  }

  // Dica exibida quando o localStorage recusa uma gravação (geralmente por falta de espaço).
  const storageHint = 'O espaço deste navegador pode estar cheio. Remova descobertas antigas do mural ou use “Novo visitante” no caderno.';
  const api = {icon, escape, store, go, storageHint, openJournal};
  const specimens = Array.isArray(window.Botany) ? window.Botany : Object.values(window.Botany || {});
  const byId = id => specimens.find(specimen => specimen.id === id);
  const realPrintSource = 'https://doi.org/10.3390/jzbg6030041';

  function photoCredit(specimen, cropped = false) {
    if (!specimen?.source) return '';
    return `<a href="${escape(specimen.source)}" target="_blank" rel="noopener">${escape(specimen.author)} · ${escape(specimen.license)}</a>${cropped ? ' · recorte' : ''}`;
  }

  const dataImage = value => typeof value === 'string' && /^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(value) ? value : '';

  function journalData() {
    const observation = store.get('museum-observed', null);
    const plant = specimens.find(item => item.scientific === observation?.scientific);
    const runs = store.get('lab-history-photo', []);
    const trials = Array.isArray(runs) ? runs.filter(run => byId(run?.leaf) && Number.isFinite(run.light) && Number.isFinite(run.duration)) : [];
    const trial = trials[0] || null;
    const discoveries = store.get('gameDiscoveries', []);
    // Cada nível do Desafio guarda as estrelas numa chave própria (js/challenge.js, LEVELS).
    const challengeLevels = challengeKeys.map(([key, name]) => {
      const best = store.get(key, null)?.best;
      const valid = Array.isArray(best) ? best.filter(Number.isInteger) : [];
      return {key, name, stars: valid.reduce((sum, value) => sum + Math.max(0, Math.min(3, value)), 0), phases: valid.filter(value => value > 0).length};
    }).filter(item => item.phases);
    // O QR do caderno leva só o nível Normal (js/takeaway.js).
    const challengePhases = challengeLevels.find(item => item.key === 'challenge')?.phases || 0;
    const field = store.get('fieldNote', null);
    const submitted = store.get('galleryEntries', []);
    const publications = Array.isArray(submitted) ? submitted.filter(item => typeof item?.note === 'string' && item.note.trim()) : [];
    const publication = publications[0] || null;
    const draft = store.get('draft', null);
    const printImage = dataImage(publication?.image || draft?.image);
    const markImage = dataImage(store.get('mark', null)?.image);
    const done = [Boolean(plant), Boolean(trial), Boolean(publication)];
    return {markImage, observation, plant, trial, trials, discoveries, challengeLevels, challengePhases, field, publication, publications, printImage, done};
  }

  // Na tela o caderno mostra o registro mais recente de cada tipo. Os anteriores entram só na impressão.
  function printOnlyEntry(heading, description, photo = '') {
    return `<article class="journal-entry is-recorded journal-extra"><span class="journal-entry-icon" aria-hidden="true">${icon('check')}</span><div><h3>${heading}</h3>${description}</div>${photo}</article>`;
  }

  function journalEntry(heading, description, action, hash, symbol, saved, photo = '') {
    return `<article class="journal-entry${saved ? ' is-recorded' : ''}">
      <span class="journal-entry-icon" aria-hidden="true">${icon(saved ? 'check' : symbol)}</span>
      <div><h3>${heading}</h3>${description}<a href="#${hash}">${action}</a></div>${photo}</article>`;
  }

  function drawJournal(data) {
    const {markImage, observation, plant, trial, trials, discoveries, challengeLevels, challengePhases, field, publication, publications, printImage, done} = data;
    const count = Array.isArray(discoveries) ? Math.min(4, discoveries.length) : 0;
    const note = typeof field?.text === 'string' && field.text.trim();
    const masks = {mariposa:'Mariposa', lua:'Lua', ramo:'Ramo'};
    const plantThumb = plant ? `<figure class="journal-thumb"><img src="${escape(plant.cut || plant.photo)}" alt="Folha de ${escape(plant.name)}"><figcaption>${photoCredit(plant, Boolean(plant.cut))}</figcaption></figure>` : '';
    const plateThumb = (image, credit) => image ? `<figure class="journal-thumb journal-print-image"><img src="${image}" alt="Resultado de fitotipia do visitante"><figcaption>Simulação didática${typeof credit === 'string' && credit ? `<span class="journal-paper"> · ${escape(credit)} · recorte e simulação</span>` : ''}</figcaption></figure>` : '';
    const printThumb = plateThumb(printImage, (publication?.image ? publication : store.get('draft', null))?.credit);
    const trialText = run => `<p>${escape(byId(run.leaf).name)} · ${escape(masks[run.mask] || 'Máscara selecionada')}</p><p>Luz ${escape(run.light)}% · Tempo ${escape(run.duration)}/100 · valores relativos</p>`;
    const discoveryText = item => `<p><b>${escape(item.title || 'Minha descoberta')}</b></p><p>${escape(item.note)}</p>`
      + (item.leaf || item.fieldPoint ? `<p class="journal-paper">${escape([item.leaf, item.exposure, item.fieldPoint && `Ponto no observatório: ${item.fieldPoint}`].filter(Boolean).join(' · '))}</p>` : '');
    const more = (total, one, many) => total > 1 ? `<p class="journal-more">+ ${total - 1} ${total === 2 ? one : many} (entram no PDF)</p>` : '';
    document.querySelector('#journal-entries').innerHTML = [
      journalEntry('Espécime observado', plant
        ? `<p><b>${escape(plant.name)}</b> · <i>${escape(plant.scientific)}</i></p>${observation.detail ? `<p>${escape(observation.detail)}</p>` : ''}`
        : '<p>Observe a forma ou as nervuras de uma folha e guarde o detalhe.</p>', plant ? 'Voltar ao herbário' : 'Observar no museu', 'museu', 'leaf', plant, plantThumb),
      journalEntry('Ensaio de fitotipia', trial
        ? trialText(trial) + more(trials.length, 'ensaio no laboratório', 'ensaios no laboratório')
        : '<p>Compare o efeito de duas intensidades de luz na mesma folha.</p>', trial ? 'Voltar à bancada' : 'Experimentar na bancada', 'laboratorio', 'lab', trial, publication?.image ? '' : printThumb),
      ...trials.slice(1).map(run => printOnlyEntry('Ensaio de fitotipia', trialText(run))),
      journalEntry('Sua marca na folha', markImage ? '<p>O desenho protegeu a folha da luz e virou imagem.</p>'
        : '<p>Desenhe com o dedo ou escreva, e revele na folha.</p>', markImage ? 'Fazer outra' : 'Desenhar na folha', 'marca', 'sun', markImage, plateThumb(markImage)),
      journalEntry('Descoberta no mural', publication
        ? discoveryText(publication) + more(publications.length, 'descoberta no mural', 'descobertas no mural')
        : '<p>Conte com suas palavras o que mudou na folha.</p>', publication ? 'Ver no mural' : 'Registrar na galeria', 'galeria', 'gallery', publication, publication?.image ? printThumb : ''),
      ...publications.slice(1).map(item => printOnlyEntry('Descoberta no mural', discoveryText(item), plateThumb(dataImage(item.image), item.credit))),
      journalEntry('Expedição botânica', count ? `<p>${count} de 4 registros na trilha${count >= 4 ? '. Expedição concluída!' : '.'}</p>`
        : '<p>Siga a trilha e investigue a luz com Íris.</p>', count ? 'Ver registros na trilha' : 'Jogar expedição', 'expedicao', 'game', count),
      journalEntry('Desafio da fitotipia', challengeLevels.length
        ? challengeLevels.map(item => `<p>${challengeLevels.length > 1 || item.key !== 'challenge' ? `${item.name}: ` : ''}★ ${item.stars} de 15 estrelas · ${item.phases} de 5 fases vencidas${item.phases === 5 ? '. Desafio concluído!' : '.'}</p>`).join('')
        : '<p>Reproduza impressões-alvo em cinco fases e ganhe estrelas.</p>', challengeLevels.length ? 'Voltar ao desafio' : 'Jogar o desafio', 'desafio', 'challenge', challengeLevels.length),
      journalEntry('Nota ambiental', note ? `<p>${escape(field.text)}</p>` : '<p>Veja onde a sombra muda numa paisagem urbana.</p>', note ? 'Voltar ao observatório' : 'Observar a paisagem', 'observatorio', 'observatory', note),
    ].join('');
    const album = document.querySelector('#journal-album');
    if (window.Album) window.Album.draw(album, store, {icon, escape});
    else album.hidden = true;
    document.querySelector('#journal-progress').textContent = `${done.filter(Boolean).length} de ${visitSteps.length} ações do roteiro`;
    const portable = done.some(Boolean) || note || count || challengePhases;
    document.querySelector('#journal-takeaway').disabled = !portable; // o desenho tem um QR code só dele, em js/mark.js
    document.querySelector('#journal-print').disabled = !portable && !markImage && !challengeLevels.length;
  }

  // O botão do caderno dá um pulinho quando entra um registro novo (e não quando algo é apagado).
  let lastRecords = null;
  function signalRecord() {
    const size = value => Array.isArray(value) ? value.length : 0;
    const runs = store.get('lab-history-photo', []);
    const best = challengeKeys.flatMap(([key]) => Array.isArray(store.get(key, null)?.best) ? store.get(key, null).best : []);
    const records = {
      texts: [store.get('museum-observed', null)?.scientific || '', store.get('fieldNote', null)?.text || '', store.get('mark', null)?.id || ''],
      counts: [size(runs) ? Number(runs[0]?.id) || 0 : 0, size(store.get('gameDiscoveries', [])), size(store.get('galleryEntries', [])),
        size(best) ? best.reduce((sum, value) => sum + (Number(value) || 0), 0) : 0, size(store.get('album', []))],
    };
    const added = lastRecords && (records.texts.some((text, index) => text && text !== lastRecords.texts[index])
      || records.counts.some((count, index) => count > lastRecords.counts[index]));
    lastRecords = records;
    if (!added) return;
    journalOpen.classList.remove('motion-recorded');
    void journalOpen.offsetWidth;
    journalOpen.classList.add('motion-recorded');
  }

  function updateJourney() {
    const seen = store.get('visited', []);
    const visited = rooms.filter(room => Array.isArray(seen) && seen.includes(room.id));
    const count = document.querySelector('#journey-count');
    count.textContent = `${visited.length}/${rooms.length} visitados`;
    document.querySelector('#journey-track').innerHTML = rooms.map(room =>
      `<span class="${visited.includes(room) ? 'visited' : ''}"></span>`).join('');
    const data = journalData();
    const completed = data.done.filter(Boolean).length;
    journalOpen.innerHTML = `${icon('book')} <span>Caderno</span><output aria-label="${completed} de ${visitSteps.length} ações do roteiro">${completed}/${visitSteps.length}</output>`;
    journalOpen.setAttribute('aria-label', `Caderno de campo, ${completed} de ${visitSteps.length} ações do roteiro`);
    root.querySelectorAll('[data-visit-step]').forEach((item, index) => {
      item.classList.toggle('is-recorded', data.done[index]);
      item.querySelector('[data-visit-mark]').textContent = data.done[index] ? 'Registrado' : `Etapa ${index+1}`;
    });
    if (journal.open) drawJournal(data);
    signalRecord();
  }

  function setMenu(open, restoreFocus = false) {
    const expanded = open && !desktop.matches;
    menu.setAttribute('aria-expanded', String(expanded));
    menu.innerHTML = icon(expanded ? 'close' : 'menu') + '<span>Ambientes</span>';
    nav.classList.toggle('is-open', expanded);
    nav.inert = !desktop.matches && !expanded;
    if (expanded) nav.querySelector('[aria-current]')?.focus();
    if (restoreFocus) menu.focus();
  }

  function cardArt(room) {
    if (room.id === 'lab') {
      return '<div class="preview-lab"><img src="assets/fitotipia-example.webp" alt="" loading="lazy"></div>';
    }
    // Capa da Expedição: o mapa atual (duas pontes) com a cabana, Íris e a exploradora, montada a partir das peças do jogo.
    if (room.id === 'game') return '<img class="pixel-preview" src="assets/game-cover.png" alt="" loading="lazy">';
    if (room.id === 'challenge') return '<img src="assets/fitotipia-shade.webp" alt="" loading="lazy">';
    if (room.id === 'museum') return `<img src="assets/specimen-dried.webp" alt="" loading="lazy">`;
    if (room.id === 'observatory') return '<img src="assets/rooms-ibirapuera.webp" alt="" loading="lazy">';
    if (room.id === 'gallery') {
      return '<img class="pixel-preview" src="assets/rooms-curation.png" alt="" loading="lazy">';
    }
    return '<div class="preview-portal" aria-hidden="true"><img src="assets/mark.svg" alt="" loading="lazy"><span>Ciência que<br>Circula.</span></div>';
  }

  // Folhas do portal: posição (%), tamanho (px), duração (s), atraso (s) e balanço (px).
  // As 9 primeiras também aparecem no celular. O movimento está em css/motion.css.
  const portalLeaves = [
    [6,26,17,-3,26], [24,18,22,-14,-22], [41,30,19,-8,30], [58,19,24,-20,-26], [76,27,18,-11,24], [91,20,21,-5,-20],
    [15,22,20,-17,-28], [50,23,23,-2,24], [84,17,19,-15,28], [33,16,25,-6,20], [67,24,20,-13,-30], [2,17,23,-19,22],
    [46,18,18,-16,-24], [29,25,21,-10,28], [71,16,24,-4,-18], [96,24,22,-12,-26], [11,16,18,-9,20], [37,20,20,-19,-22],
  ];

  function portal() {
    // O card do próprio portal saiu da grade para dar lugar ao Desafio (mantém 6 cards, 3×2).
    const ordered = ['museum','lab','challenge','game','observatory','gallery'];
    const pothos = byId('pothos');
    root.innerHTML = `
      <section class="portal-hero" aria-labelledby="portal-title">
        <span class="motion-leaves" aria-hidden="true"><i></i>${portalLeaves.map(([x,size,time,delay,sway]) => icon('leaf').replace('<svg ', `<svg style="--x:${x}%;--s:${size}px;--t:${time}s;--d:${delay}s;--w:${sway}px" `)).join('')}</span>
        <div class="hero-content">
          <p class="eyebrow hero-eyebrow"><span></span> Laboratório virtual de fitotipia</p>
          <h1 id="portal-title">Ciência que<br><em>Circula<span>.</span></em></h1>
          <p class="hero-lede">Como a luz revela uma imagem na própria folha? Observe um exemplo real, faça seu ensaio e guarde a descoberta num caderno de campo.</p>
          <div class="hero-actions">
            <a class="button button-primary" href="#desafio">${icon('challenge')} Jogar o Desafio</a>
            <a class="button button-secondary" href="#marca">${icon('sun')} Desenhar na folha</a>
            <a class="button button-secondary" href="#laboratorio">${icon('lab')} Revelar uma imagem</a>
            <a class="button button-secondary" href="#expedicao">${icon('game')} Jogar expedição</a>
          </div>
          <button type="button" class="hero-museum" data-visit-path>Seguir o roteiro da feira</button>
        </div>
        <section class="print-plate" aria-label="Exemplos de fitotipia">
          <div class="print-plate-tabs" aria-label="Escolha um exemplo">
            <button type="button" data-print="real" aria-controls="print-real" aria-pressed="true">${icon('leaf')} Fitotipia real</button>
            <button type="button" data-print="demo" aria-controls="print-demo" aria-pressed="false">${icon('layers')} Antes e depois</button>
          </div>
          <figure class="print-real" id="print-real" data-print-panel="real">
            <div class="print-photo">
              <img src="assets/real-fitotipia.webp" alt="Retrato de um músico Salasaka formado na própria folha de maracujá. As nervuras atravessam a imagem." width="817" height="1350" fetchpriority="high">
            </div>
            <figcaption class="print-notes">
              <span class="eyebrow print-label">Impressão em folha</span>
              <h2>O retrato está na folha.</h2>
              <p>Olhe as nervuras atravessando a imagem. O retrato do músico Salasaka aparece no contraste entre as partes expostas e protegidas da folha de maracujá.</p>
              <small><a href="${realPrintSource}" target="_blank" rel="noopener">Larrea Solórzano et al. (2025), fig. 1</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></small>
            </figcaption>
          </figure>
          <div class="print-demo" id="print-demo" data-print-panel="demo" hidden>
            <figure class="print-comparison">
              <div class="print-wipe" data-portal-wipe>
                <img src="assets/leaf-pothos-cut.webp" alt="Folha de jiboia antes da exposição" width="1004" height="643" loading="lazy">
                <img class="print-revealed" src="assets/fitotipia-example.webp" alt="Depois, uma mariposa verde aparece no tecido claro da mesma folha" width="1004" height="643" loading="lazy">
                <i aria-hidden="true"></i>
              </div>
              <figcaption><span>Depois de expor</span><span>Antes de expor</span></figcaption>
            </figure>
            <label class="print-slider" for="portal-reveal">Arraste a divisão na imagem ou use a barra</label>
            <input class="print-slide" id="portal-reveal" type="range" min="0" max="100" value="54" aria-valuetext="54% do resultado visível">
            <p><strong>Simulação didática.</strong> A mariposa conserva mais cor sob a máscara. A região ao redor clareia com a luz.</p>
            <small>${photoCredit(pothos, true)} e simulação</small>
          </div>
        </section>
      </section>
      <section class="visit-path" id="roteiro-feira" aria-labelledby="visit-title">
        <div class="visit-heading"><div><p class="eyebrow">Roteiro da feira</p><h2 id="visit-title">Da folha à descoberta</h2></div><button type="button" data-open-journal class="button button-secondary">${icon('book')} Abrir meu caderno</button></div>
        <ol class="visit-steps">
          ${visitSteps.map((step, index) => `<li data-visit-step><a href="#${step.key}"><span class="visit-icon" aria-hidden="true">${icon(step.icon)}</span><span class="visit-copy"><small data-visit-mark>Etapa ${index+1}</small><strong>${step.title}</strong><span>${step.cue}</span></span></a></li>`).join('')}
        </ol>
      </section>
      <section class="portal-map" aria-labelledby="map-title">
        <div class="map-heading">
          <div><p class="eyebrow">${icon('map')} Exploração livre</p><h2 id="map-title">Escolha seu ambiente</h2></div>
          <p>Abra qualquer ambiente para explorar no seu ritmo.</p>
        </div>
        <div class="room-grid">
          ${ordered.map(id => {
            const item = rooms.find(room => room.id === id);
            return `<a class="room-card room-card-${id}" href="#${item.hash}"${id === 'portal' ? ' aria-current="location"' : ''}>
              <div class="room-cover">${cardArt(item)}<span class="card-icon">${icon(id)}</span></div>
              <div class="room-card-content"><h3>${item.title}</h3><p>${item.text}</p><span class="card-action">${item.action}</span></div>
            </a>`;
          }).join('')}
        </div>
      </section>`;
    const buttons = root.querySelectorAll('[data-print]');
    const panels = root.querySelectorAll('[data-print-panel]');
    buttons.forEach(button => button.addEventListener('click', () => {
      buttons.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
      panels.forEach(panel => { panel.hidden = panel.dataset.printPanel !== button.dataset.print; });
    }));
    const reveal = root.querySelector('#portal-reveal');
    const wipe = root.querySelector('[data-portal-wipe]');
    const setReveal = position => {
      wipe.style.setProperty('--reveal', `${position}%`);
      reveal.setAttribute('aria-valuetext', `${reveal.value}% do resultado visível`);
    };
    reveal.addEventListener('input', () => setReveal(reveal.value));
    // A divisão também se arrasta na própria imagem. A barra continua valendo, e é ela que o teclado usa.
    let wipePointer = null;
    const wipeAt = event => {
      const bounds = wipe.getBoundingClientRect();
      if (!bounds.width) return;
      const position = Math.min(100, Math.max(0, 100 * (event.clientX - bounds.left) / bounds.width));
      reveal.value = String(Math.round(position));
      setReveal(position);
    };
    wipe.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      wipePointer = event.pointerId;
      wipe.setPointerCapture?.(event.pointerId);
      wipeAt(event);
    });
    wipe.addEventListener('pointermove', event => { if (event.pointerId === wipePointer) wipeAt(event); });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      wipe.addEventListener(type, event => { if (event.pointerId === wipePointer) wipePointer = null; });
    }
    root.querySelector('[data-open-journal]').addEventListener('click', openJournal);
    root.querySelector('[data-visit-path]').addEventListener('click', () => {
      const path = root.querySelector('#roteiro-feira');
      path.querySelector('a').focus({preventScroll:true});
      path.scrollIntoView({block:'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    });
    updateJourney();
  }

  // Convite ao fim de cada ambiente, na ordem do menu. O último leva ao caderno.
  function nextStop(room) {
    const next = rooms[rooms.indexOf(room) + 1];
    const block = document.createElement('nav');
    block.className = 'next-stop';
    block.setAttribute('aria-label', 'Próxima parada');
    block.innerHTML = next
      ? `<span class="next-stop-icon" aria-hidden="true">${icon(next.id)}</span>
        <div><p class="eyebrow">Próxima parada</p><p class="next-stop-title">${next.title}</p><p>${next.text}</p></div>
        <div class="next-stop-actions"><a class="button button-secondary" href="#${next.hash}">${next.action} ${icon('arrow')}</a><a class="next-stop-home" href="#portal">Ver todos os ambientes</a></div>`
      : `<span class="next-stop-icon" aria-hidden="true">${icon('book')}</span>
        <div><p class="eyebrow">Fim do percurso</p><p class="next-stop-title">Veja o que você registrou</p><p>O caderno de campo reúne suas observações, ensaios e estrelas.</p></div>
        <div class="next-stop-actions"><button type="button" class="button button-secondary" data-next-journal>${icon('book')} Abrir meu caderno</button><a class="next-stop-home" href="#portal">Ver todos os ambientes</a></div>`;
    block.querySelector('[data-next-journal]')?.addEventListener('click', openJournal);
    return block;
  }

  function render() {
    // #marca não é um ambiente: abre o desenho por cima de onde a pessoa está.
    // #marca=… traz o desenho feito no estande, lido por QR code.
    const mark = /^#marca(?:=(.*))?$/.exec(location.hash);
    if (mark) {
      history.replaceState(null, '', '#' + (current?.hash || 'portal'));
      openMark?.(mark[1]);
    }
    // #relampago abre os jogos de 30 segundos (#relampago-folha, -prensa ou -sol vai direto a um deles).
    const quick = /^#relampago(?:-(folha|prensa|sol))?$/.exec(location.hash);
    if (quick) {
      history.replaceState(null, '', '#' + (current?.hash || 'portal'));
      api.openQuick?.(quick[1]);
    }
    const requested = location.hash.slice(1);
    const room = rooms.find(item => item.hash === requested) || rooms[0];
    if (room === current) return;
    const initial = current === null;
    current = room;
    cleanup?.();
    cleanup = null;

    const previous = store.get('visited', []);
    const visited = Array.isArray(previous) ? previous : [];
    if (!visited.includes(room.id)) store.set('visited', [...visited, room.id]);
    nav.querySelectorAll('.route-link').forEach(link => {
      if (link.dataset.room === room.id) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    updateJourney();

    document.title = room.id === 'portal'
      ? 'Ciência que Circula · Laboratório Virtual de Fitotipia'
      : `${room.title} · Ciência que Circula`;
    root.className = 'room-view view-' + room.id;
    root.replaceChildren();
    if (room.id === 'portal') portal();
    else if (window.Rooms?.[room.id]) {
      const result = window.Rooms[room.id](root, api);
      if (typeof result === 'function') cleanup = result;
      // Museu, Expedição e Galeria ocupam a tela toda e têm saídas no próprio mapa.
      if (!root.querySelector('.trail-game')) root.append(nextStop(room));
    } else {
      root.innerHTML = '<p role="status">Este ambiente está indisponível. <a href="#portal">Voltar ao portal</a></p>';
    }
    setMenu(false);
    if (!initial) {
      void root.offsetWidth; // reinicia a animação de entrada (css/motion.css)
      root.classList.add('motion-enter');
      window.scrollTo(0, 0);
      stage.focus({preventScroll:true});
    }
  }

  nav.innerHTML = rooms.map(room => `<a class="route-link" href="#${room.hash}" data-room="${room.id}">${icon(room.id)}<span>${room.nav}</span></a>`).join('')
    + '<button type="button" class="route-link sound-toggle" data-sound-toggle aria-pressed="false"></button>';
  // Som (js/sound.js): começa desligado. No computador o botão fica ao lado do caderno; no celular, no menu.
  function drawSound() {
    const on = Boolean(window.Sound?.enabled());
    document.querySelectorAll('[data-sound-toggle]').forEach(button => {
      button.hidden = !window.Sound;
      button.setAttribute('aria-pressed', String(on));
      button.innerHTML = `${icon(on ? 'sound' : 'mute')}<span>${on ? 'Som ligado' : 'Som desligado'}</span>`;
      button.title = on ? 'Desligar o som' : 'Ligar o som';
    });
  }
  document.addEventListener('click', event => {
    if (!event.target.closest('[data-sound-toggle]') || !window.Sound) return;
    window.Sound.set(!window.Sound.enabled());
    drawSound();
    window.Sound.play('hit');
  });
  drawSound();
  function openJournal() {
    setMenu(false);
    showResetConfirm(false);
    drawJournal(journalData());
    journal.showModal();
  }

  const toast = document.querySelector('#app-toast');
  let toastTimer = 0;
  function notify(text) {
    clearTimeout(toastTimer);
    // Como popover, o aviso sobe para a camada de cima e aparece também sobre janelas abertas
    // (jogos, desenho, caderno). Reabrir o põe acima da janela mais recente.
    try {
      if (toast.matches(':popover-open')) toast.hidePopover();
      toast.showPopover();
    } catch {
      // Navegador sem popover: o aviso aparece só fora das janelas.
    }
    toast.textContent = text;
    toast.classList.add('is-visible');
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 4500);
  }

  // Álbum de achados (js/album.js): confere as figurinhas quando muda um registro que pode dar uma.
  // quiet: só guarda, sem aviso (ao abrir o site com registros antigos).
  function checkAlbum(quiet = false) {
    const saved = store.get('album', []);
    const before = Array.isArray(saved) ? saved : [];
    const now = window.Album.earned(store);
    const fresh = now.filter(id => !before.includes(id));
    if (!fresh.length) return;
    store.set('album', now);
    if (!quiet) window.Sound?.play('sticker');
    if (!quiet) notify(fresh.length === 1 ? `Figurinha nova: ${window.Album.name(fresh[0])}! Veja o álbum no caderno.` : `${fresh.length} figurinhas novas! Veja o álbum no caderno.`);
  }

  // "Novo visitante": apaga tudo o que o site guardou neste aparelho.
  const resetButton = document.querySelector('#journal-reset');
  const resetConfirm = document.querySelector('#journal-reset-confirm');
  function showResetConfirm(open) {
    resetConfirm.hidden = !open;
    resetButton.hidden = open;
    resetButton.setAttribute('aria-expanded', String(open));
  }

  function resetVisitor() {
    // Desmonta o ambiente antes de limpar: alguns (como a expedição) salvam ao sair.
    cleanup?.();
    cleanup = null;
    current = null;
    try {
      // Lista as chaves antes de apagar: remover durante a varredura por índice faz o
      // navegador reordenar a lista e pular algumas.
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith(storagePrefix)) localStorage.removeItem(key);
      }
    } catch {
      // Sem acesso ao localStorage: limpar a memória já basta.
    }
    for (const key of Object.keys(memory)) delete memory[key];
    showResetConfirm(false);
    drawSound();
    document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());
    if (location.hash.slice(1) === 'portal') render();
    else location.hash = 'portal';
    window.scrollTo(0, 0);
    stage.focus({preventScroll: true});
    notify('Tudo limpo. O próximo visitante pode começar do zero.');
  }

  resetButton.addEventListener('click', () => {
    showResetConfirm(true);
    document.querySelector('#journal-reset-no').focus();
  });
  document.querySelector('#journal-reset-no').addEventListener('click', () => {
    showResetConfirm(false);
    resetButton.focus();
  });
  document.querySelector('#journal-reset-yes').addEventListener('click', resetVisitor);

  journalOpen.addEventListener('click', openJournal);
  journal.addEventListener('click', event => {
    if (event.target.closest('.journal-entry a[href^="#"], .journal-album a[href^="#"]')) journal.close();
  });
  document.querySelector('#journal-print').addEventListener('click', () => window.print());
  document.querySelector('#credits-list').innerHTML = [
    ...specimens.map(specimen => `<li><em>${escape(specimen.scientific)}</em> · ${photoCredit(specimen, Boolean(specimen.cut))}</li>`),
    '<li>Parque Ibirapuera · <a href="https://commons.wikimedia.org/wiki/File:Ibirapuera_Park_in_S%C3%A3o_Paulo.jpg" target="_blank" rel="noopener">Wilfredor · CC0</a></li>',
    '<li>Fotografia de costela-de-adão prensada · <a href="https://commons.wikimedia.org/wiki/File:Dried_Monstera_Deliciosa_Leaf.jpg" target="_blank" rel="noopener">A Bored Botanist · CC0</a></li>',
    '<li>Fitotipia · <a href="https://econtents.sbu.unicamp.br/eventos/index.php/pibic/article/view/1960" target="_blank" rel="noopener">Unicamp</a> · <a href="https://tede2.pucsp.br/handle/handle/43974" target="_blank" rel="noopener">PUC-SP</a> · <a href="https://noma.org/artist-talk-with-binh-danh/" target="_blank" rel="noopener">Museu de Arte de Nova Orleans</a></li>',
    `<li>Retrato real em folha de maracujá · <a href="${realPrintSource}" target="_blank" rel="noopener">Larrea Solórzano et al. (2025), figura 1</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></li>`,
    '<li>Fóssil <em>Dactylioceras commune</em> · <a href="https://commons.wikimedia.org/wiki/File:Dactylioceras_commune.jpg" target="_blank" rel="noopener">Fred Cherrygarden · CC BY-SA 4.0</a></li>',
    '<li>Corte de amonite · <a href="https://commons.wikimedia.org/wiki/File:Ammonite_cross-section.jpg" target="_blank" rel="noopener">Nikkimaria · CC BY-SA 3.0</a></li>',
    '<li>Trilobita <em>Elrathia kingii</em> · <a href="https://commons.wikimedia.org/wiki/File:Elrathia_kingii_(fossil_trilobites).jpg" target="_blank" rel="noopener">James St. John · CC BY 2.0</a></li>',
  ].join('');
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') === 'true';
    setMenu(!open, open);
  });
  nav.addEventListener('click', event => {
    if (event.target.closest('[aria-current="page"]')) setMenu(false, !desktop.matches);
  });
  desktop.addEventListener('change', () => setMenu(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') setMenu(false, true);
  });
  document.querySelector('.skip-link').addEventListener('click', event => {
    event.preventDefault();
    stage.focus();
  });
  const openMark = window.Marca?.setup({...api, notify});
  api.openQuick = window.Quick?.setup(api) || null;
  window.addEventListener('hashchange', render);
  if (window.Album) checkAlbum(true);
  render();

  window.Takeaway?.setup({store, escape, notify, openJournal});

  // Modo estande, só com ?estande no endereço: sem uso por 2 minutos, avisa, apaga os registros
  // e volta ao portal. ?estande=30 muda o tempo para 30 segundos (ensaio; mínimo 10).
  // Sem ninguém usando, o portal dá lugar à tela de chamada.
  const kioskParam = new URLSearchParams(location.search).get('estande');
  if (kioskParam !== null) {
    const idleLimit = Math.max(10, Number(kioskParam) || 120) * 1000;
    const countdown = 20;
    const warning = document.querySelector('#kiosk');
    const counter = warning.querySelector('.kiosk-count');
    let lastUse = Date.now();
    let warnedAt = 0;
    const note = document.createElement('span');
    note.textContent = `Modo estande ligado · reinicia após ${idleLimit / 1000} s sem uso`;
    document.querySelector('.site-footer > div').append(note);

    const attract = document.querySelector('#attract');
    const attractAfter = Math.min(idleLimit, 45000);
    const callVisitors = () => {
      if (document.querySelector('dialog[open]')) return;
      attract.showModal();
      keepScreenOn();
    };
    attract.querySelector('small').textContent = `Simulação didática · Foto de ${byId('pothos')?.author} · ${byId('pothos')?.license}`;
    // click (e não pointerdown), pelo mesmo motivo do aviso abaixo.
    attract.addEventListener('click', event => {
      const choice = event.target.closest('[data-attract]')?.dataset.attract || 'marca';
      attract.close();
      if (choice === 'marca') openMark?.();
      else if (choice === 'relampago') api.openQuick?.();
      else if (choice !== 'portal') location.hash = choice;
    });
    attract.addEventListener('close', () => { lastUse = Date.now(); });

    // Pede ao aparelho para não apagar a tela. Nem todo navegador atende.
    let screenLock = null;
    async function keepScreenOn() {
      if (document.visibilityState !== 'visible' || (screenLock && !screenLock.released)) return;
      try {
        screenLock = await navigator.wakeLock?.request('screen');
      } catch {
        // Sem permissão ou com bateria fraca: vale o ajuste de tela do próprio aparelho.
      }
    }
    document.addEventListener('visibilitychange', keepScreenOn);

    const keepGoing = () => {
      lastUse = Date.now();
      if (warning.open) warning.close();
    };
    // Parado no portal, sem registros e sem nada aberto: não há o que reiniciar.
    const inUse = () => {
      let recorded = Object.keys(memory).some(key => key !== 'visited');
      try {
        // O som ligado não é registro de ninguém: não segura o aparelho fora da tela de chamada.
        recorded ||= Object.keys(localStorage).some(key => key.startsWith(storagePrefix) && key !== storagePrefix + 'visited' && key !== storagePrefix + 'sound');
      } catch {
        // Sem acesso ao localStorage: a cópia em memória decide.
      }
      return recorded || current?.id !== 'portal' || window.scrollY > 60 || Boolean(document.querySelector('dialog[open]'));
    };
    for (const type of ['pointerdown', 'pointermove', 'keydown', 'input', 'wheel', 'touchmove', 'scroll']) {
      document.addEventListener(type, () => { if (!warning.open) lastUse = Date.now(); }, {capture: true, passive: true});
    }
    // click (e não pointerdown): fechar no toque faria o clique cair no que está atrás do aviso.
    warning.addEventListener('click', keepGoing);
    warning.addEventListener('close', () => { lastUse = Date.now(); });

    setInterval(() => {
      if (attract.open) return;
      if (warning.open) {
        const left = countdown - Math.floor((Date.now() - warnedAt) / 1000);
        counter.textContent = Math.max(0, left);
        if (left > 0) return;
        warning.close();
        resetVisitor();
        callVisitors();
      } else if (Date.now() - lastUse >= attractAfter && !inUse()) {
        callVisitors();
      } else if (Date.now() - lastUse >= idleLimit) {
        warnedAt = Date.now();
        counter.textContent = countdown;
        warning.showModal();
      }
    }, 500);
    keepScreenOn();
    if (!inUse()) callVisitors();
  }

  // Modo offline: o service worker só funciona em HTTPS ou em localhost.
  const secureHost = location.protocol === 'https:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  if ('serviceWorker' in navigator && secureHost) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {
        // Sem service worker o site funciona normalmente, só não fica disponível offline.
      });
    });
  }
  window.addEventListener('offline', () => notify('Sem internet. O site continua funcionando com os arquivos guardados.'));
  window.addEventListener('online', () => notify('Conexão restabelecida.'));
})();
