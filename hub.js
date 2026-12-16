(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const root = document.documentElement;
  const modal = $('#info');
  const link = $('#destination');
  const toggle = $('#motion');
  const gallery = $('.gallery');
  const medallion = $('.medallion');
  const scene = $('.scene');
  const status = $('.sr');
  const poster = $('#poster');
  const trail = $('.trail');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const save = navigator.connection?.saveData === true;
  const games = [
    ['Fortune Tiger','PG Soft',poster.getAttribute('src'),'fortune-tiger.webp'],
    ['Gates of Olympus 1000','Pragmatic Play','assets/img/olympus-art.jpg','gates-of-olympus-1000.png',true],
    ['Mermaid Riches','PG Soft','assets/games/mermaid-riches.webp','mermaid-riches.webp'],
    ['Wisdom of Athena','Pragmatic Play','assets/img/athena-art.jpg','wisdom-of-athena.png',true],
    ['Book of Dead','Play’n GO','assets/games/book-of-dead.png','book-of-dead.png']
  ];
  let stopped = preference.matches || save;
  let current = 0, wanted = 0, version = 0, timer, transition, hovering = false, interacted = false;
  let effects, frame, start;
  const idle = () => document.hidden || modal.open;
  const automatic = () => !stopped && !idle() && !hovering && !interacted && !gallery.matches(':focus-within');
  function schedule() {
    clearTimeout(timer);
    if (automatic()) timer = setTimeout(() => show(current+1,false),8500);
  }
  function sync() {
    root.toggleAttribute('data-still',stopped);
    root.toggleAttribute('data-play',!stopped);
    root.toggleAttribute('data-idle',idle());
    toggle.setAttribute('aria-label',stopped?'Retomar animação':'Pausar animação');
    toggle.title = toggle.getAttribute('aria-label');
    if (stopped || idle()) {
      version++;
      wanted = current;
      transition?.skipTransition();
      root.style.removeProperty('--x');
      root.style.removeProperty('--y');
    }
    if (!stopped && !idle() && !effects && !save && location.protocol !== 'file:' && window.WebGL2RenderingContext) {
      effects = true;
      const init = () => {
        if (stopped || idle()) { effects=false; return; }
        const canvas = $('#fx');
        if (!canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})) return;
        import('./fx3d.js?v=8').catch(() => { canvas.hidden = true; });
      };
      if ('requestIdleCallback' in window) requestIdleCallback(init,{timeout:1400});
      else setTimeout(init,700);
    }
    schedule();
    window.dispatchEvent(new Event('motionchange'));
  }
  toggle.hidden = false;
  toggle.onclick = () => { stopped = !stopped; interacted = false; sync(); };
  preference.addEventListener('change',() => { stopped=preference.matches || save; sync(); });
  document.addEventListener('visibilitychange',sync);
  modal.addEventListener('close',sync);
  $('#details').hidden = false;
  $('#details').onclick = () => { modal.showModal(); sync(); };
  try {
    const address = new URL(window.SITE_CONFIG?.affiliate);
    if (address.protocol !== 'https:' || address.username || address.password) throw Error('URL');
    $('#host').textContent = address.hostname;
    link.href = address.href;
    link.hidden = false;
  } catch { $('#unavailable').hidden = false; }

  const buttons = games.map(([name,provider,url,thumbnail],i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.title = name;
    button.setAttribute('aria-label','Mostrar '+name);
    button.setAttribute('aria-pressed',String(i===0));
    const img = new Image(64,52);
    img.alt = '';
    img.fetchPriority = 'low';
    img.src = 'assets/games/'+thumbnail;
    button.append(img);
    button.onclick = () => show(i);
    trail.append(button);
    return button;
  });
  $('.select').hidden = false;
  const wrap = i => (i+games.length)%games.length;
  async function show(index,manual=true) {
    if (idle()) return;
    if (manual) interacted = true;
    const id = ++version;
    clearTimeout(timer);
    transition?.skipTransition();
    const next = wanted = wrap(index);
    if (next===current) { schedule(); return; }
    const [title,studio,url,,illustrated] = games[next];
    const img = new Image();
    img.src = url;
    try { await img.decode(); }
    catch {
      if (version===id) {
        wanted=current;
        if (manual) status.textContent='Arte indisponível. Escolha outro jogo.';
        else if (automatic()) timer=setTimeout(()=>show(next+1,false),8500);
      }
      return;
    }
    const paint = () => {
      if (version!==id || idle() || (!manual && !automatic())) return;
      current=next;
      poster.src=url;
      poster.alt=title+', da '+studio+(illustrated?' (ilustração com IA)':'');
      root.dataset.game = String(next);
      $('.studio').textContent=studio;
      $('.name').textContent=title;
      $('footer span').textContent=illustrated?'Ilustração com IA':'Imagens ilustrativas';
      buttons.forEach((b,i)=> b.setAttribute('aria-pressed',String(i===next)));
      if (manual) status.textContent=(next+1)+' de '+games.length+'. '+poster.alt;
      window.dispatchEvent(new Event('changegame'));
    };
    if (id!==version) return;
    if (!stopped && typeof scene.startViewTransition==='function') {
      transition=scene.startViewTransition(paint);
      transition.ready.catch(()=>{});
      await transition.updateCallbackDone;
    } else {
      paint();
      if (!stopped) scene.animate([{opacity:.35},{opacity:1}],{duration:380});
    }
    if (version===id) { wanted=current; schedule(); }
  }
  $('.prev').onclick=()=>show(wanted-1);
  $('.next').onclick=()=>show(wanted+1);
  gallery.onkeydown=e=>{
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const index={ArrowLeft:wanted-1,ArrowRight:wanted+1,Home:0,End:games.length-1}[e.key];
    if (!Number.isInteger(index)) return;
    e.preventDefault();
    if (trail.contains(e.target)) buttons[wrap(index)].focus({preventScroll:true});
    show(index);
  };
  gallery.onpointerenter=e=>{if(e.pointerType==='mouse'){hovering=true;schedule();}};
  gallery.onpointerleave=()=>{hovering=false;schedule();};
  gallery.addEventListener('focusin',schedule);
  gallery.addEventListener('focusout',()=>queueMicrotask(schedule));
  medallion.onpointerdown=e=>{
    if (!e.isPrimary || e.button!==0) return;
    start=e;
    medallion.setPointerCapture(e.pointerId);
  };
  medallion.onpointercancel=()=>{start=null;};
  medallion.onpointerup=e=>{
    if (start?.pointerId!==e.pointerId) return;
    const dx=e.clientX-start.clientX, dy=e.clientY-start.clientY;
    start=null;
    if (Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.5) show(wanted-Math.sign(dx));
  };
  window.addEventListener('pointermove',event=>{
    if (stopped || frame || idle() || event.pointerType!=='mouse') return;
    frame = requestAnimationFrame(()=>{
      frame=0;
      if (stopped || idle()) return;
      root.style.setProperty('--x',(event.clientX/innerWidth-.5).toFixed(3));
      root.style.setProperty('--y',(event.clientY/innerHeight-.5).toFixed(3));
    });
  },{passive:true});
  sync();
})();
