# https://rzhevskyrobotics.github.io/itmo_js_webpack_test/ 

# Задача

А. Измените исходный код так чтобы информация в заголовке обновлялась каждую секунду
Б. Пересоберите с учетом этого изменения
В. Разместите получившийся результат на GitHub Pages

## Решение

Открываем index.js и меняем там код:

```js
const moment = require('moment');

setInterval(() => {
  hh.textContent = moment().format('DD.MM.YYYY HH:mm:ss');
}, 1000);
```

Функция **setInterval** поможет нам обновлять информацию в заголовке каждую секунду

Пересобираем проект, выполнив в папке проекта:

```bash
npx webpack
```

В результате:

```bash
webpack 5.101.3 compiled with 4 warnings in 3765 ms
```

Далее запускаем наш проект:

```bash
npx serve
```

И переходим по ссылке - [http://localhost:3000](http://localhost:3000)

Видим, что часы заработали, идут секунды - время обновляется.
