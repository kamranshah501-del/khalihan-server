// khalihan.app — language switch (हिंदी / मराठी / English).
// Runs in <head> so the page never flashes in the wrong language. The choice
// is remembered in this browser only; nothing is sent anywhere.
(function () {
  var KEY = 'kh_lang';
  var ok = { hi: 1, mr: 1, en: 1 };
  var root = document.documentElement;

  function saved() {
    try { var v = localStorage.getItem(KEY); return ok[v] ? v : null; } catch (e) { return null; }
  }
  function guess() {
    var list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ''];
    for (var i = 0; i < list.length; i++) {
      var c = String(list[i] || '').toLowerCase().slice(0, 2);
      if (c === 'mr' || c === 'hi') return c;
      if (c === 'en') return /-in$/i.test(list[i]) ? 'hi' : 'en';
    }
    return 'hi';
  }
  function set(l, keep) {
    if (!ok[l]) return;
    root.setAttribute('data-l', l);
    root.setAttribute('lang', l);
    var t = root.getAttribute('data-title-' + l);
    if (t) document.title = t;
    var bs = document.querySelectorAll('.langs button');
    for (var i = 0; i < bs.length; i++) bs[i].setAttribute('aria-pressed', bs[i].getAttribute('data-set') === l ? 'true' : 'false');
    if (keep) { try { localStorage.setItem(KEY, l); } catch (e) { /* private window: fine */ } }
  }

  set(saved() || guess(), false);
  document.addEventListener('DOMContentLoaded', function () {
    set(root.getAttribute('data-l'), false);
    var bs = document.querySelectorAll('.langs button');
    for (var i = 0; i < bs.length; i++) {
      bs[i].addEventListener('click', function () { set(this.getAttribute('data-set'), true); });
    }
  });
})();
