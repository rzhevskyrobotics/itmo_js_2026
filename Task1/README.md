# Задача

Напишите адрес клиентского приложения, которое нативным образом обрабатывает  адрес вида https://abc.def/?A=55,33,44&B=21,32,43  где через запятую передаются два ряда целых чисел в качестве значений параметров A и B) и отдаёт значение коэффициента корреляции Пирсона для этих двух рядов данных. Приложение должно вычислить ответ вида 0.xyz (три знака после точки без округления, простое отсечение остальных цифр) либо 1 (модуль, без знака) и поместить результат в заголовок окна. В заголовке h4 должен быть ваш логин в этой системе без пробелов и новых строк. Пожалуйста напишите адрес до знака вопроса (например https://kodaktor.ru/g/0946c74) и НЕ используйте в коде console, а также свойство searchParams (в наилучшем варианте используйте для извлечения значений параметров из URL только встроенные в JS методы строк и массивов), можно использовать URLSearchParams(location.search). Также просьба избегать имён переменных, совпадающих с встроенными API браузера (например URL)

#### Ссылка для выполнения:

https://node-server.online/a?id=287512#y|95

## Решение

Код:

```html
<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <title>—</title>
</head>
<body>
  <h4>287512</h4>
  <script>
    function getParams(q){
      var query = String(q||'');
      if(query && query.charAt(0)==='?') query = query.slice(1);
      if(!query) return {};
      var out = {};
      var parts = query.split('&');
      for(var i=0;i<parts.length;i++){
        var p = parts[i];
        if(!p) continue;
        var eq = p.indexOf('=');
        var k = eq===-1 ? p : p.slice(0,eq);
        var v = eq===-1 ? '' : p.slice(eq+1);
        k = decodeURIComponent(k).toUpperCase();
        v = decodeURIComponent(v);
        out[k] = v;
      }
      return out;
    }
    function toNumArr(csv){
      if(!csv) return [];
      var s = String(csv).split(',');
      var a = [];
      for(var i=0;i<s.length;i++){
        var t = s[i];
        // trim без регекспов
        while(t.length && (t.charAt(0)==' '||t.charAt(0)=='	')) t=t.slice(1);
        while(t.length && (t.charAt(t.length-1)==' '||t.charAt(t.length-1)=='	')) t=t.slice(0,-1);
        if(t==='') continue;
        var n = Number(t);
        if(!Number.isFinite(n)) return [];
        a.push(n);
      }
      return a;
    }
    function mean(a){
      var n=a.length; if(n===0) return 0;
      var sum=0; for(var i=0;i<n;i++) sum+=a[i];
      return sum/n;
    }
    function pearsonAbs(a,b){
      var n = Math.min(a.length,b.length);
      if(n===0) return NaN;
      var ma=mean(a.slice(0,n)), mb=mean(b.slice(0,n));
      var num=0, da=0, db=0;
      for(var i=0;i<n;i++){
        var xa=a[i]-ma, xb=b[i]-mb;
        num+=xa*xb; da+=xa*xa; db+=xb*xb;
      }
      if(da===0||db===0) return 0;
      var r = (num/n)/(Math.sqrt(da/n)*Math.sqrt(db/n));
      var ar = Math.abs(r);
      if(ar>1) ar=1;
      if(ar===1) return '1';
      var t = Math.trunc(ar*1000)/1000; // отсечение
      var s = String(t);
      if(s.indexOf('.')===-1) s+='.000';
      else {
        var need = 3 - (s.length - s.indexOf('.') - 1);
        while(need-- > 0) s+='0';
      }
      return s;
    }
    (function(){
      var p = getParams(window.location.search);
      var A = toNumArr(p.A||p.a||'');
      var B = toNumArr(p.B||p.b||'');
      var res = pearsonAbs(A,B);
      document.title = (typeof res==='string')?res:(Number.isFinite(res)?String(res):'NaN');
    })();
  </script>
</body>
</html>

```

### Ссылка с реализацией:

https://kodaktor.ru/?!=_9e221ab/fcd29

### Ссылка для демонстрации:

https://kodaktor.ru/g/_9e221ab/fcd29?A=55,33,44&B=21,32,43

### Ссылка для системы node-online:

https://kodaktor.ru/g/_9e221ab/fcd29
