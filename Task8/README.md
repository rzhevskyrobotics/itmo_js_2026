# Задание

https://kodaktor.ru/29032025.pem

Вы получили публичный ключ 29032025.pem. Зашифруйте этим ключом ваш номер в ИСУ  командой pkeyutl (или rsautl) включив параметр оптимального асимметричного шифрования с дополнением. Затем с помощью bash-команды base64 или другим удобным способом закодируйте полученное бинарное содержимое. Вставьте в поле «Здесь ваше решение» результат без кавычек.

Адрес для проверки - https://node-server.online/a?id=xxxxxx#y|80

## Решение

Мой код решения задания:

```html
<!doctype html>
<meta charset="utf-8" />
<title>RSA-OAEP шифрование (PEM → base64)</title>
<style>
  body { font: 16px/1.4 system-ui, sans-serif; max-width: 780px; margin: 3rem auto; padding: 0 1rem; }
  h1 { font-size: 1.25rem; margin-bottom: .5rem; }
  fieldset { border: 1px solid #ccc; border-radius: 8px; padding: 1rem; margin: 1rem 0; }
  .row { display: flex; gap: .75rem; align-items: center; flex-wrap: wrap; }
  .out, .err { white-space: pre-wrap; word-break: break-all; padding: .75rem; border-radius: 8px; }
  .out { background: #f6f8fa; border: 1px solid #d0d7de; }
  .err { background: #fff5f5; border: 1px solid #ffb3b3; color: #8a0000; }
  button { padding: .5rem .9rem; border-radius: 8px; border: 1px solid #aaa; background: #fff; cursor: pointer; }
  button:disabled { opacity: .5; cursor: not-allowed; }
  input[type="text"] { padding: .45rem .6rem; width: 220px; }
  select { padding: .4rem .6rem; }
  label b { font-weight: 600; }
</style>

<h1>RSA-OAEP шифрование числом 287512</h1>

<fieldset>
  <legend>1) Выберите файл публичного ключа (.pem)</legend>
  <div class="row">
    <input id="pemfile" type="file" accept=".pem,.txt" />
    <span id="fileinfo"></span>
  </div>
  <div class="row">
    <label>Хэш OAEP: 
      <select id="hash">
        <option value="SHA-1">SHA-1 (совместимо по умолчанию с OpenSSL)</option>
        <option value="SHA-256">SHA-256</option>
      </select>
    </label>
    <label>Сообщение: <input id="msg" type="text" value="287512" /></label>
    <button id="run" disabled>Зашифровать и вывести base64</button>
    <button id="copy" disabled>Скопировать</button>
  </div>
</fieldset>

<fieldset>
  <legend>Результат (base64)</legend>
  <div id="out" class="out" aria-live="polite"></div>
  <div id="err" class="err" style="display:none"></div>
</fieldset>

<script>
  const $ = sel => document.querySelector(sel);
  const pemInput = $('#pemfile');
  const runBtn = $('#run');
  const copyBtn = $('#copy');
  const outBox = $('#out');
  const errBox = $('#err');
  const fileInfo = $('#fileinfo');
  const msgInput = $('#msg');
  const hashSelect = $('#hash');

  let pemText = '';

  pemInput.addEventListener('change', async () => {
    clearOutput();
    pemText = '';
    const f = pemInput.files?.[0];
    if (!f) { runBtn.disabled = true; copyBtn.disabled = true; fileInfo.textContent = ''; return; }
    fileInfo.textContent = `${f.name} (${f.size} байт)`;
    try {
      pemText = await readFileAsText(f);
      validatePem(pemText);
      runBtn.disabled = false;
    } catch (e) {
      showError(e.message || String(e));
      runBtn.disabled = true;
    }
  });

  runBtn.addEventListener('click', async () => {
    try {
      freezeUI(true);
      clearOutput();
      validatePem(pemText);
      const hashName = hashSelect.value; // 'SHA-1' или 'SHA-256'
      const publicKey = await importSpkiPem(pemText, hashName);
      const msg = msgInput.value; // строго без \n, берём как есть
      const ctBuf = await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, publicKey, new TextEncoder().encode(msg));
      const b64 = toBase64(ctBuf);
      outBox.textContent = b64;
      copyBtn.disabled = false;
      // Пояснение по длине: для ключа 2048 бит шифртекст = 256 байт → base64 длина ~344 символа.
    } catch (e) {
      showError(e.message || String(e));
    } finally {
      freezeUI(false);
    }
  });

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(outBox.textContent);
      copyBtn.textContent = 'Скопировано ✓';
      setTimeout(() => copyBtn.textContent = 'Скопировать', 1000);
    } catch {
      // запасной вариант
      const sel = window.getSelection(); const range = document.createRange();
      range.selectNodeContents(outBox); sel.removeAllRanges(); sel.addRange(range);
      document.execCommand('copy'); sel.removeAllRanges();
      copyBtn.textContent = 'Скопировано ✓';
      setTimeout(() => copyBtn.textContent = 'Скопировать', 1000);
    }
  });

  function readFileAsText(file) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onerror = () => rej(new Error('Не удалось прочитать файл'));
      r.onload = () => res(String(r.result));
      r.readAsText(file);
    });
  }

  function validatePem(pem) {
    if (!/-----BEGIN PUBLIC KEY-----/.test(pem) || !/-----END PUBLIC KEY-----/.test(pem)) {
      throw new Error('Ожидался публичный ключ в формате PEM с заголовками BEGIN/END PUBLIC KEY.');
    }
  }

  function pemToArrayBuffer(pem) {
    // убрать заголовки/пробелы/переводы строк (\r\n тоже)
    const b64 = pem.replace(/-----BEGIN PUBLIC KEY-----/g, '')
                   .replace(/-----END PUBLIC KEY-----/g, '')
                   .replace(/\s+/g, '');
    const binStr = atob(b64);
    const bytes = new Uint8Array(binStr.length);
    for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
    return bytes.buffer;
  }

  async function importSpkiPem(pem, hashName) {
    const keyData = pemToArrayBuffer(pem); // формат SPKI
    return crypto.subtle.importKey(
      'spki',
      keyData,
      { name: 'RSA-OAEP', hash: { name: hashName } },
      false,
      ['encrypt']
    );
  }

  function toBase64(buf) {
    const bytes = new Uint8Array(buf);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function showError(msg) {
    errBox.style.display = '';
    errBox.textContent = 'Ошибка: ' + msg;
  }
  function clearOutput() {
    outBox.textContent = '';
    errBox.style.display = 'none';
    errBox.textContent = '';
    copyBtn.disabled = true;
  }
  function freezeUI(on) {
    runBtn.disabled = on || !pemText;
    pemInput.disabled = on;
    hashSelect.disabled = on;
    msgInput.disabled = on;
  }
</script>
```

### Ссылка для редактирования

[Kodaktor](https://kodaktor.ru/?!=088b150)

### Ссылка для тестирования

[RSA-OAEP шифрование (PEM → base64)](https://kodaktor.ru/g/088b150)

## Результат

Система проверки задания показала, что результат "ДА. Выдан ожидаемый результат!" был записан в журнал 
