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
      scene = import('./fx3d.js?v=7').catch(() => null);
    }
    window.dispatchEvent(new Event('motionchange'));
  }
  toggle.hidden = false;
  toggle.addEventListener('click', () => { stopped = !stopped; syncMotion(); });
  preference.addEventListener('change', () => {stopped = preference.matches; syncMotion();});
  const feature = document.querySelector('.feature');
  const art = feature.querySelector('.poster');
  const label = feature.querySelector('.game-label');
  const previews = [...document.querySelectorAll('.game img')];
  const games = [
    ['Fortune Tiger',art.getAttribute('src'),'#ff912a','#ff395d','PG Soft'],
    ['Sweet Bonanza','assets/games/sweet-bonanza.png','#ff54bb','#661aff','Pragmatic Play'],
    ['Mermaid Riches','assets/games/mermaid-riches.webp','#45faff','#014ed7','PG Soft'],
    ['Book of Dead','assets/games/book-of-dead.png','#ffd863','#ec4709','Play’n GO'],
    ['Gates of Olympus 1000','assets/games/gates-of-olympus-1000.png','#83bfff','#663cff','Pragmatic Play']
  ];
  let index = 0, timer, ticket = 0;
  const save = navigator.connection?.saveData;
  function advance() {
    if(document.hidden || stopped || save) return;
    const key = ++ticket;
    const next = (index+1)%games.length;
    const [title,url,light,tint,provider] = games[next];
    const asset = new Image();
    asset.src = url;
    asset.decode().then(() => {
      if(key!==ticket || stopped || document.hidden) return;
      index=next;
      art.src=url;
      art.alt=title+', da '+provider;
      label.textContent=title;
      feature.dataset.game=String(next);
      previews[0].src=games[(index+games.length-1)%games.length][1];
      previews[1].src=games[(index+1)%games.length][1];
      root.style.setProperty('--light',light);
      root.style.setProperty('--tint',tint);
      feature.classList.toggle('odd',index%2===1);
      window.dispatchEvent(new Event('changegame'));
    }).catch(()=>{});
  }
  function cycle(){
    clearInterval(timer); ticket++;
    if(!stopped && !document.hidden && !save) timer=setInterval(advance,5600);
  }
  window.addEventListener('motionchange',cycle);
  document.addEventListener('visibilitychange',cycle);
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
