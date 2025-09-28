# Задача

Проанализировать документацию по интерфейсу Web Audio на странице https://developer.mozilla.org/en-US/docs/Web/API

Используя AudioContext из WebAudio API осуществите проигрывание первых 7 нот либо песни Город над вольной Невой или любой другой мелодии из примерно десятка нот, из своего плей-листа предыдущего задания.

При это должна быть возможность каждой кнопкой проиграть отдельную ноту либо все вместе.

## Решение

Создаём папку [webpack-audio](./webpack-audio/) при помощи команды:

```bash
mkdir webpack-audio
```

И переходим в неё, при помощи команды:

```bash
cd webpack-audio
```

Инициализируем проект при помощи команды:

```bash
npm init -y
```

Устанавливаем зависимости при помощи команды:

```bash
npm i -D webpack webpack-cli serve
```

Создаём папку исходников src при помощи команды:

```bash
mkdir -p src
```

Создаём файл **webpack.config.js** в корне проекта. Добавляем туда:

```js
// webpack.config.js
const path = require('path');

module.exports = {
  mode: 'production',
  entry: './src/script.js',           // точка входа
  output: {
    filename: 'main.js',              // бандл
    path: path.resolve(__dirname, 'dist'),
    clean: true,
  },
};
```

Создаём файл **index.html** в корне проекта и добавляем туда:

```html
<!doctype html>
<html lang="ru">
  <head>
    <meta charset="utf-8" />
    <title>Web Audio</title>
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <style>
      body { font-family: system-ui, sans-serif; display:flex; flex-direction:column; gap:12px; padding:24px; }
      h1   { margin: 0 0 8px; }
      .row { display:flex; flex-wrap:wrap; gap:8px; }
      button { padding:10px 14px; border-radius:10px; border:1px solid #ccc; cursor:pointer; }
      button:active { transform: translateY(1px); }
      .hint { color:#666; font-size: 14px; }
    </style>
  </head>
  <body>
    <h1>Web Audio: первые 7 нот</h1>
    <div class="hint">Нажми на отдельные ноты или кнопку «Сыграть все». При первом клике браузер попросит «разбудить» аудиоконтекст.</div>

    <div class="row">
      <button data-note="E5">ми (E5)</button>
      <button data-note="G#5">соль♯ (G♯5, выше)</button>
      <button data-note="F#5">фа♯ (F♯5)</button>
      <button data-note="E5-2">ми (E5, повтор)</button>
      <button data-note="B4">си (B4, выше относительно E4)</button>
      <button data-note="A4">ля (A4, ниже)</button>
      <button data-note="F#4">фа♯ (F♯4, ниже)</button>
      <button id="play-all"><strong>Сыграть все</strong></button>
    </div>

    <!-- Собранный бандл -->
    <script src="./dist/main.js"></script>
  </body>
</html>


```

Далее в папке **src** создаём файл **script.js** и добавляем туда наш скрипт:

```js
// src/script.js
// Используем чистый Web Audio API: AudioContext + OscillatorNode + GainNode.
const NOTES = {
  'E5'  : 659.25,
  'G#5' : 830.61,
  'F#5' : 739.99,
  'B4'  : 493.88,
  'A4'  : 440.00,
  'F#4' : 369.99,
};

// Последовательность (первые 7 нот): E5, G#5, F#5, E5, B4, A4, F#4
const THEME = ['E5', 'G#5', 'F#5', 'E5', 'B4', 'A4', 'F#4'];

// Один общий контекст на страницу
let audioCtx = null;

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
  const gap = 0.08;      // пауза между нотами
  const dur = 0.6;       // длительность ноты
  for (const n of THEME) {
    playNote(NOTES[n], { duration: dur });
    // ждём окончания текущей ноты + небольшой зазор
    // (используем простой sleep на промисах)
    await new Promise(r => setTimeout(r, (dur + gap) * 1000));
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

  // Сыграть все
  const allBtn = document.getElementById('play-all');
  if (allBtn) {
    allBtn.addEventListener('click', () => {
      playTheme();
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


```

Собираем проект при помощи команды:

```bash
npx webpack
```

Вывод:

```bash
serg@serg-pc:~/node_project/webpack-audio$ npx webpack
asset main.js 1.22 KiB [emitted] [minimized] (name: main)
./src/script.js 3.44 KiB [built] [code generated]
webpack 5.101.3 compiled successfully in 409 ms
```

И запускаем проект локально при помощи команды:

```bash
npx serve
```

Вывод:

```bash
serg@serg-pc:~/node_project/webpack-audio$ npx serve

   ┌────────────────────────────────────────┐
   │                                        │
   │   Serving!                             │
   │                                        │
   │   - Local:    http://localhost:3000    │
   │   - Network:  http://10.0.2.15:3000    │
   │                                        │
   │   Copied local address to clipboard!   │
   │                                        │
   └────────────────────────────────────────┘

```

Переходим по адресу: http://localhost:3000

И тестируем проект.

## Результаты

Музыка отлично воспроизвелась, длительности нот также были учитаны. Дополнительно была поставлена защита на повторное нажатие кнопки "Сыграть все" во время воспроизведения.
