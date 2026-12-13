'use strict';

// MTT V2 — Android Startup Splash
(function () {
  const splash = document.getElementById('mttStartupSplash');
  if (!splash) return;

  if (window.Capacitor?.getPlatform?.() !== 'android') {
    splash.remove();
    return;
  }

  const image = splash.querySelector('img');
  const timeout = setTimeout(() => splash.remove(), 3500);

  image.addEventListener('error', () => {
    clearTimeout(timeout);
    splash.remove();
  }, { once: true });

  image.addEventListener('load', () => {
    splash.hidden = false;

    setTimeout(() => {
      splash.classList.add('mttSplashExit');

      setTimeout(() => {
        clearTimeout(timeout);
        splash.remove();
      }, 400);
    }, 1600);
  }, { once: true });

  image.src = image.dataset.src;
})();