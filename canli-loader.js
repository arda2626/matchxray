/* Live-score enhancements load in the background; they must never block match opening. */
(() => {
  let started = false;
  const add = src => new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = resolve;
    script.onerror = () => reject(new Error('Could not load ' + src));
    document.head.appendChild(script);
  });
  async function loadLive() {
    if (started) return;
    started = true;
    try {
      if (!window.CS) await add('/canli.js?v=29');
      if (!window.SAYI) await add('/sahne.js?v=15');
    } catch (error) {
      started = false;
      console.warn('Canlı skor ek modülleri yüklenemedi; maç ekranı normal şekilde açılabilir.', error);
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadLive, { once: true });
  } else {
    setTimeout(loadLive, 0);
  }
})();