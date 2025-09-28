# Задача

Добавить потомка к потомку и проверить порядок возникновения событий при различных комбинация параметра добавления события отвечающего за фазу: 

- false false;

- false true;

- true false;

- true true;

## Решение

Код решения:

```html
<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <title>Descendants</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 16px; }
    .box { padding: 16px; border: 1px solid #ccc; border-radius: 8px; }
    #parent { background: #f6f6f6; }
    #child { background: #fff; margin-top: 8px; }
    #grand { display: inline-block; margin-top: 8px; padding: 6px 10px; border: 1px dashed #888; cursor: pointer; }
    button { margin: 4px 6px 8px 0; }
    ol { margin-top: 10px; }
  </style>
</head>
<body>
  <h4>287512</h4>

  <div class="box" id="parent">
    Родитель (#parent)
    <div class="box" id="child">
      Потомок (#child)
      <!-- сюда динамически добавим «потомка к потомку» -->
    </div>
  </div>

  <div style="margin-top:12px;">
    <button id="add">Добавить потомка к потомку</button>
    <button data-combo="ff">false false</button>
    <button data-combo="ft">false true</button>
    <button data-combo="tf">true false</button>
    <button data-combo="tt">true true</button>
    <button id="clear">Очистить лог</button>
  </div>

  <div>
    <strong>Порядок срабатывания обработчиков (кликайте по «внучку» #grand):</strong>
    <ol id="log"></ol>
  </div>

  <script>
    const parent = document.getElementById('parent');
    const child  = document.getElementById('child');
    const logEl  = document.getElementById('log');
    const addBtn = document.getElementById('add');
    const clearBtn = document.getElementById('clear');
    const comboButtons = Array.from(document.querySelectorAll('button[data-combo]'));

    // Текущие обработчики (чтобы корректно снимать при смене комбинации)
    let current = { parent: null, child: null, parentCapture: false, childCapture: false };

    function log(msg) {
      const li = document.createElement('li');
      li.textContent = msg;
      logEl.appendChild(li);
    }

    function removeCurrentListeners() {
      if (current.parent) parent.removeEventListener('click', current.parent, { capture: current.parentCapture });
      if (current.child)  child.removeEventListener('click',  current.child,  { capture: current.childCapture  });
      current.parent = current.child = null;
    }

    function attachListeners(parentCapture, childCapture) {
      removeCurrentListeners();

      const parentHandler = (e) => log(`parent (capture=${parentCapture})`);
      const childHandler  = (e) => log(`child (capture=${childCapture})`);

      parent.addEventListener('click', parentHandler, { capture: parentCapture });
      child .addEventListener('click', childHandler,  { capture: childCapture  });

      current = { parent: parentHandler, child: childHandler, parentCapture, childCapture };

      log(`— установлены обработчики: parent=${parentCapture ? 'capture' : 'bubble'}, child=${childCapture ? 'capture' : 'bubble'}`);
    }

    // Кнопки комбинаций
    comboButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const c = btn.dataset.combo;
        const parentCap = c[0] === 't';
        const childCap  = c[1] === 't';
        attachListeners(parentCap, childCap);
      });
    });

    // Добавить «потомка к потомку» (#grand) внутрь #child
    addBtn.addEventListener('click', () => {
      let grand = document.getElementById('grand');
      if (!grand) {
        grand = document.createElement('div');
        grand.id = 'grand';
        grand.textContent = 'Внучок (#grand) — кликните меня';
        child.appendChild(grand);
        log('— добавлен потомок к потомку: #grand внутри #child');
      } else {
        log('— #grand уже существует');
      }
    });

    // Очистка лога
    clearBtn.addEventListener('click', () => { logEl.innerHTML = ''; });

    log('Подсказка: клик по #grand запускает захват от #parent → ... → цель → всплытие к #parent.');
    log('Выберите комбинацию, затем кликните по #grand.');

    // Стартовая конфигурация: false false
    attachListeners(false, false);
  </script>
</body>
</html>
```

## Ссылка для редактирования

[Kodaktor](https://kodaktor.ru/?!=4ce3da0)

## Ссылка для демонстрации

[Просмотр](https://kodaktor.ru/g/4ce3da0)
