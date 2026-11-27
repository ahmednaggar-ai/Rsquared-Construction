/* Rsquared Construction — Navbar & Hero behaviour (no dependencies) */
(function () {
  'use strict';

  var nav = document.getElementById('r2-nav');
  if (nav) initNav(nav);

  var hero = document.querySelector('.r2-hero');
  if (hero) initHero(hero);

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

  function initHero(hero) {
    var video = hero.querySelector('video');
    var control = hero.querySelector('.r2-hero__control');
    if (!video || !control) return;
    var label = control.querySelector('span');

    function sync() {
      var paused = video.paused;
      hero.classList.toggle('is-paused', paused);
      control.setAttribute('aria-pressed', String(paused));
      if (label) label.textContent = paused ? 'Play video' : 'Pause video';
      control.setAttribute('aria-label', paused ? 'Play background video' : 'Pause background video');
    }

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduce.matches) {
      video.removeAttribute('autoplay');
      video.pause();
    } else {
      var p = video.play();
      if (p && p.catch) p.catch(function () { /* autoplay blocked: poster stays */ });
    }

    video.addEventListener('play', sync);
    video.addEventListener('pause', sync);
    control.addEventListener('click', function () {
      if (video.paused) video.play(); else video.pause();
    });
    sync();
  }
})();
