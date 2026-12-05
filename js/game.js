(() => {
  'use strict';

  const rooms = window.Rooms ||= {};
  const ruleUrl = new URL('../rules/expedition.lua', document.currentScript?.src || new URL('js/game.js', document.baseURI));
  const columns = 24;
  const rows = 14;
  const saveKey = 'expedition-lua';
  const records = ['folha','prensa','luz','impressao'];
  const directions = {ArrowUp:'up',w:'up',ArrowLeft:'left',a:'left',ArrowDown:'down',s:'down',ArrowRight:'right',d:'right'};
  const titles = ['Observe uma folha', 'Monte a prensa', 'Experimente com luz', 'Revele a impressão', 'Expedição concluída'];
  const art = {guava:0,monstera:0,leaf:0,mask:1,glass:2,press:3,viewer:3,sun:4,shade:5,door:6,creek:7,
    museum:6,trail:6,lab:6,gallery:6,legenda:1,mural:3,concept:3,plants:0,history:1,light:4,image:2,art:1};
  const exhibitPhotos = {
    concept:'assets/fitotipia-example.webp', plants:'assets/leaf-monstera-cut.webp',
    history:'assets/specimen-dried.webp', image:'assets/fitotipia-example.webp', art:'assets/real-fitotipia.webp',
    fossils:'assets/trail-fossil-icon.png', sky:'assets/trail-sky.png',
    gfolha:'assets/leaf-monstera-cut.webp',gluz:'assets/fitotipia-example.webp',gimagem:'assets/real-fitotipia.webp'
  };
  // Duração de um passo, igual para teclado, toque e clique. Na diagonal o caminho é maior, e o passo também.
  const STEP_MS = 150;
  const ESCORT_MS = 235; // passeio com Delton, de propósito mais lento
  const compass = ['right','down-right','down','down-left','left','up-left','up','up-right'];
  const galleryFrames=['gfolha','gluz','gimagem'];
  const museumCases=['concept','plants','history','fossils','sky','light','image','art'];
  const tourChoices = [
    ['tour','Visita guiada','Passe pelo acervo com o professor. Você decide quando seguir.'],
    ['sky','Ir ao telescópio','Vá com Delton direto ao terraço e pratique uma observação.'],
    ['free','Explorar por conta própria','Escolha suas vitrines. O professor continua disponível no Guia.']
  ];
  const guideDialog = detail => detail==='iris' || detail==='delton';
  const portraits = {
    iris: 'assets/trail-iris.png',
    delton: 'assets/trail-delton-portrait.png',
    explorer: 'assets/trail-explorer-portrait.png'
  };

  async function loadExpedition() {
    const response = await fetch(ruleUrl);
    if (!response.ok) throw new Error('A Expedição não pôde ser carregada.');
    return window.fengari.load(await response.text(), 'expedition.lua')();
  }

  function previousRun(store) {
    const saved=store.get(saveKey,null);
    if (Array.isArray(saved)) return saved.slice(0,11);
    const legacy=store.get('expedition-v2',null);
    const sample=Array.isArray(legacy?.leaves) ? legacy.leaves.at(-1) : '';
    if (!sample || !legacy.stage) return [];
    const stage=legacy.stage>=5 ? 4 : Math.min(3,legacy.stage);
    const layers=Array.isArray(legacy.materials) ? legacy.materials.length : 0;
    return [7,8,'up',stage,sample,layers,legacy.cabinHeld==='image'?'mask':legacy.cabinHeld || '',legacy.exposure==='shade'?'1':'0'];
  }

  function readState(packet) {
    const [x,y,face,stage,sample,layers,held,shade,inside,moving,goal,notice,detail,effect,route,objects,nearby,door,seen,film,playing,guidance,pose,guided,guideMoving,tourReady,light,sun,guess] = packet.split('\x1e');
    return {x:+x,y:+y,face,stage:+stage,sample,layers:+layers,held,shade:shade==='1',inside:inside==='1',moving:moving==='1',
      goal,notice,detail,effect,route,objects,nearby,door:door==='1',seen,film:+film,playing:playing==='1',guidance:guidance==='1',
      pose:+pose,guided:guided==='1',escort:guideMoving==='escort',guideMoving:['walk','escort'].includes(guideMoving),tourReady:tourReady==='1',light,sun:sun==='1',guess:guess || ''};
  }

  function position(x,y,room=false) {
    if (room) return `--tile-x:${50+(Number(x)-7)*15.75}%;--tile-y:${53+(Number(y)-4)*22}%`;
    return `--tile-x:${(Number(x)+.5)*100/columns}%;--tile-y:${(Number(y)+.5)*100/rows}%`;
  }

  function mount(root, api, mode = 'trail') {
    const {icon,escape,store} = api;
    const museum=mode==='museum', gallery=mode==='gallery', indoors=museum || gallery;
    const activity=window.Fitotipia.activity;
    const title = gallery ? 'Galeria Ciência que Circula' : museum ? 'Museu da Fitotipia' : 'Expedição botânica';
    const hall=gallery ? 'SALA DE EXPOSIÇÃO' : 'SALA DO ACERVO';
    const trackKey = indoors ? mode+'-walk' : saveKey;
    const card = gallery ? [['leaf','Folha'],['sun','Luz'],['image','Impressão']] :
      museum ? [['museum','Fitotipia'],['leaf','Herbário'],['book','História'],['image','Fósseis'],['sun','Astronomia'],['sun','Luz'],['image','Impressão'],['lab','Arte']] : [
      ['leaf','Folha'], ['lab','Prensa'], ['sun','Luz'], ['image','Impressão']
    ];
    root.innerHTML = `
      <section class="trail-game" data-world="${mode}" aria-label="${title}">
        <div class="trail-layout">
          <header class="trail-header">
            <div class="trail-brand">
              <span class="trail-brand-icon" aria-hidden="true">${icon('leaf')}</span>
              <div><p>CIÊNCIA QUE CIRCULA</p><h1>${title}</h1></div>
            </div>
            <div class="trail-links">
              <button type="button" class="trail-portal" data-open-journal aria-haspopup="dialog">${icon('book')} <span>Caderno</span></button>
              <a class="trail-portal" href="#portal">${icon('portal')} <span>Portal</span></a>
            </div>
          </header>
          <div class="trail-shell">
            <div class="trail-stripe">
              <div><span class="trail-indicator" aria-hidden="true"></span><strong>${indoors ? hall : 'TRILHA DA LUZ'}</strong></div>
              <span data-trail-meter>${indoors ? '0/'+card.length+' visitados' : '0/4 registros'}</span>
              <button type="button" data-trail-action="book" aria-label="Guia do jogo">${icon('info')} <span>Guia</span></button>
            </div>
            <div class="trail-screen">
              <div class="trail-map" role="region" tabindex="0" aria-label="Mapa jogável. Use as setas para andar e a tecla E para interagir.">
                <img class="trail-landscape" src="${gallery ? 'assets/trail-gallery.png' : museum ? 'assets/trail-museum.png' : 'assets/trail-map.png'}" width="384" height="224" alt="" draggable="false" fetchpriority="high">
                ${indoors ? '<div class="museum-glints" aria-hidden="true"><i></i><i></i><i></i></div>' : '<div class="trail-cabin" aria-hidden="true"></div><div class="trail-ripples" aria-hidden="true"><i></i><i></i><i></i></div><div class="trail-motes" aria-hidden="true"><i></i><i></i><i></i></div>'}
                <div class="trail-route" aria-hidden="true"></div>
                <div class="trail-objects"></div>
                <div class="trail-player" aria-hidden="true"><i class="trail-sprite"></i><i class="trail-pack"></i><i class="trail-spark"></i></div>
                <div class="trail-world-label" aria-hidden="true"><span></span> <b data-trail-location>${indoors ? hall : 'TRILHA DO RIACHO'}</b></div>
                <div class="trail-effect" aria-hidden="true"></div>
                ${indoors?'':'<div class="trail-cabin-room" aria-hidden="true"></div><aside class="trail-assembly" aria-label="Montagem da prensa" hidden><div class="trail-assembly-art" data-layers="0" role="img" aria-label="Vidro da base"></div><span data-assembly-label aria-live="polite">Vidro da base</span></aside><i class="trail-placement" aria-hidden="true"></i>'}
              </div>
              <aside class="trail-card" aria-label="${gallery?'Quadro da galeria':museum?'Vitrine do museu':'Caderno de campo'}" hidden></aside>
            </div>
            <div class="trail-dialogue">
              <img src="${portraits.explorer}" class="trail-portrait" alt="" width="32" height="32">
              <div class="trail-dialogue-text"><strong data-trail-heading>${title}</strong>
                <p data-trail-notice role="status" aria-live="polite">Carregando o mapa…</p>
              </div>
              <div class="trail-context">
                <button type="button" class="trail-use" data-trail-action="use" title="Pressione E no teclado" hidden><b>E</b><span data-use-label></span></button>
                <button type="button" class="trail-goal" data-trail-action="goal" hidden></button>
              </div>
            </div>
          </div>
          <footer class="trail-controls">
            <ol class="trail-records" aria-label="Registros">${card.map(([image,label])=>`<li>${icon(image)} <span>${label}</span></li>`).join('')}</ol>
            <div class="trail-input" role="group" aria-label="Controles do jogo">
              <p class="trail-keys"><kbd>↑ ↓ ← →</kbd> <span>Andar</span></p>
              <div class="trail-dpad">
                ${[['left','esquerda','←'],['up','cima','↑'],['down','baixo','↓'],['right','direita','→']].map(([dir,label,arrow])=>`<button type="button" aria-label="Andar para ${label}" data-trail-direction="${dir}">${arrow}</button>`).join('')}
              </div>
            </div>
          </footer>
        </div>
      </section>`;
    const game = root.querySelector('.trail-game');
    const map = game.querySelector('.trail-map');
    const player = map.querySelector('.trail-player');
    const screen = game.querySelector('.trail-screen');
    const objects = map.querySelector('.trail-objects');
    const route = map.querySelector('.trail-route');
    const location = map.querySelector('[data-trail-location]');
    const effect = map.querySelector('.trail-effect');
    const notice = game.querySelector('[data-trail-notice]');
    const heading = game.querySelector('[data-trail-heading]');
    const portrait = game.querySelector('.trail-portrait');
    const meter = game.querySelector('[data-trail-meter]');
    const assembly=map.querySelector('.trail-assembly');
    const placement=map.querySelector('.trail-placement');
    const goal = game.querySelector('[data-trail-action="goal"]');
    const notes = game.querySelector('.trail-card');
    const stamps = [...game.querySelectorAll('.trail-records li')];
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const touch = window.matchMedia('(pointer: coarse)').matches; // sem teclado: os textos não falam da tecla E
    const useLabel = game.querySelector('[data-use-label]');
    const interact = useLabel.parentElement;
    let dispatch, state, ticker, filmTimer, placementTimer, galleryCleanup, moveTimer, heldPointer, still, disposed = false;
    let nextMove = 0; // quando o próximo passo pode começar
    let tapped = ''; // toque curto que ainda espera a vez
    let padHeld = false;
    let padBox; // posição do direcional quando o dedo encostou
    const dpad = game.querySelector('.trail-dpad');
    let phase = 0;
    let answer = -1;
    let tourSelection = 0;
    const heldKeys = new Map();

    function caption(plant) {
      return `<a href="${escape(plant.source)}" target="_blank" rel="noopener noreferrer">${escape(plant.author)} · ${escape(plant.license)}</a>`;
    }

    // Painéis em que a pessoa escolhe entre sombra e sol: a previsão e a comparação.
    const choosing = s => s?.detail==='compare' || s?.detail==='predict';

    function selectAnswer(index) {
      answer=index;
      [...notes.querySelectorAll('[data-trail-answer]')].forEach((button,i)=>{
        button.setAttribute('aria-pressed',String(i===answer));
      });
    }

    function selectVisit(index,focus=false) {
      const options=[...notes.querySelectorAll('[data-museum-choice]')];
      tourSelection=(index+options.length)%options.length;
      options.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===tourSelection)));
      if (focus) options[tourSelection]?.focus({preventScroll:true});
    }

    // Situação da vitrine aberta no Museu: ainda falta mexer nela, ou já está no caderno.
    function markCase(s) {
      const status=notes.querySelector('[data-case-status]');
      if (!status) return;
      const done=s.seen.split(',').includes(s.detail);
      status.toggleAttribute('data-done',done);
      status.textContent=done?'✓ Vitrine registrada no caderno':s.guided?'Experimente algo nesta vitrine ou siga para a próxima para registrá-la.':'Experimente algo nesta vitrine para registrá-la no caderno.';
    }

    function drawNotes(s) {
      galleryCleanup?.();
      galleryCleanup=null;
      notes.dataset.content=s.detail;
      notes.hidden = !s.detail || s.detail==='iris';
      game.toggleAttribute('data-panel',!notes.hidden);
      map.inert=!notes.hidden;
      if (!notes.hidden) stopHold();
      if (museum && (s.detail==='delton' || museumCases.includes(s.detail)) || gallery && (galleryFrames.includes(s.detail) || ['legenda','mural'].includes(s.detail))) {
        game.dataset.activity=s.detail;
      } else delete game.dataset.activity;
      if (notes.hidden) { notes.replaceChildren(); return; }
      notes.dataset.side=s.x<columns/2?'right':'left';
      const dismiss = game.dataset.activity ? '<button type="button" class="trail-back" data-trail-action="close">← Voltar à sala</button>':
        '<button type="button" class="trail-dismiss" data-trail-action="close" aria-label="Fechar painel">×</button>';
      const selected = [...objects.children].find(button=>button.dataset.trailObject===s.detail);
      if (museum && s.detail==='delton') {
        const options=s.stage===museumCases.length?tourChoices.slice(1):tourChoices;
        notes.innerHTML=`<div class="trail-card-label">Recepção do Museu ${dismiss}</div>
          <div class="delton-meet">
            <div class="delton-intro">
              <img class="delton-portrait" src="${portraits.delton}" alt="" width="32" height="32">
              <div><h2>Professor Delton</h2><p>${escape(s.notice)}</p>
              <p>Vamos olhar de perto como uma imagem se forma numa folha, o que um fóssil guarda e como fazemos um registro do céu.</p></div>
            </div>
            <div class="delton-choices" role="group" aria-label="Escolha como visitar o Museu">
              ${options.map(([id,label,description])=>`<button type="button" data-museum-choice="${id}"><strong>${label}</strong><span>${description}</span></button>`).join('')}
            </div>
            ${touch?'':'<p class="delton-keys"><kbd>↑</kbd> <kbd>↓</kbd> Escolher · <kbd>E</kbd> Confirmar</p>'}
          </div>`;
        selectVisit(0,!touch);
        return;
      }
      if (museum && selected?.dataset.kind==='case') {
        const explanation=rooms.deltonExplanation?.(s.detail);
        const docent=explanation && s.detail!=='fossils'?`<aside class="delton-note" aria-label="Explicação do professor Delton">
          <img src="${portraits.delton}" alt="" width="32" height="32">
          <div><strong>Professor Delton</strong><p>${escape(explanation.look)}</p>
          <details><summary>Entenda o detalhe</summary><p>${escape(explanation.why)}</p></details></div>
        </aside>`:'';
        // Na última vitrine que falta, o botão encerra a visita em vez de prometer uma próxima.
        const seenCases=s.seen.split(',');
        const remaining=museumCases.filter(id=>id!==s.detail && !seenCases.includes(id)).length;
        const onward=s.guided && s.stage<museumCases.length ?
          `<div class="delton-footer"><button type="button" class="button button-secondary" data-trail-action="museum-next">${remaining?'Próxima vitrine →':'Concluir a visita'}</button></div>`:'';
        notes.innerHTML = `<div class="trail-card-label">${escape(selected.getAttribute('aria-label'))}${dismiss}</div>
          <p class="trail-case-status" data-case-status role="status"></p>
          ${s.detail==='sky'?'':docent}<div data-exhibit></div>${s.detail==='sky'?docent:''}${onward}`;
        rooms.museumArchive(notes.querySelector('[data-exhibit]'),api,s.detail,(action,...args)=>dispatch('sky',action,...args));
        markCase(s);
        // A vitrine entra no caderno quando a pessoa mexe em algo dela (botão, barra, detalhe,
        // pincel ou telescópio). Abrir e fechar sem tocar em nada não conta.
        if (!s.seen.split(',').includes(s.detail)) {
          const watch=new AbortController();
          const register=event=>{
            const target=event.target;
            if (!(target instanceof Element) || target.closest('[data-trail-action]')) return;
            const control=event.type==='keydown' ? target.closest('[data-aim-scope]') :
              target.closest('button,input,select,textarea,summary,label,a,[data-aim-scope],.fossil-photo');
            if (!control || state?.detail!==s.detail || state.seen.split(',').includes(s.detail)) return;
            watch.abort();
            send('case-done');
          };
          for (const type of ['click','input','pointerdown','keydown']) notes.addEventListener(type,register,{capture:true,signal:watch.signal});
          galleryCleanup=()=>watch.abort(); // mesma limpeza dos quadros da Galeria
        }
        const focusTarget=notes.querySelector('[data-aim-scope]') || notes.querySelector('[data-exhibit] h2');
        if (focusTarget) {
          if (focusTarget.tagName==='H2') focusTarget.tabIndex=-1;
          focusTarget.focus({preventScroll:true});
        }
        return;
      }
      if (gallery && selected) {
        notes.innerHTML=`<div class="trail-card-label">${escape(selected.getAttribute('aria-label'))}${dismiss}</div><div data-exhibit></div>`;
        const exhibit=notes.querySelector('[data-exhibit]');
        if (selected.dataset.kind==='case') {
          rooms.galleryFrame(exhibit,api,galleryFrames.indexOf(s.detail));
          exhibit.querySelector('h2')?.focus({preventScroll:true});
        } else galleryCleanup=rooms.galleryArchive(exhibit,api,s.detail);
        return;
      }
      if (s.detail==='story') {
        notes.innerHTML = `<div class="trail-card-label">${s.light==='shade'?'ENSAIO À SOMBRA':'ENSAIO AO SOL'} · SIMULAÇÃO DIDÁTICA ${dismiss}</div>
          ${activity.markup()}`;
        const scene=notes.querySelector('.lab-scene');
        scene.style.setProperty('--activity-light',s.light==='shade'?'.31':'1');
        scene.dataset.exposure=s.light;
        const reveal=scene.querySelector('.lab-reveal-detail');
        window.Fitotipia.print({leaf:s.sample,mask:'mariposa',light:s.light==='shade'?15:91,duration:78,x:50,y:50})
          .then(src=>{ reveal.querySelector('img').src=src; reveal.hidden=false; },()=>{});
        return;
      }
      if (s.detail==='predict') {
        notes.innerHTML = `<div class="trail-card-label">PREVISÃO · ANTES DO TESTE ${dismiss}</div>
          <p class="trail-card-text">Você vai expor a prensa à sombra e ao sol. Em qual dos dois o contorno da borboleta vai ficar mais nítido?</p>
          <div class="trail-predict" role="group" aria-label="Sua previsão">
            <button type="button" data-trail-answer="shade">${icon('leaf')}<span>Sombra</span></button>
            <button type="button" data-trail-answer="sun">${icon('sun')}<span>Sol</span></button>
          </div>
          <div class="trail-print-footer"><span class="trail-keys trail-answer-keys"><kbd>← →</kbd> Escolher <kbd>E</kbd> Confirmar</span><span class="trail-predict-note">Aqui não há resposta errada: o teste vai conferir.</span></div>`;
        selectAnswer(-1);
        return;
      }
      const specimen = window.Botany?.find(item => item.id === s.detail);
      const chosen = window.Botany?.find(item => item.id === s.sample);
      if (specimen) {
        notes.innerHTML = `<div class="trail-card-label">${s.effect==='collect'?'✓ FOLHA NO INVENTÁRIO':'HERBÁRIO DE CAMPO'} ${dismiss}</div><div class="trail-specimen">
          <figure><img src="${escape(specimen.photo)}" alt="${escape(specimen.alt)}" width="92" height="78"><figcaption>${caption(specimen)}</figcaption></figure>
          <div><h2>${escape(specimen.name)}</h2><i>${escape(specimen.scientific)}</i><p>${escape(specimen.traits)}</p></div></div>`;
        return;
      }
      if (!chosen || !['shade','sun','print','compare'].includes(s.detail)) {
        const creek = s.detail === 'water';
        notes.innerHTML = `<div class="trail-card-label">${creek?'RIACHO':'GUIA DE CAMPO'} ${dismiss}</div>
          <p class="trail-card-text">${creek ? 'A copa perto da água produz sombra em alguns trechos. Compare a luz filtrada com a luz da clareira.' : museum ? `Caminhe entre as mesas. De perto, ${touch?'toque':'pressione E ou clique outra vez'} na vitrine. A saída Trilha leva ao jardim.` : touch ? 'Use o direcional ou toque no chão para andar. Chegue perto e toque no objeto.' : 'Use as setas ou clique no chão para andar. Chegue perto e pressione E ou clique de novo no objeto.'}</p>`;
        return;
      }
      const comparing=s.detail==='compare';
      const samples = s.detail==='print' || comparing ? ['shade','sun'] : [s.detail];
      const finished = s.detail==='print' && s.stage===4;
      const checked = s.guess==='sun' ? 'Sua previsão, o sol, se confirmou no teste.' :
        s.guess==='shade' ? 'Você previu a sombra e o teste mostrou o sol. Rever uma ideia diante do resultado também é fazer ciência.' :
        'Você comparou sombra e sol mantendo a mesma folha e a mesma máscara.';
      const finale = finished ? `<section class="trail-finale" aria-label="Expedição concluída"${s.effect==='celebrate'?' data-new':''}>
          <span class="trail-finale-leaves" aria-hidden="true">${'<i></i>'.repeat(8)}</span>
          <p class="trail-finale-kicker">Expedição concluída · 4 de 4 registros</p>
          <ol class="trail-finale-stamps">${['Folha','Prensa','Luz','Impressão'].map(label=>`<li>✓ ${label}</li>`).join('')}</ol>
          <p class="trail-finale-text">${checked}</p>
          <div class="trail-finale-actions"><button type="button" data-open-journal>${icon('book')} Abrir o caderno</button><a href="#laboratorio" data-trail-lab>${icon('lab')} Usar a folha no Laboratório</a><a href="#galeria">${icon('gallery')} Levar à Galeria</a></div>
        </section>` : '';
      notes.innerHTML = `<div class="trail-card-label">${finished?'RESULTADO DA EXPEDIÇÃO':'FITOTIPIA · SIMULAÇÃO DIDÁTICA'} ${dismiss}</div>
        ${finale}<div class="trail-prints">${samples.map(id=>`<figure><img data-trail-print="${id}" src="${escape(chosen.cut)}" width="720" height="464" alt="Folha de ${escape(chosen.name)} após exposição ${id==='sun'?'no sol':'à sombra'}"><figcaption>${id==='sun'?'Sol':'Sombra'}${comparing?` <button type="button" data-trail-answer="${id}">Escolher</button>`:''}</figcaption></figure>`).join('')}</div>
        <div class="trail-print-footer">${comparing?'<span class="trail-keys trail-answer-keys"><kbd>← →</kbd> Escolher <kbd>E</kbd> Confirmar</span>':''}${caption(chosen)}${s.stage===4?'<button type="button" data-trail-action="film-replay">Rever etapas</button><button type="button" data-trail-action="restart">Recomeçar</button>':'<button type="button" data-trail-action="close">Continuar</button>'}</div>`;
      if (comparing) selectAnswer(-1);
      for (const img of notes.querySelectorAll('[data-trail-print]')) {
        const direct = img.dataset.trailPrint==='sun';
        window.Fitotipia.print({leaf:chosen.id,mask:'mariposa',light:direct?91:15,duration:78,x:50,y:50})
          .then(src=>{ img.src=src; },()=>{ img.replaceWith(Object.assign(document.createElement('p'),{textContent:'A simulação não carregou.'})); });
      }
    }

    function drawObjects(s) {
      const listings = s.objects.split('\x1d').map(item => item.split('\x1f'));
      const existing = new Map([...objects.children].map(button=>[button.dataset.trailObject,button]));
      for (const [id,x,y,label,kind,status,face,walking] of listings) {
        let button = existing.get(id);
        if (!button) {
          button = document.createElement('button');
          button.type = 'button';
          button.dataset.trailObject = id;
          button.dataset.kind = kind;
          button.innerHTML = '<i class="trail-object-art" aria-hidden="true"></i>';
          if (id==='press') {
            button.firstElementChild.innerHTML='<i class="trail-stack"><b></b><b></b><b></b></i>';
          }
          if (kind==='case' && exhibitPhotos[id]) {
            const thumb=document.createElement('img');
            thumb.src=exhibitPhotos[id];
            thumb.alt='';
            thumb.className='exhibit-thumb';
            button.firstElementChild.replaceChildren(thumb);
          }
          objects.append(button);
        }
        existing.delete(id);
        button.style.cssText=position(x,y,s.inside && ['door','tool'].includes(kind))+`;--prop:${(art[id] ?? 0)*100/7}%`;
        if (kind==='guide') {
          button.dataset.face=face;
          button.toggleAttribute('data-walk',walking==='1');
          button.toggleAttribute('data-leading',s.guided);
        }
        button.toggleAttribute('data-object-active',s.goal===id);
        button.toggleAttribute('data-optional',!indoors && !s.inside && !s.goal &&
          (s.stage===0 && kind==='leaf' || s.stage===2 && (id==='shade' || id==='sun')));
        button.toggleAttribute('data-taken',status==='taken');
        button.toggleAttribute('data-seen',status==='seen');
        button.toggleAttribute('data-near',id===s.nearby);
        button.setAttribute('aria-label',label);
        if (id==='mural' && gallery) {
          const pieces=rooms.hungPieces?.(store) ?? [];
          const display=button.querySelector('.trail-mural-previews') || document.createElement('span');
          display.className='trail-mural-previews';
          display.setAttribute('aria-hidden','true');
          display.hidden=!pieces.some(Boolean);
          if (!display.hidden) display.replaceChildren(...pieces.map(piece=>{
            const cell=document.createElement('i');
            if (piece) {
              const photo=document.createElement('img');
              photo.src=piece.image;
              photo.alt='';
              cell.append(photo);
            }
            return cell;
          }));
          if (!display.parentNode) button.append(display);
        }
        if (id==='press') button.dataset.layers=String(s.layers);
      }
      for (const button of existing.values()) button.remove();
    }

    function updateRecords(s) {
      for (const [i,stamp] of stamps.entries()) {
        const record = (gallery ? galleryFrames : museumCases)[i];
        const earned = indoors ? s.seen.split(',').includes(record) : s.stage>i;
        stamp.toggleAttribute('data-earned',earned);
        if (indoors ? record===s.goal : s.stage===i) stamp.setAttribute('aria-current','step');
        else stamp.removeAttribute('aria-current');
      }
      meter.textContent = indoors ? `${s.stage}/${card.length} ${gallery?'quadros':'vitrines'}` : `${s.stage}/4 registros`;
      if (indoors) return;
      const plant=window.Botany?.find(item=>item.id===s.sample);
      stamps[0].lastElementChild.textContent=plant ? plant.name : 'Folha';
      stamps[0].title=plant ? 'Guardada no inventário' : 'Folha da expedição';
      if (store.get('gameScore',null)) store.set('gameScore',null);
      store.set('gameDiscoveries',records.slice(0,s.stage));
      store.set('gameCompleted',s.stage===4);
    }

    function paintPress(layers) {
      const label=['Vidro da base','Folha na base','Máscara sobre a folha','Prensa fechada'][layers];
      const plate=assembly.querySelector('.trail-assembly-art');
      plate.dataset.layers=String(layers);
      plate.setAttribute('aria-label',label);
      assembly.querySelector('[data-assembly-label]').textContent=label;
    }

    function animatePlacement(s) {
      const part=['leaf','mask','glass'][s.layers-1];
      player.dataset.place=part;
      placement.style.cssText=position(s.x,s.y,true);
      placement.dataset.material=part;
      interact.disabled=true;
      placementTimer=setTimeout(()=>{
        placementTimer=0;
        delete player.dataset.place;
        delete placement.dataset.material;
        interact.disabled=false;
        paintPress(s.layers);
      },620);
    }

    function render(s, prev) {
      map.toggleAttribute('data-inside',s.inside);
      map.toggleAttribute('data-doorway',s.door);
      map.toggleAttribute('data-walking',s.moving || s.escort);
      map.toggleAttribute('data-escort',s.escort);
      map.dataset.stage=String(s.stage);
      if (assembly) {
        assembly.hidden=!s.inside || s.stage!==1;
        if (!assembly.hidden && (s.layers!==prev?.layers || !prev?.inside)) {
          if (s.effect==='layer' && !reducedMotion) animatePlacement(s);
          else paintPress(s.layers);
        }
      }
      player.dataset.face=s.face;
      player.dataset.pack=indoors?'':s.held || (s.stage===2?'press':s.stage===3?'print':'');
      const diagonal=prev && s.x!==prev.x && s.y!==prev.y;
      const escorting=museum && (s.escort || prev?.escort);
      const stepTime=escorting ? ESCORT_MS : diagonal ? Math.round(STEP_MS*Math.SQRT2) : STEP_MS;
      map.style.setProperty('--guide-move',`${escorting ? ESCORT_MS : STEP_MS}ms`);
      if (prev && (s.x!==prev.x || s.y!==prev.y)) {
        nextMove=performance.now()+stepTime;
        phase=phase%6+1;
        player.setAttribute('data-stepping','');
        clearTimeout(still);
        still=setTimeout(()=>player.removeAttribute('data-stepping'),stepTime+25);
      }
      player.dataset.gridX=String(s.x);
      player.dataset.gridY=String(s.y);
      player.style.cssText=position(s.x,s.y,s.inside)+`;--stance:${phase*100/6}%;--move:${stepTime}ms`;
      updateCamera(s);
      if (s.stage!==prev?.stage) updateRecords(s);
      if (s.objects!==prev?.objects || s.goal!==prev?.goal || s.layers!==prev?.layers || s.nearby!==prev?.nearby || s.guided!==prev?.guided || s.inside!==prev?.inside || gallery && s.detail!==prev?.detail) drawObjects(s);
      if (s.route!==prev?.route || s.inside!==prev?.inside) route.innerHTML=s.route && !s.inside ? s.route.split(';').map(point=>`<i style="${position(...point.split(','))}"></i>`).join('') : '';
      // A folha coletada na trilha vai para a bancada do Laboratório (a mesma passagem usada pelo Museu).
      if (!indoors && prev && s.sample && s.sample!==prev.sample && window.Botany?.some(item=>item.id===s.sample)) {
        store.set('museumLeaf',s.sample);
        store.set('leafOrigin','trail');
      }
      if (s.detail!==prev?.detail || s.sample!==prev?.sample) drawNotes(s);
      else if (museum && s.seen!==prev?.seen) markCase(s);
      if (!prev || s.notice!==prev.notice) notice.textContent=s.notice;
      if (s.detail==='story' && (s.film!==prev?.film || s.playing!==prev?.playing || s.detail!==prev?.detail)) {
        activity.paint(notes.querySelector('.lab-demo'),s.film-1,s.playing);
      }
      const closeObject=[...objects.children].find(button=>button.dataset.trailObject===s.nearby);
      const closeName=closeObject?.getAttribute('aria-label');
      interact.hidden=s.escort || touch && choosing(s) || !(closeName || s.detail || s.tourReady);
      const talking=guideDialog(s.detail);
      const actionLabel=s.nearby==='iris'?'Falar com Íris':s.nearby==='delton'?'Falar com o professor':
        s.nearby==='door'?(s.inside?'Sair':'Entrar'):s.nearby==='press'?closeName:
        ['guava','monstera'].includes(s.nearby)?(s.stage===0?'Coletar folha':'Ver folha'):
        ['shade','sun'].includes(s.nearby)?'Expor':s.nearby==='viewer'?'Ver ensaios':
        closeObject?.dataset.kind==='case'?'Abrir vitrine':closeName || '';
      useLabel.textContent = s.detail==='story' ? 'Avançar' : choosing(s) ? 'Confirmar' :
        talking ? (s.guided?'Encerrar':museum?'Visita guiada':'Acompanhar') : s.detail ? 'Continuar' :
        s.tourReady?'Próxima vitrine':actionLabel;
      const destination=[...objects.children].find(button=>button.dataset.trailObject===s.goal)?.getAttribute('aria-label');
      const title=indoors ? (s.stage===card.length ? (gallery?'EXPOSIÇÃO PERCORRIDA':'ACERVO COMPLETO') : (gallery?'EXPLORE A GALERIA':'EXPLORE O ACERVO')) :
        s.inside && s.stage===1 ? `BANCADA · ${s.layers}/3 CAMADAS` :
          s.stage===2 ? `EXPOSIÇÕES · ${Number(s.shade)+Number(s.sun)}/2` : titles[s.stage].toUpperCase();
      const guiding=s.guided && !s.detail && !s.inside;
      const speaker=talking || guiding || museum && s.guided ? (museum?'delton':'iris') : 'explorer';
      if (speaker!==portrait.dataset.speaker) {
        portrait.dataset.speaker=speaker;
        portrait.src=portraits[speaker];
      }
      const guideName=museum?'Professor Delton':'Íris';
      const guideOrder=s.escort ? (museum?'A caminho com Delton':'Seguindo Íris') : guideName;
      // O nome do guia só aparece no título quando é ele quem fala, para combinar com o retrato.
      const nearGuide=['iris','delton'].includes(s.nearby);
      heading.textContent=talking || museum && s.guided && (s.detail || s.tourReady) || !museum && !gallery && guiding && !s.escort?guideName:
        s.escort && destination?`${guideOrder} · ${destination}`:
        !s.detail && !s.inside && !nearGuide && closeName && closeName!==actionLabel ? closeName : title;
      location.textContent=indoors?hall:s.inside?'CABANA DE CAMPO':'TRILHA DO RIACHO';
      goal.hidden=!s.goal || !interact.hidden || s.escort || museum || gallery;
      goal.setAttribute('aria-pressed',String(s.guidance));
      goal.textContent=s.guidance?'Ocultar pista':'Ver pista';
      if (s.effect) {
        effect.style.cssText=position(s.x,s.y,s.inside);
        effect.removeAttribute('data-effect');
        void effect.offsetWidth;
        effect.dataset.effect=s.effect;
        const tune={celebrate:'win',finish:'hit',record:'hit',collect:'hit',layer:'hit',pack:'hit',retry:'miss'}[s.effect];
        if (tune && prev) window.Sound?.play(tune);
      }
      const save=indoors ? [s.x,s.y,s.face,s.seen] : [s.x,s.y,s.face,s.stage,s.sample,s.layers,s.held,s.shade ? '1':'0',s.light,s.sun ? '1':'0',s.guess];
      if (!prev || s.x!==prev.x || s.y!==prev.y || s.face!==prev.face || s.stage!==prev.stage || s.held!==prev.held || s.layers!==prev.layers || s.shade!==prev.shade || s.sun!==prev.sun || s.guess!==prev.guess || s.seen!==prev.seen) {
        store.set(trackKey,save);
      }
    }

    function send(event,...args) {
      if (!dispatch || disposed) return;
      if (placementTimer && ['use','inspect','tile','step','book'].includes(event)) return;
      let next = readState(dispatch(event,...args.map(String)));
      if (reducedMotion && next.detail==='story' && state?.detail!=='story' && next.playing) {
        const paused=readState(dispatch('film-play'));
        next={...paused,effect:next.effect};
      }
      const stepChanged=next.film!==state?.film || next.detail!==state?.detail || next.playing!==state?.playing;
      render(next,state);
      state=next;
      const walking=state.moving || state.guideMoving;
      if (walking && !ticker) {
        const pace=museum && state.escort ? ESCORT_MS : STEP_MS;
        const gap=state.moving ? Math.max(16,nextMove-performance.now()) : pace;
        ticker=setTimeout(()=>{ ticker=0; send('tick'); },gap);
      } else if (!walking && ticker) { clearTimeout(ticker); ticker=0; }
      if (stepChanged) {
        clearTimeout(filmTimer);
        if (state.detail==='story' && state.playing) {
          filmTimer=setTimeout(()=>send('film-next'),activity.steps[state.film-1].time);
        }
      }
      if (next.effect.startsWith('go:')) {
        const destination=next.effect.slice(3);
        if (museum && destination==='lab') {
          const observation=store.get('museum-observed',null);
          const plant=window.Botany?.find(item=>item.scientific===observation?.scientific);
          if (plant) { store.set('museumLeaf',plant.id); store.set('leafOrigin','museum'); }
        }
        api.go(destination);
      }
    }

    // No celular em pé o mapa fica mais largo que a tela (css/game.css): a câmera segue a exploradora.
    // A posição vem da casa do mapa, e não da tela, porque o passo ainda está animando.
    function updateCamera(s=state) {
      const wide=map.offsetWidth, view=screen.clientWidth;
      if (!s || wide<=view+1) { map.style.removeProperty('--camera'); return; }
      const share=s.inside ? (50+(s.x-7)*15.75)/100 : (s.x+.5)/columns;
      const shift=Math.max(view-wide,Math.min(0,view/2-share*wide));
      map.style.setProperty('--camera',Math.round(shift)+'px');
    }

    function resizeCamera() { updateCamera(); }

    function steer(dir) { send('step',dir); }

    function act() {
      if (museum && state?.detail==='delton') {
        const choice=notes.querySelectorAll('[data-museum-choice]')[tourSelection];
        if (choice) return chooseVisit(choice.dataset.museumChoice);
      }
      if (state?.tourReady && !state?.detail) return send('tour-next');
      if (!choosing(state)) return send('use');
      const option=notes.querySelectorAll('[data-trail-answer]')[answer];
      if (option) send(state.detail==='predict'?'predict':'contrast',option.dataset.trailAnswer);
      else notes.querySelector('[data-trail-answer]')?.focus();
    }

    function chooseVisit(choice) {
      send('museum-choice',choice);
      map.focus({preventScroll:true});
    }

    function click(event) {
      // "Usar a folha no Laboratório": passa a folha da trilha de novo, caso a bancada já a tenha usado.
      if (event.target.closest('[data-trail-lab]') && state?.sample) {
        store.set('museumLeaf',state.sample);
        store.set('leafOrigin','trail');
      }
      const button=event.target.closest('button');
      if (button) {
        if (button.hasAttribute('data-open-journal')) { stopHold(); api.openJournal(); return; }
        if (button.hasAttribute('data-play')) { send('film-play'); return; }
        if (button.hasAttribute('data-demo-step')) { send('film-go',Number(button.dataset.demoStep)+1); return; }
        if (button.dataset.trailAnswer) { send(state?.detail==='predict'?'predict':'contrast',button.dataset.trailAnswer); return; }
        if (button.dataset.museumChoice) { chooseVisit(button.dataset.museumChoice); return; }
        if (button.dataset.trailDirection && event.detail===0) { tapped=button.dataset.trailDirection; requestMove(); }
        if (button.dataset.trailObject) send('inspect',button.dataset.trailObject);
        if (button.dataset.trailAction) {
          const action=button.dataset.trailAction;
          if (action==='restart') send(indoors?mode:'init');
          else if (action==='retry') start();
          else if (action==='use') act();
          else {
            send(action);
            if (action==='close' || action==='museum-next') map.focus({preventScroll:true});
          }
        }
        return;
      }
      if (!notes.hidden || !map.contains(event.target)) return;
      const rect=map.getBoundingClientRect();
      const x=(event.clientX-rect.left)/rect.width;
      const y=(event.clientY-rect.top)/rect.height;
      if (state?.inside) {
        if (y<.42 || y>.99 || x<.11 || x>.89) return;
        send('tile',Math.round((x-.5)/.1575+7),Math.round((y-.53)/.22+4));
      } else send('tile',Math.floor(x*columns),Math.floor(y*rows));
    }

    // Duas setas perpendiculares juntas dão uma diagonal.
    function heldDirection() {
      const held=[...heldKeys.values()];
      const last=held.at(-1);
      if (!last || last.includes('-')) return last;
      const vertical=held.findLast(dir=>dir==='up' || dir==='down');
      const horizontal=held.findLast(dir=>dir==='left' || dir==='right');
      return vertical && horizontal ? `${vertical}-${horizontal}` : last;
    }
    // Um passo por vez: quem aperta várias teclas não anda mais rápido.
    function requestMove() {
      if (moveTimer) return;
      const wait=nextMove-performance.now();
      if (wait>2) moveTimer=setTimeout(pump,wait);
      else pump();
    }
    function pump() {
      moveTimer=0;
      const dir=heldDirection() || tapped;
      tapped='';
      if (!dir || disposed) return;
      const x=state?.x, y=state?.y;
      steer(dir);
      if (state?.x===x && state?.y===y) nextMove=performance.now()+STEP_MS;
      if (heldKeys.size) requestMove();
    }
    function startDirection(key,dir) {
      if (heldKeys.has(key)) return;
      heldKeys.set(key,dir);
      tapped=dir;
      requestMove();
    }
    function eventKey(event) { return event.key.length===1 ? event.key.toLowerCase() : event.key; }
    function keydown(event) {
      // Com o caderno, uma ficha ou um aviso aberto, as teclas são da janela, e não do mapa.
      if (event.ctrlKey || event.altKey || event.metaKey || event.defaultPrevented || document.querySelector('dialog[open]')) return;
      const key=eventKey(event);
      if (key==='Escape' && (state?.detail || state?.escort)) {
        send(state.escort?'pause-escort':'close');
        map.focus({preventScroll:true});
        return;
      }
      if (event.target.closest?.('input,textarea,select,[contenteditable],[data-aim-scope],[data-room-input]')) return;
      const dir=directions[key];
      if (museum && state?.detail==='delton' && dir) {
        event.preventDefault();
        if (!event.repeat) selectVisit(tourSelection+(dir==='up' || dir==='left'?-1:1),true);
        return;
      }
      if (choosing(state) && (dir || key==='1' || key==='2')) {
        event.preventDefault();
        if (!event.repeat) selectAnswer(dir ? (dir==='left' || dir==='up' ? 0 : 1) : Number(key)-1);
        return;
      }
      if (dir) {
        if (!notes.hidden) return;
        event.preventDefault();
        startDirection(key,dir);
      } else if (key==='e' || (event.target===map && ['Enter',' '].includes(key)) ||
        (choosing(state) && key==='Enter' && !event.target.closest?.('button,a'))) {
        event.preventDefault();
        if (!event.repeat) act();
      }
    }
    function keyup(event) {
      heldKeys.delete(eventKey(event));
    }
    function stopHold() {
      heldKeys.clear();
      clearTimeout(moveTimer);
      moveTimer=0;
      tapped='';
      padHeld=false;
      heldPointer=null;
    }
    // O direcional em cruz funciona como alavanca: os cantos são diagonais e dá para deslizar o dedo.
    function padDirection(event) {
      const dx=event.clientX-padBox.left-padBox.width/2, dy=event.clientY-padBox.top-padBox.height/2;
      if (Math.hypot(dx,dy)<14) return '';
      return compass[(Math.round(Math.atan2(dy,dx)/(Math.PI/4))+8)%8];
    }
    function pointerMove(event) {
      if (!padHeld || event.pointerId!==heldPointer) return;
      const dir=padDirection(event);
      if (!dir) { heldKeys.delete('touch'); return; }
      heldKeys.set('touch',dir);
      requestMove();
    }
    function pointerDown(event) {
      if (!notes.hidden) return;
      const direction=event.target.closest('[data-trail-direction]');
      const pad=event.target.closest('.trail-dpad') && getComputedStyle(dpad).display==='grid';
      const control=pad ? dpad : direction;
      if (!control || event.button!==0) return;
      event.preventDefault();
      if (heldPointer!==null && heldPointer!==undefined) heldKeys.delete('touch');
      heldPointer=event.pointerId;
      control.setPointerCapture?.(heldPointer);
      padHeld=Boolean(pad);
      padBox=dpad.getBoundingClientRect();
      const dir=pad ? padDirection(event) : direction.dataset.trailDirection;
      if (dir) startDirection('touch',dir);
    }
    function pointerUp(event) {
      if (event.pointerId!==heldPointer) return;
      heldPointer=null;
      padHeld=false;
      heldKeys.delete('touch');
    }

    async function start() {
      goal.hidden=true;
      notice.textContent='Carregando o mapa…';
      try {
        dispatch=await loadExpedition();
        if (disposed) return;
        const saved=indoors ? store.get(trackKey,[]) : previousRun(store);
        send(indoors?mode:'init',...(Array.isArray(saved)?saved:[]));
        const active=document.activeElement;
        if (!game.contains(active) || active===game) map.focus({preventScroll:true});
      } catch (error) {
        if (disposed) return;
        notice.textContent='O mapa não carregou.';
        goal.textContent='Tentar de novo';
        goal.dataset.trailAction='retry';
        goal.hidden=false;
        console.error(error);
      }
      if (state) goal.dataset.trailAction='goal';
    }

    game.addEventListener('click',click);
    game.addEventListener('pointerdown',pointerDown);
    game.addEventListener('pointermove',pointerMove);
    for (const event of ['pointerup','pointercancel','lostpointercapture']) game.addEventListener(event,pointerUp);
    document.addEventListener('keydown',keydown);
    document.addEventListener('keyup',keyup);
    window.addEventListener('blur',stopHold);
    window.addEventListener('resize',resizeCamera);
    start();
    return () => {
      disposed=true;
      clearTimeout(ticker);
      clearTimeout(filmTimer);
      clearTimeout(placementTimer);
      galleryCleanup?.();
      clearTimeout(still);
      stopHold();
      document.removeEventListener('keydown',keydown);
      document.removeEventListener('keyup',keyup);
      window.removeEventListener('blur',stopHold);
      window.removeEventListener('resize',resizeCamera);
    };
  }
  rooms.game = (root,api) => mount(root,api);
  rooms.museum = (root,api) => mount(root,api,'museum');
  rooms.gallery = (root,api) => mount(root,api,'gallery');
})();
