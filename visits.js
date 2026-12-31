// Counts visits for the family's guest tracker. It sends the page, the invitation code in the link (if any) and a random number for this browser. No names, and nothing typed into the form.
(function () {
  if (/bot|crawl|spider|facebookexternalhit|preview|headless/i.test(navigator.userAgent) || navigator.webdriver) return;
  var page = document.body.dataset.page;
  var code = (new URLSearchParams(location.search).get('i') || '').toLowerCase();
  function id(store, key) {
    try {
      var v = window[store].getItem(key);
      if (!v) { v = Math.random().toString(36).slice(2, 12); window[store].setItem(key, v); }
      return v;
    } catch (e) { return ''; }
  }
  var sent = {};
  function count(name) {
    if (sent[name]) return;
    sent[name] = true;
    try { if (sessionStorage.getItem('seen-' + name)) return; sessionStorage.setItem('seen-' + name, '1'); } catch (e) {}
    navigator.sendBeacon('/visit', JSON.stringify({ page: name, code: code, visitor: id('localStorage', 'visitor'), visit: id('sessionStorage', 'visit') }));
  }
  // Wait until someone is really looking, so link previews are not counted.
  function start() {
    if (document.visibilityState !== 'visible') { document.addEventListener('visibilitychange', start, { once: true }); return; }
    setTimeout(function () { count(page); }, 1500);
    var form = document.getElementById('count-me-in');
    if (form && 'IntersectionObserver' in window) new IntersectionObserver(function (list) { if (list.some(function (e) { return e.isIntersecting; })) setTimeout(function () { count('form'); }, 1500); }).observe(form);
  }
  start();
})();
