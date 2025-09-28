# Задание

Отошлите на проверку адрес клиентского приложения (веб-страницы), которое нативным JS обрабатывает адрес вида https://abc.def/ghi?123456, т.е. в конце адреса находится вопросительный знак и за ним число. Приложение должно вычислить, сколько простых чисел располагается между числом 2 и этим числом N включительно т.е. [2, N] и вывести результат в заголовок окна. В заголовке h4 должен быть ваш номер  в ИСУ. Пожалуйста напишите адрес до знака вопроса (например https://kodaktor.ru/g/0946c74) и НЕ используйте в коде console, а также URL
Адрес проверки https://node-server.online/a?id=xxx#y|74
замените иксы на свой номер в ИСУ

## Решение

Мой код задания:

```html
<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <title></title>
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <script>
    (function () {
      // Ожидаем адрес вида ...?N — берем всё после "?"
      var qs = window.location.search; // например "?123456"
      var nStr = qs && qs.charAt(0) === "?" ? qs.slice(1) : "";
      // Преобразуем к целому
      var N = 0;
      // Разрешим пробелы по краям, но без использования URL API
      if (nStr) {
        // допускаем только цифры (без знака и суффиксов)
        // если встретится нецифровой символ — считаем некорректным
        for (var i = 0; i < nStr.length; i++) {
          var c = nStr.charCodeAt(i);
          if (c < 48 || c > 57) { N = NaN; break; }
        }
        if (!isNaN(N)) N = Number(nStr);
      } else {
        N = NaN;
      }

      function countPrimesUpTo(n) {
        if (!(n >= 2)) return 0;
        // Решето Эратосфена
        var limit = n | 0;
        var sieve = new Uint8Array(limit + 1); // 0 — предполагаем простое
        sieve[0] = 1; sieve[1] = 1; // 0 и 1 — составные/непростые
        var i, j;
        var root = Math.floor(Math.sqrt(limit));
        for (i = 2; i <= root; i++) {
          if (sieve[i] === 0) {
            for (j = i * i; j <= limit; j += i) sieve[j] = 1;
          }
        }
        var count = 0;
        for (i = 2; i <= limit; i++) if (sieve[i] === 0) count++;
        return count;
      }

      var titleText;
      if (isNaN(N)) {
        titleText = "Ошибка: ожидается адрес вида ?<число>";
      } else {
        var cnt = countPrimesUpTo(N);
        // Выводим результат в заголовок окна
        titleText = cnt;
      }
      document.title = titleText;
    })();
  </script>
</head>
<body>
  <h4>287512</h4>
</body>
</html>
```

### Ссылка для редактирования:

[Kodaktor](https://kodaktor.ru/?!=c30b0e0)

### Ссылка для демонстрации и системы проверки задания

https://kodaktor.ru/g/c30b0e0

### Результат проверки:

Система написала, что результат "ДА. Выдан ожидаемый результат!" был записан в журнал.
