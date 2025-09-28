// src/script.js
// Используем чистый Web Audio API: AudioContext + OscillatorNode + GainNode.

// Темп и длительности (beats -> seconds)
const BPM  = 96;
const BEAT = 60 / BPM;           // длительность четверти в секундах

const DUR = {
    whole: 4 * BEAT,    // целая
    dot: 3* BEAT,       // нота с точкой
    half:  2 * BEAT,    // половинка
    quarter: 1 * BEAT,  // четверть
    eighth: 0.5 * BEAT, // восьмая
};

const NOTES = {
    'E5' : 659.25,
    'G5' : 783.99,
    'F#5': 739.99,
    'B5' : 987.77,
    'A5' : 880.00,
};

// Последовательность главной темы с учётом длительностей
const THEME_SEQ = [
    {note: 'E5',  dur: DUR.half},
    {note: 'G5',  dur: DUR.quarter},
    {note: 'F#5', dur: DUR.quarter},
    {note: 'E5',  dur: DUR.half},
    {note: 'B5',  dur: DUR.quarter},
    {note: 'A5',  dur: DUR.half},
    {note: 'F#5', dur: DUR.half},
];

// Последовательность — первые 7 нот:
const THEME = ['E5', 'G5', 'F#5', 'E5', 'B5', 'A5', 'F#5'];

// Один общий контекст на страницу
let audioCtx = null;
let isPlaying = false;
let playAllBtn = null;

// Удобный helper: создать/запустить ноту с короткой огибающей
function playNote(freq, { duration = 0.6, type = 'triangle', volume = 0.2 } = {}) {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  // Если контекст в состоянии "suspended" (некоторые браузеры), пробуем резюмировать
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  const now = audioCtx.currentTime;

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  // Мягкая огибающая, чтобы не щёлкало
  const attack = 0.01;
  const release = 0.15;

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + attack);                // атака
  gain.gain.setValueAtTime(volume, now + Math.max(attack, duration - release));
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);             // релиз

  osc.connect(gain).connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02); // чуть позже огибающей — на всякий случай

  // Авто-освобождение узлов
  osc.onended = () => {
    try { osc.disconnect(); } catch {}
    try { gain.disconnect(); } catch {}
  };
}

// Проиграть всю мелодию последовательно
async function playTheme() {

  if (isPlaying) return;     // защита от повторного запуска
  isPlaying = true;

  // визуально и логически блокируем кнопку
  if (playAllBtn) {
    playAllBtn.disabled = true;
    playAllBtn.dataset.prevText = playAllBtn.textContent;
    playAllBtn.textContent = 'Играю…';
  }

  const legato = 0.92;   // «связанность» — нота звучит ~92% своей длительности
  const gapMin = 0.04;   // минимальная пауза между нотами (чтобы не слипалось)

  try {
      for (const { note, dur } of THEME_SEQ) {
        const soundDur = Math.max(dur * legato, 0.05);
        const restDur  = Math.max(dur - soundDur, gapMin);

        playNote(NOTES[note], { duration: soundDur });
        // ждём окончания текущей ноты + небольшой зазор
        // (используем простой sleep на промисах)
        await new Promise(r => setTimeout(r, (soundDur + restDur) * 1000));
      }
  } finally {
    // обязательно разблокируем, даже если случится ошибка
    isPlaying = false;
    if (playAllBtn) {
      playAllBtn.disabled = false;
      playAllBtn.textContent = playAllBtn.dataset.prevText || 'Сыграть все';
      delete playAllBtn.dataset.prevText;
    }
  }
}

// Навешиваем обработчики на кнопки
function bindUI() {
  // Отдельные ноты
  document.querySelectorAll('button[data-note]').forEach(btn => {
    btn.addEventListener('click', () => {
      // В верстке есть две кнопки E5 (вторая помечена E5-2), сведем обе к частоте E5
      const key = btn.dataset.note.replace('-2', '');
      const freq = NOTES[key];
      if (freq) playNote(freq);
    });
  });

  // Сыграть все (блокируем повторные клики)
  playAllBtn = document.getElementById('play-all');
  if (playAllBtn) {
    playAllBtn.addEventListener('click', () => {
      if (!isPlaying) playTheme();
    });
  }

  // Разбудить контекст по первому взаимодействию
  ['click', 'keydown', 'pointerdown', 'touchstart'].forEach(ev =>
    window.addEventListener(ev, () => {
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
    }, { passive: true, once: true })
  );
}

document.addEventListener('DOMContentLoaded', bindUI);


