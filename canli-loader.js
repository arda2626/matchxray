/* Lazy-load live match screen; failed loads must fall back to the normal match opener. */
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
    if (window.CS && window.SAHNE) return Promise.resolve();
    if (!pending) {
      pending = add('/canli.js?v=27')
        .then(() => add('/sahne.js?v=14'))
        .then(() => {
          if (!window.CS || !window.SAHNE) throw new Error('Live modules did not initialize');
        })
        .catch(error => { pending = null; throw error; });
    }
    return pending;
  }
  function replay(el, id) {
    let target = el && el.isConnected ? el :
      [...document.querySelectorAll('[data-m]')].find(node => node.getAttribute('data-m') === id);
    if (target) { bypass = target; target.click(); }
  }
  document.addEventListener('click', event => {
    const el = event.target && event.target.closest('[data-m]');
    if (!el) return;
    if (bypass === el) { bypass = null; return; }
    if (window.CS && window.SAHNE) return;
    const id = el.getAttribute('data-m');
    event.preventDefault();
    event.stopImmediatePropagation();
    ensureLive().then(() => replay(el, id)).catch(() => replay(el, id));
  }, true);
  if (window.MX && window.MX.view() === 'mac') ensureLive().catch(() => {});
})();