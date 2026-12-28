/* Load live match canvas code only when a visitor opens a match. */
(() => {
  let pending;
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
    if (!pending) pending = add('/canli.js?v=27').then(() => add('/sahne.js?v=14'));
    return pending;
  }
  function replay(el, id) {
    if (el && el.isConnected) { el.click(); return; }
    const found = [...document.querySelectorAll('[data-m]')].find(node => node.getAttribute('data-m') === id);
    if (found) found.click();
  }
  document.addEventListener('click', event => {
    const el = event.target && event.target.closest('[data-m]');
    if (!el || (window.CS && window.SAHNE)) return;
    const id = el.getAttribute('data-m');
    event.preventDefault();
    event.stopImmediatePropagation();
    ensureLive().then(() => replay(el, id)).catch(() => replay(el, id));
  }, true);
  if (window.MX && window.MX.view() === 'mac') ensureLive();
})();
