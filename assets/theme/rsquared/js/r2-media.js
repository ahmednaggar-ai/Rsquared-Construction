/* Rsquared Construction — News & Media: click-to-load YouTube players.
   Nothing is requested from YouTube's player until the visitor presses play. */
(function () {
  'use strict';

  document.querySelectorAll('.r2-vid__player[data-yt]').forEach(function (box) {
    var btn = box.querySelector('.r2-vid__play');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var id = box.getAttribute('data-yt');
      var iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0&modestbranding=1';
      iframe.title = box.getAttribute('data-title') || 'YouTube video';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      box.innerHTML = '';
      box.appendChild(iframe);
      box.classList.add('is-playing');
      iframe.focus();
    });
  });

  /* Only one video plays at a time: pause the site reel when a YouTube video starts, and vice versa is left to the user. */
  var reel = document.querySelector('.r2-reel video');
  if (reel) {
    document.addEventListener('click', function (e) {
      if (e.target.closest('.r2-vid__play') && !reel.paused) reel.pause();
    });
  }
})();
