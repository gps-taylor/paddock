/* Paddock page-transition loader — paper screen, 48px mark, amber index sweeping the bezel.
   Engineering notes:
   - Mounted on <html>, not <body>, so app-runtime body swaps can never tear it out.
   - The sweep rotates an HTML wrapper (compositor-accelerated), not an SVG group
     (main-thread animated) — stays smooth even while the page hydrates underneath.
   - Rotation is phase-locked to the wall clock, so navigations continue the sweep
     from exactly where it was.
   - scrollbar-gutter is stabilized so the mark never shifts when content loads. */
(function () {
  if (window.__pdkLoader) return; window.__pdkLoader = true;
  var d = document, hidden = false, PERIOD = 1500;

  function sync(o) {
    var g = o.querySelector('.pdk-sweep');
    if (g) g.style.animationDelay = '-' + (Date.now() % PERIOD) + 'ms';
  }

  function make() {
    var o = d.createElement('div');
    o.id = 'pdk-loader';
    o.innerHTML =
      '<style>' +
      'html{scrollbar-gutter:stable}' +
      '#pdk-loader{position:fixed;inset:0;z-index:99999;background:#FAFAF8;display:flex;align-items:center;justify-content:center;opacity:1;transition:opacity .45s cubic-bezier(.22,1,.36,1);pointer-events:none}' +
      '#pdk-loader.hide{opacity:0}' +
      '#pdk-loader .pdk-mark{position:relative;width:48px;height:48px}' +
      '#pdk-loader .pdk-mark svg{position:absolute;inset:0;width:100%;height:100%;display:block}' +
      '#pdk-loader .pdk-sweep{position:absolute;inset:0;will-change:transform;animation:pdkSweep 1.5s linear infinite}' +
      '@keyframes pdkSweep{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}' +
      '</style>' +
      '<div class="pdk-mark" aria-label="Loading">' +
      '<svg viewBox="0 0 96 96">' +
      '<circle cx="48" cy="48" r="39" fill="none" stroke="#0D0F11" stroke-width="8" stroke-dasharray="1.3 2.784" transform="rotate(-90 48 48)"></circle>' +
      '<polygon points="48,30.2 58.4,42.7 37.6,42.7" fill="#0F3D2E"></polygon>' +
      '<circle cx="48" cy="52" r="14.7" fill="#0F3D2E"></circle>' +
      '</svg>' +
      '<div class="pdk-sweep"><svg viewBox="0 0 96 96"><rect x="46.6" y="1" width="2.8" height="14" fill="#C98A2B"></rect></svg></div>' +
      '</div>';
    sync(o);
    return o;
  }

  var ov = make();
  d.documentElement.appendChild(ov); /* <html> exists as soon as this script runs */

  var t0 = Date.now();
  function hide() {
    if (hidden) return; hidden = true;
    var wait = Math.max(0, 700 - (Date.now() - t0));
    setTimeout(function () {
      ov.classList.add('hide');
      setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 500);
    }, wait);
  }
  if (d.readyState === 'complete') hide(); else window.addEventListener('load', hide);
  setTimeout(hide, 2600); /* never trap the user behind slow imagery */

  /* outbound: fade the screen back in, then navigate */
  d.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || a.target === '_blank') return;
    var href = a.getAttribute('href') || '';
    if (href.charAt(0) === '#' || href.indexOf('.dc.html') === -1) return;
    e.preventDefault();
    hidden = true; /* stop any pending auto-hide from fighting the fade-in */
    if (!ov.parentNode) { ov.classList.add('hide'); sync(ov); d.documentElement.appendChild(ov); }
    else ov.classList.add('hide');
    void ov.offsetWidth;
    ov.classList.remove('hide');
    setTimeout(function () { window.location.href = href; }, 430);
  }, true);
})();
