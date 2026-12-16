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
  const veil = $('.veil');
  const trail = $('.trail');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const save = navigator.connection?.saveData === true;
  const games = [
    ['Fortune Tiger','PG Soft',poster.getAttribute('src'),'fortune-tiger.webp'],
    ['Gates of Olympus 1000','Pragmatic Play','assets/img/zeus-pp.jpg','gates-of-olympus-1000.png'],
    ['Mermaid Riches','PG Soft','assets/games/mermaid-riches.webp','mermaid-riches.webp'],
    ['Wisdom of Athena','Pragmatic Play','assets/img/athena-pp.jpg','wisdom-of-athena.png'],
    ['Book of Dead','Play’n GO','assets/img/rich-wilde.webp','book-of-dead.png']
  ];
  const wrap = i => (i+games.length)%games.length;
  const interval=7100;
  root.style.setProperty('--cycle',interval+'ms');
  let current=0, wanted=0, version=0, timer, effects, frame, start, curtain, resetFrame, dissolve;
  let stopped = preference.matches || save;
  const idle = () => document.hidden || modal.open;
  const automatic = () => !stopped && !idle() && !gallery.querySelector(':focus-visible');
  // Each game has its own image element. Never change an image that is on screen.
  const art=games.map(([name,provider],i)=>{
    if(!i)return poster;
    const img=new Image(1200,630);
    img.alt=name+', da '+provider;
    img.className='art';img.dataset.art=String(i);img.decoding='async';
    img.setAttribute('aria-hidden','true');
    scene.insertBefore(img,veil);
    return img;
  });
  const loading=new Map();
  function prepare(i){
    if(loading.has(i))return loading.get(i);
    const img=art[i];
    if(!img.hasAttribute('src'))img.src=games[i][2];
    const ready=img.decode().then(()=>img).catch(e=>{
      loading.delete(i);
      if(i!==current)img.removeAttribute('src');
      throw e;
    });
    loading.set(i,ready);
    return ready;
  }
  function clearCycle(){
    clearTimeout(timer);cancelAnimationFrame(resetFrame);
    root.removeAttribute('data-running');
  }
  function schedule(){
    clearCycle();
    if(!automatic())return;
    if(!save)prepare(wrap(current+1)).catch(()=>{});
    resetFrame=requestAnimationFrame(()=>{
      if(!automatic())return;
      root.setAttribute('data-running','');
      timer=setTimeout(()=>show(current+1,false),interval);
    });
  }
  function finishDissolve(){
    if(!dissolve)return;
    dissolve.effect.target.classList.remove('outgoing');
    dissolve.cancel();
    dissolve=null;
  }
  function sync(){
    root.toggleAttribute('data-still',stopped);
    root.toggleAttribute('data-play',!stopped);
    root.toggleAttribute('data-idle',idle());
    toggle.setAttribute('aria-label',stopped?'Retomar animação':'Pausar animação');
    toggle.title=toggle.getAttribute('aria-label');
    if(stopped||idle()){
      version++;wanted=current;curtain?.cancel();finishDissolve();
      root.style.removeProperty('--x');root.style.removeProperty('--y');
    }
    if(!stopped && !idle() && !effects && !save && location.protocol !== 'file:' && window.WebGL2RenderingContext){
      effects=true;
      const init=()=>{
        if(stopped || idle()){effects=false;return;}
        const canvas=$('#fx');
        if(!canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'}))return;
        import('./fx3d.js?v=9').catch(()=>{canvas.hidden=true;});
      };
      if('requestIdleCallback' in window)requestIdleCallback(init,{timeout:1500});
      else setTimeout(init,650);
    }
    schedule();
    window.dispatchEvent(new Event('motionchange'));
  }
  toggle.hidden=false;
  toggle.onclick=()=>{stopped=!stopped;sync();};
  preference.addEventListener('change',()=>{stopped=preference.matches||save;sync();});
  document.addEventListener('visibilitychange',sync);
  modal.addEventListener('close',sync);
  $('#details').hidden=false;
  $('#details').onclick=()=>{modal.showModal();sync();};
  try{
    const address=new URL(window.SITE_CONFIG?.affiliate);
    if(address.protocol!=='https:'||address.username||address.password)throw Error('URL');
    $('#host').textContent=address.hostname;
    link.href=address.href;link.hidden=false;
  }catch{$('#unavailable').hidden=false;}
  const buttons=games.map(([name,,,thumbnail],i)=>{
    const button=document.createElement('button');
    button.type='button';button.title=name;
    button.setAttribute('aria-label','Mostrar '+name);
    button.setAttribute('aria-pressed',String(i===0));
    const img=new Image(64,52);
    img.alt='';img.fetchPriority='low';img.src='assets/games/'+thumbnail;
    const progress=document.createElement('span');progress.className='duration';
    progress.setAttribute('aria-hidden','true');
    button.append(img,progress);button.onclick=()=>show(i);
    trail.append(button);
    return button;
  });
  $('.select').hidden=false;
  function mount(next,manual){
    art[current].classList.remove('current');
    art[current].setAttribute('aria-hidden','true');
    current=next;wanted=next;
    art[current].classList.add('current');
    art[current].removeAttribute('aria-hidden');
    root.dataset.game=String(current);
    $('.studio').textContent=games[current][1];
    $('.name').textContent=games[current][0];
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)));
    if(manual)status.textContent=(current+1)+' de '+games.length+'. '+art[current].alt;
    window.dispatchEvent(new Event('changegame'));
  }
  async function show(index,manual=true){
    if(idle())return;
    if(manual)status.textContent='';
    const id=++version;
    clearCycle();curtain?.cancel();finishDissolve();
    const next=wanted=wrap(index);
    if(next===current){schedule();return;}
    try{await prepare(next);}
    catch{
      if(version!==id)return;
      wanted=current;
      if(manual)status.textContent='Arte indisponível. Escolha outro jogo.';
      if(automatic())timer=setTimeout(()=>show(next+1,false),2200);
      return;
    }
    if(id!==version||idle())return;
    const smooth=!stopped && typeof veil.animate==='function';
    if(smooth){
      // The glass catches light. The art underneath switches only after decoding.
      curtain=veil.animate([{opacity:0,transform:'translateX(-88%) skew(-18deg)'},{opacity:.45,transform:'translateX(-14%) skew(-18deg)'}],
        {duration:manual?90:240,fill:'forwards',easing:'ease-in'});
      try{await curtain.finished;}catch{return;}
    }
    if(version!==id||idle())return;
    if(!manual&&!automatic()){curtain?.cancel();wanted=current;schedule();return;}
    const previous=art[current];
    mount(next,manual);
    if(smooth){
      previous.classList.add('outgoing');
      const fade=dissolve=previous.animate([{opacity:1},{opacity:0}],
        {duration:manual?155:240,easing:'ease-in-out',fill:'forwards'});
      fade.onfinish=()=>{if(dissolve===fade)finishDissolve();};
      curtain.cancel();
      curtain=veil.animate([{opacity:.45,transform:'translateX(-14%) skew(-18deg)'},{opacity:.62,transform:'translateX(0) skew(-18deg)',offset:.22},{opacity:0,transform:'translateX(89%) skew(-18deg)'}],
        {duration:manual?350:540,easing:'cubic-bezier(.26,.35,.35,1)'});
    }
    schedule();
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
