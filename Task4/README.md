# Задание

Создайте страницу на основе кода https://kodaktor.ru/j/47ef741 где в заголовке h4 будет ваш номер в ИСУ. До нажатия на кнопку на странице не должно быть ни одного элемента DIV. При нажатии на кнопку с идентификатором bt должно происходить создание тысячи элементов DIV с идентификаторами от i0 до i999, которые размешаются в элементе ARTICLE, являющемся самым первым потомком тела веб-страница. Не используйте console.log
В качестве ответа на это задание предоставьте без кавычек, пробелов, переносов строк URL страницы, аналогичный адресу образца (с окончанием /g/... а не ?!=...).

Для отправки задания на проверку перейдите по адресу, https://node-server.online/a?id=XXXXXX#y|68 , где замените иксы на свой номер в ИСУ.

## Решение

Код всей страницы:

```html
<!DOCTYPE html>
<html>
 <head>
  <title>Страница HTML5</title><meta charset="utf-8">
 </head>
 <body>
  <h4>287512</h4>
  <button id="bt" onclick="
    (function () {
      // если уже создали div'ы — выходим
      if (document.getElementById('i0')) return;

      // создаём ARTICLE и помещаем его первым потомком BODY
      var article = document.createElement('article');
      document.body.insertBefore(article, document.body.firstChild);

      // создаём 1000 DIV'ов с id i0..i999 и кладём их в ARTICLE
      var frag = document.createDocumentFragment();
      for (var k = 0; k < 1000; k++) {
        var d = document.createElement('div');
        d.id = 'i' + k;
        frag.appendChild(d);
      }
      article.appendChild(frag);
    })();
  ">Выполнить задание</button>
 </body>
</html>
```

## Страница для редактирования

https://kodaktor.ru/?!=_93b2368/0d086

## Страница для демонстрации и отправки в систему проверки

[Страница HTML5](https://kodaktor.ru/g/_93b2368/0d086)

#### Результат "ДА. Выдан ожидаемый результат!" был записан в журнал
