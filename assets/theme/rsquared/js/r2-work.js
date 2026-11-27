/* Rsquared Construction — Our Work: project filters + photo viewer (no dependencies) */
(function () {
  'use strict';

  var grid = document.querySelector('.r2-work__grid');
  if (!grid) return;

  var items = Array.prototype.slice.call(grid.querySelectorAll('.r2-work__item'));
  var filters = document.querySelectorAll('.r2-work__filter');
  var status = document.querySelector('.r2-work__status');

  /* ---------- Filters ---------- */
  function applyFilter(cat, label) {
    var shown = 0;
    items.forEach(function (item) {
      var match = cat === 'all' || item.getAttribute('data-cat') === cat;
      item.hidden = !match;
      if (match) shown++;
    });
    grid.classList.toggle('is-filtered', cat !== 'all');
    filters.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === cat)); });
    if (status) {
      status.textContent = cat === 'all'
        ? 'Showing all ' + shown + ' projects'
        : 'Showing ' + shown + ' ' + (shown === 1 ? 'project' : 'projects') + ' in ' + label;
    }
  }
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var label = btn.childNodes[0].textContent.trim();
      applyFilter(btn.getAttribute('data-filter'), label);
    });
  });

  /* ---------- Photo viewer ---------- */
  var dialog = document.querySelector('.r2-viewer');
  if (!dialog || typeof dialog.showModal !== 'function') return; // very old browsers: cards stay static

  var img = dialog.querySelector('.r2-viewer__img');
  var title = dialog.querySelector('.r2-viewer__title');
  var ar = dialog.querySelector('.r2-viewer__ar');
  var loc = dialog.querySelector('.r2-viewer__loc');
  var counter = dialog.querySelector('.r2-viewer__count');
  var current = 0;
  var opener = null;

  function visible() { return items.filter(function (i) { return !i.hidden; }); }

  function render(item) {
    var list = visible();
    var pos = list.indexOf(item);
    var cardImg = item.querySelector('.r2-work__media img');
    var en = item.querySelector('.r2-work__title').textContent;
    img.src = cardImg.currentSrc || cardImg.src;
    img.alt = 'Project photo: ' + en;
    title.textContent = en;
    ar.textContent = item.querySelector('.r2-work__ar').textContent;
    var km = item.querySelector('.r2-work__km');
    loc.textContent = item.querySelector('.r2-work__loc').textContent.trim() +
      ' · ' + item.querySelector('.r2-work__cat').textContent +
      (km ? ' · ' + km.textContent.replace('km', ' km') : '');
    counter.textContent = (pos + 1) + ' / ' + list.length;
    current = pos;
  }

  function step(dir) {
    var list = visible();
    if (!list.length) return;
    render(list[(current + dir + list.length) % list.length]);
  }

  grid.addEventListener('click', function (e) {
    var btn = e.target.closest('.r2-work__open');
    if (!btn) return;
    opener = btn;
    render(btn.closest('.r2-work__item'));
    dialog.showModal();
    document.body.classList.add('r2-lock');
  });

  dialog.querySelector('.r2-viewer__prev').addEventListener('click', function () { step(-1); });
  dialog.querySelector('.r2-viewer__next').addEventListener('click', function () { step(1); });
  dialog.querySelector('.r2-viewer__close').addEventListener('click', function () { dialog.close(); });

  dialog.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
  });
  /* Click on the backdrop closes */
  dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', function () {
    document.body.classList.remove('r2-lock');
    if (opener) opener.focus();
  });
})();
