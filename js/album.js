(() => {
  'use strict';

  // Álbum de achados: 16 figurinhas que a pessoa ganha explorando os ambientes.
  // Nada novo é gravado pelos ambientes: o álbum lê o que cada um já guarda (lista em KEYS)
  // e soma à chave 'album', para a figurinha não sumir quando um registro é trocado.

  const bolt = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 2 4.5 13.5h6L9.5 22l9-12h-6z"/></svg>';
  const STICKERS = [
    { id: 'pothos', name: 'Jiboia', image: 'assets/leaf-pothos-cut.webp', fact: 'Folha em forma de coração, com manchas claras.', hint: 'Observe a jiboia no herbário do Museu ou use-a num ensaio.', go: 'museu' },
    { id: 'guava', name: 'Goiabeira', image: 'assets/leaf-guava-cut.webp', fact: 'Nervuras laterais quase paralelas.', hint: 'Observe a goiabeira no herbário, use-a num ensaio ou colete-a na Expedição.', go: 'museu' },
    { id: 'monstera', name: 'Costela-de-adão', image: 'assets/leaf-monstera-cut.webp', fact: 'Os furos da folha se chamam fenestrações.', hint: 'Observe a costela-de-adão no herbário do Museu ou use-a num ensaio.', go: 'museu' },
    { id: 'shell', name: 'Amonite', image: 'assets/fossil-dactylioceras.webp', photo: true, fact: 'Amonites eram moluscos marinhos.', hint: 'Limpe e registre a concha na bancada de fósseis do Museu.', go: 'museu' },
    { id: 'section', name: 'Corte de amonite', image: 'assets/fossil-ammonite-section.webp', photo: true, fact: 'Paredes internas separavam as câmaras da concha.', hint: 'Limpe e registre o corte na bancada de fósseis do Museu.', go: 'museu' },
    { id: 'trilobite', name: 'Trilobita', image: 'assets/fossil-elrathia.webp', photo: true, fact: 'Trilobitas eram artrópodes marinhos.', hint: 'Limpe e registre o trilobita na bancada de fósseis do Museu.', go: 'museu' },
    { id: 'moon', name: 'Lua', image: 'assets/scope-moon.png', sky: true, fact: 'A Lua reflete a luz do Sol.', hint: 'Foque a Lua no telescópio do terraço do Museu.', go: 'museu' },
    { id: 'belt', name: 'Três Marias', image: 'assets/scope-belt.png', sky: true, fact: 'Fazem parte do Cinturão de Órion.', hint: 'Foque as Três Marias no telescópio do terraço do Museu.', go: 'museu' },
    { id: 'mask-mariposa', name: 'Mariposa revelada', image: 'assets/lab-mask-mariposa.png', fact: 'A máscara protegeu a folha da luz.', hint: 'Revele um ensaio com a máscara de mariposa no Laboratório.', go: 'laboratorio' },
    { id: 'mask-lua', name: 'Lua revelada', image: 'assets/lab-mask-lua.png', fact: 'Onde a luz não chega, a cor fica.', hint: 'Revele um ensaio com a máscara de lua no Laboratório.', go: 'laboratorio' },
    { id: 'mask-ramo', name: 'Ramo revelado', image: 'assets/lab-mask-ramo.png', fact: 'O contraste desenha a imagem.', hint: 'Revele um ensaio com a máscara de ramo no Laboratório.', go: 'laboratorio' },
    { id: 'expedition', name: 'Exploradora', image: 'assets/trail-explorer-portrait.png', pixel: true, fact: 'Você comparou sombra e sol na trilha.', hint: 'Termine a Expedição botânica, até a mesa de luz.', go: 'expedicao' },
    { id: 'challenge', name: 'Troféu', icon: 'challenge', fact: 'Você controlou todas as variáveis do ensaio.', hint: 'Vença a fase 5 do Desafio, em qualquer nível.', go: 'desafio' },
    { id: 'quick', name: 'Raio', svg: bolt, fact: 'Olho rápido também é observação.', hint: 'Faça 5 pontos num jogo da rodada relâmpago.', go: 'relampago' },
    { id: 'mark', name: 'Sua marca', image: 'assets/fitotipia-example.webp', fact: 'Seu desenho virou imagem na folha.', hint: 'Desenhe na folha e revele a sua marca.', go: 'marca' },
    { id: 'city', name: 'Nota da cidade', image: 'assets/rooms-ibirapuera.webp', photo: true, fact: 'Árvores mudam a sombra e o calor da cidade.', hint: 'Registre uma nota ambiental no Observatório.', go: 'observatorio' }
  ];
  // Chaves que podem dar figurinha. Mudou uma delas, o álbum confere.
  const KEYS = new Set(['museum-observed', 'museum-fossil-observations', 'museum-sky-observed', 'lab-history-photo', 'expedition-lua', 'gameCompleted', 'challenge', 'challenge-junior', 'challenge-mestre', 'quick', 'mark', 'fieldNote']);
  const ROOMS = { museu: 'Museu', laboratorio: 'Laboratório', expedicao: 'Expedição', desafio: 'Desafio', relampago: 'Rodada relâmpago', marca: 'Desenhar na folha', observatorio: 'Observatório' };

  const list = value => Array.isArray(value) ? value : [];
  const known = id => STICKERS.some(item => item.id === id);

  function earned(store) {
    const got = new Set(list(store.get('album', [])).filter(known));
    const plants = list(window.Botany);
    const observed = plants.find(plant => plant.scientific === store.get('museum-observed', null)?.scientific);
    if (observed) got.add(observed.id);
    for (const run of list(store.get('lab-history-photo', []))) {
      if (plants.some(plant => plant.id === run?.leaf)) got.add(run.leaf);
      if (known('mask-' + run?.mask)) got.add('mask-' + run.mask);
    }
    const markLeaf = store.get('mark', null)?.leaf;
    if (store.get('mark', null)) got.add('mark');
    if (plants.some(plant => plant.id === markLeaf)) got.add(markLeaf);
    const sample = list(store.get('expedition-lua', []))[4];
    if (plants.some(plant => plant.id === sample)) got.add(sample);
    for (const id of list(store.get('museum-fossil-observations', []))) if (['shell', 'section', 'trilobite'].includes(id)) got.add(id);
    for (const id of list(store.get('museum-sky-observed', []))) if (['moon', 'belt'].includes(id)) got.add(id);
    if (store.get('gameCompleted', false) === true) got.add('expedition');
    if (['challenge', 'challenge-junior', 'challenge-mestre'].some(key => Number(store.get(key, null)?.best?.[4]) > 0)) got.add('challenge');
    const quick = store.get('quick', null);
    if (quick && Object.values(quick).some(value => Number(value) >= 5)) got.add('quick');
    const note = store.get('fieldNote', null)?.text;
    if (typeof note === 'string' && note.trim()) got.add('city');
    return STICKERS.filter(item => got.has(item.id)).map(item => item.id);
  }

  function art(item, icon) {
    if (item.image) return `<img src="${item.image}" alt="" draggable="false" loading="lazy">`;
    return item.svg || icon(item.icon);
  }

  window.Album = {
    STICKERS,
    KEYS,
    earned,
    name: id => STICKERS.find(item => item.id === id)?.name || '',

    // Seção do caderno: grade de figurinhas e, embaixo, o que a figurinha tocada ensina ou pede.
    draw(section, store, { icon, escape }) {
      const got = new Set(earned(store));
      const selected = section.dataset.selected && known(section.dataset.selected) ? section.dataset.selected : '';
      section.innerHTML = `
        <header class="album-heading"><h3>Álbum de achados</h3><output>${got.size} de ${STICKERS.length}</output></header>
        <ul class="album-grid">
          ${STICKERS.map(item => {
            const has = got.has(item.id);
            const kind = [has ? 'is-earned' : '', item.sky ? 'is-sky' : '', item.pixel ? 'is-pixel' : '', item.photo ? 'is-photo' : '', item.image ? '' : 'is-icon'].filter(Boolean).join(' ');
            return `<li><button type="button" class="album-sticker ${kind}" data-sticker="${item.id}" aria-pressed="${item.id === selected}" aria-label="${escape(has ? item.name : 'Figurinha ainda não encontrada')}">${art(item, icon)}${has ? '' : '<b aria-hidden="true">?</b>'}</button></li>`;
          }).join('')}
        </ul>
        <p class="album-detail" aria-live="polite"></p>`;
      const detail = section.querySelector('.album-detail');
      const explain = id => {
        const item = STICKERS.find(sticker => sticker.id === id);
        section.dataset.selected = id || '';
        section.querySelectorAll('[data-sticker]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.sticker === id)));
        if (!item) {
          detail.innerHTML = got.size === STICKERS.length ? '<strong>Álbum completo!</strong> Você explorou todos os ambientes.'
            : 'Toque numa figurinha para ver o que ela ensina ou onde encontrá-la.';
          return;
        }
        const link = `<a href="#${item.go}">${ROOMS[item.go]}</a>`;
        detail.innerHTML = got.has(item.id)
          ? `<strong>${escape(item.name)}</strong> · ${escape(item.fact)}`
          : `<strong>Ainda falta.</strong> ${escape(item.hint)} ${link}`;
      };
      section.querySelector('.album-grid').addEventListener('click', event => {
        const button = event.target.closest('[data-sticker]');
        if (button) explain(button.dataset.sticker === section.dataset.selected ? '' : button.dataset.sticker);
      });
      explain(selected);
    }
  };
})();
