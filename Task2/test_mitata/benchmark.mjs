import * as crypto from 'node:crypto';
import { bench, group, run, summary } from 'mitata';

const { createHash, randomBytes } = crypto;

// ---- ТЕСТОВЫЕ ДАННЫЕ (вне бенчмарка, чтобы не влиять на замеры) ----
const SIZES = [
  64,                 // 64 B (очень мало)
  1024,               // 1 KiB
  64 * 1024,          // 64 KiB
  1024 * 1024,        // 1 MiB
  4 * 1024 * 1024     // 4 MiB (порог ~5 MB из доков)
];

const DATASETS = SIZES.map((n) => {
  // заранее готовим буферы одинаковой «сложности»
  // randomBytes — вне цикла бенчмарка
  return randomBytes(n);
});

const ALG = 'sha256';

// ---- БЕНЧМАРКИ ----
for (let i = 0; i < SIZES.length; i++) {
  const size = SIZES[i];
  const data = DATASETS[i];

  group(`${ALG} — ${size} bytes`, () => {
    bench('hashSync(one-shot)', () => {
      // однопроходная функция
      crypto.hash(ALG, data, 'buffer');
    });

    bench('createHash().update().digest()', () => {
      // объектный API
      createHash(ALG).update(data).digest();
    });
  });
}

// ---- ЗАПУСК ----
await run();
summary();
