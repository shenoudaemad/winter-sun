/* winter-sun page: state, controls, the section drawing and the monthly chart. */
(function () {
  'use strict';

  var M = window.MS;
  var $ = function (id) { return document.getElementById(id); };

  var lang = 'ar';
  var state = { city: 'cairo', facing: 180, street: 12, wall: 18, sill: 4 };

  var I18N = {
    ar: {
      title: 'شمس الشتاء',
      lede: 'شقة في وسط البلد، والشمس اللي إنت محتاجها في الشتاء هي نفسها اللي الجدار اللي قصادك بيمنعها — وفي الصيف بيسيبه تدخل. الأداة بتحسب كام ساعة شمس فعلًا بتوصل للشباك في كل شهر.',
      winter: 'شمس الشتاء اللي بتوصل للشباك',
      summer: 'شمس الصيف اللي بتوصل للشباك',
      ofwinter: 'من اللي كان ممكن',
      ofsummer: 'من اللي كان ممكن',
      section: 'مسار الشمس والجدار اللي قصادك',
      sectioncap: 'الأفقي: اتجاه الشمس بالنسبة للشباك. الرأسي: ارتفاعها. المنطقة الغامقة تحت الخط الأحمر هي اللي الجدار بيحجبها، والخط المتقطع مسار شمس محجوب.',
      skyAxis: 'اتجاه الشمس بالنسبة للشباك',
      chart: 'ساعات الشمس في كل شهر',
      chartcap: 'العمود الفاتح = شمس كان ممكن تاخدها لو مفيش جدار. العمود الغامق = اللي بتاخده فعلًا.',
      inputs: 'الشقة',
      table: 'الأرقام',
      limits: 'الحدود الصادقة',
      limitsList: [
        'جدار واحد بس، مستقيم، وارتفاعه واحد على طول الشارع. مفيش بلكونات ولا حدايق ولا عربيات.',
        'شمس مباشرة بس — السما المضيئة والضوء اللي بينعكس من الجدار مش محسوبين.',
        'موضع الشمس بحسابات NOAA المعتادة، والخطأ أقل من عُشر درجة.',
        'الشقة مش مربوطة بحرارة فعلية: الأرقام ساعات شمس على الشباك، مش درجة حرارة الغرفة.',
        'ارتفاعات العمار ومسافات الشوارع أمثلة واقعية، مش مسح ميداني لحتة معينة.',
        'مفيش مراعاة لتضاريس ولا لغبار ولا لزجاج عاكس.'
      ],
      foot: 'مشروع مفتوح المصدر · الكود على GitHub · رخصة MIT',
      lang: 'English',
      months: ['ينا', 'فبر', 'مار', 'أبر', 'ماي', 'يون', 'يول', 'أغس', 'سبت', 'أكت', 'نوف', 'ديس'],
      facing: 'اتجاه الشباك',
      street: 'عرض الشارع',
      wall: 'ارتفاع الجدار اللي قصادك',
      m: 'م',
      hour: 'ساعة',
      compass: ['شمال', 'شمال شرق', 'شرق', 'جنوب شرق', 'جنوب', 'جنوب غرب', 'غرب', 'شمال غرب'],
      rows: {
        winter: 'متوسط شمس الشتاء (ديسمبر–فبراير)',
        summer: 'متوسط شمس الصيف (يونيو–أغسطس)',
        freew: 'نفس الشباك لو مفيش جدار في الشتاء',
        frees: 'نفس الشباك لو مفيش جدار في الصيف',
        angle: 'زاوية الجدار من الشباك',
        noonDec: 'شمس الضهر ٢١ ديسمبر',
        noonJun: 'شمس الضهر ٢١ يونيو',
        win: 'الشباك',
        blocked: 'الجدار بياكل من شمس الشتاء',
        blockedS: 'الجدار بياكل من شمس الصيف'
      },
      say: function (s) {
        return 'الجدار اللي قصادك بياكل <b><bdi dir="ltr">' + pct(1 - s.gotWinter) + '</bdi></b> من شمس الشتاء، و<b><bdi dir="ltr">' + pct(1 - s.gotSummer) + '</bdi></b> بس من شمس الصيف. زاوية الجدار من الشباك <b><bdi dir="ltr">' + s.obstruction.toFixed(0) + '°</bdi></b>، وشمس الضهر في ديسمبر <b><bdi dir="ltr">' + s.noonDec.toFixed(0) + '°</bdi></b>.';
      }
    },
    en: {
      title: 'the winter sun you lose',
      lede: 'A flat in a dense city. The winter sun you need is the sun the building across the street blocks, and the summer sun you do not need is the sun it lets through. This counts the hours of direct sun that actually reach the glass, month by month.',
      winter: 'winter sun reaching the glass',
      summer: 'summer sun reaching the glass',
      ofwinter: 'of what was possible',
      ofsummer: 'of what was possible',
      section: 'The sun path and the wall across the street',
      sectioncap: 'Across: where the sun sits relative to the window. Up: how high. The shaded band under the red line is what the wall blocks; the dashed part of a path is blocked sun.',
      skyAxis: 'direction of the sun, relative to the window',
      chart: 'Hours of sun, month by month',
      chartcap: 'Pale bar: sun you would get with no wall. Dark bar: sun you actually get.',
      inputs: 'The flat',
      table: 'The numbers',
      limits: 'Honest limits',
      limitsList: [
        'One straight wall of one height along the whole street. No balconies, trees or cars.',
        'Direct sun only: the bright sky and light bounced off the wall are not counted.',
        'Sun position uses the standard NOAA equations, accurate to better than a tenth of a degree.',
        'This is sunlight on the glass, not room temperature; no thermal model.',
        'Building heights and street widths are realistic examples, not a survey of one address.',
        'No terrain, no dust, no reflective glass.'
      ],
      foot: 'Open source · code on GitHub · MIT licence',
      lang: 'العربية',
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      facing: 'window faces',
      street: 'street width',
      wall: 'wall across the street',
      m: 'm',
      hour: 'h',
      compass: ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'],
      rows: {
        winter: 'average winter sun (Dec-Feb)',
        summer: 'average summer sun (Jun-Aug)',
        freew: 'same window with no wall, winter',
        frees: 'same window with no wall, summer',
        angle: 'wall angle seen from the window',
        noonDec: 'noon sun, 21 December',
        noonJun: 'noon sun, 21 June',
        win: 'window',
        blocked: 'the wall eats, of winter sun',
        blockedS: 'the wall eats, of summer sun'
      },
      say: function (s) {
        return 'The wall across the street eats <b><bdi dir="ltr">' + pct(1 - s.gotWinter) + '</bdi></b> of the winter sun and only <b><bdi dir="ltr">' + pct(1 - s.gotSummer) + '</bdi></b> of the summer sun. The wall sits at <b><bdi dir="ltr">' + s.obstruction.toFixed(0) + '&deg;</bdi></b> from the window; the noon December sun is <b><bdi dir="ltr">' + s.noonDec.toFixed(0) + '&deg;</bdi></b>.';
      }
    }
  };

  var CONTROLS = [
    { k: 'facing', min: 0, max: 345, step: 15, unit: 'deg' },
    { k: 'street', min: 5, max: 40, step: 1, unit: 'm' },
    { k: 'wall', min: 5, max: 60, step: 1, unit: 'm' }
  ];

  function pct(x) { return Math.round(Math.max(0, Math.min(1, x)) * 100) + '%'; }
  function fmt(x) { return (Math.round(x * 10) / 10).toString(); }

  function compassName(deg) {
    var T = I18N[lang];
    var i = Math.round(((deg % 360) + 360) % 360 / 45) % 8;
    return T.compass[i];
  }

  function noonAltitude(city, month, dom) {
    var c = M.CITIES[city], day = M.MONTH_START[month] + dom, best = -90, i, p;
    for (i = 0; i < 24 * 12; i++) {
      p = M.solarPosition(c.lat, c.lon, c.tz, day, i / 12);
      if (p.alt > best) best = p.alt;
    }
    return best;
  }

  function windowOf() {
    return { facing: state.facing, street: state.street, wall: state.wall, sill: state.sill };
  }

  function compute() {
    var s = M.summary(windowOf(), state.city);
    s.noonDec = noonAltitude(state.city, 11, 21);
    s.noonJun = noonAltitude(state.city, 5, 21);
    return s;
  }

  /* ---------- drawing ---------- */

  function setup(cv, hCss) {
    var dpr = window.devicePixelRatio || 1;
    var w = cv.clientWidth || 520;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(hCss * dpr);
    cv.style.height = hCss + 'px';
    var ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, hCss);
    return { ctx: ctx, w: w, h: hCss };
  }

  function drawSky(s) {
    var box = setup($('section'), 300);
    var ctx = box.ctx, W = box.w, H = box.h;
    var padL = 34, padR = 14, padT = 16, padB = 32;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var px = function (delta) { return padL + ((delta + 90) / 180) * plotW; };
    var py = function (alt) { return padT + plotH - (alt / 90) * plotH; };

    ctx.fillStyle = '#0f1620';
    ctx.fillRect(padL, padT, plotW, plotH);

    ctx.strokeStyle = '#1e2836';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#8fa1b6';
    ctx.font = '10px system-ui, sans-serif';
    [0, 30, 60, 90].forEach(function (a) {
      ctx.beginPath(); ctx.moveTo(padL, py(a)); ctx.lineTo(W - padR, py(a)); ctx.stroke();
      ctx.textAlign = 'end';
      ctx.fillText(a + '\u00B0', padL - 6, py(a) + 3);
    });

    var rise = state.wall - state.sill, d = state.street;
    var obsAt = function (delta) {
      if (rise <= 0) return -90;
      return Math.atan(rise * Math.cos(delta * M.RAD) / d) * M.DEG;
    };

    ctx.beginPath();
    ctx.moveTo(px(-90), py(0));
    var dd;
    for (dd = -90; dd <= 90; dd += 1) ctx.lineTo(px(dd), py(Math.max(0, obsAt(dd))));
    ctx.lineTo(px(90), py(0));
    ctx.closePath();
    ctx.fillStyle = 'rgba(226,112,95,0.14)';
    ctx.fill();

    ctx.beginPath();
    for (dd = -90; dd <= 90; dd += 1) {
      if (dd === -90) ctx.moveTo(px(dd), py(Math.max(0, obsAt(dd))));
      else ctx.lineTo(px(dd), py(Math.max(0, obsAt(dd))));
    }
    ctx.strokeStyle = '#e2705f';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.strokeStyle = '#33465c';
    ctx.setLineDash([2, 5]);
    ctx.beginPath();
    ctx.moveTo(px(0), py(0));
    ctx.lineTo(px(0), py(90));
    ctx.stroke();
    ctx.setLineDash([]);

    var c = M.CITIES[state.city];
    var T = I18N[lang];
    var paths = [
      { month: 11, dom: 21, colour: '#5fb0f0', faint: 'rgba(95,176,240,0.45)', label: T.months[11] },
      { month: 5, dom: 21, colour: '#f6c453', faint: 'rgba(246,196,83,0.45)', label: T.months[5] }
    ];
    paths.forEach(function (ray) {
      var day = M.MONTH_START[ray.month] + ray.dom;
      var prev = null, peak = null, t, p, delta;
      for (t = 0; t <= 24; t += 1 / 12) {
        p = M.solarPosition(c.lat, c.lon, c.tz, day, t);
        delta = ((p.az - state.facing + 180) % 360 + 360) % 360 - 180;
        if (p.alt <= 0 || Math.abs(delta) >= 90) { prev = null; continue; }
        if (prev) {
          var visible = p.alt > obsAt(delta);
          ctx.beginPath();
          ctx.moveTo(px(prev.delta), py(prev.alt));
          ctx.lineTo(px(delta), py(p.alt));
          ctx.strokeStyle = visible ? ray.colour : ray.faint;
          ctx.lineWidth = visible ? 2.4 : 1.5;
          ctx.setLineDash(visible ? [] : [4, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        if (!peak || p.alt > peak.alt) peak = { delta: delta, alt: p.alt };
        prev = { delta: delta, alt: p.alt };
      }
      if (peak) {
        var seen = peak.alt > obsAt(peak.delta);
        ctx.fillStyle = seen ? ray.colour : ray.faint;
        ctx.font = '600 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(ray.label + ' \u00B7 ' + peak.alt.toFixed(0) + '\u00B0',
          Math.max(padL + 34, Math.min(peak.delta === 0 ? px(0) : px(peak.delta), W - padR - 34)),
          seen ? Math.max(py(peak.alt) - 8, 12) : Math.min(py(peak.alt) + 15, padT + plotH - 4));
      }
    });

    ctx.fillStyle = '#8fa1b6';
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(T.skyAxis, padL + plotW / 2, H - 10);
  }

  function drawChart(s) {
    var box = setup($('chart'), 300);
    var ctx = box.ctx, W = box.w, H = box.h;
    var padL = 30, padR = 12, padT = 14, padB = 30;
    var maxV = 0, i;
    for (i = 0; i < 12; i++) maxV = Math.max(maxV, s.monthlyOpen[i], s.monthly[i]);
    maxV = Math.max(1, Math.ceil(maxV));

    var plotW = W - padL - padR, plotH = H - padT - padB;
    var slot = plotW / 12;
    var barW = Math.min(14, slot * 0.34);

    // winter band
    ctx.fillStyle = 'rgba(226,112,95,0.07)';
    ctx.fillRect(padL + 11 * slot, padT, slot, plotH);
    ctx.fillRect(padL, padT, 2 * slot, plotH);

    // gridlines
    ctx.strokeStyle = '#1e2836';
    ctx.lineWidth = 1;
    for (i = 0; i <= 4; i++) {
      var y = padT + plotH - (i / 4) * plotH;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
      ctx.fillStyle = '#8fa1b6';
      ctx.font = '10px system-ui, sans-serif';
      ctx.textAlign = 'end';
      ctx.fillText(String(Math.round(maxV * i / 4)), padL - 6, y + 3);
    }

    for (i = 0; i < 12; i++) {
      var cx = padL + slot * i + slot / 2;
      var hOpen = (s.monthlyOpen[i] / maxV) * plotH;
      var hGot = (s.monthly[i] / maxV) * plotH;
      ctx.fillStyle = '#2b3a4a';
      ctx.fillRect(cx - barW - 2, padT + plotH - hOpen, barW, hOpen);
      ctx.fillStyle = '#f6c453';
      ctx.fillRect(cx + 2, padT + plotH - hGot, barW, hGot);
      ctx.fillStyle = '#8fa1b6';
      ctx.font = '10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(I18N[lang].months[i], cx, H - 10);
    }
  }

  /* ---------- page ---------- */

  function buildPresets() {
    var host = $('presets');
    host.innerHTML = '';
    Object.keys(M.PRESETS).forEach(function (key) {
      var pr = M.PRESETS[key];
      var b = document.createElement('button');
      b.textContent = pr[lang];
      b.setAttribute('data-key', key);
      b.addEventListener('click', function () {
        state.facing = pr.w.facing;
        state.street = pr.w.street;
        state.wall = pr.w.wall;
        state.sill = pr.w.sill;
        syncInputs();
        markPreset(key);
        render();
      });
      host.appendChild(b);
    });
    markPreset('downtown');
  }

  function markPreset(key) {
    Array.prototype.forEach.call($('presets').children, function (b) {
      b.classList.toggle('on', b.getAttribute('data-key') === key);
    });
  }

  function buildCities() {
    var host = $('cities');
    host.innerHTML = '';
    Object.keys(M.CITIES).forEach(function (key) {
      var b = document.createElement('button');
      b.textContent = M.CITIES[key][lang];
      b.setAttribute('data-key', key);
      b.addEventListener('click', function () {
        state.city = key;
        Array.prototype.forEach.call(host.children, function (x) {
          x.classList.toggle('on', x.getAttribute('data-key') === key);
        });
        render();
      });
      host.appendChild(b);
    });
    Array.prototype.forEach.call(host.children, function (x) {
      x.classList.toggle('on', x.getAttribute('data-key') === state.city);
    });
  }

  function buildControls() {
    var host = $('controls');
    host.innerHTML = '';
    CONTROLS.forEach(function (c) {
      var wrap = document.createElement('div');
      wrap.className = 'ctl';
      var id = 'c-' + c.k;
      wrap.innerHTML = '<label for="' + id + '"><span id="l-' + c.k + '"></span><b id="v-' + c.k + '"></b></label>' +
        '<input type="range" id="' + id + '" min="' + c.min + '" max="' + c.max + '" step="' + c.step + '">';
      host.appendChild(wrap);
      var input = wrap.querySelector('input');
      input.value = state[c.k];
      input.addEventListener('input', function () {
        state[c.k] = parseFloat(input.value);
        markPreset(null);
        render();
      });
    });
  }

  function syncInputs() {
    CONTROLS.forEach(function (c) {
      var el = $('c-' + c.k);
      if (el && String(el.value) !== String(state[c.k])) el.value = state[c.k];
    });
  }

  function showValues() {
    var T = I18N[lang];
    var facingTxt = state.facing + '\u00B0 · ' + compassName(state.facing);
    var streetTxt = state.street + ' ' + T.m;
    var wallTxt = state.wall + ' ' + T.m;
    $('l-facing').textContent = T.facing;
    $('v-facing').textContent = facingTxt;
    $('l-street').textContent = T.street;
    $('v-street').textContent = streetTxt;
    $('l-wall').textContent = T.wall;
    $('v-wall').textContent = wallTxt;
  }

  function render() {
    var T = I18N[lang];
    var s = compute();

    $('v-winter').textContent = pct(s.gotWinter);
    $('v-summer').textContent = pct(s.gotSummer);
    $('verdict').innerHTML = T.say(s);

    showValues();
    drawSky(s);
    drawChart(s);

    var rows = [
      [T.rows.winter, fmt(s.winter) + ' ' + T.hour],
      [T.rows.summer, fmt(s.summer) + ' ' + T.hour],
      [T.rows.freew, fmt(s.freeWinter) + ' ' + T.hour],
      [T.rows.frees, fmt(s.freeSummer) + ' ' + T.hour],
      [T.rows.blocked, pct(1 - s.gotWinter)],
      [T.rows.blockedS, pct(1 - s.gotSummer)],
      [T.rows.angle, s.obstruction.toFixed(1) + '\u00B0'],
      [T.rows.noonDec, s.noonDec.toFixed(1) + '\u00B0'],
      [T.rows.noonJun, s.noonJun.toFixed(1) + '\u00B0']
    ];
    var tb = $('tbody');
    tb.innerHTML = '';
    rows.forEach(function (r) {
      var tr = document.createElement('tr');
      var td1 = document.createElement('td');
      td1.textContent = r[0];
      var td2 = document.createElement('td');
      td2.className = 'n';
      td2.textContent = r[1];
      tr.appendChild(td1); tr.appendChild(td2);
      tb.appendChild(tr);
    });
  }

  function applyLang() {
    var T = I18N[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $('lang').textContent = T.lang;
    $('t-title').textContent = T.title;
    $('t-lede').textContent = T.lede;
    $('t-winter').textContent = T.winter;
    $('t-summer').textContent = T.summer;
    $('t-ofwinter').textContent = T.ofwinter;
    $('t-ofsummer').textContent = T.ofsummer;
    $('t-section').textContent = T.section;
    $('t-sectioncap').textContent = T.sectioncap;
    $('t-chart').textContent = T.chart;
    $('t-chartcap').textContent = T.chartcap;
    $('t-inputs').textContent = T.inputs;
    $('t-table').textContent = T.table;
    $('t-limits').textContent = T.limits;
    var ul = $('limits-list');
    ul.innerHTML = '';
    T.limitsList.forEach(function (t) {
      var li = document.createElement('li');
      li.textContent = t;
      ul.appendChild(li);
    });
    $('t-foot').innerHTML = T.foot.replace('GitHub', '<a href="https://github.com/shenoudaemad/winter-sun">GitHub</a>');
    buildPresets();
    buildCities();
    buildControls();
    render();
  }

  $('lang').addEventListener('click', function () {
    lang = lang === 'ar' ? 'en' : 'ar';
    applyLang();
  });

  var q = (location.search.match(/[?&]lang=(ar|en)/) || [])[1];
  if (q) lang = q;

  applyLang();
})();
