(() => {
  'use strict';
  const rooms = window.Rooms ||= {};
  const TERRAIN = [
    'ttttttttttttttwwwtttt', 'ttttttttttttttwwwtttt', 'ttttggggfgggttwwwtttt',
    'ttttggcppppgttwwwtttt', 'ttttggpgggpggtwwwgggt', 'ttttggpgrgugrwwwtgfgt',
    'tgggpppgrgpggwwwtvggt', 'tggfpgggggpgpbbbppggt', 'tgppsgggggpgpwwwtggrt',
    'tgggpffgfgdpptwwwgfgt', 'tgggpppppppgftwwwgggt', 'ttttttttttttttwwwtttt',
    'ttttttttttttttwwwtttt',
  ];
  const STATIONS = [
    {id:'guava', x:4, y:8, verb:'Identifique', label:'Herbário', summary:'Íris guardou duas folhas reais aqui. Escolha uma para abrir o guia e registrar o que observou.', action:'Inspecionar folhas', icon:'leaf'},
    {id:'bancada', x:6, y:3, verb:'Investigue', label:'Cabana de campo', summary:'Leve sua descoberta até a cabana e monte uma prensa de fitotipia.', action:'Montar bancada', icon:'lab'},
    {id:'exposicao', x:10, y:5, verb:'Experimente', label:'Clareira', summary:'A trilha sai da sombra. Teste o que acontece com a folha quando chega à luz.', action:'Ajustar exposição', icon:'sun'},
    {id:'contraste', x:10, y:9, verb:'Compare', label:'Mesa de luz', summary:'A folha trouxe uma surpresa. Compare as marcas antes de atravessar o riacho.', action:'Comparar impressões', icon:'image'},
    {id:'microambiente', x:17, y:6, verb:'Descubra', label:'Mirante', summary:'A ponte está livre. Do outro lado, registre o que a copa muda na luz da trilha.', action:'Observar o ambiente', icon:'observatory'},
  ];
  const DIR = {down:[0,1],left:[-1,0],right:[1,0],up:[0,-1]};
  const KEY_DIR = {ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'up',w:'up'};
  const START = {x:2,y:8,stage:0,face:'right',leaves:[],materials:[],exposure:'',contrast:'',observation:'',quizStep:0,quiz:{},firstTry:{}};
  const MATERIALS = [
    {id:'leaf',name:'Folha',note:'Suporte da imagem'},
    {id:'image',name:'Transparência',note:'Máscara com o desenho'},
    {id:'glass',name:'Vidros',note:'Mantêm as camadas em contato'},
  ];
  const RESULTS = {
    sun:{name:'Sol direto',asset:'assets/fitotipia-example.webp',note:'A mariposa conserva mais da cor da folha. Ao redor, o tecido recebeu mais luz e clareou no modelo.'},
    shade:{name:'Sombra',asset:'assets/fitotipia-shade.webp',note:'A luz mais fraca causa menos diferença entre o tecido exposto e a área que a máscara protegeu.'},
  };
  const OBSERVATIONS = {
    canopy:{name:'Sob a copa',note:'A copa intercepta parte da luz. Uma folha sob a árvore recebe luz em condições diferentes das da clareira.'},
    open:{name:'Céu aberto',note:'Sem a barreira da copa, a luz pode chegar ao solo diretamente. O céu e a hora do dia também modificam a incidência.'},
  };
  // Missão 5 (Mirante): desafios sobre plantas e ambiente. É preciso acertar os três.
  const QUIZ = [
    {
      id:'luz',
      question:'Do mirante, você vê dois pontos da trilha no mesmo horário. Onde uma folha receberia mais luz direta?',
      options:[{id:'canopy',text:'Sob a copa das árvores'},{id:'open',text:'Em céu aberto, na clareira'}],
      answer:'open',
      right:'Isso! Sem a barreira da copa, a luz chega direto ao chão. Por isso a clareira foi um bom lugar para a prensa.',
      wrong:'A copa intercepta parte da luz antes que ela chegue ao chão. Procure o ponto sem essa barreira.',
    },
    {
      id:'pigmento',
      question:'Na fitotipia, por que a área coberta pela máscara conserva mais cor?',
      options:[
        {id:'protegida',text:'A máscara barrou a luz, e os pigmentos dali clarearam menos'},
        {id:'tinta',text:'A tinta da transparência passou para a folha'},
        {id:'cresceu',text:'A folha produziu mais pigmento embaixo da máscara'},
      ],
      answer:'protegida',
      right:'Exato. A luz clareia os pigmentos da área exposta. Embaixo da máscara chega menos luz, e a cor se conserva. A imagem nasce desse contraste.',
      wrong:'A transparência não pinta a folha. Pense no que a máscara bloqueia enquanto a prensa está no sol.',
    },
    {
      id:'sombra',
      question:'Num dia quente, qual trecho de calçada tende a ficar mais fresco?',
      options:[
        {id:'arvores',text:'Sob a sombra das árvores'},
        {id:'sol',text:'Ao sol, longe das árvores'},
        {id:'iguais',text:'Os dois ficam iguais'},
      ],
      answer:'arvores',
      right:'Isso. A copa bloqueia parte da radiação do sol, e as superfícies na sombra esquentam menos. As árvores ajudam a refrescar a cidade.',
      wrong:'Lembre da copa: ela intercepta parte da luz do sol antes que ela chegue ao chão. O que isso muda na calçada?',
    },
  ];
  // Pontuação: acertos de primeira na Mesa de luz (contrast) e nos desafios do Mirante.
  const SCORED = ['contrast', ...QUIZ.map(item => item.id)];
  const quizSolved = quiz => QUIZ.every(item => quiz[item.id] === item.answer);
  const LEAF_IDS = ['guava','monstera'];
  // Largura em que mapa e caderno ficam empilhados (igual à media query em css/game.css).
  const STACKED = '(max-width: 900px)';
  // Mesmas condições do ensaio guiado do laboratório (luz relativa; tempo fixo).
  const PRINT_LIGHT = {before:0, sun:86, shade:14};
  const PRINT_FALLBACK = {before:'assets/leaf-pothos-cut.webp', sun:RESULTS.sun.asset, shade:RESULTS.shade.asset};

  const walkable = (x,y,stage) => ['p','g','f'].includes(TERRAIN[y]?.[x]) || (stage >= 4 && TERRAIN[y]?.[x] === 'b');
  const near = (x,y,station) => Math.abs(x - station.x) + Math.abs(y - station.y) === 1;
  const mapX = x => `${(x+.5)*100/TERRAIN[0].length}%`;
  const mapY = y => `${(y+.5)*100/TERRAIN.length}%`;
  const position = (x,y) => `--gx:${mapX(x)};--gy:${mapY(y)}`;

  function recover(previous) {
    if(!previous) return {...START};
    const stage = Number.isInteger(previous.stage) && previous.stage >= 0 && previous.stage <= STATIONS.length ? previous.stage : 0;
    const saved = walkable(previous.x,previous.y,stage) ? {x:previous.x,y:previous.y} : {x:START.x,y:START.y};
    return {...START,...saved,stage,
      face:Object.hasOwn(DIR,previous.face) ? previous.face : START.face,
      leaves:Array.isArray(previous.leaves) ? [...new Set(previous.leaves.filter(id=>LEAF_IDS.includes(id)))] : [],
      materials:Array.isArray(previous.materials) ? [...new Set(previous.materials.filter(id => MATERIALS.some(item => item.id === id)))] : [],
      exposure:Object.hasOwn(RESULTS,previous.exposure) ? previous.exposure : '',
      contrast:Object.hasOwn(RESULTS,previous.contrast) ? previous.contrast : '',
      observation:Object.hasOwn(OBSERVATIONS,previous.observation) ? previous.observation : '',
      quizStep:Number.isInteger(previous.quizStep) && previous.quizStep >= 0 && previous.quizStep < QUIZ.length ? previous.quizStep : 0,
      quiz:Object.fromEntries(QUIZ.filter(item => item.options.some(option => option.id === previous.quiz?.[item.id])).map(item => [item.id, previous.quiz[item.id]])),
      firstTry:Object.fromEntries(SCORED.filter(id => typeof previous.firstTry?.[id] === 'boolean').map(id => [id, previous.firstTry[id]])),
    };
  }

  function shortestRoute(start, goal, stage) {
    const queue = [{x:start.x,y:start.y,steps:[]}];
    const seen = new Set([`${start.x},${start.y}`]);
    for(let index=0;index<queue.length;index++) {
      const here = queue[index];
      if(goal(here.x,here.y)) return here.steps;
      for(const [direction,[dx,dy]] of Object.entries(DIR)) {
        const x = here.x + dx, y = here.y + dy, key = `${x},${y}`;
        if(!walkable(x,y,stage) || seen.has(key)) continue;
        seen.add(key);
        queue.push({x,y,steps:[...here.steps,direction]});
      }
    }
    return null;
  }

  rooms.game = (root, api) => {
    let state = recover(api.store.get('expedition-v2',null));
    let open = false, timer = 0, idle = 0, heldTimer = 0, popTimer = 0, lastStep = 0, walking = false;
    let currentSample = '';
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const botanicalPhotos = LEAF_IDS.map(id => window.Botany?.find(item => item.id === id)).filter(Boolean);
    root.innerHTML = `
      <section class="field-game">
        <header class="room-intro"><p class="eyebrow">CADERNO DE CAMPO EM 8 BITS</p><h1>Expedição botânica</h1><p class="room-lede">A bióloga Íris viu uma imagem surgir em uma folha. Siga a trilha do riacho, descubra o que a luz fez e leve seu registro até o mirante.</p></header>
        <div class="field-layout">
          <section class="field-play" aria-label="Jogo de exploração">
            <div class="field-map-heading"><span class="field-map-title">${api.icon('observatory')} Trilha do Riacho</span><span data-map-count>0/5 registros</span></div>
            <div class="field-map" tabindex="0" role="region" aria-label="Mapa da Trilha do Riacho" aria-describedby="field-controls-hint">
              <img class="field-landscape" src="assets/game-map.png" alt="" draggable="false" width="504" height="312" fetchpriority="high">
              <span class="field-sparks" aria-hidden="true"></span>
              <span class="field-life" aria-hidden="true"><i></i><i></i><i></i></span>
              <span class="field-route" aria-hidden="true"></span>
              <span class="field-objective" aria-hidden="true" hidden></span>
              <span class="field-explorer" aria-hidden="true" data-xdir="right" style="${position(state.x,state.y)}"><i class="field-avatar"></i><i class="field-sample"></i><i class="field-glint"></i></span>
              <span class="field-bridge-lock" style="${position(14,7)}" aria-hidden="true" title="A ponte abre após a comparação">◆</span>
              ${STATIONS.map((item,index) => `<button class="field-waypoint" type="button" style="${position(item.x,item.y)}" data-waypoint="${index}" aria-label="Estação ${index+1}, ${item.label}"><span>${index+1}</span><small aria-hidden="true">${item.label}</small></button>`).join('')}
            </div>
            <div class="field-trail-state"><span data-carried></span><span data-score></span><span data-crossing></span></div>
            <div class="field-controls">
              <div class="field-control-keys"><p id="field-controls-hint"><span class="field-hint-keys">Clique num ponto do mapa para andar. Use as setas ou WASD e pressione E para abrir uma estação.</span><span class="field-hint-touch">Toque num ponto do mapa ou use as setas abaixo para andar. Toque no marcador numerado ou em E para abrir uma estação.</span></p><p class="field-message" role="status" aria-live="polite" data-message></p></div>
              <div class="field-pad" role="group" aria-label="Controles de movimento">
                <button type="button" data-move="left" aria-label="Mover a oeste">←</button><button type="button" data-move="up" aria-label="Mover ao norte">↑</button><button type="button" data-move="down" aria-label="Mover ao sul">↓</button><button type="button" data-move="right" aria-label="Mover a leste">→</button><button type="button" data-act title="Interagir" aria-label="Interagir">E</button>
              </div>
            </div>
          </section>
          <aside class="field-notebook" aria-label="Caderno de missões">
            <div class="field-notebook-heading">${api.icon('book')} <span>Caderno de campo</span><span data-fraction>0/5</span></div>
            <ol class="field-progress" aria-label="Progresso pelas cinco missões"></ol>
            <div class="field-mission" data-mission></div>
          </aside>
        </div>
        <details class="field-sources"><summary>Fontes e créditos da expedição</summary><p>Mapa e personagens em pixel art originais. Fundamentos da fitotipia consultados na <a href="https://econtents.sbu.unicamp.br/eventos/index.php/pibic/article/view/1960" target="_blank" rel="noopener noreferrer">Unicamp</a> e na <a href="https://tede2.pucsp.br/handle/handle/43974" target="_blank" rel="noopener noreferrer">PUC-SP</a>. Para a sombra da vegetação, consulte a <a href="https://www.epa.gov/heatislands/benefits-trees-and-vegetation" target="_blank" rel="noopener noreferrer">Agência de Proteção Ambiental dos EUA</a>.</p></details>
        <dialog class="field-guide" aria-labelledby="field-guide-title"></dialog>
      </section>`;
    const map = root.querySelector('.field-map');
    const explorer = root.querySelector('.field-explorer');
    const route = root.querySelector('.field-route');
    const objective = root.querySelector('.field-objective');
    const carried = root.querySelector('[data-carried]');
    const crossing = root.querySelector('[data-crossing]');
    const guide = root.querySelector('.field-guide');
    const pad = root.querySelector('.field-pad');
    const waypoints = [...root.querySelectorAll('[data-waypoint]')];
    const mission = root.querySelector('[data-mission]');
    const progress = root.querySelector('.field-progress');
    const fraction = root.querySelector('[data-fraction]');
    const mapCount = root.querySelector('[data-map-count]');
    const message = root.querySelector('[data-message]');
    const bridgeLock = root.querySelector('.field-bridge-lock');
    const scoreBadge = root.querySelector('[data-score]');

    function save() { api.store.set('expedition-v2',state); }
    function say(text) { if(message.textContent!==text) message.textContent = text; }
    function photoMarkup(source) {
      const photo = source?.photo || 'assets/leaf-guava.webp';
      const credit = source?.author || 'PumpkinSky';
      const license = source?.license || 'CC BY-SA 4.0';
      const link = source?.source || 'https://commons.wikimedia.org/wiki/File:Psidium_guajava_leaf_LR.jpg';
      const alt = source?.alt || 'Folha real de goiabeira com nervuras laterais';
      return `<figure class="field-leaf"><img src="${api.escape(photo)}" alt="${api.escape(alt)}"><figcaption><a href="${api.escape(link)}" target="_blank" rel="noopener noreferrer">${api.escape(credit)} · ${api.escape(license)}</a></figcaption></figure>`;
    }

    // A folha usada na prensa é a última anotada no herbário.
    function pressLeaf() {
      const id = state.leaves.at(-1) || LEAF_IDS[0];
      return botanicalPhotos.find(item => item.id === id) || botanicalPhotos[0];
    }

    function leafName() {
      return (pressLeaf()?.name || 'folha').toLowerCase();
    }

    // Preenche as imagens [data-print] com a simulação da folha escolhida.
    function fillPrints() {
      const leaf = pressLeaf();
      for (const image of mission.querySelectorAll('img[data-print]')) {
        const kind = image.dataset.print;
        const fallback = () => { image.src = PRINT_FALLBACK[kind]; };
        if (!leaf || !window.Fitotipia) { fallback(); continue; }
        window.Fitotipia.print({leaf:leaf.id, mask:'mariposa', light:PRINT_LIGHT[kind], duration:76, x:50, y:50})
          .then(src => { image.src = src; }, fallback);
      }
    }

    function resultPlate(id) {
      const label = id === 'sun' ? 'Mais luz' : 'Menos luz';
      return `<figure class="field-plate"><img data-print="${id}" width="720" height="464" alt="Folha de ${api.escape(leafName())} com o motivo de mariposa formado pela diferença de cor no tecido"><figcaption>${label}</figcaption></figure>`;
    }

    function printCredit() {
      const leaf = pressLeaf();
      if (!leaf) return '';
      return `<small class="field-print-credit">Simulação didática · ${api.escape(leaf.name)}<br>Recorte de fotografia de <a href="${api.escape(leaf.source)}" target="_blank" rel="noopener noreferrer">${api.escape(leaf.author)} · ${api.escape(leaf.license)}</a></small>`;
    }

    function revealPlate(id) {
      const result = RESULTS[id];
      return `<div class="field-result" data-reveal>
        <div class="field-print-toolbar"><strong>Visor de revelação</strong><output for="field-reveal-position" data-reveal-label>Depois</output></div>
        <figure class="field-plate field-light-box" style="--revealed:100%">
          <img data-print="${id}" width="720" height="464" alt="Folha de ${api.escape(leafName())} após retirar a máscara. A mariposa é formada no tecido da folha.">
          <img class="field-original" data-print="before" width="720" height="464" alt="" aria-hidden="true">
        </figure>
        <label class="field-adjust"><span aria-hidden="true">Antes</span><input id="field-reveal-position" data-reveal-position type="range" min="0" max="100" value="100" aria-label="Comparar antes e depois da exposição" aria-valuetext="Depois da exposição"><span aria-hidden="true">Depois</span></label>
        <p>${result.note}</p>
      </div>`;
    }

    function updateReveal(event) {
      const slider = event.target.closest('[data-reveal-position]');
      if(!slider) return;
      const reveal = slider.closest('[data-reveal]');
      const percent = Number(slider.value);
      const label = percent === 0 ? 'Antes' : percent === 100 ? 'Depois' : `${percent}% depois`;
      reveal.querySelector('.field-light-box').style.setProperty('--revealed',`${percent}%`);
      reveal.querySelector('[data-reveal-label]').textContent = label;
      slider.setAttribute('aria-valuetext',label);
    }

    function openGuide(id) {
      const sample = botanicalPhotos.find(item=>item.id===id);
      if(!sample) return;
      currentSample = id;
      const voice = id === 'guava' ? 'Veja como as nervuras laterais saem da nervura central e levam seu olhar até a borda.' : 'Repare nos recortes que chegam à borda da folha. Algumas folhas maduras também têm aberturas internas.';
      guide.innerHTML = `<div class="field-guide-bar"><span>GUIA BOTÂNICO</span><button type="button" data-close-guide aria-label="Fechar guia botânico">×</button></div>
        <div class="field-guide-specimen">${photoMarkup(sample)}<div><p class="field-guide-tag">FICHA DE CAMPO</p><h2 id="field-guide-title">${api.escape(sample.name)}</h2><i>${api.escape(sample.scientific)}</i><p>${api.escape(sample.traits)}</p></div></div>
        <div class="field-guide-speech"><img src="assets/game-biologist.png" width="56" height="56" alt=""><div><strong>Íris · Bióloga de campo</strong><p>${voice}</p></div></div>
        <button type="button" class="button button-primary field-guide-record" data-record-leaf>${api.icon('book')} Anotar no caderno</button>`;
      guide.showModal();
    }

    function completeButton(label, allowed = true) {
      return `<button type="button" class="button button-primary field-next" data-complete${allowed ? '' : ' disabled'}>${api.icon('check')} ${label}</button>`;
    }

    function renderAction() {
      if(state.stage === 0) {
        const options = botanicalPhotos.map(item=>`<button type="button" data-sample="${item.id}" aria-haspopup="dialog" ${state.leaves.includes(item.id)?'data-collected':''}><img src="${api.escape(item.cut)}" alt="" width="100" height="76"><span>${api.escape(item.name)}</span></button>`).join('');
        return `<p>Toque numa fotografia para examinar a folha com Íris.</p><div class="field-leaf-choices" role="group" aria-label="Folhas para inspecionar">${options}</div>${completeButton('Levar registro à cabana',state.leaves.length>0)}`;
      }
      if(state.stage === 1) {
        const pieces = state.materials;
        const leaf = pressLeaf();
        const press = `<div class="field-press" aria-hidden="true" data-stack="${pieces.length}">${pieces.includes('leaf')?`<img src="${api.escape(leaf?.cut || leaf?.photo || PRINT_FALLBACK.before)}" alt="">`:''}${pieces.includes('image')?'<i class="field-press-mask"></i>':''}${pieces.includes('glass')?'<i class="field-press-glass"></i>':''}</div>`;
        const status = `${pieces.length} de ${MATERIALS.length} materiais na bancada`;
        return `<p>Toque nos três materiais. A folha de ${api.escape(leafName())} anotada no herbário vai para a prensa, com a transparência em contato com ela, entre os vidros.</p>${press}<p class="field-press-status" role="status">${status}</p><div class="field-materials" role="group" aria-label="Camadas da prensa">${MATERIALS.map(item => `<button type="button" data-material="${item.id}" aria-pressed="${pieces.includes(item.id)}">${api.icon(pieces.includes(item.id) ? 'check' : (item.id==='glass'?'gallery':item.id))}<span><b>${item.name}</b><small>${item.note}</small></span></button>`).join('')}</div>${completeButton('Levar a prensa à clareira',pieces.length === MATERIALS.length)}`;
      }
      if(state.stage === 2) return `<p>Escolha onde deixar a prensa. Depois, mova o visor para comparar a folha antes e depois da exposição.</p><div class="field-choices" role="group" aria-label="Condição de exposição">${Object.entries(RESULTS).map(([id,item]) => `<button type="button" data-exposure="${id}" aria-pressed="${state.exposure===id}">${api.icon(id==='sun'?'sun':'leaf')} ${item.name}</button>`).join('')}</div>${state.exposure ? revealPlate(state.exposure) + printCredit() : ''}${completeButton('Levar impressão à mesa de luz',Boolean(state.exposure))}`;
      if(state.stage === 3) {
        const feedback = state.contrast === 'shade' ? `${RESULTS.shade.note} Procure a amostra onde o contorno aparece com mais nitidez.` : RESULTS.sun.note;
        return `<p>A folha e a máscara são as mesmas. Em qual amostra a mariposa aparece com mais nitidez?</p><div class="field-pair" role="group" aria-label="Impressões para comparar">${Object.keys(RESULTS).map(id => `<button type="button" data-preview="${id}" aria-pressed="${state.contrast===id}">${resultPlate(id)}</button>`).join('')}</div>${state.contrast ? `<p class="field-explained" role="status">${feedback}</p>` : ''}${printCredit()}${completeButton('Registrar contraste e abrir a ponte',state.contrast==='sun')}`;
      }
      return quizAction();
    }

    function quizAction() {
      const index = Math.min(state.quizStep, QUIZ.length - 1);
      const item = QUIZ[index];
      const chosen = state.quiz[item.id];
      const correct = chosen === item.answer;
      const last = index === QUIZ.length - 1;
      const dots = QUIZ.map((entry, position) => `<i${state.quiz[entry.id] === entry.answer ? ' data-done' : position === index ? ' data-current' : ''}></i>`).join('');
      const options = item.options.map(option => {
        const verdict = chosen === option.id ? (correct ? 'right' : 'wrong') : '';
        return `<button type="button" data-answer="${option.id}" aria-pressed="${chosen === option.id}"${verdict ? ` data-verdict="${verdict}"` : ''}><span class="field-quiz-mark" aria-hidden="true">${verdict === 'right' ? '✓' : verdict === 'wrong' ? '✗' : ''}</span>${option.text}</button>`;
      }).join('');
      const feedback = chosen
        ? `<p class="field-explained field-quiz-feedback" role="status" data-verdict="${correct ? 'right' : 'wrong'}"><strong>${correct ? 'Resposta certa.' : 'Ainda não.'}</strong> ${correct ? item.right : item.wrong}</p>`
        : '';
      const next = correct && !last
        ? `<button type="button" class="button button-primary field-next" data-quiz-next>${api.icon('chevron')} Próximo desafio</button>`
        : completeButton('Concluir expedição', quizSolved(state.quiz));
      return `<p>Íris deixou ${QUIZ.length} desafios sobre plantas e ambiente no mirante. Acerte todos para concluir a expedição.</p>
        <div class="field-quiz">
          <div class="field-quiz-head"><span>Desafio ${index + 1} de ${QUIZ.length}</span><span class="field-quiz-dots" aria-hidden="true">${dots}</span></div>
          <p class="field-quiz-question" id="field-quiz-question" tabindex="-1">${item.question}</p>
          <div class="field-quiz-options" role="group" aria-labelledby="field-quiz-question">${options}</div>
          ${feedback}
        </div>${next}`;
    }

    function score() {
      return SCORED.filter(id => state.firstTry[id] === true).length;
    }

    function saveScore() {
      api.store.set('gameScore', {score:score(), total:SCORED.length});
    }

    function renderMission(focusSelector) {
      for(const [index,button] of waypoints.entries()) {
        button.toggleAttribute('data-current',index===state.stage);
        button.toggleAttribute('data-done',index<state.stage);
        button.querySelector('span').textContent = index<state.stage ? '✓' : index+1;
        if(index===state.stage) button.setAttribute('aria-current','step');
        else button.removeAttribute('aria-current');
      }
      fraction.textContent = `${state.stage}/5`;
      mapCount.textContent = `${state.stage}/5 registros`;
      bridgeLock.hidden = state.stage >= 4;
      const supplies = [ ['book','Caderno de campo'], ['leaf','Ficha do herbário'], ['lab','Prensa montada'], ['image','Impressão revelada'], ['book','Registro de contraste'], ['check','Caderno completo'] ];
      const [supplyIcon,supplyName] = supplies[state.stage];
      carried.innerHTML = `${api.icon(supplyIcon)}<span>${supplyName}</span>`;
      crossing.innerHTML = `${api.icon(state.stage>=4?'check':'info')}<span>${state.stage>=4?'Ponte aberta':'Ponte bloqueada'}</span>`;
      explorer.dataset.carrying = supplyIcon;
      scoreBadge.innerHTML = `<b aria-hidden="true">★</b><span>Acertos de primeira: ${score()}/${SCORED.length}</span>`;
      progress.innerHTML = STATIONS.map((item,index) => `<li${index<state.stage ? ' data-done' : ''}${index===state.stage ? ' aria-current="step"' : ''}><span>${index<state.stage ? '✓' : index+1}</span><small>${item.verb}</small></li>`).join('');
      const item = STATIONS[state.stage];
      objective.hidden = !item;
      if(item) objective.setAttribute('style',position(item.x,item.y));
      map.dataset.researchArea = open && state.stage === 4 ? (state.quiz.luz || '') : '';
      if(!item) {
        const plants = botanicalPhotos.filter(sample=>state.leaves.includes(sample.id)).map(sample=>api.escape(sample.name));
        const records = [plants.join(' e ') || 'Folha do herbário', 'Prensa com três materiais', RESULTS[state.exposure]?.name || 'Exposição registrada', 'Contorno da mariposa comparado', `${QUIZ.length} desafios do mirante resolvidos`];
        const points = score();
        const verdict = points === SCORED.length ? 'Investigação impecável: tudo certo de primeira!'
          : points >= SCORED.length / 2 ? 'Boa investigação! Errar e tentar de novo também faz parte da ciência.'
          : 'Toda pesquisa tem tentativas. Jogue de novo para melhorar sua pontuação.';
        mission.innerHTML = `<div class="field-earned"><span class="field-mission-icon field-finish">${api.icon('check')}</span><div><h2 tabindex="-1">Trilha concluída</h2><p>Íris recebeu os cinco registros.</p></div></div>
          <div class="field-score"><p class="field-score-value"><b aria-hidden="true">★</b> ${points} de ${SCORED.length}</p><p><strong>Desafios certos de primeira.</strong> ${verdict}</p></div>
          <ol class="field-evidence" aria-label="Registros da expedição">${records.map((description,index)=>`<li>${api.icon(STATIONS[index].icon)}${description}</li>`).join('')}</ol>
          <p>Na bancada, teste outros níveis de luz e escolha a figura para a sua impressão.</p><button type="button" class="button button-primary field-next" data-lab>${api.icon('lab')} Criar minha impressão</button><button type="button" class="field-restart" data-replay>${api.icon('reset')} Jogar novamente</button>`;
      } else {
        mission.innerHTML = `<span class="field-mission-icon">${api.icon(item.icon)}</span><p class="field-mission-place">${item.label}</p><h2 tabindex="-1">${item.verb}</h2>${open ? renderAction() : `<p>${item.summary}</p><button type="button" class="button button-primary field-next" data-travel>${near(state.x,state.y,item) ? item.action : `Ir ${['ao herbário','à cabana','à clareira','à mesa de luz','ao mirante'][state.stage]}`}</button>`}`;
      }
      fillPrints();
      drawTrail();
      if(focusSelector) mission.querySelector(focusSelector)?.focus({preventScroll:true});
    }

    function drawPlayer() {
      explorer.style.setProperty('--gx',mapX(state.x));
      explorer.style.setProperty('--gy',mapY(state.y));
      explorer.dataset.xdir = state.face;
    }

    function pop(effect) {
      clearTimeout(popTimer);
      delete explorer.dataset.effect;
      if(reduced) return;
      void explorer.offsetWidth;
      explorer.dataset.effect = effect;
      popTimer = setTimeout(() => delete explorer.dataset.effect,400);
    }

    function stopHeld() { clearInterval(heldTimer); heldTimer = 0; }

    function stop() {
      clearTimeout(timer);
      timer = 0;
      walking = false;
      route.innerHTML = '';
      map.removeAttribute('aria-busy');
    }

    function markRoute(directions, hint) {
      route.toggleAttribute('data-hint',hint);
      let {x,y} = state;
      route.innerHTML = directions.map(direction => {
        const [dx,dy] = DIR[direction];
        x += dx;
        y += dy;
        return `<i style="${position(x,y)}"></i>`;
      }).join('');
    }

    function drawTrail() {
      if(walking) return;
      const station = STATIONS[state.stage];
      const directions = station && !open ? shortestRoute(state,(x,y)=>near(x,y,station),state.stage) : null;
      markRoute(directions?.slice(0,9) || [],true);
    }

    function move(direction) {
      const [dx,dy] = DIR[direction];
      const x = state.x + dx, y = state.y + dy;
      state.face = direction;
      if(!walkable(x,y,state.stage)) {
        lastStep = performance.now();
        drawPlayer();
        drawTrail();
        pop('blocked');
        if(TERRAIN[y]?.[x]==='b') say('A ponte abre depois da comparação na Mesa de luz.');
        else if(TERRAIN[y]?.[x]==='w') say('Riacho à frente. Use a ponte para atravessar.');
        else if(!STATIONS.some(item=>item.x===x && item.y===y)) say('Passagem bloqueada. Siga pelo caminho livre.');
        return;
      }
      const station = STATIONS[state.stage];
      const wasNear = station && near(state.x,state.y,station);
      state.x = x;
      state.y = y;
      lastStep = performance.now();
      explorer.dataset.moving = 'true';
      clearTimeout(idle);
      idle = setTimeout(() => delete explorer.dataset.moving,180);
      drawPlayer();
      save();
      const isNear = station && near(x,y,station);
      if(!walking && !open && wasNear !== isNear) {
        renderMission();
        if(isNear) say(`${station.label} ao alcance. Pressione E ou toque no marcador.`);
        else say('Procure a próxima estação no marcador laranja.');
      }
      if(open && !isNear) {
        open = false;
        renderMission();
      }
      drawTrail();
    }

    function arrive(index, fromMap) {
      const item = STATIONS[index];
      pop('arrived');
      if(index !== state.stage) {
        say(index<state.stage ? `${item.label} já está no caderno.` : `Você chegou a ${item.label.toLowerCase()}. Termine a missão em ${STATIONS[state.stage].label.toLowerCase()} para abrir esta estação.`);
        renderMission();
        return;
      }
      open = true;
      say(`${item.label} ao alcance. Abra a descoberta no caderno.`);
      renderMission('h2');
      if(window.matchMedia(STACKED).matches) mission.scrollIntoView({block:'nearest',behavior:fromMap && !reduced ? 'smooth' : 'instant'});
    }

    function travel(goal, next, hint, exposeMap = false) {
      stopHeld();
      stop();
      const directions = shortestRoute(state,goal,state.stage);
      if(!directions) { say('Procure outro caminho. Árvores, rochas e água bloqueiam a passagem.'); return; }
      if(!directions.length) { next?.(); return; }
      walking = true;
      map.setAttribute('aria-busy','true');
      if(hint) say(hint);
      markRoute(directions,false);
      let index = 0;
      function walk() {
        move(directions[index++]);
        route.firstElementChild?.remove();
        if(index < directions.length) timer = setTimeout(walk,reduced ? 36 : 122);
        else {
          timer = setTimeout(() => { stop(); next?.(); },reduced ? 0 : 170);
        }
      }
      if(exposeMap && window.matchMedia(STACKED).matches) {
        map.scrollIntoView({block:'nearest',behavior:'instant'});
        timer = setTimeout(walk,reduced ? 0 : 120);
      } else walk();
    }

    function findStation(index,fromMap) {
      const station = STATIONS[index];
      if(!station) return;
      if(index===4 && state.stage<4) { say('O mirante fica do outro lado. Compare as impressões para liberar a ponte.'); return; }
      travel((x,y)=>near(x,y,station),() => arrive(index,fromMap),`Caminhando para ${station.label.toLowerCase()}…`,!fromMap);
    }

    function interact() {
      const station = STATIONS[state.stage];
      if(!station) return;
      if(near(state.x,state.y,station)) arrive(state.stage,true);
      else findStation(state.stage,true);
    }

    // Só a primeira tentativa de cada desafio conta para a pontuação.
    function recordFirstTry(id, correct) {
      if(Object.hasOwn(state.firstTry, id)) return;
      state.firstTry = {...state.firstTry, [id]:correct};
      saveScore();
    }

    function answerQuiz(choice) {
      const item = QUIZ[Math.min(state.quizStep, QUIZ.length - 1)];
      if(!open || state.stage !== 4 || !item.options.some(option => option.id === choice)) return;
      const correct = choice === item.answer;
      recordFirstTry(item.id, correct);
      state.quiz = {...state.quiz, [item.id]:choice};
      if(item.id === 'luz') state.observation = choice;
      save();
      say(correct ? 'Resposta certa! Leia a explicação no caderno.' : 'Ainda não. Leia a pista e tente outra resposta.');
      renderMission(correct ? '[data-quiz-next],[data-complete]' : `[data-answer="${choice}"]`);
    }

    function commit() {
      if(!open) return;
      const checks = [state.leaves.length>0,state.materials.length===MATERIALS.length,Boolean(state.exposure),state.contrast==='sun',quizSolved(state.quiz)];
      if(!checks[state.stage]) return;
      open = false;
      pop('arrived');
      state.stage++;
      save();
      api.store.set('gameDiscoveries',STATIONS.slice(0,state.stage).map(item=>item.id));
      if(state.stage === STATIONS.length) {
        api.store.set('gameCompleted',true);
        say('Expedição concluída. Cinco registros foram salvos no caderno.');
      } else if(state.stage === 4) {
        map.dataset.bridge = 'open';
        say('A passagem abriu. Agora o caderno pode cruzar o riacho.');
      }
      else say(`Registro ${state.stage} salvo. Siga o marcador laranja até a próxima estação.`);
      renderMission(state.stage===STATIONS.length?'h2':'[data-travel]');
    }

    function click(event) {
      const button = event.target.closest('button');
      if(button && root.contains(button)) {
        const {waypoint,move:direction,material,exposure,preview,sample,answer} = button.dataset;
        if(waypoint !== undefined) return findStation(Number(waypoint),true);
        if(direction) { if(event.detail===0) { stop(); move(direction); } return; }
        if(button.hasAttribute('data-act')) return interact();
        if(button.hasAttribute('data-travel')) return findStation(state.stage,false);
        if(button.hasAttribute('data-complete')) return commit();
        if(button.hasAttribute('data-close-guide')) return guide.close();
        if(button.hasAttribute('data-record-leaf')) {
          if(!state.leaves.includes(currentSample)) state.leaves = [...state.leaves,currentSample];
          guide.close(); save();
          say('Folha anotada. Você pode inspecionar outra ou levar o registro à cabana.');
          renderMission('[data-complete]');
          return;
        }
        if(button.hasAttribute('data-lab')) return api.go('lab');
        if(button.hasAttribute('data-replay')) {
          stop(); stopHeld(); state = {...START}; open = false; currentSample = ''; save();
          delete map.dataset.bridge;
          api.store.set('gameDiscoveries',[]);
          api.store.set('gameCompleted',false);
          saveScore();
          drawPlayer(); renderMission('[data-travel]'); say('Novo percurso. O herbário está à frente.'); return;
        }
        if(material) state.materials = state.materials.includes(material) ? state.materials.filter(id=>id!==material) : [...state.materials,material];
        if(answer) return answerQuiz(answer);
        if(button.hasAttribute('data-quiz-next')) {
          state.quizStep = Math.min(state.quizStep + 1, QUIZ.length - 1);
          save();
          renderMission('.field-quiz-question');
          return;
        }
        if(exposure) state.exposure = exposure;
        if(preview) {
          state.contrast = preview;
          recordFirstTry('contrast', preview === 'sun');
        }
        if(sample) return openGuide(sample);
        const key = Object.keys({material,exposure,preview}).find(key=>button.dataset[key]);
        if(key) { save(); renderMission(`[data-${key}="${button.dataset[key]}"]`); }
        return;
      }
      if(!map.contains(event.target)) return;
      const bounds = map.getBoundingClientRect();
      const columns = TERRAIN[0].length, rows = TERRAIN.length;
      const x = Math.floor((event.clientX-bounds.left)*columns/bounds.width);
      const y = Math.floor((event.clientY-bounds.top)*rows/bounds.height);
      const stationIndex = STATIONS.findIndex(item=>item.x===x && item.y===y);
      if(stationIndex!==-1) return findStation(stationIndex,true);
      if(x===6 && y===2) return findStation(1,true);
      if(walkable(x,y,state.stage)) travel((px,py)=>px===x && py===y,interactAtEnd);
      else if(TERRAIN[y]?.[x]==='b') say('Compare as impressões para liberar a ponte.');
      else say('Escolha um ponto de terra livre no mapa.');
    }

    function interactAtEnd() {
      renderMission();
      const station = STATIONS[state.stage];
      if(station && near(state.x,state.y,station)) say(`${station.label} ao alcance. Pressione E ou toque no marcador.`);
    }

    function keydown(event) {
      if(guide.open || event.altKey || event.ctrlKey || event.metaKey || event.target?.closest?.('dialog[open],input,textarea,select,[contenteditable="true"]')) return;
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      if(KEY_DIR[key]) {
        event.preventDefault();
        if(!event.repeat || performance.now()-lastStep>105) { stop(); move(KEY_DIR[key]); }
      } else if(key==='e' || (event.target===map && ['Enter',' '].includes(key))) {
        event.preventDefault();
        if(!event.repeat) { stop(); interact(); }
      }
    }

    function pressDirection(event) {
      const arrow = event.target.closest('[data-move]');
      if(!arrow || event.button>0) return;
      event.preventDefault();
      arrow.setPointerCapture?.(event.pointerId);
      stopHeld(); stop();
      move(arrow.dataset.move);
      heldTimer = setInterval(() => move(arrow.dataset.move),138);
    }

    root.addEventListener('click',click);
    root.addEventListener('input',updateReveal);
    document.addEventListener('keydown',keydown);
    pad.addEventListener('pointerdown',pressDirection);
    pad.addEventListener('pointerup',stopHeld);
    pad.addEventListener('pointercancel',stopHeld);
    pad.addEventListener('lostpointercapture',stopHeld);
    drawPlayer();
    renderMission();
    say(state.stage === 0 ? 'Comece no marcador laranja, à direita da exploradora.' : state.stage < STATIONS.length ? 'Percurso retomado. Siga o marcador laranja.' : 'Seus cinco registros estão salvos.');
    return () => {
      stop(); stopHeld(); clearTimeout(idle); clearTimeout(popTimer); save();
      root.removeEventListener('click',click);
      root.removeEventListener('input',updateReveal);
      document.removeEventListener('keydown',keydown);
      pad.removeEventListener('pointerdown',pressDirection);
      pad.removeEventListener('pointerup',stopHeld);
      pad.removeEventListener('pointercancel',stopHeld);
      pad.removeEventListener('lostpointercapture',stopHeld);
    };
  };
})();
