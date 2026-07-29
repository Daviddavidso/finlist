/* =========================================================================
   ФИНЛИСТ — логика страницы
   Данные берутся из data.js: CATEGORIES, OFFERS, STATS, TICKER
   ========================================================================= */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Одна кнопка останавливает всё движение на странице: и ленту партнёров,
  // и лепестки. Отдельный переключатель в герое ломал бы минимализм, а
  // системная настройка «меньше движения» механизмом остановки не считается.
  var motionPaused = false;

  // Скрывать блоки до появления можно только когда скрипт точно работает
  document.documentElement.classList.add('js-reveal');

  /* ---------------------------------------------------------------- цифры */
  (function renderStats() {
    var box = document.getElementById('stats');
    if (!box) return;

    STATS.forEach(function (s) {
      var li = document.createElement('li');
      // подпись может быть тремя формами — склоняем по числу
      var text = Array.isArray(s.label)
        ? plural(s.value, s.label[0], s.label[1], s.label[2])
        : s.label;

      // Бегущая цифра скрыта от скринридера — иначе он читает промежуточные
      // значения. Итог отдаём один раз обычным текстом.
      var value = document.createElement('p');
      value.className = 'stats__value';
      value.setAttribute('aria-hidden', 'true');
      value.dataset.target = String(s.value);
      value.dataset.suffix = s.suffix || '';
      // Сразу пишем итоговое число. Обнуляет его сама анимация — поэтому если
      // она не запустится (фоновая вкладка, старый браузер), на экране будет
      // правильная цифра, а не ноль
      value.textContent = s.value + (s.suffix || '');

      var label = document.createElement('p');
      label.className = 'stats__label';
      label.setAttribute('aria-hidden', 'true');
      label.textContent = text;

      var sr = document.createElement('p');
      sr.className = 'visually-hidden';
      sr.textContent = s.value + (s.suffix || '') + ' — ' + text;

      li.appendChild(value);
      li.appendChild(label);
      li.appendChild(sr);
      box.appendChild(li);
    });
  })();

  /* -------------------------------------------------------- бегущая строка */
  (function renderTicker() {
    var track = document.getElementById('ticker');
    if (!track) return;

    // первый проход — настоящий текст, второй — копия для бесшовной прокрутки
    TICKER.forEach(function (name) {
      var el = document.createElement('span');
      el.className = 'ticker__item';
      el.textContent = name;
      track.appendChild(el);
    });

    var clone = document.createElement('span');
    clone.setAttribute('aria-hidden', 'true');
    clone.style.display = 'contents';
    TICKER.forEach(function (name) {
      var el = document.createElement('span');
      el.className = 'ticker__item';
      el.textContent = name;
      clone.appendChild(el);
    });
    track.appendChild(clone);

    // Видимая кнопка паузы — требование SC 2.2.2 для бесконечной анимации
    var box = document.getElementById('ticker-box');
    var toggle = document.getElementById('ticker-toggle');
    if (!box || !toggle) return;

    if (reduceMotion) { toggle.hidden = true; return; }

    toggle.addEventListener('click', function () {
      motionPaused = box.classList.toggle('is-paused');
      toggle.setAttribute('aria-pressed', String(motionPaused));
      toggle.textContent = motionPaused ? 'Включить анимацию' : 'Остановить анимацию';
    });
  })();

  /* ------------------------------------------------------ фильтры и офферы */
  var grid = document.getElementById('offers-grid');
  var countEl = document.getElementById('offers-count');
  var filtersRow = document.getElementById('filters');
  var currentCat = 'all';
  var firstPaint = true;

  function plural(n, one, few, many) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return one;
    if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return few;
    return many;
  }

  function buildOffer(offer) {
    var li = document.createElement('li');
    li.className = 'offer reveal';

    var top = document.createElement('div');
    top.className = 'offer__top';

    var partner = document.createElement('p');
    partner.className = 'offer__partner';
    partner.textContent = offer.partner;
    top.appendChild(partner);

    if (offer.badge) {
      var badge = document.createElement('p');
      badge.className = 'offer__badge';
      badge.textContent = offer.badge;
      top.appendChild(badge);
    }
    li.appendChild(top);

    var title = document.createElement('h3');
    title.className = 'offer__title';
    title.textContent = offer.title;
    li.appendChild(title);

    var preset = DEFAULTS[offer.cat] || { bullets: [] };

    // Акцентная строка появляется только когда есть реальное условие в note.
    // Иначе она дублировала бы заголовок карточки.
    if (offer.note) {
      var bonus = document.createElement('p');
      bonus.className = 'offer__bonus';
      bonus.textContent = offer.note;
      li.appendChild(bonus);
    }

    var list = document.createElement('ul');
    list.className = 'offer__list';
    list.setAttribute('role', 'list');   // list-style:none снимает семантику в WebKit
    (offer.bullets || preset.bullets).forEach(function (text) {
      var item = document.createElement('li');
      item.textContent = text;
      list.appendChild(item);
    });
    li.appendChild(list);

    // Маркировка рекламы: токен берём прямо из партнёрской ссылки, чтобы он
    // не разъезжался с ней. Нет токена — нет и строки: половинчатая
    // «Реклама.» без идентификатора хуже, чем её отсутствие.
    // Токен не раскодируем: erid всегда буквы и цифры, а decodeURIComponent
    // на битой строке бросает исключение и обрушил бы отрисовку всей сетки.
    var erid = ((offer.url || '').match(/[?&]erid=([^&#]+)/) || [])[1];
    if (erid && !/^[A-Za-z0-9]+$/.test(erid)) {
      console.warn('Пропущен erid неожиданного вида у оффера:', offer.partner, erid);
      erid = null;
    }
    if (erid) {
      var ad = document.createElement('p');
      ad.className = 'offer__ad';
      ad.textContent = 'Реклама. erid: ' + erid;
      li.appendChild(ad);
    }

    var cta = document.createElement('p');
    cta.className = 'offer__cta';

    var link = document.createElement('a');
    link.className = 'offer__link';
    link.href = offer.url || '#';
    link.target = '_blank';
    link.rel = 'noopener nofollow sponsored';

    // Видимый текст называет тип продукта, скрытый хвост — банк и предупреждение
    // о новой вкладке. Одинаковое «Перейти» на всех карточках сделало бы список
    // ссылок в скринридере нечитаемым.
    var cat = CATEGORIES.filter(function (c) { return c.id === offer.cat; })[0];
    link.appendChild(document.createTextNode((cat && cat.cta) || 'Оформить'));

    var sr = document.createElement('span');
    sr.className = 'visually-hidden';
    sr.textContent = ' — ' + offer.title + ', ' + offer.partner + ', откроется в новой вкладке';
    link.appendChild(sr);

    link.insertAdjacentHTML('beforeend',
      '<svg class="btn__arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false">' +
      '<path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" ' +
      'stroke-linecap="round" stroke-linejoin="round"/></svg>');

    cta.appendChild(link);
    li.appendChild(cta);

    return li;
  }

  function render(cat) {
    if (!grid) return;
    var list = cat === 'all' ? OFFERS : OFFERS.filter(function (o) { return o.cat === cat; });

    grid.textContent = '';

    if (!list.length) {
      var empty = document.createElement('li');
      empty.className = 'offers__empty';
      empty.textContent = 'В этой категории пока нет предложений. Загляните в другие или оставьте заявку на подбор.';
      grid.appendChild(empty);
    } else {
      list.forEach(function (offer) { grid.appendChild(buildOffer(offer)); });
    }

    var label = CATEGORIES.filter(function (c) { return c.id === cat; })[0];
    var text = list.length + ' ' +
      plural(list.length, 'предложение', 'предложения', 'предложений') +
      (cat === 'all' ? '' : ' в категории «' + (label ? label.label : cat) + '»');
    // не переписываем узел тем же текстом — иначе повторный клик по уже
    // выбранному фильтру объявляет счётчик заново
    if (countEl.textContent !== text) countEl.textContent = text;

    observeReveals(grid);

    // Регион живой с самого начала (role стоит в разметке), а стартовое
    // значение глушим через aria-busy — иначе скринридер зачитает счётчик
    // при загрузке страницы.
    // setTimeout, а не requestAnimationFrame: в фоновой вкладке rAF заморожен.
    if (firstPaint) {
      firstPaint = false;
      setTimeout(function () { countEl.setAttribute('aria-busy', 'false'); }, 60);
    }
  }

  (function renderFilters() {
    if (!filtersRow) return;

    CATEGORIES.forEach(function (cat) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter';
      btn.textContent = cat.label;
      btn.dataset.cat = cat.id;
      btn.setAttribute('aria-pressed', cat.id === 'all' ? 'true' : 'false');

      btn.addEventListener('click', function () {
        currentCat = cat.id;
        filtersRow.querySelectorAll('.filter').forEach(function (b) {
          b.setAttribute('aria-pressed', b.dataset.cat === currentCat ? 'true' : 'false');
        });
        render(currentCat);
      });

      filtersRow.appendChild(btn);
    });
  })();

  if (grid) render('all');

  /* ------------------------------------------------------------- аккордеон */
  document.querySelectorAll('.faq__q').forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute('aria-controls'));

    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      panel.hidden = open;
    });

    // Escape внутри раскрытого ответа закрывает его и возвращает фокус на вопрос
    panel.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      btn.setAttribute('aria-expanded', 'false');
      panel.hidden = true;
      btn.focus();
    });
  });

  /* ------------------------------------------------------------------ форма */
  (function initForm() {
    var form = document.getElementById('lead-form');
    if (!form) return;

    var summary = document.getElementById('form-summary');
    var summaryList = document.getElementById('form-summary-list');
    var success = document.getElementById('form-success');

    var rules = [
      {
        id: 'name',
        label: 'Как к вам обращаться',
        test: function (v) { return v.trim().length >= 2; },
        message: 'Введите имя — минимум две буквы'
      },
      {
        id: 'contact',
        label: 'Телеграм или телефон',
        test: function (v) { return /^@?[\w.+\-() ]{4,}$/.test(v.trim()); },
        message: 'Укажите телеграм (@name) или номер телефона'
      },
      {
        id: 'topic',
        label: 'Что интересует',
        test: function (v) { return v !== ''; },
        message: 'Выберите категорию из списка'
      },
      {
        id: 'consent',
        label: 'Согласие на обработку данных',
        test: function (v, el) { return el.checked; },
        message: 'Без согласия мы не сможем ответить на заявку'
      }
    ];

    function setError(rule, show) {
      var field = document.getElementById(rule.id);
      var errorBox = document.getElementById(rule.id + '-error');

      if (show) {
        field.setAttribute('aria-invalid', 'true');
        errorBox.textContent = rule.message;
        errorBox.hidden = false;
      } else {
        field.removeAttribute('aria-invalid');
        errorBox.textContent = '';
        errorBox.hidden = true;
      }
    }

    // Ошибку убираем сразу, как только поле исправили
    rules.forEach(function (rule) {
      var field = document.getElementById(rule.id);
      field.addEventListener('input', function () {
        if (field.getAttribute('aria-invalid') === 'true' && rule.test(field.value, field)) {
          setError(rule, false);
        }
      });
      field.addEventListener('change', function () {
        if (field.getAttribute('aria-invalid') === 'true' && rule.test(field.value, field)) {
          setError(rule, false);
        }
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var failed = rules.filter(function (rule) {
        var field = document.getElementById(rule.id);
        var ok = rule.test(field.value, field);
        setError(rule, !ok);
        return !ok;
      });

      if (failed.length) {
        summaryList.textContent = '';
        failed.forEach(function (rule) {
          var li = document.createElement('li');
          var a = document.createElement('a');
          a.href = '#' + rule.id;
          a.textContent = rule.label + ' — ' + rule.message.toLowerCase();
          a.addEventListener('click', function (e) {
            e.preventDefault();
            document.getElementById(rule.id).focus();
          });
          li.appendChild(a);
          summaryList.appendChild(li);
        });

        summary.hidden = false;
        success.hidden = true;
        summary.focus();
        return;
      }

      summary.hidden = true;

      // Никакого «заявка отправлена» без отправки: собираем готовое сообщение
      // и открываем телеграм. Пользователь видит ровно то, что произошло.
      var topicSelect = document.getElementById('topic');
      var text =
        'Заявка с сайта ФИНЛИСТ\n' +
        'Имя: ' + document.getElementById('name').value.trim() + '\n' +
        'Контакт: ' + document.getElementById('contact').value.trim() + '\n' +
        'Интересует: ' + topicSelect.options[topicSelect.selectedIndex].text +
        (document.getElementById('comment').value.trim()
          ? '\nКомментарий: ' + document.getElementById('comment').value.trim()
          : '');

      var chat = CONTACT_TELEGRAM + '?text=' + encodeURIComponent(text);
      window.open(chat, '_blank', 'noopener');

      success.textContent = '';
      success.appendChild(document.createTextNode(
        'Открыли телеграм с готовым сообщением — осталось нажать «Отправить». ' +
        'Если вкладка не открылась, '));

      var manual = document.createElement('a');
      manual.href = chat;
      manual.target = '_blank';
      manual.rel = 'noopener';
      manual.textContent = 'откройте чат вручную';
      success.appendChild(manual);
      success.appendChild(document.createTextNode('.'));

      // Данные не стираем: сообщение ещё не отправлено, они могут понадобиться
      success.hidden = false;
      success.focus();
    });
  })();

  /* --------------------------------------------------- появление при скролле */
  var revealObserver = null;

  function observeReveals(scope) {
    var nodes = (scope || document).querySelectorAll('.reveal:not(.is-visible)');

    if (reduceMotion || !('IntersectionObserver' in window)) {
      nodes.forEach(function (n) { n.classList.add('is-visible'); });
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry, i) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          el.style.transitionDelay = Math.min(i * 60, 240) + 'ms';
          el.classList.add('is-visible');
          revealObserver.unobserve(el);
        });
      }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    }

    nodes.forEach(function (n) { revealObserver.observe(n); });
  }

  observeReveals(document);

  // Страховка от «фокус внутри невидимого блока»: если Tab или переход по якорю
  // завёл внутрь ещё не раскрытой карточки, раскрываем её немедленно
  document.addEventListener('focusin', function (e) {
    var block = e.target.closest ? e.target.closest('.reveal:not(.is-visible)') : null;
    if (block) block.classList.add('is-visible');
  });

  /* ------------------------------------------------------- счётчики в цифрах */
  (function initCounters() {
    var values = document.querySelectorAll('.stats__value');
    if (!values.length) return;

    // Итоговые значения уже стоят в разметке — здесь только анимация
    if (reduceMotion || !('IntersectionObserver' in window)) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        io.unobserve(el);

        var target = parseInt(el.dataset.target, 10);
        var suffix = el.dataset.suffix || '';
        var duration = 1100;

        // Вкладка в фоне — rAF заморожен, анимировать нечего: цифра уже верная
        if (document.hidden) return;

        var start = performance.now();
        (function step(now) {
          var p = Math.min((now - start) / duration, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased) + suffix;
          if (p < 1) requestAnimationFrame(step);
        })(start);

        // Страховка: если анимацию заморозили на середине (вкладку свернули),
        // цифра всё равно придёт к итоговому значению, а не застрянет на нуле
        setTimeout(function () {
          el.textContent = target + suffix;
        }, duration + 400);
      });
    }, { threshold: .5 });

    values.forEach(function (el) { io.observe(el); });
  })();

  /* ------------------------------------------------- пиксельная сакура */
  (function sakura() {
    var canvas = document.getElementById('sakura');
    if (!canvas || !canvas.getContext) return;

    var hero = canvas.parentElement;
    var ctx = canvas.getContext('2d');

    /* палитра — тот же винный набор, что и у всего сайта */
    var BARK   = '#5A3A32';   // тёплое дерево, как на референсе
    var BARK_L = '#7A5145';
    var PALS = [
      { o: '#B4515F', m: '#8A1B2C', c: '#DEA3AC' }, // глубокий
      { o: '#DEA3AC', m: '#B4515F', c: '#F0D2D6' }, // средний
      { o: '#F0D2D6', m: '#DEA3AC', c: '#F7E6D5' }  // светлый
    ];

    /* Ветка широкая и низкая: она входит из правого края и уходит за экран,
       поэтому правый край рисунка прижат к границе героя вплотную */
    var AW = 72, AH = 44;

    /* Главная ветвь: входит из правого края, изгибается и уходит вниз-влево.
       Тонкая — по референсу ветка ажурная, а не бревно */
    var MAIN = [
      [72, 13, 62, 15, 2], [62, 15, 50, 18, 2], [50, 18, 38, 22, 1],
      [38, 22, 26, 26, 1], [26, 26, 14, 31, 1], [14, 31, 4, 36, 1]
    ];

    /* Отростки веером — вверх и вниз, с вилками на концах.
       Именно просветы между ними делают ветку живой */
    var TWIGS = [
      [60, 15, 54, 8, 1], [54, 8, 49, 4, 1], [49, 4, 45, 2, 1],
      [46, 19, 40, 12, 1], [40, 12, 36, 8, 1],
      [30, 25, 24, 19, 1], [24, 19, 20, 15, 1],
      [16, 30, 11, 25, 1],
      [66, 14, 63, 21, 1], [63, 21, 60, 26, 1],
      [54, 17, 51, 24, 1], [51, 24, 48, 29, 1],
      [42, 21, 39, 28, 1], [39, 28, 36, 33, 1],
      [22, 28, 19, 34, 1], [19, 34, 16, 39, 1],
      [9, 34, 6, 40, 1],
      [54, 8, 58, 5, 1], [40, 12, 44, 9, 1], [24, 19, 28, 16, 1],
      [63, 21, 67, 24, 1], [51, 24, 55, 27, 1], [39, 28, 43, 31, 1]
    ];

    /* Цветок 5x5: округлый, с тёмной серединкой — как на референсе.
       Светлая серединка на тёмном цветке давала эффект мишени */
    var F5 = [
      [0, 1, 1, 1, 0],
      [1, 1, 2, 1, 1],
      [1, 2, 3, 2, 1],
      [1, 1, 2, 1, 1],
      [0, 1, 1, 1, 0]
    ];
    /* Бутон 3x3 — плотная тёмно-розовая точка на конце отростка */
    var B3 = [
      [0, 1, 0],
      [1, 2, 1],
      [0, 1, 0]
    ];

    /* Палитры цветков: [край лепестка, тело, серединка] */
    var BLOOM = [
      { o: '#F0D2D6', m: '#DEA3AC', c: '#B4515F' },
      { o: '#E5B8BF', m: '#C97C88', c: '#8A1B2C' }
    ];
    var BUD = { o: '#DEA3AC', m: '#8A1B2C' };
    /* три кадра лепестка — чередуются, изображая трепет на лету */
    var PETALS = [
      [[0, 1], [1, 2]],
      [[1, 1], [0, 2]],
      [[1, 0], [2, 1]]
    ];

    // В режиме высокой контрастности канва скрыта — гонять анимацию незачем
    if (window.matchMedia('(forced-colors: active)').matches) return;

    var scale = 7, artX = 0, artY = 0, fallBottom = 0, enabled = false;

    /* Полосу под ветку решаем по одному лишь размеру окна. Если привязать её
       к тому, поместилась ли ветка, получится качели: полоса меняет геометрию,
       та меняет решение, и класс дёргается туда-сюда на каждом resize */
    function wantBand() {
      var w = hero.clientWidth;
      return w >= 360 && w < 760 && window.innerHeight >= 560;
    }
    var tree = document.createElement('canvas');
    var tctx = tree.getContext('2d');
    var petals = [];
    var nextSpawn = 0;
    var dpr = 1;

    function sprite(c, map, cx, cy, pal, s) {
      var h = map.length, w = map[0].length;
      var ox = cx - Math.floor(w / 2), oy = cy - Math.floor(h / 2);
      for (var y = 0; y < h; y++) {
        for (var x = 0; x < w; x++) {
          var v = map[y][x];
          if (!v) continue;
          c.fillStyle = v === 1 ? pal.o : v === 2 ? pal.m : pal.c;
          c.fillRect((ox + x) * s, (oy + y) * s, s, s);
        }
      }
    }

    /* Детерминированный шум: крона обязана выглядеть одинаково при каждой
       перерисовке, иначе она бы «мерцала» на resize */
    function noise(x, y) {
      var n = (x * 374761393 + y * 668265263) ^ 0x5bf03635;
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    }

    /* Цветы сажаем прямо на ветви, а не расставляем руками: так ни один не
       висит в воздухе. Просветы задаёт тот же шум — получается ажур */
    function blossomSites() {
      var out = [];
      var segs = MAIN.concat(TWIGS);

      for (var s = 0; s < segs.length; s++) {
        var b = segs[s];
        var len = Math.max(Math.abs(b[2] - b[0]), Math.abs(b[3] - b[1]));
        for (var i = 1; i <= len; i += 3) {
          var t = i / len;
          var x = Math.round(b[0] + (b[2] - b[0]) * t);
          var y = Math.round(b[1] + (b[3] - b[1]) * t);
          var n = noise(x * 3 + s, y * 5);
          if (n < 0.62) continue;                        // просвет
          out.push({
            x: x,
            y: y + (n < 0.68 ? -2 : n < 0.84 ? 2 : 0),   // не по центру ветки
            bud: n > 0.93,
            pal: n > 0.78 ? 1 : 0
          });
        }
      }

      // на кончиках отростков — бутоны, как на референсе
      TWIGS.forEach(function (b) { out.push({ x: b[2], y: b[3], bud: true, pal: 1 }); });
      return out;
    }

    function limb(c, x1, y1, x2, y2, t, s) {
      var steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));
      for (var i = 0; i <= steps; i++) {
        var x = Math.round(x1 + (x2 - x1) * i / steps);
        var y = Math.round(y1 + (y2 - y1) * i / steps);
        c.fillStyle = BARK;
        c.fillRect(x * s, y * s, t * s, t * s);
        c.fillStyle = BARK_L;                       // блик по левому краю
        c.fillRect(x * s, y * s, s, t * s);
      }
    }

    function drawTree() {
      tree.width = AW * scale * dpr;
      tree.height = AH * scale * dpr;
      tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      tctx.imageSmoothingEnabled = false;
      tctx.clearRect(0, 0, AW * scale, AH * scale);

      // Порядок: всё дерево → крона поверх → главная ветвь ещё раз, уже
      // тоньше, поверх цветов → соцветия. Так видно, что это именно ветка.
      // сначала вся древесина, поверх — цветы и бутоны
      MAIN.forEach(function (b) { limb(tctx, b[0], b[1], b[2], b[3], b[4], scale); });
      TWIGS.forEach(function (b) { limb(tctx, b[0], b[1], b[2], b[3], b[4], scale); });
      blossomSites().forEach(function (p) {
        if (p.bud) sprite(tctx, B3, p.x, p.y, BUD, scale);
        else sprite(tctx, F5, p.x, p.y, BLOOM[p.pal], scale);
      });
    }

    /* Габариты берём по текстовым узлам, а не по элементам: строки заголовка —
       блочные span'ы во всю ширину контейнера, и по их рамкам выходило бы,
       что текст занимает всю страницу и дереву негде встать */
    function textBoxes() {
      var base = hero.getBoundingClientRect();
      var boxes = [];
      var walker = document.createTreeWalker(hero, NodeFilter.SHOW_TEXT, {
        acceptNode: function (node) {
          if (!node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
          var el = node.parentElement;
          if (!el || el.closest('.visually-hidden')) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });

      // У размытой строки заголовка краска расходится далеко за рамку глифов,
      // а getClientRects отдаёт размер ДО фильтра. Без этого запаса ветка
      // считала бы свободным место, где на самом деле лежит ореол заголовка.
      var blurPx = Math.min(22, Math.max(9, window.innerWidth * 0.015));

      var range = document.createRange();
      var node;
      while ((node = walker.nextNode())) {
        var blurred = node.parentElement.closest('.hero__line--blur');
        // 2σ, а не 3σ: дальше этого у ореола остаётся меньше 5% плотности,
        // защищать там уже нечего, а лишний запас вытеснял бы ветку за экран
        var extra = blurred ? blurPx * 2 : 0;

        range.selectNodeContents(node);
        var rects = range.getClientRects();
        for (var i = 0; i < rects.length; i++) {
          var r = rects[i];
          if (!r.width || !r.height) continue;
          boxes.push({
            l: r.left - base.left - 14 - extra,   // запас на скругления кнопок и пилюль
            r: r.right - base.left + 14 + extra,
            t: r.top - base.top - 8 - extra,
            b: r.bottom - base.top + 8 + extra
          });
        }
      }
      return boxes;
    }

    var SWAY_MAX = 26;   // максимальный боковой снос лепестка

    function clashes(x, y, w2, h2, boxes, s) {
      // Слева резервируем: снос лепестка + вылет его спрайта за центр +
      // просвет шириной с цветок. Масштаб берём кандидатный, а не текущий —
      // иначе на первом заходе считали бы по прошлой раскладке.
      var ps = Math.max(3, s - 2);
      var l = x - SWAY_MAX - 1.5 * ps - Math.max(40, 5 * s);
      var r = x + w2 + 8, t = y - 10, b = y + h2 + 10;
      return boxes.some(function (o) {
        return l < o.r && r > o.l && t < o.b && b > o.t;
      });
    }

    function layout() {
      // toggle, а не add/remove по одному разу: иначе после зума на 400%
      // и обратно класс уже снят и ветка не возвращается никогда
      document.documentElement.classList.toggle('js-sakura', wantBand());

      var w = hero.clientWidth, h = hero.clientHeight;
      if (!w || !h) return;

      // на крошечном экране полоса и ветка съедают больше, чем дают
      if (w < 360 || window.innerHeight < 560) {
        enabled = false;
        petals.length = 0;
        canvas.style.display = 'none';
        return;
      }

      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;

      var boxes = textBoxes();
      var statsEl = hero.querySelector('.stats');
      var base = hero.getBoundingClientRect();
      var statsTop = statsEl
        ? statsEl.getBoundingClientRect().top - base.top
        : h - 160;
      var actionsEl = hero.querySelector('.hero__actions');
      var actionsBottom = actionsEl
        ? actionsEl.getBoundingClientRect().bottom - base.top
        : 0;

      // Ни ветка, ни колонка падающих лепестков не имеют права оказаться под
      // текстом: винные пиксели за заголовком дают около 1,3:1.
      // Не поместилось — не рисуем вовсе.
      // Заголовок перестаёт расти на 1472px, дальше правое поле только шире —
      // поэтому верхняя граница именно тут, а не на 1600
      var sizes = w >= 1500 ? [11, 9, 8, 7]
                : w >= 1280 ? [9, 8, 7, 6]
                : w >= 1100 ? [8, 7, 6, 5]
                : w >= 900  ? [7, 6, 5, 4]
                : w >= 760  ? [6, 5, 4]
                            : [5, 4, 3];

      // Ветка тянется к середине заголовка по вертикали — так она смотрится
      // частью композиции, а не висит отдельно в верхнем углу
      var titleEl = hero.querySelector('.hero__title');
      var titleBox = titleEl ? titleEl.getBoundingClientRect() : null;
      var wantCenter = titleBox
        ? titleBox.top - base.top + titleBox.height / 2
        : h * 0.35;

      var bottom = Math.round(statsTop - 16);
      enabled = false;

      // Крупный масштаб пробуем первым: берём самую большую ветку, которая
      // ещё расходится с текстом
      for (var i = 0; i < sizes.length && !enabled; i++) {
        var s = sizes[i], tw = AW * s, th = AH * s;

        // сначала позиции рядом с серединой заголовка, затем всё дальше от неё,
        // и последним — полоса между кнопками и цифрами для узкого экрана
        var ys = [];
        for (var d = 0; d <= 360; d += 40) {
          ys.push(Math.round(wantCenter - th / 2 - d));
          if (d) ys.push(Math.round(wantCenter - th / 2 + d));
        }
        ys.push(Math.round(actionsBottom + 20));

        // Ветка по замыслу уходит за край экрана. Поэтому если крупная не
        // расходится с текстом впритык, сдвигаем её правее — часть срежет
        // граница героя. Цветы остаются крупными, а заголовок свободен.
        var bleeds = [0, 0.08, 0.16, 0.24, 0.32];

        for (var k = 0; k < ys.length && !enabled; k++) {
          var y = ys[k];
          if (y < 20 || y + th > h - 10) continue;
          // Лепестки срываются с верхних 80% ветки, поэтому требовать место
          // под всю её высоту незачем — из-за этого крупный масштаб молча
          // отбраковывался и ветка всегда получалась мелкой
          if (bottom - (y + th * 0.8) < 120) continue;

          for (var q = 0; q < bleeds.length; q++) {
            var x = Math.round(w - tw + tw * bleeds[q]);
            if (w - x < tw * 0.68) continue;           // за экран уходит не больше трети
            // проверяем всю колонку целиком, а не только рамку ветки
            if (clashes(x, y, tw, bottom - y, boxes, s)) continue;
            scale = s; artX = x; artY = y; fallBottom = bottom; enabled = true;
            break;
          }
        }
      }

      canvas.style.display = enabled ? '' : 'none';
      if (!enabled) { petals.length = 0; return; }

      // видно в инспекторе, каким масштабом и где встала ветка
      canvas.dataset.scale = scale;
      canvas.dataset.x = artX;
      canvas.dataset.y = artY;

      drawTree();
      paint();
    }

    /* Дерево рисуется сразу и вне цикла анимации: в фоновой вкладке
       requestAnimationFrame заморожен, и иначе холст остался бы пустым */
    function paint() {
      ctx.clearRect(0, 0, hero.clientWidth, hero.clientHeight);
      ctx.drawImage(tree, artX, artY, AW * scale, AH * scale);
    }

    function spawn() {
      petals.push({
        // срываются с самой ветки, но только с видимой её части
        x: artX + Math.random() * (Math.min(AW * scale, hero.clientWidth - artX)),
        y: artY + Math.random() * AH * scale * 0.8,
        vy: 14 + Math.random() * 16,          // медленно: это фон, а не снегопад
        sway: 10 + Math.random() * 16,
        freq: 0.5 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        pal: PALS[Math.floor(Math.random() * PALS.length)],
        frame: Math.random() * 3
      });
    }

    var last = 0;
    function frame(now) {
      var dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;

      if (!enabled) { requestAnimationFrame(frame); return; }
      paint();

      // Кнопка в ленте останавливает и лепестки: ветка остаётся, движение — нет
      if (motionPaused) { requestAnimationFrame(frame); return; }

      // Потолок считаем от высоты колонки: на длинном пути лепесток живёт
      // втрое дольше, и фиксированные 12 превращали «иногда» в морось
      var cap = Math.max(3, Math.min(8, Math.round((fallBottom - artY) / 130)));
      if (now > nextSpawn && petals.length < cap) {
        spawn();
        nextSpawn = now + 1400 + Math.random() * 1700;
      }

      var ps = Math.max(3, scale - 2);
      for (var i = petals.length - 1; i >= 0; i--) {
        var p = petals[i];
        p.y += p.vy * dt;
        p.frame += dt * 3;

        if (p.y > fallBottom) { petals.splice(i, 1); continue; }

        // Ограничиваем нарисованную краску, а не центр спрайта: спрайт рисуется
        // левее своего центра, и без поправки лепесток залезал бы дальше, чем
        // зарезервировано в clashes()
        var x = Math.max(artX - SWAY_MAX + 1.5 * ps,
                         p.x + Math.sin(p.y / 100 * p.freq + p.phase) * p.sway);
        var fade = Math.min(1, (fallBottom - p.y) / 110); // растворяется, а не обрывается

        ctx.globalAlpha = 0.85 * fade;
        sprite(ctx, PETALS[Math.floor(p.frame) % 3],
               Math.round(x / ps), Math.round(p.y / ps), p.pal, ps);
        ctx.globalAlpha = 1;
      }

      requestAnimationFrame(frame);
    }

    layout();

    // при reduce-motion дерево остаётся, лепестки не летят
    if (!reduceMotion) requestAnimationFrame(frame);

    // ResizeObserver, а не window.resize: последний молчит при подгрузке
    // шрифта и перевёрстке блока, а от них зависит, где стоит текст
    var resizeTimer;
    function relayout() {
      // Прячем сразу, а считаем — с задержкой. Иначе те 180 мс, пока текст уже
      // перетёк, а ветка стоит по старому расчёту, она лежала бы под буквами.
      enabled = false;
      canvas.style.display = 'none';

      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        petals.length = 0;
        layout();
      }, 180);
    }
    if ('ResizeObserver' in window) {
      new ResizeObserver(relayout).observe(hero);
    } else {
      window.addEventListener('resize', relayout);
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
  })();

})();
