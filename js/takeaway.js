(() => {
  'use strict';

  // "Levar no celular": o caderno vai dentro do próprio QR code, depois do # do endereço.
  // Essa parte do endereço não é enviada ao servidor, e nenhum dado pessoal é pedido.
  // As impressões não viajam como imagem: vão os ajustes do ensaio, e o celular refaz.

  const PUBLIC_URL = 'https://nkgabriiel.github.io/ciencia-que-circula/';
  const base = location.protocol === 'https:' ? location.origin + location.pathname : PUBLIC_URL;
  const PREFIX = 'caderno=';
  const FORMAT = 1;
  const MAX_VERSION = 25; // acima disso o código fica denso demais para ler numa tela
  const STATIONS = ['folha', 'prensa', 'luz', 'impressao']; // iguais a `records` em js/game.js

  const list = value => Array.isArray(value) ? value : [];
  const text = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';
  const whole = (value, min, max) => Number.isInteger(value) ? Math.min(max, Math.max(min, value)) : min;
  const plants = () => list(window.Botany);

  // Só aceita ensaios com folha e máscara que existem. O motor limita os números.
  function cleanRun(run) {
    const engine = window.Fitotipia;
    if (!engine || !plants().some(plant => plant.id === run?.leaf) || !engine.masks.some(mask => mask.id === run?.mask)) return null;
    return engine.settings(run);
  }
  const packRun = run => [run.leaf, run.mask, run.light, run.duration, run.x, run.y];
  const unpackRun = values => Array.isArray(values)
    ? cleanRun({ leaf: values[0], mask: values[1], light: values[2], duration: values[3], x: values[4], y: values[5] }) : null;

  function encode(data) {
    const bytes = new TextEncoder().encode(JSON.stringify(data));
    let binary = '';
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  // O conteúdo vem de fora (qualquer um pode montar um link): cada campo é conferido.
  function decode(code) {
    try {
      if (!/^[\w-]{4,6000}$/.test(code)) return null;
      const binary = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
      const data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(binary, char => char.charCodeAt(0))));
      if (!Array.isArray(data) || data[0] !== FORMAT) return null;
      const [, leaf, runs, game, best, field, gallery] = data;
      const plant = plants().find(item => item.id === leaf?.[0]);
      const result = {
        observation: plant ? { name: plant.name, scientific: plant.scientific, photo: plant.cut || plant.photo, detail: text(leaf[1], 120) || plant.name } : null,
        runs: list(runs).slice(0, 3).map(unpackRun).filter(Boolean),
        stations: whole(game?.[0], 0, 4),
        sample: ['guava', 'monstera'].includes(game?.[1]) ? game[1] : '',
        trailLight: game?.[2] === 'shade' ? 'shade' : 'sun',
        trailShade: game?.[3] === 1,
        trailSun: game?.[4] === 1,
        best: Array.from({ length: 5 }, (_, index) => whole(list(best)[index], 0, 3)),
        field: text(field?.[0], 320) ? { text: text(field[0], 320), point: text(field[1], 60) } : null,
        gallery: list(gallery).slice(0, 12).map(item => ({
          title: text(item?.[0], 60) || 'Descoberta do visitante', note: text(item?.[1], 320), fieldPoint: text(item?.[2], 60) || null, run: unpackRun(item?.[3])
        })).filter(item => item.note)
      };
      const any = result.observation || result.runs.length || result.stations || result.best.some(Boolean) || result.field || result.gallery.length;
      return any ? result : null;
    } catch {
      return null;
    }
  }

  window.Takeaway = {
    base, // também usado pelo QR code do desenho (js/mark.js)
    encode,
    decode,
    setup({ store, escape, notify, openJournal }) {
      const button = document.querySelector('#journal-takeaway');
      const outbox = document.querySelector('#takeaway');
      const inbox = document.querySelector('#arrival');

      // Monta o endereço. Se não couber, deixa de fora as descobertas mais antigas e, por fim, encurta os textos.
      function collect() {
        const observation = store.get('museum-observed', null);
        const plant = plants().find(item => item.scientific === observation?.scientific);
        const field = store.get('fieldNote', null);
        const entries = list(store.get('galleryEntries', [])).filter(item => text(item?.note, 320));
        const expedition=list(store.get('expedition-lua', []));
        const link = (count, limit) => base + '#' + PREFIX + encode([
          FORMAT,
          plant ? [plant.id, text(observation.detail, 120)] : 0,
          list(store.get('lab-history-photo', [])).map(cleanRun).filter(Boolean).slice(0, 3).map(packRun),
          [whole(list(store.get('gameDiscoveries', [])).length, 0, 4), text(expedition[4], 12), text(expedition[8], 8), Number(expedition[7]==='1'), Number(expedition[9]==='1')],
          list(store.get('challenge', null)?.best).map(value => whole(value, 0, 3)),
          text(field?.text, limit) ? [text(field.text, limit), text(field.point, 60)] : 0,
          entries.slice(0, count).map(item => [text(item.title, 60), text(item.note, limit), text(item.fieldPoint, 60), cleanRun(item.run) ? packRun(cleanRun(item.run)) : 0])
        ]);
        const fits = url => window.QR.plan(url, MAX_VERSION);
        for (let count = Math.min(entries.length, 12); count > 0; count--) {
          const url = link(count, 320);
          if (fits(url)) return { url, left: entries.length - count, cut: false };
        }
        for (const limit of [320, 240, 160, 80]) {
          const url = link(Math.min(entries.length, 1), limit);
          if (fits(url)) return { url, left: Math.max(0, entries.length - 1), cut: limit < 320 };
        }
        return null;
      }

      button.addEventListener('click', () => {
        const pack = collect();
        outbox.querySelector('.takeaway-code').innerHTML = pack ? window.QR.svg(pack.url, MAX_VERSION) : '<p>Este caderno ficou grande demais para um QR code. Use “Imprimir ou salvar PDF”.</p>';
        outbox.querySelector('.takeaway-warning').textContent = !pack ? ''
          : [pack.left ? `${pack.left === 1 ? 'A descoberta mais antiga não coube' : `As ${pack.left} descobertas mais antigas não couberam`} no código.` : '', pack.cut ? 'Os textos foram encurtados para caber.' : '', store.get('mark', null) ? 'A sua marca na folha não vai neste código. Ela tem um só dela, logo depois da revelação.' : ''].filter(Boolean).join(' ');
        outbox.showModal();
      });
      outbox.querySelector('[data-close]').addEventListener('click', () => outbox.close());

      // Recebimento no celular: mostra o que chegou e só grava depois da confirmação.
      let received = null;
      function receive() {
        const hash = location.hash.slice(1);
        if (!hash.startsWith(PREFIX)) return;
        received = decode(hash.slice(PREFIX.length));
        history.replaceState(null, '', location.pathname + location.search + '#portal');
        if (!received) {
          notify('Não foi possível ler este caderno. Gere o QR code outra vez.');
          return;
        }
        const { observation, runs, stations, best, field, gallery } = received;
        const starCount = best.reduce((sum, value) => sum + value, 0);
        const own = store.get('museum-observed', null) || store.get('fieldNote', null) || list(store.get('lab-history-photo', [])).length;
        inbox.querySelector('.arrival-list').innerHTML = [
          observation && `Folha observada: ${escape(observation.name)}`,
          runs.length && `${runs.length === 1 ? '1 ensaio' : `${runs.length} ensaios`} de fitotipia`,
          stations && `${stations} de 4 registros da Expedição`,
          starCount && `${starCount} de 15 estrelas no Desafio`,
          field && `Nota ambiental: “${escape(field.text.slice(0, 70))}${field.text.length > 70 ? '…' : ''}”`,
          gallery.length && `${gallery.length === 1 ? '1 descoberta' : `${gallery.length} descobertas`} no mural`
        ].filter(Boolean).map(item => `<li>${item}</li>`).join('');
        inbox.querySelector('.arrival-own').hidden = !own;
        if (!inbox.open) inbox.showModal();
      }

      async function save() {
        const { observation, runs, stations, sample, trailLight, trailShade, trailSun, best, field, gallery } = received;
        let saved = true;
        const keep = (key, value) => { saved = store.set(key, value, { durable: true }) && saved; };
        if (observation) keep('museum-observed', observation);
        if (runs.length) keep('lab-history-photo', runs.map((run, index) => ({ ...run, id: runs.length - index })));
        if (field) keep('fieldNote', field);
        if (stations > list(store.get('gameDiscoveries', [])).length) {
          keep('gameDiscoveries', STATIONS.slice(0, stations));
          keep('gameCompleted', stations === STATIONS.length);
          // Posição salva da trilha: sem ela, abrir a Expedição zeraria os registros recebidos.
          if (sample) keep('expedition-lua', [4, 10, 'right', stations, sample, stations >= 2 ? 3 : 0, '', stations >= 3 || trailShade ? '1' : '0', trailLight, stations >= 3 || trailSun ? '1' : '0']);
        }
        if (best.some(Boolean)) {
          const mine = list(store.get('challenge', null)?.best);
          const merged = best.map((value, index) => Math.max(value, whole(mine[index], 0, 3)));
          keep('challenge', { phase: 0, best: merged, total: merged.reduce((sum, value) => sum + value, 0) });
        }
        if (gallery.length) {
          const mine = list(store.get('galleryEntries', []));
          const fresh = [];
          for (const item of gallery) {
            if (mine.some(entry => entry?.note === item.note && entry?.title === item.title)) continue;
            const plant = item.run && plants().find(entry => entry.id === item.run.leaf);
            let image = null;
            if (plant) image = await window.Fitotipia.card(item.run).catch(() => null);
            fresh.push({
              id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
              title: item.title, note: item.note, fieldPoint: item.fieldPoint, run: item.run, image,
              leaf: plant ? plant.name : null, exposure: plant ? `Luz ${item.run.light}% · Tempo ${item.run.duration}/100` : null,
              credit: plant ? plant.credit || plant.author : null, source: plant ? plant.source : null,
              license: plant ? plant.license : null, licenseUrl: plant ? plant.licenseUrl : null
            });
          }
          if (fresh.length) keep('galleryEntries', [...fresh, ...mine]);
        }
        return saved;
      }

      const accept = inbox.querySelector('[data-accept]');
      accept.addEventListener('click', async () => {
        accept.disabled = true;
        const saved = await save();
        accept.disabled = false;
        inbox.close();
        openJournal();
        notify(saved ? 'Caderno guardado neste aparelho.' : 'Parte do caderno não pôde ser guardada neste navegador.');
      });
      inbox.querySelector('[data-close]').addEventListener('click', () => inbox.close());

      window.addEventListener('hashchange', receive);
      receive();
    }
  };
})();
