(() => {
  'use strict';

  const rooms = window.Rooms ||= {};
  const park = {
    photo: 'assets/rooms-ibirapuera.webp',
    source: 'https://commons.wikimedia.org/wiki/File:Ibirapuera_Park_in_S%C3%A3o_Paulo.jpg',
    detail: 'Parque Ibirapuera, São Paulo · Foto de Wilfredor · CC0'
  };
  const credits = {
    unicamp: 'https://econtents.sbu.unicamp.br/eventos/index.php/pibic/article/view/1960',
    puc: 'https://tede2.pucsp.br/handle/handle/43974',
    noma: 'https://noma.org/artist-talk-with-binh-danh/',
  };
  const plantFeatures = {
    monstera: {x:82, y:37, ratio:843/944, detail:'Abertura no limbo', note:'A abertura atravessa a folha. A imagem só pode se formar onde há tecido.'},
    guava: {x:64, y:53, ratio:412/734, detail:'Nervuras laterais quase paralelas', note:'As nervuras saem da linha central e seguem em direção à borda da folha.'},
    pothos: {x:67, y:61, ratio:1004/643, detail:'Manchas claras sobre o verde', note:'As áreas claras já existem na folha. Essa variação de cor se chama variegação.'}
  };
  const stations = [
    {id:'concept', label:'Fitotipia', icon:'lab'},
    {id:'history', label:'História', icon:'book'},
    {id:'plants', label:'Plantas', icon:'leaf'},
    {id:'fossils', label:'Fósseis', icon:'image'},
    {id:'sky', label:'Observação astronômica', icon:'sun'},
    {id:'light', label:'Luz', icon:'sun'},
    {id:'image', label:'Imagem', icon:'image'},
    {id:'art', label:'Arte e ciência', icon:'museum'}
  ];

  function heading(section, title, text) {
    return `<header class="room-intro"><p class="eyebrow">${section}</p><h1>${title}</h1><p class="room-lede">${text}</p></header>`;
  }

  function external(href, text) {
    return `<a href="${href}" target="_blank" rel="noopener noreferrer">${text}</a>`;
  }

  function photoCredit(plant, e) {
    return plant ? external(e(plant.source), `Foto de ${e(plant.author)}`) + ' · ' + external(e(plant.licenseUrl), e(plant.license)) + ' · recorte' : '';
  }

  function leafDisplay(plant, e) {
    if (!plant) return '';
    const source = e(plant.cut || plant.photo);
    return `<img src="${source}" alt="${e(plant.alt || plant.name)}" draggable="false" width="520" height="420">`;
  }

  rooms.museumArchive = (root, api, stationId) => {
    const e = api.escape;
    const plants = window.Botany || [];
    const printPlant = plants.find((item) => item.id === 'pothos');
    const printOriginal = printPlant?.cut || 'assets/leaf-pothos-cut.webp';
    const printResult = 'assets/fitotipia-example.webp';
    const previousLeaf = api.store.get('museum-observed',null);
    const specimens = plants.filter((item) => plantFeatures[item.id]);
    let plant = specimens.find((item) => item.name === previousLeaf?.name) || specimens[0];
    let station = stations.find(item => item.id === stationId) || stations[0];
    let zoomed = true;
    const observed = new Set(['concept']);

    function targetStyle(item) {
      const {x,y,ratio} = plantFeatures[item.id];
      return `--point-x:${x}%;--point-y:${y}%;--specimen-ratio:${ratio}`;
    }

    root.innerHTML = `<div class="research-room museum-room${stationId ? ' museum-exhibit-compact' : ''}">
      ${stationId ? '' : heading('ACERVO INTERATIVO', 'Museu da Fitotipia', 'Toque numa folha para ver um detalhe de perto.')}
      <section class="museum-entry" aria-labelledby="museum-entry-title"${stationId ? ' hidden' : ''}>
        <h2 id="museum-entry-title">Herbário de mesa</h2>
        ${specimens.length ? `<div class="museum-table" role="group" aria-label="Exemplares do herbário">${specimens.map((item) => `<button type="button" class="museum-slide" data-specimen="${e(item.id)}" aria-pressed="${item === plant}" aria-controls="museum-examination">
            <span class="museum-slide-frame"><span class="museum-slide-photo" style="${targetStyle(item)}"><img src="${e(item.cut || item.photo)}" alt="" draggable="false"><span class="museum-slide-pin" aria-hidden="true">+</span></span></span>
            <span class="museum-slide-name">${e(item.name)}</span>
          </button>`).join('')}</div>
        <div class="museum-examination" id="museum-examination">
          <div class="museum-lens-photo" id="museum-lens-photo" data-zoomed="true"></div>
          <div class="museum-examination-copy"><div class="museum-detail" aria-live="polite"></div><button type="button" class="museum-zoom" data-zoom-specimen aria-controls="museum-lens-photo">${api.icon('image')} <span>Ver folha inteira</span></button></div>
        </div>
        <div class="museum-entry-actions"><button type="button" class="button button-primary" data-save-observation>${api.icon('book')} Guardar no caderno</button><button type="button" class="button button-secondary" data-send-observation>${api.icon('lab')} Testar na bancada</button></div>
        <p class="museum-entry-status" role="status"></p>
        <details class="museum-photo-credits"><summary>Créditos das fotografias</summary><ul>${specimens.map((item) => `<li>${e(item.name)} · ${photoCredit(item,e)}</li>`).join('')}</ul></details>` : '<p>As fichas botânicas estão indisponíveis.</p>'}
      </section>
      <nav class="research-stations" aria-label="Estações do museu"${stationId ? ' hidden' : ''}>
        ${stations.map((item) => `<button type="button" class="research-station" data-station="${item.id}" aria-pressed="${item === station}">${api.icon(item.icon)}<span>${item.label}</span></button>`).join('')}
      </nav>
      <section class="research-paper museum-station" id="museum-station" aria-labelledby="station-title"></section>
      <div class="research-route"${stationId ? ' hidden' : ''}><p class="research-progress" aria-live="polite"></p></div>
    </div>`;
    const panel = root.querySelector('#museum-station');
    const archive = root.querySelector('.museum-entry');

    function saveObservation(status) {
      if (!plant) return;
      const saved = api.store.set('museum-observed', {
        name:plant.name, scientific:plant.scientific, photo:plant.cut || plant.photo,
        detail:plantFeatures[plant.id].detail
      },{durable:true});
      status.textContent = saved ? 'Observação guardada no caderno.' : `Não foi possível guardar a observação. ${api.storageHint || ''}`;
    }

    function sendObservation(status) {
      if (!plant) return;
      saveObservation(status);
      api.store.set('museumLeaf',plant.id);
      api.go('lab');
    }

    function showArchive() {
      if (!plant) return;
      const feature = plantFeatures[plant.id];
      archive.querySelectorAll('[data-specimen]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.specimen === plant.id)));
      const lens = archive.querySelector('.museum-lens-photo');
      lens.style.cssText = targetStyle(plant);
      lens.innerHTML = leafDisplay(plant,e);
      archive.querySelector('.museum-detail').innerHTML = `<p><i>${e(plant.scientific)}</i></p><h3>${e(feature.detail)}</h3><p>${e(feature.note)}</p>`;
      const status = archive.querySelector('.museum-entry-status');
      status.textContent = api.store.get('museum-observed',null)?.name === plant.name ? 'Observação no caderno.' : '';
      updateLens();
    }

    function updateLens() {
      const lens = archive.querySelector('.museum-lens-photo');
      lens.dataset.zoomed = String(zoomed);
      archive.querySelector('[data-zoom-specimen] span').textContent = zoomed ? 'Ver folha inteira' : 'Ampliar detalhe';
    }

    if (plant) {
      const status = archive.querySelector('.museum-entry-status');
      archive.querySelectorAll('[data-specimen]').forEach((button) => button.addEventListener('click', () => {
        plant = specimens.find((item) => item.id === button.dataset.specimen);
        zoomed = true;
        showArchive();
        observed.add('plants');
        setProgress();
        if (station.id === 'plants') showPlants();
      }));
      archive.querySelector('[data-zoom-specimen]').addEventListener('click', () => {
        zoomed = !zoomed;
        updateLens();
      });
      archive.querySelector('[data-save-observation]').addEventListener('click',() => saveObservation(status));
      archive.querySelector('[data-send-observation]').addEventListener('click',() => sendObservation(status));
      showArchive();
    }

    function setProgress() {
      root.querySelector('.research-progress').textContent = `${observed.size} de 6 estações exploradas`;
    }

    function showConcept() {
      const phases = [
        {name:'Preparar', text:'A folha é o suporte. Uma transparência ou objeto sobreposto funciona como máscara.', state:'prepared'},
        {name:'Expor', text:'As áreas descobertas recebem mais luz. As áreas protegidas recebem menos.', state:'exposed'},
        {name:'Observar', text:'Retirada a máscara, a mariposa aparece pelo contraste entre as áreas mais claras e as protegidas.', state:'developed'}
      ];
      panel.innerHTML = `<div class="research-split">
        <div class="research-copy"><p class="research-label">PROCESSO POR CONTATO</p><h2 id="station-title">O que é fitotipia?</h2><p>É uma técnica de formação de imagens em uma folha. A própria superfície vegetal registra as diferenças de exposição.</p>
          <div class="research-chips" aria-label="Etapas da demonstração">${phases.map((phase,i) => `<button type="button" data-phase="${i}" aria-pressed="${!i}">${phase.name}</button>`).join('')}</div>
          <p class="research-response" id="phase-text" aria-live="polite">${phases[0].text}</p>
          <p class="research-source">${external(credits.unicamp,'Pesquisa da Unicamp')} · ${external(credits.puc,'Pesquisa da PUC-SP')}</p>
        </div>
        <figure class="research-figure">
          <div class="leaf-stage stage-concept prepared"><span class="figure-tag">Simulação didática</span><img class="contact-leaf" src="${e(printOriginal)}" alt="Folha de jiboia antes da exposição" width="1004" height="643"><span class="contact-sun" aria-hidden="true">${api.icon('sun')}</span><span class="contact-mask" aria-hidden="true"><img src="assets/lab-mask-mariposa.png" alt=""></span></div>
          <figcaption>${photoCredit(printPlant,e)} · simulação digital</figcaption>
        </figure>
      </div>`;
      const stage = panel.querySelector('.stage-concept');
      const leaf = panel.querySelector('.contact-leaf');
      panel.querySelectorAll('[data-phase]').forEach((button) => button.addEventListener('click', () => {
        const phase = phases[Number(button.dataset.phase)];
        const developed = phase.state === 'developed';
        panel.querySelectorAll('[data-phase]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
        stage.className = 'leaf-stage stage-concept ' + phase.state;
        leaf.src = developed ? printResult : printOriginal;
        leaf.alt = developed ? 'Mariposa verde visível na folha de jiboia após a exposição simulada' : 'Folha de jiboia antes da exposição';
        panel.querySelector('#phase-text').textContent = phase.text;
      }));
    }

    function showHistory() {
      const moments = [
        {name:'Fotografia por contato', head:'A imagem nasce da diferença de luz', text:'Processos fotográficos por contato colocam uma máscara próxima ou sobre a superfície. Na fitotipia, essa superfície é a própria folha.', icon:'image'},
        {name:'Arte contemporânea', head:'Folhas como suporte artístico', text:'O artista Binh Danh é uma referência contemporânea de impressões em clorofila. Ele trabalha com imagens, memória e as mudanças de cor da folha.', icon:'leaf'}
      ];
      panel.innerHTML = `<div class="research-split">
        <div class="research-copy"><p class="research-label">HISTÓRIA DA TÉCNICA</p><h2 id="station-title">Do contato à impressão na folha</h2><p>Explore dois pontos de referência para entender a técnica.</p>
          <div class="research-chips" aria-label="Referências históricas">${moments.map((moment,i) => `<button type="button" data-moment="${i}" aria-pressed="${!i}">${moment.name}</button>`).join('')}</div>
          <p class="research-source">${external(credits.noma,'Binh Danh no New Orleans Museum of Art')} · ${external(credits.puc,'Pesquisa da PUC-SP')}</p></div>
        <div class="research-note history-note" aria-live="polite"></div>
      </div>`;
      const momentsPanel = panel.querySelector('.history-note');
      function display(index) {
        const moment = moments[index];
        momentsPanel.innerHTML = `<span class="research-figure-icon">${api.icon(moment.icon)}</span><h3>${moment.head}</h3><p>${moment.text}</p>`;
        panel.querySelectorAll('[data-moment]').forEach((button) => button.setAttribute('aria-pressed', String(Number(button.dataset.moment) === index)));
      }
      panel.querySelectorAll('[data-moment]').forEach((button) => button.addEventListener('click', () => display(Number(button.dataset.moment))));
      display(0);
    }

    function showPlants() {
      panel.innerHTML = `<div class="research-split">
        <div class="research-copy"><p class="research-label">HERBÁRIO DIGITAL</p><h2 id="station-title" tabindex="-1">Examine um espécime</h2><p data-exhibit-intro>Escolha uma folha e amplie a fotografia. Procure o detalhe da ficha e guarde-o no caderno quando o encontrar.</p>
          <div class="museum-specimens" role="group" aria-label="Folhas do herbário">${specimens.map((item) => `<button type="button" data-plant="${e(item.id)}" aria-pressed="${plant === item}"><img src="${e(item.cut || item.photo)}" alt="" draggable="false"><span>${e(item.name)}</span></button>`).join('')}</div>
          <div class="research-note plant-fact" aria-live="polite"></div>
          <div class="plant-actions"${specimens.length ? '' : ' hidden'}><button type="button" class="button button-primary" data-save-specimen>${api.icon('book')} Guardar observação</button><button type="button" class="button button-secondary" data-test-specimen>${api.icon('lab')} Testar esta folha</button></div>
          <p class="research-minor plant-status" role="status"></p>
        </div>
        <figure class="research-figure">
          <div class="leaf-stage plant-stage"></div>
          <label class="research-range">Ampliação <input type="range" id="plant-zoom" min="100" max="185" value="100"><output for="plant-zoom">100%</output></label>
          <figcaption class="plant-credit"></figcaption>
        </figure>
      </div>`;
      const zoom = panel.querySelector('#plant-zoom');
      const picture = panel.querySelector('.plant-stage');
      const status = panel.querySelector('.plant-status');
      function magnify() {
        picture.style.setProperty('--zoom', Number(zoom.value) / 100);
        zoom.nextElementSibling.value = `${zoom.value}%`;
      }
      function showPlant() {
        panel.querySelectorAll('[data-plant]').forEach((button) => button.setAttribute('aria-pressed', String(plant?.id === button.dataset.plant)));
        picture.innerHTML = plant ? '<span class="figure-tag">Fotografia botânica</span>' + leafDisplay(plant,e) : '';
        panel.querySelector('.plant-credit').innerHTML = photoCredit(plant,e);
        const feature = plant && plantFeatures[plant.id];
        panel.querySelector('.plant-fact').innerHTML = plant ? `<div class="specimen-taxon"><h3>${e(plant.name)}</h3><p><i>${e(plant.scientific)}</i></p></div><p class="specimen-detail"><strong>Procure na foto</strong> ${e(feature.detail)}</p><p>${e(feature.note)}</p>` : '<p>As fichas botânicas estão indisponíveis.</p>';
        const saved = api.store.get('museum-observed',null);
        status.textContent = saved?.name === plant?.name && plant ? 'Observação no caderno.' : '';
        zoom.value = '100';
        magnify();
      }
      panel.querySelectorAll('[data-plant]').forEach((button) => button.addEventListener('click', () => {
        plant = specimens.find((item) => item.id === button.dataset.plant);
        zoomed = true;
        showArchive();
        showPlant();
      }));
      panel.querySelector('[data-save-specimen]').addEventListener('click',() => {
        saveObservation(status);
        showArchive();
      });
      panel.querySelector('[data-test-specimen]').addEventListener('click',() => sendObservation(status));
      zoom.addEventListener('input',magnify);
      showPlant();
    }

    function showLight() {
      panel.innerHTML = `<div class="research-split">
        <div class="research-copy"><p class="research-label">EXPOSIÇÃO</p><h2 id="station-title">Onde chega mais luz?</h2><p>A máscara deixa passar quantidades diferentes de luz. Sob a parte opaca, a folha recebe menos luz do que na área descoberta.</p>
        <label class="research-range">Luz relativa <input type="range" id="museum-light" min="0" max="100" value="58"><output for="museum-light">58%</output></label>
        <p class="research-response">A ilustração mostra a distribuição de luz em escala didática.</p></div>
        <figure class="research-figure">
          <div class="research-light-diagram" aria-label="Diagrama de luz com uma máscara opaca" role="img"><span class="light-sun">${api.icon('sun')}</span><span class="light-shaft"></span><span class="light-cover"></span><span class="light-surface"></span><span class="light-word light-blocked">Protegida</span><span class="light-word light-open">Exposta</span></div>
          <figcaption>Esquema de uma máscara opaca sobre a superfície da folha.</figcaption>
        </figure>
      </div>`;
      const slider = panel.querySelector('#museum-light');
      const diagram = panel.querySelector('.research-light-diagram');
      function update() {
        slider.nextElementSibling.value = slider.value + '%';
        diagram.style.setProperty('--power', Number(slider.value) / 100);
      }
      slider.addEventListener('input',update);
      update();
    }

    function showImage() {
      panel.innerHTML = `<div class="research-split">
        <div class="research-copy"><p class="research-label">FORMAÇÃO DA IMAGEM</p><h2 id="station-title">Compare a folha e a impressão</h2><p>Mova a divisão para encontrar a mariposa. A área protegida pela máscara conserva mais cor. As nervuras seguem visíveis por dentro e por fora do desenho.</p>
          <label class="research-range">Divisão <input type="range" id="museum-split" min="2" max="98" value="50"><output for="museum-split">50%</output></label>
          <p class="research-response">Comparação didática feita sobre fotografia. O contraste real varia conforme a folha e a exposição.</p>
        </div>
        <figure class="research-figure">
          <div class="leaf-stage comparison-stage">
            <div class="visual-treatment"><img src="${printResult}" alt="Mariposa verde revelada no tecido da jiboia" width="1004" height="643"></div>
            <div class="comparison-original"><img src="${e(printOriginal)}" alt="A mesma folha de jiboia antes da exposição" width="1004" height="643"></div>
            <span class="comparison-line" aria-hidden="true"></span>
            <div class="comparison-labels"><span>Foto original</span><span>Simulação</span></div>
          </div><figcaption>${photoCredit(printPlant,e)} · simulação digital</figcaption>
        </figure>
      </div>`;
      const slider = panel.querySelector('#museum-split');
      const figure = panel.querySelector('.comparison-stage');
      function slide() {
        slider.nextElementSibling.value = slider.value + '%';
        figure.style.setProperty('--split', slider.value + '%');
      }
      slider.addEventListener('input', slide);
      slide();
    }

    function showArt() {
      const plans = [
        {label:'Material vegetal', text:'Compare duas folhas com a mesma máscara e a mesma luz. Observe como contornos, nervuras e áreas claras mudam o resultado.'},
        {label:'Luz', text:'Use a mesma folha e a mesma máscara em duas tentativas. Varie apenas a intensidade da luz e compare a diferença de tons.'},
        {label:'Composição', text:'Use a mesma folha e a mesma condição luminosa. Mude a posição da imagem para investigar como o desenho conversa com a forma da folha.'}
      ];
      panel.innerHTML = `<div class="research-split">
        <div class="research-copy"><p class="research-label">ESCOLHAS E EXPERIMENTO</p><h2 id="station-title">Uma escolha artística vira uma pergunta</h2><p>Escolha uma variável. Teste como ela modifica a imagem e registre a comparação.</p>
          <div class="research-chips" aria-label="Variável a investigar">${plans.map((plan,i) => `<button type="button" data-plan="${i}" aria-pressed="${!i}">${plan.label}</button>`).join('')}</div>
          <p class="research-response" aria-live="polite">${plans[0].text}</p></div>
        <div class="research-note research-method"><h3>Caderno de investigação</h3><ol><li>Observe um detalhe.</li><li>Faça duas tentativas comparáveis.</li><li>Registre o que mudou e o que ainda quer descobrir.</li></ol></div>
      </div>`;
      panel.querySelectorAll('[data-plan]').forEach((button) => button.addEventListener('click', () => {
        panel.querySelectorAll('[data-plan]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
        panel.querySelector('.research-response').textContent = plans[Number(button.dataset.plan)].text;
      }));
    }

    function showFossils() {
      const views=[
        'As nervuras são marcas da parte externa da concha. Observe como elas cruzam as voltas da espiral.',
        'O corte esquemático expõe as câmaras separadas por paredes chamadas septos.'
      ];
      panel.innerHTML = `<div class="research-split">
        <div class="research-copy"><h2 id="station-title">Observe um amonite</h2>
          <p>Amonites eram moluscos marinhos. A concha podia deixar marcas na rocha ou ser preservada como fóssil.</p>
          <div class="research-chips" aria-label="Vista do fóssil">
            <button type="button" data-fossil-view="0" aria-pressed="true">Concha</button>
            <button type="button" data-fossil-view="1" aria-pressed="false">Corte</button>
          </div>
          <p class="research-response" data-fossil-caption aria-live="polite">${views[0]}</p>
        </div>
        <figure class="research-figure"><div class="museum-fossil-stage" role="img" aria-label="Diagrama da concha espiral de um amonite"></div><figcaption>Ilustração esquemática em pixels.</figcaption></figure>
      </div>`;
      for (const button of panel.querySelectorAll('[data-fossil-view]')) {
        button.addEventListener('click',()=>{
          const crossSection=button.dataset.fossilView==='1';
          const figure=panel.querySelector('.museum-fossil-stage');
          figure.toggleAttribute('data-section',crossSection);
          figure.setAttribute('aria-label',crossSection?'Corte esquemático com câmaras e septos':'Diagrama da concha espiral de um amonite');
          panel.querySelector('[data-fossil-caption]').textContent=views[Number(crossSection)];
          for (const option of panel.querySelectorAll('[data-fossil-view]')) option.setAttribute('aria-pressed',String(option===button));
        });
      }
    }

    function showSky() {
      const targets = {
        moon: {label:'Lua', x:71, y:29, caption:'A Lua reflete a luz do Sol.'},
        belt: {label:'Três Marias', x:29, y:35, caption:'Alnitak, Alnilam e Mintaka formam o Cinturão de Órion.'}
      };
      panel.innerHTML = `<div class="museum-observing">
        <header class="scope-header"><h2 id="station-title">Terraço de observação</h2><div class="research-chips" aria-label="Alvo de observação">
          ${Object.entries(targets).map(([id,target],i)=>`<button type="button" data-scope-target="${id}" aria-pressed="${i===0}">${target.label}</button>`).join('')}
        </div></header>
        <div class="scope-field" data-aim-scope tabindex="0" role="group" aria-label="Mira do telescópio. Use setas ou aponte no céu.">
          <i class="scope-target scope-moon" aria-hidden="true"></i><i class="scope-target scope-belt" aria-hidden="true"></i>
          <i class="scope-reticle" aria-hidden="true"></i>
        </div>
        <div class="scope-tools">
          <label>Foco <input type="range" min="0" max="100" value="34" data-scope-focus></label>
          <button type="button" class="scope-record" data-record-sky disabled>Registrar</button>
        </div>
        <p data-scope-feedback role="status">Aponte para a Lua.</p>
        <p class="scope-credit">Céu esquemático. A posição dos astros varia com o local, a data e a hora.</p>
      </div>`;
      const scope=panel.querySelector('[data-aim-scope]');
      const dial=panel.querySelector('[data-scope-focus]');
      const record=panel.querySelector('[data-record-sky]');
      const feedback=panel.querySelector('[data-scope-feedback]');
      const known=api.store.get('museum-sky-observed',[]);
      const observations=new Set(Array.isArray(known)?known:[]);
      let selection='moon', x=50, y=52;
      const bound=(value, min, max)=>Math.max(min,Math.min(max,value));

      function update() {
        const target=targets[selection];
        const centered=Math.hypot(x-target.x,(y-target.y)*.72)<=7;
        const sharp=Math.abs(Number(dial.value)-74)<=10;
        scope.style.setProperty('--aim-x',x+'%');
        scope.style.setProperty('--aim-y',y+'%');
        scope.style.setProperty('--scope-blur',(Math.abs(Number(dial.value)-74)/24).toFixed(2)+'px');
        scope.toggleAttribute('data-centered',centered);
        scope.toggleAttribute('data-locked',centered && sharp);
        record.disabled=!centered || !sharp;
        record.textContent=observations.has(selection)?'Registrado':'Registrar';
        feedback.textContent=!centered?`Aponte para ${selection==='moon'?'a Lua':'as Três Marias'}.`:
          !sharp?'Alvo no centro. Ajuste o foco.':observations.has(selection)?'No diário. '+target.caption:'Imagem nítida. Registre a observação.';
      }

      function aimAt(event) {
        const box=scope.getBoundingClientRect();
        x=bound(Math.round((event.clientX-box.left)*100/box.width),3,97);
        y=bound(Math.round((event.clientY-box.top)*100/box.height),4,74);
        update();
      }
      scope.addEventListener('pointerdown',event=>{
        scope.setPointerCapture?.(event.pointerId);
        scope.focus({preventScroll:true});
        aimAt(event);
      });
      scope.addEventListener('pointermove',event=>{
        if(scope.hasPointerCapture?.(event.pointerId)) aimAt(event);
      });
      const movement={ArrowLeft:[-3,0],ArrowRight:[3,0],ArrowUp:[0,-3],ArrowDown:[0,3]};
      scope.addEventListener('keydown',event=>{
        const delta=movement[event.key];
        if(!delta) return;
        event.preventDefault();
        x=bound(x+delta[0],3,97);
        y=bound(y+delta[1],4,74);
        update();
      });
      dial.addEventListener('input',update);
      for(const button of panel.querySelectorAll('[data-scope-target]')) {
        button.addEventListener('click',()=>{
          selection=button.dataset.scopeTarget;
          for(const option of panel.querySelectorAll('[data-scope-target]')) option.setAttribute('aria-pressed',String(option===button));
          update();
          scope.focus({preventScroll:true});
        });
      }
      record.addEventListener('click',()=>{
        observations.add(selection);
        api.store.set('museum-sky-observed',[...observations]);
        update();
      });
      update();
    }

    const modules = {concept:showConcept,history:showHistory,plants:showPlants,fossils:showFossils,sky:showSky,light:showLight,image:showImage,art:showArt};
    const stationButtons = root.querySelectorAll('[data-station]');
    function openStation(id) {
      station = stations.find((item) => item.id === id);
      observed.add(station.id);
      stationButtons.forEach((item) => item.setAttribute('aria-pressed', String(item.dataset.station === id)));
      modules[station.id]();
      setProgress();
    }
    stationButtons.forEach((button) => button.addEventListener('click', () => openStation(button.dataset.station)));
    modules[station.id]();
    setProgress();
  };

  const hotspots = [
    {name:'Copas e luz', group:'Natureza e cidade', x:66, y:32, text:'As copas se sobrepõem acima da via, com pequenas aberturas entre as folhas.', question:'A luz no chão muda entre um trecho sob a copa e outro a céu aberto no mesmo horário?'},
    {name:'Formas vegetais', group:'Biodiversidade', x:11, y:59, text:'À esquerda aparecem folhas alongadas de uma palmeira. Acima, a folhagem tem outros contornos. Uma fotografia sozinha raramente confirma a espécie.', question:'Quais formas de folha voltam a aparecer em outro trecho do parque?'},
    {name:'Pavimento e sombra', group:'Investigação', x:49, y:90, text:'Há trechos de pavimento sob o sol e sob sombra.', question:'Como seria a temperatura de dois trechos do mesmo pavimento, um no sol e outro na sombra, no mesmo horário?'},
    {name:'Solo junto às árvores', group:'Educação ambiental', x:23, y:86, text:'Junto à via, a cobertura de folhas caídas e o solo ficam expostos ao lado do pavimento. Conservar um lugar assim é tarefa coletiva. Evitar pisar nos canteiros, descartar o lixo no lugar certo e avisar quando uma árvore precisa de atenção são formas de participar.', question:'Que cuidado com este trecho poderia ser combinado entre várias pessoas, e como vocês perceberiam que ele fez diferença?'}
  ];
  const environments = [
    {name:'Área aberta', description:'Poucas barreiras entre o céu e a superfície.', shade:12},
    {name:'Rua arborizada', description:'Sombra intercalada ao longo do percurso.', shade:46},
    {name:'Sob o dossel', description:'As copas cobrem grande parte do céu.', shade:76}
  ];

  rooms.observatory = (root, api) => {
    const e = api.escape;
    const savedNote = api.store.get('fieldNote', null);
    let currentPoint = Math.max(0,hotspots.findIndex((point) => point.name === savedNote?.point));
    let notePoint = savedNote?.point || null;
    let from = 0;
    let to = 2;
    let shadeIndex = 0;
    root.innerHTML = `<div class="research-room field-room">
      ${heading('CADERNO DE CAMPO', 'Observatório Ambiental', 'Investigue uma paisagem urbana, compare condições de luz e anote uma pergunta para levar ao campo.')}
      <section class="research-paper field-atlas" aria-labelledby="field-title">
        <header class="research-section"><div><p class="research-label">BIODIVERSIDADE URBANA</p><h2 id="field-title">Natureza e cidade na mesma cena</h2></div><div><span class="field-count" aria-live="polite">1 de 4 pontos</span> <button class="lab-text-button" type="button" data-field-check>Fazer atividade</button></div></header>
        <div class="field-atlas-grid">
          <figure class="field-photo">
            <div class="field-photo-stage"><img src="${park.photo}" width="1280" height="797" alt="Via no Parque Ibirapuera entre árvores, com folhagem, solo exposto e sombras no pavimento.">
              ${hotspots.map((point,i) => `<button type="button" class="field-marker" data-point="${i}" aria-label="${point.name}" aria-pressed="${!i}" style="--x:${point.x}%;--y:${point.y}%">${i+1}</button>`).join('')}
            </div>
            <figcaption>${external(park.source,park.detail)}</figcaption>
          </figure>
          <div class="field-inspection">
            <div class="field-point-content" aria-live="polite"></div>
            <div class="field-points" role="group" aria-label="Pontos na fotografia">
              ${hotspots.map((point,i) => `<button type="button" data-point="${i}" aria-pressed="${!i}"><span>${i+1}</span>${point.name}</button>`).join('')}
            </div>
          </div>
        </div>
      </section>
      <div class="field-lower">
        <section class="research-paper field-compare" aria-labelledby="habitat-title">
          <p class="research-label">COMPARAÇÃO DE AMBIENTES</p><h2 id="habitat-title">Quanto da luz chegaria ao solo?</h2>
          <div class="field-selects">
            <label>Ambiente A<select id="habitat-a">${environments.map((item,i) => `<option value="${i}">${item.name}</option>`).join('')}</select></label>
            <label>Ambiente B<select id="habitat-b">${environments.map((item,i) => `<option value="${i}">${item.name}</option>`).join('')}</select></label>
          </div>
          <label class="research-range">Nebulosidade <input id="field-cloud" type="range" min="0" max="100" value="20"><output for="field-cloud">20%</output></label>
          <div class="field-metrics" aria-live="polite"></div>
          <p class="field-gap"></p>
          <p class="research-minor">Valores relativos de um modelo didático, sem medições ambientais.</p>
          <button class="button button-secondary field-to-lab" type="button">${api.icon('lab')} Testar a luz do ambiente A</button>
        </section>
        <section class="research-paper field-journal" aria-labelledby="field-note-title">
          <p class="research-label">REGISTRO AMBIENTAL</p><h2 id="field-note-title">Que pergunta você levaria ao campo?</h2>
          <p>Escolha um detalhe da foto. Escreva o que observou e como faria uma segunda observação para comparar.</p>
          <form class="field-form">
            <label>Nota de campo<textarea name="note" rows="4" maxlength="320" required aria-describedby="field-note-point" placeholder="Eu observei… Para investigar, eu compararia…">${e(savedNote?.text || '')}</textarea></label>
            <p class="research-minor" id="field-note-point"></p>
            <button class="button button-primary" type="submit">${api.icon('check')} Guardar nota</button>
            <p class="research-minor">A nota fica neste navegador e pode ser usada na galeria.</p><p class="field-status" role="status"></p>
          </form>
        </section>
      </div>
      <section class="research-paper field-night" aria-labelledby="field-night-title">
        <h2 id="field-night-title">A cidade que perdeu estrelas</h2>
        <p>Num cenário futuro, a cidade cresceu ao redor do observatório. Experimente proteger as luminárias para reduzir a luz espalhada no céu.</p>
        <div class="field-night-scene" aria-label="Ilustração de uma cidade ao redor do observatório" role="img">
          ${[[18,23],[24,15],[38,18],[51,12],[66,24],[81,12],[34,34],[59,30],[76,35],[88,23],[91,38],[72,17]].map(([x,y],i)=>`<i data-night-star="${i}" style="--x:${x}%;--y:${y}%"></i>`).join('')}
        </div>
        <label class="research-range">Proteção das luminárias <input type="range" min="0" max="100" value="20" data-night-shield><output>20%</output></label>
        <p class="research-minor" data-night-count role="status"></p>
      </section>
      <section class="research-paper field-investigation" aria-labelledby="field-investigation-title">
        <h2 id="field-investigation-title">Da luz à impressão</h2>
        <div data-field-question></div>
        <div class="field-activity" hidden>${window.Fitotipia.activity.markup()}</div>
      </section>
    </div>`;

    const points = root.querySelectorAll('[data-point]');
    const note = root.querySelector('.field-form textarea');
    const noteLabel = root.querySelector('#field-note-point');
    const watched = new Set();
    function showNotePoint() {
      noteLabel.textContent = `Ponto do registro · ${notePoint || hotspots[currentPoint].name}`;
    }
    function selectPoint(index) {
      currentPoint = index;
      watched.add(index);
      const point = hotspots[index];
      points.forEach((button) => {
        button.setAttribute('aria-pressed', String(Number(button.dataset.point) === index));
        // Pontos ainda não vistos pulsam na foto (css/motion.css).
        button.toggleAttribute('data-seen', watched.has(Number(button.dataset.point)));
      });
      root.querySelector('.field-count').textContent = `${watched.size} de 4 pontos`;
      const content = root.querySelector('.field-point-content');
      content.innerHTML = `<p class="research-label">${point.group}</p><h3>${point.name}</h3><p>${point.text}</p><div class="field-question"><span>${api.icon('book')} Pergunta de campo</span><p>${point.question}</p></div><button type="button" class="button button-secondary field-note-start">Escrever sobre este ponto</button>`;
      content.querySelector('.field-note-start').addEventListener('click', () => {
        if (!note.value.trim()) note.value = point.question;
        notePoint = point.name;
        showNotePoint();
        note.focus();
      });
      showNotePoint();
    }
    note.addEventListener('input', () => {
      notePoint = note.value.trim() ? notePoint || hotspots[currentPoint].name : null;
      showNotePoint();
    });
    points.forEach((button) => button.addEventListener('click', () => selectPoint(Number(button.dataset.point))));
    selectPoint(currentPoint);

    const first = root.querySelector('#habitat-a');
    const second = root.querySelector('#habitat-b');
    const cloud = root.querySelector('#field-cloud');
    first.value = String(from);
    second.value = String(to);
    function daylight(env, cloudiness) {
      return Math.round((1 - env.shade / 100) * (1 - cloudiness / 100 * .75) * 100);
    }
    function compare() {
      from = Number(first.value);
      to = Number(second.value);
      const cloudiness = Number(cloud.value);
      cloud.nextElementSibling.value = cloud.value + '%';
      const scores = [from,to].map((index) => daylight(environments[index],cloudiness));
      [shadeIndex] = scores;
      root.querySelector('.field-metrics').innerHTML = [from,to].map((index,column) => {
        const env = environments[index];
        const score = scores[column];
        return `<div><span>${column ? 'B' : 'A'} · ${env.name}</span><strong>${score}<small> / 100</small></strong><meter value="${score}" max="100" aria-label="Índice de luz no ambiente ${column ? 'B' : 'A'}" aria-valuetext="${score} de 100"></meter><p>${env.description}</p></div>`;
      }).join('');
      const gap = Math.abs(scores[0] - scores[1]);
      root.querySelector('.field-gap').textContent = gap ? `Diferença de ${gap} pontos com a mesma nebulosidade.` : 'Mesmo índice de luz com a nebulosidade escolhida.';
    }
    [first,second].forEach((select) => select.addEventListener('change',compare));
    cloud.addEventListener('input',compare);
    compare();

    const shield=root.querySelector('[data-night-shield]');
    const night=root.querySelector('.field-night-scene');
    const stars=[...night.querySelectorAll('[data-night-star]')];
    function showNight() {
      const protection=Number(shield.value);
      shield.nextElementSibling.value=protection+'%';
      const visible=3+Math.round(protection*.09);
      night.style.setProperty('--sky-glare',(100-protection)/133);
      stars.forEach((star,i)=>star.toggleAttribute('data-visible',i<visible));
      root.querySelector('[data-night-count]').textContent=`${visible} de ${stars.length} estrelas visíveis neste modelo didático.`;
    }
    shield.addEventListener('input',showNight);
    showNight();

    const fieldPanel=root.querySelector('[data-field-question]');
    const fieldActivity=root.querySelector('.field-activity');
    const activity=window.Fitotipia.activity.attach(fieldActivity.querySelector('.lab-demo'));
    const checks=[
      {prompt:'Onde a folha costuma receber mais luz direta, mantendo o mesmo horário e o mesmo céu?',
        answers:['Em área aberta','Sob a copa'],correct:0,hint:'Observe a sombra no pavimento. A copa intercepta parte da luz.'},
      {prompt:'Para comparar duas exposições, o que você deve manter igual?',
        answers:['A folha, a máscara e o tempo','Só a cor da bandeja'],correct:0,hint:'Mude uma condição por vez para investigar o efeito da luz.'},
    ];
    let question=0;
    function showFieldQuestion() {
      const item=checks[question];
      fieldPanel.innerHTML=`<p class="field-quiz-progress">${question+1} de ${checks.length}</p>
        <p>${item.prompt}</p><div class="field-quiz-options">${item.answers.map((label,index)=>`<button type="button" class="button button-secondary" data-field-answer="${index}">${label}</button>`).join('')}</div>
        <p data-field-response role="status"></p>`;
    }
    fieldPanel.addEventListener('click',event=>{
      const button=event.target.closest('[data-field-answer]');
      if(!button) return;
      const item=checks[question];
      if(Number(button.dataset.fieldAnswer)!==item.correct) {
        fieldPanel.querySelector('[data-field-response]').textContent=item.hint;
        return;
      }
      question++;
      if(question<checks.length) {
        showFieldQuestion();
        fieldPanel.querySelector('button').focus({preventScroll:true});
        return;
      }
      fieldPanel.innerHTML='<p>Agora acompanhe o que acontece com a folha, da montagem à revelação.</p>';
      fieldActivity.hidden=false;
      fieldActivity.querySelector('h2').focus({preventScroll:true});
      fieldActivity.scrollIntoView({block:'nearest'});
      activity.start();
    });
    showFieldQuestion();
    root.querySelector('[data-field-check]').addEventListener('click',()=>{
      fieldPanel.closest('section').scrollIntoView({block:'start'});
      (fieldPanel.querySelector('button') || fieldActivity.querySelector('h2')).focus({preventScroll:true});
    });

    root.querySelector('.field-to-lab').addEventListener('click', () => {
      api.store.set('observatoryLight',shadeIndex);
      api.go('lab');
    });
    root.querySelector('.field-form').addEventListener('submit', (event) => {
      event.preventDefault();
      const text = event.currentTarget.elements.note.value.trim();
      const status = root.querySelector('.field-status');
      if (!text) {
        status.textContent = 'Escreva uma pergunta ou observação.';
        return;
      }
      const saved = api.store.set('fieldNote',{text,point:notePoint || hotspots[currentPoint].name},{durable:true});
      if (saved) status.innerHTML = 'Nota guardada. <a href="#galeria">Abrir galeria</a>';
      else status.textContent = `Não foi possível guardar a nota. ${api.storageHint}`;
    });
    return () => activity.stop();
  };

  const exhibit = [
    {
      name:'Folha', x:22, title:'A folha é onde a imagem aparece',
      text:'Na costela-de-adão, os furos e recortes interrompem a figura. A imagem só pode se formar onde há folha.',
      pictures:[{file:'leaf-monstera-cut.webp', label:'Folha real · observe os recortes', alt:'Folha de costela-de-adão com furos e recortes nas bordas'}]
    },
    {
      name:'Luz', x:50, title:'A máscara faz sombra',
      text:'A luz que chega às partes descobertas é maior. Duas tentativas com a mesma folha e a mesma imagem podem ficar diferentes.',
      pictures:[
        {file:'fitotipia-shade.webp', label:'Menos luz · simulação', alt:'Simulação com pouca luz e contraste discreto'},
        {file:'fitotipia-example.webp', label:'Mais luz · simulação', alt:'Simulação com mais luz e contraste evidente'}
      ]
    },
    {
      name:'Imagem', x:78, title:'A diferença de cor revela o desenho',
      text:'As áreas mais expostas podem clarear e revelar o desenho. Compare o músico impresso em uma folha real com a mariposa da simulação.',
      pictures:[
        {file:'real-fitotipia.webp', label:'Músico · fitotipia real', author:'Larrea Solórzano et al., 2025', alt:'Impressão em folha de maracujá de um músico Salasaka'},
        {file:'fitotipia-example.webp', label:'Mariposa · simulação', alt:'Resultado simulado com a forma de uma mariposa na folha'}
      ]
    }
  ];

  rooms.galleryFrame = (root,api,index) => {
    const point=exhibit[index];
    root.innerHTML=`<div class="gallery-frame-story">
      <div class="gallery-frame-images" data-count="${point.pictures.length}">
        ${point.pictures.map(picture=>`<figure><img src="assets/${picture.file}" alt="${picture.alt}" width="160" height="104"><figcaption>${picture.label}${picture.author?`<small>${picture.author}</small>`:''}</figcaption></figure>`).join('')}
      </div>
      <div class="gallery-frame-copy"><h2>${point.title}</h2><p>${point.text}</p>
        <details><summary>Fontes e créditos</summary>
          <p>${external(credits.unicamp,'Pesquisa da Unicamp')} · ${external(credits.puc,'Pesquisa da PUC-SP')} · ${external(credits.noma,'Binh Danh no NOMA')}</p>
          <p>${photoCredit(window.Botany?.find(plant=>plant.id===(index===0?'monstera':'pothos')),api.escape)}
            ${index===2?external('https://doi.org/10.3390/jzbg6030041','Larrea Solórzano et al. (2025), fig. 1 · CC BY 4.0'):''}</p>
        </details>
      </div>
    </div>`;
  };

  function validImage(value) {
    return typeof value === 'string' && /^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(value);
  }

  function webLink(value) {
    return typeof value === 'string' && /^https:\/\/[^\s"'<>]+$/i.test(value);
  }

  const curatorialWorks = {
    city:{title:'Parque Ibirapuera', type:'Fotografia de campo', image:'assets/rooms-ibirapuera.webp', credit:'Wilfredor · CC0', source:park.source},
    print:{title:'Músico Salasaka', type:'Fitotipia real', image:'assets/real-fitotipia.webp', credit:'Larrea Solórzano et al. · CC BY 4.0', source:'https://doi.org/10.3390/jzbg6030041'},
    sky:{title:'Terraço de observação', type:'Ilustração didática', image:'assets/trail-observation-deck.png', credit:'Arte em pixels do projeto'}
  };
  const exhibitionKey='gallery-mini-exhibit';

  function mountCurator(container, wall, api) {
    const saved=api.store.get(exhibitionKey,[]);
    const hanging=[null,null,null];
    if (Array.isArray(saved)) saved.slice(0,3).forEach((id,i)=>{ if (Object.hasOwn(curatorialWorks,id)) hanging[i]=id; });
    const frameNames=['Entrada','Centro','Saída'];
    const filmStrip=pieces=>pieces.map((id,i)=>{
      const piece=curatorialWorks[id];
      return piece ? `<figure><img src="${piece.image}" width="108" height="72" alt="${piece.title}"><figcaption><strong>${piece.title}</strong><span>${piece.type}</span>
        <small>${piece.source?external(piece.source,piece.credit):piece.credit}</small></figcaption></figure>`:
        `<div class="curator-empty">${frameNames[i]}</div>`;
    }).join('');

    if (wall && hanging.some(Boolean)) {
      wall.innerHTML='<h3>Parede montada por você</h3><div class="curator-wall">'+filmStrip(hanging)+'</div>';
    }
    if (!container) return;
    container.innerHTML=`<div class="curator-intro"><h2 id="curator-title">Monte uma exposição</h2>
      <p>Escolha uma peça e pendure em uma moldura. A ordem muda o caminho de quem visita.</p></div>
      <div class="curator-works" aria-label="Peças disponíveis">${Object.entries(curatorialWorks).map(([id,piece])=>`<button type="button" data-curator-work="${id}" aria-pressed="false"><img src="${piece.image}" alt="" width="92" height="52"><span>${piece.type}</span></button>`).join('')}</div>
      <div class="curator-wall curator-slots">${frameNames.map((label,i)=>`<button type="button" aria-label="Moldura ${label.toLowerCase()}" data-curator-slot="${i}"></button>`).join('')}</div>
      <div class="curator-footer"><button type="button" class="button button-primary" data-curator-publish>Expor no mural</button><p data-curator-status role="status"></p></div>`;
    let choice=null;
    const slots=[...container.querySelectorAll('[data-curator-slot]')];
    const works=[...container.querySelectorAll('[data-curator-work]')];
    const status=container.querySelector('[data-curator-status]');
    const publish=container.querySelector('[data-curator-publish]');
    function update() {
      slots.forEach((slot,i)=>{
        const piece=curatorialWorks[hanging[i]];
        slot.innerHTML=piece ? `<img src="${piece.image}" width="100" height="70" alt=""><span>${piece.title}</span>`:
          `<span class="curator-empty">${frameNames[i]}</span>`;
        slot.setAttribute('aria-label',`${frameNames[i]} · ${piece?piece.title:'moldura vazia'}`);
      });
      works.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.curatorWork===choice)));
      publish.disabled=hanging.filter(Boolean).length<2;
    }
    container.addEventListener('click',event=>{
      const button=event.target.closest('button');
      if(!button) return;
      if(button.dataset.curatorWork) {
        choice=button.dataset.curatorWork;
        status.textContent='Escolha a moldura.';
      } else if(button.hasAttribute('data-curator-slot')) {
        const index=Number(button.dataset.curatorSlot);
        if(!choice) {
          choice=hanging[index];
          status.textContent=choice?'Escolha outra moldura para mover esta peça.':'Escolha uma peça primeiro.';
          update();
          return;
        }
        const previous=hanging.indexOf(choice);
        if(previous>=0) hanging[previous]=hanging[index];
        hanging[index]=choice;
        status.textContent=curatorialWorks[choice].title+' · '+frameNames[index]+'.';
        choice=null;
      } else if(button===publish) {
        status.textContent=api.store.set(exhibitionKey,[...hanging],{durable:true})?
          'Exposição montada. Visite o mural para ver seu percurso.':'O navegador não conseguiu salvar a exposição.';
      }
      update();
    });
    update();
  }

  rooms.galleryArchive = (root, api, station) => {
    const e = api.escape;
    const draft = api.store.get('draft',null);
    const canUseDraft = validImage(draft?.image);
    let includeDraft = canUseDraft;
    const fieldNote = api.store.get('fieldNote',null);
    let fieldPoint = null;
    let deletedItem = null;

    root.innerHTML = `<div class="research-room gallery-room gallery-compact" data-station="${station}">
      <div class="circulation-layout">
        <section class="research-paper circulation-wall" aria-labelledby="wall-title"${station==='mural'?'':' hidden'}>
          <header class="research-section"><div><p class="research-label">EXPOSIÇÃO DIGITAL</p><h2 id="wall-title">Mural de descobertas</h2></div></header>
          <p id="gallery-count" class="research-minor"></p>
          <div data-curator-wall></div>
          <div class="circulation-cards" id="gallery-cards"></div>
        </section>
        <section class="research-paper circulation-workbench" aria-labelledby="reflection-title"${station==='legenda'?'':' hidden'}>
          ${station==='legenda'?'<section class="curator-board" data-curator-board data-room-input aria-labelledby="curator-title"></section>':''}
          <p class="research-label">PARTICIPE</p><h2 id="reflection-title">O que você descobriu?</h2>
          <p>Dê um título à descoberta e descreva o que você observou. O registro vira uma ficha para apresentar ou imprimir.</p>
          <form class="circulation-form">
            ${canUseDraft ? `<label class="circulation-draft"><img src="${draft.image}" alt="Impressão simulada que veio do laboratório"><span><input name="includeDraft" type="checkbox" checked> Anexar minha simulação</span></label>` : `<a class="button button-secondary circulation-lab" href="#laboratorio">${api.icon('lab')} Criar uma impressão</a>`}
            ${typeof fieldNote?.text === 'string' && fieldNote.text ? `<button class="button button-secondary circulation-import" type="button">${api.icon('book')} Usar anotação do observatório</button>` : ''}
            <label>Título<input name="title" maxlength="60" placeholder="Como chamaria esta descoberta?"></label>
            <label>Sua descoberta<textarea name="note" rows="4" maxlength="320" required placeholder="Eu observei… Minha próxima pergunta seria…"></textarea></label>
            <button class="button button-primary" type="submit">${api.icon('plus')} Adicionar descoberta</button>
            <p class="research-minor">O mural fica salvo neste navegador.</p>
            <p class="circulation-status" role="status"></p>
          </form>
        </section>
      </div>
      <details class="research-paper caipora-card"${station==='mural'?'':' hidden'}><summary>Projeto Caipora</summary>
        <span class="research-figure-icon">${api.icon('leaf')}</span><div><p class="research-label">PARTICIPAÇÃO E RETORNO SOCIAL</p><h2 id="caipora-title">Projeto Caipora</h2>
        <p>Ciência que Circula aproxima estudantes da natureza por meio da fotografia, da experimentação e da observação ambiental. A continuidade da proposta se liga à participação comunitária e às ações sociais do Projeto Caipora.</p>
        <p>Quando você comunica o que observou, a pergunta que surgiu e como investigou, outras pessoas podem discutir a descoberta e dar continuidade ao trabalho na comunidade.</p></div>
      </details>
      <dialog class="discovery-dialog" aria-labelledby="discovery-title"></dialog>
    </div>`;

    const list = root.querySelector('#gallery-cards');
    const count = root.querySelector('#gallery-count');
    const form = root.querySelector('.circulation-form');
    const status = root.querySelector('.circulation-status');
    const presentation = root.querySelector('.discovery-dialog');
    mountCurator(root.querySelector('[data-curator-board]'),root.querySelector('[data-curator-wall]'),api);

    function entries() {
      const saved = api.store.get('galleryEntries',[]);
      return Array.isArray(saved) ? saved.filter((item) => item && typeof item.id === 'string') : [];
    }

    function credit(item) {
      if (!item.credit || !webLink(item.source)) return '';
      const attribution = item.license ? String(item.credit).split(' · ' + item.license)[0] : item.credit;
      const license = webLink(item.licenseUrl) && item.license ? ' · ' + external(e(item.licenseUrl),e(item.license)) : '';
      return `<small class="circulation-credit">${external(e(item.source),e(attribution))}${license} · simulação digital</small>`;
    }

    function showDiscovery(item) {
      const hasImage = validImage(item.image);
      presentation.innerHTML = `<article class="discovery-sheet ${hasImage ? 'with-print' : ''}">
        <div class="discovery-paper-head"><span>${api.icon('leaf')} Ciência que Circula</span><button type="button" class="button button-secondary" data-close-discovery autofocus>Fechar</button></div>
        ${hasImage ? `<figure class="discovery-image"><img src="${item.image}" alt="Resultado da simulação de fitotipia"><figcaption>${credit(item) || '<small>Simulação de fitotipia</small>'}</figcaption></figure>` : ''}
        <div class="discovery-reading"><p class="research-label">Ficha de descoberta</p><h2 id="discovery-title">${e(item.title || 'Descoberta do visitante')}</h2>
        ${[item.leaf,item.exposure,item.fieldPoint].some(Boolean) ? `<dl>${item.leaf ? `<div><dt>Folha</dt><dd>${e(item.leaf)}</dd></div>` : ''}${item.exposure ? `<div><dt>Exposição simulada</dt><dd>${e(item.exposure)}</dd></div>` : ''}${item.fieldPoint ? `<div><dt>Ponto no observatório</dt><dd>${e(item.fieldPoint)}</dd></div>` : ''}</dl>` : ''}
        <p class="discovery-note">${e(item.note || '')}</p></div>
        <div class="discovery-controls"><button class="button button-primary" type="button" data-print-discovery>Imprimir ficha</button></div>
      </article>`;
      presentation.show();
    }

    function display() {
      const saved = entries();
      count.textContent = saved.length === 1 ? '1 descoberta registrada neste navegador' : `${saved.length} descobertas registradas neste navegador`;
      const contributions = saved.map((item) => `<article class="circulation-card">
        ${validImage(item.image) ? `<div class="circulation-result"><img src="${item.image}" alt="Impressão simulada da descoberta ${e(item.title)}"></div>` : ''}
        <div class="circulation-content"><h3>${e(item.title || 'Descoberta do visitante')}</h3>
        ${item.leaf ? `<small>${e(item.leaf)} ${item.exposure ? ' · ' + e(item.exposure) : ''}</small>` : ''}
        <p>${e(item.note || '')}</p>${credit(item)}
        <div class="circulation-actions"><button type="button" class="button button-secondary" data-present="${e(item.id)}" aria-haspopup="dialog">${api.icon('image')} Apresentar ficha</button><button type="button" class="circulation-remove" data-remove="${e(item.id)}" aria-label="Remover ${e(item.title || 'descoberta')}">Remover</button></div></div>
      </article>`).join('');
      list.innerHTML = contributions + `<article class="circulation-card circulation-prompt"><div class="circulation-content"><p class="research-label">COMUNICAÇÃO AMBIENTAL</p><h3>Da observação à próxima pergunta</h3><p>Em uma rua arborizada, onde a sombra muda ao longo do dia? Duas observações no mesmo ponto, em horários diferentes, ajudam a investigar.</p><a href="#observatorio">Observar uma paisagem urbana</a></div></article>`;
    }

    form.elements.includeDraft?.addEventListener('change', (event) => { includeDraft = event.target.checked; });
    root.querySelector('.circulation-import')?.addEventListener('click', () => {
      form.elements.note.value = fieldNote.text;
      fieldPoint = fieldNote.point;
      form.elements.note.focus();
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const note = form.elements.note.value.trim();
      if (!note) {
        status.textContent = 'Escreva uma descoberta ou pergunta.';
        form.elements.note.focus();
        return;
      }
      const item = {
        id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        title: form.elements.title.value.trim() || 'Descoberta do visitante',
        note, fieldPoint, run: includeDraft ? draft.run || null : null, image: includeDraft ? draft.image : null,
        leaf: includeDraft ? draft.leaf : null, exposure: includeDraft ? draft.exposure : null,
        credit: includeDraft ? draft.credit : null, source: includeDraft ? draft.source : null,
        license: includeDraft ? draft.license : null, licenseUrl: includeDraft ? draft.licenseUrl : null
      };
      if (!api.store.set('galleryEntries',[item,...entries()],{durable:true})) {
        status.textContent = includeDraft
          ? 'Não foi possível salvar a descoberta com a imagem. Tente desmarcar “Anexar minha simulação”, remova descobertas antigas do mural ou use “Novo visitante” no caderno.'
          : `Não foi possível salvar a descoberta. ${api.storageHint}`;
        return;
      }
      form.reset();
      fieldPoint = null;
      if (canUseDraft) {
        form.elements.includeDraft.checked = false;
        includeDraft = false;
      }
      status.textContent = 'Descoberta adicionada ao mural.';
      display();
    });
    list.addEventListener('click', (event) => {
      const open = event.target.closest('[data-present]');
      if (open) {
        const record = entries().find((item) => item.id === open.dataset.present);
        if (record) showDiscovery(record);
        return;
      }
      const button = event.target.closest('[data-remove]');
      if (!button) return;
      const saved = entries();
      const selected = saved.find((item) => item.id === button.dataset.remove);
      if (!selected || !api.store.set('galleryEntries',saved.filter((item) => item !== selected),{durable:true})) {
        status.textContent = 'O navegador não conseguiu remover a descoberta.';
        return;
      }
      deletedItem = selected;
      status.innerHTML = 'Descoberta removida. <button type="button" class="circulation-undo">Desfazer</button>';
      display();
      status.querySelector('button').focus();
    });
    presentation.addEventListener('click', (event) => {
      if (event.target === presentation || event.target.closest('[data-close-discovery]')) presentation.close();
      if (event.target.closest('[data-print-discovery]')) window.print();
    });
    status.addEventListener('click', (event) => {
      if (!event.target.closest('.circulation-undo') || !deletedItem) return;
      if (!api.store.set('galleryEntries',[deletedItem,...entries()],{durable:true})) {
        status.textContent = 'O navegador não conseguiu recuperar a descoberta.';
        return;
      }
      deletedItem = null;
      status.textContent = 'Descoberta restaurada no mural.';
      display();
      form.elements.note.focus();
    });
    display();
    return () => {
      if (presentation.open) presentation.close();
    };
  };
})();
