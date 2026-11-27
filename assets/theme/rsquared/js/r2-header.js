/* Rsquared Construction — Navbar & Hero behaviour (no dependencies) */
(function () {
  'use strict';

  initLoader();

  var nav = document.getElementById('r2-nav');
  if (nav) initNav(nav);

  var hero = document.querySelector('.r2-hero');
  if (hero) initHero(hero);

  /* "Years since" figures that must never go stale */
  document.querySelectorAll('[data-r2-years-since]').forEach(function (el) {
    el.textContent = new Date().getFullYear() - parseInt(el.getAttribute('data-r2-years-since'), 10);
  });

  var stats = document.querySelector('.r2-stats');
  if (stats) initStats(stats);

  /* Footer: current year + back to top */
  var year = document.querySelector('[data-r2-year]');
  if (year) year.textContent = new Date().getFullYear();
  var toTop = document.querySelector('.r2-footer__top');
  if (toTop) {
    toTop.addEventListener('click', function () {
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      var brand = document.querySelector('.r2-nav__brand');
      if (brand) brand.focus({ preventScroll: true });
    });
  }

  /* Page loader: lift once the page has loaded. The first page of a visit
     shows the brand reveal for at least MIN_FIRST ms so it never flashes. */
  function initLoader() {
    var root = document.documentElement;
    var loader = document.getElementById('r2-loader');
    if (!loader) { root.classList.remove('r2-is-loading'); return; }

    var MIN_FIRST = 1300;
    var returning = root.classList.contains('r2-return');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var finished = false;

    function finish() {
      if (finished) return;
      finished = true;
      loader.classList.add('is-done');
      root.classList.remove('r2-is-loading');
      try { sessionStorage.setItem('r2-seen', '1'); } catch (e) { /* private mode */ }
      setTimeout(function () { if (loader.parentNode) loader.parentNode.removeChild(loader); }, 1000);
    }

    function whenLoaded() {
      var elapsed = window.performance && performance.now ? performance.now() : MIN_FIRST;
      var wait = returning || reduce ? 0 : Math.max(0, MIN_FIRST - elapsed);
      setTimeout(finish, wait);
    }

    if (document.readyState === 'complete') whenLoaded();
    else window.addEventListener('load', whenLoaded);

    /* Don't let one slow asset (e.g. a large video) hold the page hostage */
    setTimeout(finish, 6000);

    /* Back/forward cache: never show a stale loader */
    window.addEventListener('pageshow', function (e) { if (e.persisted) finish(); });
  }

  function initNav(nav) {
    var toggle = nav.querySelector('.r2-nav__toggle');
    var panel = nav.querySelector('.r2-nav__panel');
    var mobile = window.matchMedia('(max-width: 991px)');

    /* Compact / solid state on scroll */
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        nav.classList.toggle('is-scrolled', window.scrollY > 24);
        ticking = false;
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* Mobile panel */
    function setOpen(open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.querySelector('.r2-visually-hidden').textContent = open ? 'Close menu' : 'Open menu';
      document.body.classList.toggle('r2-lock', open);
      if (open) {
        var first = panel.querySelector('a, button');
        if (first) first.focus();
      }
    }
    toggle.addEventListener('click', function () {
      setOpen(!nav.classList.contains('is-open'));
    });
    mobile.addEventListener
      ? mobile.addEventListener('change', function (e) { if (!e.matches) setOpen(false); })
      : mobile.addListener(function (e) { if (!e.matches) setOpen(false); });

    /* Dropdowns: click/keyboard toggles; hover is handled in CSS on desktop */
    var subs = nav.querySelectorAll('.r2-nav__item--has-sub');
    function closeAll(except) {
      subs.forEach(function (item) {
        if (item === except) return;
        item.classList.remove('is-expanded');
        item.querySelector('.r2-nav__link').setAttribute('aria-expanded', 'false');
      });
    }
    subs.forEach(function (item) {
      var btn = item.querySelector('.r2-nav__link');
      btn.addEventListener('click', function () {
        var open = !item.classList.contains('is-expanded');
        closeAll(item);
        item.classList.toggle('is-expanded', open);
        btn.setAttribute('aria-expanded', String(open));
      });
      item.addEventListener('focusout', function (e) {
        if (!mobile.matches && !item.contains(e.relatedTarget)) {
          item.classList.remove('is-expanded');
          btn.setAttribute('aria-expanded', 'false');
        }
      });
    });

    document.addEventListener('click', function (e) {
      if (!mobile.matches && !nav.contains(e.target)) closeAll();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var expanded = nav.querySelector('.r2-nav__item--has-sub.is-expanded');
      if (expanded && !mobile.matches) {
        closeAll();
        expanded.querySelector('.r2-nav__link').focus();
      } else if (nav.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  function initStats(section) {
    var nums = section.querySelectorAll('.r2-stats__num');
    var year = new Date().getFullYear();
    var fmt = function (n) { return n.toLocaleString('en-US'); };

    /* Final values are in the HTML; recompute "years" so it never goes stale */
    nums.forEach(function (el) {
      var since = el.getAttribute('data-r2-since');
      var target = since ? year - parseInt(since, 10) : parseInt(el.getAttribute('data-r2-count'), 10);
      el.setAttribute('data-r2-target', target);
      el.textContent = fmt(target);
      var item = el.closest('.r2-stats__item');
      var sr = item && item.querySelector('.r2-visually-hidden');
      if (since && sr) sr.textContent = target + '+ Years of experience';
    });

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) {
      section.classList.add('is-visible');
      return;
    }

    function countUp() {
      var duration = 1800;
      var start = null;
      function frame(t) {
        if (start === null) start = t;
        var p = Math.min(1, (t - start) / duration);
        var eased = 1 - Math.pow(1 - p, 3);
        nums.forEach(function (el) {
          var target = +el.getAttribute('data-r2-target');
          el.textContent = fmt(Math.round(target * eased));
        });
        if (p < 1) requestAnimationFrame(frame);
      }
      nums.forEach(function (el) { el.textContent = '0'; });
      requestAnimationFrame(frame);
    }

    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      section.classList.add('is-visible');
      countUp();
    }, { threshold: 0.35 });
    io.observe(section);
  }

  function initHero(hero) {
    var slides = hero.querySelectorAll('.r2-hero__slide');
    var control = hero.querySelector('.r2-hero__control');
    if (slides.length < 2 || !control) return;

    var INTERVAL = 6000;
    var label = control.querySelector('span');
    var bar = hero.querySelector('.r2-hero__progress i');
    var current = hero.querySelector('[data-r2-current]');
    var total = hero.querySelector('[data-r2-total]');
    var index = 0;
    var timer = null;
    var startedAt = 0;
    var remaining = INTERVAL;
    var userPaused = false;

    hero.style.setProperty('--r2-slide-ms', INTERVAL + 'ms');
    if (total) total.textContent = pad(slides.length);

    function pad(n) { return (n < 10 ? '0' : '') + n; }

    function restartBar() {
      if (!bar) return;
      bar.classList.remove('is-running');
      void bar.offsetWidth; // reflow so the animation restarts
      bar.classList.add('is-running');
    }

    function show(i) {
      slides[index].classList.remove('is-active');
      index = (i + slides.length) % slides.length;
      slides[index].classList.add('is-active');
      if (current) current.textContent = pad(index + 1);
      restartBar();
    }

    function schedule(ms) {
      clearTimeout(timer);
      startedAt = Date.now();
      remaining = ms;
      timer = setTimeout(function () {
        show(index + 1);
        schedule(INTERVAL);
      }, ms);
    }

    function setPaused(paused) {
      hero.classList.toggle('is-paused', paused);
      control.setAttribute('aria-pressed', String(paused));
      control.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
      if (label) label.textContent = paused ? 'Play' : 'Pause';
      if (paused) {
        clearTimeout(timer);
        remaining = Math.max(0, remaining - (Date.now() - startedAt));
      } else {
        schedule(remaining || INTERVAL);
      }
    }

    control.addEventListener('click', function () {
      userPaused = !hero.classList.contains('is-paused');
      setPaused(userPaused);
    });

    /* Don't burn cycles while the tab is hidden */
    document.addEventListener('visibilitychange', function () {
      if (userPaused) return;
      setPaused(document.hidden);
    });

    /* Reduced motion: start paused on the first slide, user can still play */
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      userPaused = true;
      setPaused(true);
    } else {
      restartBar();
      schedule(INTERVAL);
    }
  }
})();
