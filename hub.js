(() => {
  'use strict';
  const link = document.getElementById('destination');
  const host = document.getElementById('host');
  const address = window.SITE_CONFIG?.affiliate;
  if (address) {
    link.href = address;
    host.textContent = new URL(address).hostname;
  } else {
    link.hidden = true;
    host.textContent = 'Link indisponível';
  }

  const root = document.documentElement;
  const toggle = document.getElementById('motion');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let stopped = preference.matches;
  let frame = 0;
  let scene;
  function syncMotion() {
    root.toggleAttribute('data-still',stopped);
    root.toggleAttribute('data-play',!stopped);
    toggle.setAttribute('aria-label', stopped ? 'Retomar animação' : 'Pausar animação');
    if (!stopped && !scene && !navigator.connection?.saveData) {
      scene = import('./fx3d.js?v=4').catch(() => null);
    }
    window.dispatchEvent(new Event('motionchange'));
  }
  toggle.hidden = false;
  toggle.addEventListener('click', () => { stopped = !stopped; syncMotion(); });
  preference.addEventListener('change', () => {stopped = preference.matches; syncMotion();});
  syncMotion();
  window.addEventListener('pointermove',event=>{
    if(stopped || frame || event.pointerType!=='mouse') return;
    frame = requestAnimationFrame(()=>{
      frame=0;
      if(stopped) return;
      root.style.setProperty('--dx',(event.clientX/innerWidth-.5).toFixed(3));
      root.style.setProperty('--dy',(event.clientY/innerHeight-.5).toFixed(3));
    });
  },{passive:true});
})();
