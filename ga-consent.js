/* MatchXray analytics consent. GA4 is not loaded until the visitor explicitly accepts. */
(() => {
  const ID = 'G-0Z2TB1X210';
  const KEY = 'mx-ga-consent-v1';
  const read = () => { try { return localStorage.getItem(KEY); } catch (_) { return null; } };
  const write = value => { try { localStorage.setItem(KEY, value); } catch (_) {} };
  let panel;
  function loadAnalytics() {
    if (window.__mxGaLoaded) return;
    window.__mxGaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', ID, { anonymize_ip: true });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(script);
  }
  function clearAnalyticsCookies() {\n    document.cookie.split(';').forEach(part => {\n      const name = part.split('=')[0].trim();\n      if (name === '_ga' || name.indexOf('_ga_') === 0) {\n        document.cookie = name + '=; Max-Age=0; path=/; SameSite=Lax';\n      }\n    });\n  }\n  function close() {
    if (panel) panel.remove();
    panel = null;
  }
  function openSettings() {
    close();
    panel = document.createElement('aside');
    panel.className = 'mx-consent' + (document.getElementById('nav') ? ' mx-consent--app' : '');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Çerez tercihleri');
    panel.setAttribute('aria-live', 'polite');
    panel.innerHTML = '<p class="mx-consent__copy">MatchXray, ziyaret istatistiklerini ölçmek için Google Analytics kullanır. Yalnızca kabul edersen analiz kodu yüklenir. <a href="/gizlilik/">Gizlilik ayrıntıları</a></p><div class="mx-consent__actions"><button type="button" data-choice="accept">Kabul et</button><button type="button" data-choice="reject">Reddet</button></div>';
    panel.addEventListener('click', event => {
      const choice = event.target && event.target.getAttribute('data-choice');
      if (choice === 'accept') { write('accepted'); loadAnalytics(); close(); }
      if (choice === 'reject') { if (window.gtag) window.gtag('consent', 'update', { analytics_storage: 'denied' }); clearAnalyticsCookies(); write('rejected'); close(); }
    });
    document.body.appendChild(panel);
  }
  window.mxCookieSettings = openSettings;
  document.addEventListener('click', event => {
    if (event.target && event.target.closest('[data-mx-cookie-settings]')) openSettings();
  });
  const preference = read();
  if (preference === 'accepted') loadAnalytics();
  else if (preference !== 'rejected') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', openSettings, { once: true });
    else openSettings();
  }
})();
