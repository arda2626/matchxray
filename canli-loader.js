/* Load live modules after the app and its API configuration are ready. */
(() => {
  let pending = null, bypass = null;
  const add = src => new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.async = false;
    script.onload = resolve;
    script.onerror = () => reject(new Error('Could not load ' + src));
    document.head.appendChild(script);
  });
  function ensureLive() {
    if (window.CS) return Promise.resolve();
    if (!pending) {
      pending = add('/canli.js?v=28')
        .then(() => {
          if (!window.CS) throw new Error('Live module did not initialize');
          return add('/sahne.js?v=15');
        })
        .catch(error => { pending = null; throw error; });
    }
    return pending;
  }
  function replay(el, id) {
    const target = el && el.isConnected ? el :
      [...document.querySelectorAll('[data-m]')].find(node => node.getAttribute('data-m') === id);
    if (target) { bypass = target; target.click(); }
  }
  document.addEventListener('click', event => {
    const el = event.target && event.target.closest('[data-m]');
    if (!el) return;
    if (bypass === el) { bypass = null; return; }
    if (window.CS) return;
    const id = el.getAttribute('data-m');
    event.preventDefault();
    event.stopImmediatePropagation();
    ensureLive().then(() => replay(el, id)).catch(() => replay(el, id));
  }, true);
  if (window.MX && window.MX.view() === 'mac') ensureLive().catch(() => {});
})();