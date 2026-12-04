(() => {
  'use strict';

  // Sons curtos, gerados na hora pelo navegador (sem arquivos de áudio). Começam desligados:
  // na feira o ambiente é barulhento e vários aparelhos tocariam juntos. O botão no cabeçalho liga.
  // A escolha fica na chave 'ciencia-circula:sound' e volta a desligado com o "Novo visitante".

  const KEY = 'ciencia-circula:sound';
  // Notas (Hz), duração de cada uma (s) e forma da onda.
  const TUNES = {
    hit: { notes: [660, 880], length: .07, wave: 'triangle' },
    miss: { notes: [262, 196], length: .1, wave: 'sine' },
    sticker: { notes: [523, 659, 784, 1047], length: .08, wave: 'triangle' },
    win: { notes: [523, 659, 784, 659, 1047], length: .1, wave: 'triangle' }
  };
  let context = null;

  const enabled = () => {
    try { return localStorage.getItem(KEY) === 'true'; } catch { return false; }
  };

  function play(name) {
    const tune = TUNES[name];
    if (!tune || !enabled()) return;
    try {
      context ||= new (window.AudioContext || window.webkitAudioContext)();
      if (context.state === 'suspended') context.resume();
      let at = context.currentTime + .01;
      for (const frequency of tune.notes) {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = tune.wave;
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(.0001, at);
        gain.gain.exponentialRampToValueAtTime(.12, at + .012);
        gain.gain.exponentialRampToValueAtTime(.0001, at + tune.length);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start(at);
        oscillator.stop(at + tune.length + .02);
        at += tune.length * .9;
      }
    } catch {
      // Sem áudio no navegador: o site segue em silêncio.
    }
  }

  function set(on) {
    try {
      if (on) localStorage.setItem(KEY, 'true');
      else localStorage.removeItem(KEY);
    } catch {
      // Sem localStorage, o som não fica ligado.
    }
  }

  window.Sound = { play, enabled, set };
})();
