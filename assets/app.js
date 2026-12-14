// Si Hubieras Estado Allí — JS propio, sin dependencias
// v2: escenas inmersivas, parallax ratón+scroll, partículas por episodio,
// cursor personalizado, barra de progreso, puntos laterales, buscador.
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;

  /* Año en el pie */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* Barra de progreso */
  var bar = document.getElementById('progress-bar');
  function progress() {
    if (!bar) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
  }

  /* Parallax de scroll: fondos y años gigantes */
  var parallaxEls = Array.prototype.slice.call(document.querySelectorAll('[data-parallax], .hero-media'));
  var driftEls = Array.prototype.slice.call(document.querySelectorAll('[data-drift]'));
  var mouseX = 0, mouseY = 0, ticking = false;

  function frame() {
    ticking = false;
    progress();
    if (reduce) return;
    var vh = window.innerHeight;
    parallaxEls.forEach(function (el) {
      var r = el.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var p = (r.top + r.height / 2 - vh / 2) / vh; // -1..1 aprox
      el.style.transform = 'translate3d(' + (mouseX * -14) + 'px,' +
        (p * -56 + mouseY * -10) + 'px,0)';
    });
    driftEls.forEach(function (el) {
      var r = el.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var p = (r.top + r.height / 2 - vh / 2) / vh;
      el.style.transform = 'translate3d(' + (mouseX * 26) + 'px,' + (p * 70) + 'px,0)';
    });
  }
  function requestFrame() {
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  }
  window.addEventListener('scroll', requestFrame, { passive: true });
  window.addEventListener('resize', requestFrame);
  frame();

  /* Parallax con ratón + cursor personalizado */
  if (finePointer && !reduce) {
    var dot = document.querySelector('.cursor-dot');
    var ring = document.querySelector('.cursor-ring');
    var rx = -100, ry = -100, tx = -100, ty = -100;
    document.body.classList.add('has-cursor');
    window.addEventListener('mousemove', function (e) {
      tx = e.clientX; ty = e.clientY;
      mouseX = e.clientX / window.innerWidth - 0.5;
      mouseY = e.clientY / window.innerHeight - 0.5;
      if (dot) dot.style.transform = 'translate(' + (tx - 3) + 'px,' + (ty - 3) + 'px)';
      requestFrame();
    }, { passive: true });
    (function cursorLoop() {
      rx += (tx - rx) * 0.16; ry += (ty - ry) * 0.16;
      if (ring) ring.style.transform = 'translate(' + (rx - ring.offsetWidth / 2) + 'px,' +
        (ry - ring.offsetHeight / 2) + 'px)';
      requestAnimationFrame(cursorLoop);
    })();
    document.querySelectorAll('a, button, input, .card, .cat-card').forEach(function (el) {
      el.addEventListener('mouseenter', function () { document.body.classList.add('cursor-hover'); });
      el.addEventListener('mouseleave', function () { document.body.classList.remove('cursor-hover'); });
    });
  }

  /* Partículas por episodio (canvas, solo cuando la escena se ve) */
  var KINDS = {
    embers:   { n: 70, color: '232,179,75',  vy: [-0.9, -0.35], vx: [0.05, 0.35],  r: [0.8, 2.6], glow: true },
    snow:     { n: 110, color: '225,238,250', vy: [0.25, 0.8],  vx: [-0.25, 0.25], r: [0.8, 2.4] },
    blizzard: { n: 150, color: '240,246,252', vy: [0.5, 1.6],   vx: [1.2, 3.0],    r: [0.7, 2.2] },
    dust:     { n: 80, color: '182,227,107', vy: [-0.18, 0.18], vx: [-0.3, 0.3],   r: [0.7, 2.0], glow: true }
  };
  function initParticles(canvas) {
    var cfg = KINDS[canvas.dataset.particles];
    if (!cfg || reduce) return;
    var ctx = canvas.getContext('2d');
    var w = 0, h = 0, parts = [], running = false, raf = null;
    function resize() {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
    }
    function spawn(anywhere) {
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : (cfg.vy[1] < 0 ? h + 6 : -6),
        vx: cfg.vx[0] + Math.random() * (cfg.vx[1] - cfg.vx[0]),
        vy: cfg.vy[0] + Math.random() * (cfg.vy[1] - cfg.vy[0]),
        r: cfg.r[0] + Math.random() * (cfg.r[1] - cfg.r[0]),
        a: 0.25 + Math.random() * 0.65,
        ph: Math.random() * Math.PI * 2
      };
    }
    function reset() {
      resize();
      parts = [];
      var count = Math.round(cfg.n * Math.min(1, w / 1100 + 0.35));
      for (var i = 0; i < count; i++) parts.push(spawn(true));
    }
    function step(t) {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.x += p.vx + Math.sin(t / 900 + p.ph) * 0.35;
        p.y += p.vy;
        if (p.y < -8 || p.y > h + 8 || p.x < -8 || p.x > w + 8) parts[i] = p = spawn(false);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + cfg.color + ',' + (p.a * (0.7 + 0.3 * Math.sin(t / 500 + p.ph))) + ')';
        if (cfg.glow) { ctx.shadowBlur = 10; ctx.shadowColor = 'rgba(' + cfg.color + ',.9)'; }
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      raf = requestAnimationFrame(step);
    }
    reset();
    window.addEventListener('resize', reset);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting && !running) { running = true; raf = requestAnimationFrame(step); }
          else if (!e.isIntersecting && running) { running = false; cancelAnimationFrame(raf); }
        });
      }, { threshold: 0.05 }).observe(canvas);
    } else { running = true; raf = requestAnimationFrame(step); }
  }
  document.querySelectorAll('canvas.particles').forEach(initParticles);

  /* Brasas CSS del hero antiguo (fichas) */
  var embers = document.querySelector('.embers');
  if (embers && !reduce) {
    for (var i = 0; i < 26; i++) {
      var s = document.createElement('i');
      s.style.left = Math.random() * 100 + '%';
      var size = 2 + Math.random() * 4;
      s.style.width = s.style.height = size + 'px';
      s.style.animationDuration = 7 + Math.random() * 9 + 's';
      s.style.animationDelay = -Math.random() * 12 + 's';
      embers.appendChild(s);
    }
  }

  /* Aparición al hacer scroll */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* Puntos laterales: escena activa */
  var dots = Array.prototype.slice.call(document.querySelectorAll('[data-dot]'));
  if (dots.length && 'IntersectionObserver' in window) {
    var sceneIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        dots.forEach(function (d) {
          d.classList.toggle('active', d.dataset.dot === e.target.id);
        });
      });
    }, { threshold: 0.55 });
    document.querySelectorAll('[data-scene]').forEach(function (el) { sceneIO.observe(el); });
  }

  /* Buscador + filtro por categoría (escenas de episodio y tarjetas) */
  var input = document.getElementById('buscador');
  var items = Array.prototype.slice.call(
    document.querySelectorAll('.ep-scene[data-cat], #episodios .card[data-cat]'));
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var empty = document.getElementById('sin-resultados');
  if (!items.length) return;
  var activeCat = 'todos';

  function normalize(t) {
    return (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  function apply() {
    var q = normalize(input ? input.value.trim() : '');
    var visible = 0;
    items.forEach(function (item) {
      var okCat = activeCat === 'todos' || (item.dataset.cat || '').split(' ').indexOf(activeCat) !== -1;
      var okText = !q || normalize((item.dataset.search || '') + ' ' + item.textContent).indexOf(q) !== -1;
      var show = okCat && okText;
      item.classList.toggle('hide', !show);
      if (show) {
        visible++;
        item.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
      }
    });
    if (empty) empty.style.display = visible ? 'none' : 'block';
    requestFrame();
  }
  if (input) input.addEventListener('input', apply);
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      chips.forEach(function (c) { c.classList.remove('active'); });
      chip.classList.add('active');
      activeCat = chip.dataset.cat;
      apply();
    });
  });

  /* Tarjetas de categoría: filtran y bajan al primer episodio visible */
  document.querySelectorAll('[data-goto-cat]').forEach(function (el) {
    el.addEventListener('click', function () {
      var cat = el.dataset.gotoCat;
      var chip = chips.filter(function (c) { return c.dataset.cat === cat; })[0];
      if (chip) chip.click();
      var target = items.filter(function (i) { return !i.classList.contains('hide'); })[0] ||
                   document.getElementById('explorar');
      if (target) target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
  });
})();
