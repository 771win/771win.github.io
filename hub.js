(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const root = document.documentElement;
  const link = $('#destination');
  const toggle = $('#motion');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const save = navigator.connection?.saveData === true;
  let effects, frame;
  let stopped = preference.matches || save;
  const idle = () => document.hidden;
  function sync(){
    root.toggleAttribute('data-still',stopped);
    root.toggleAttribute('data-play',!stopped);
    root.toggleAttribute('data-idle',idle());
    toggle.setAttribute('aria-label',stopped?'Retomar animação':'Pausar animação');
    toggle.title=toggle.getAttribute('aria-label');
    if(stopped||idle()){
      root.style.removeProperty('--x');root.style.removeProperty('--y');
    }
    if(!stopped && !idle() && !effects && !save && location.protocol !== 'file:' && window.WebGL2RenderingContext){
      effects=true;
      const init=()=>{
        if(stopped || idle()){effects=false;return;}
        const canvas=$('#fx');
        if(!canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'}))return;
        import('./fx3d.js?v=10').catch(()=>{canvas.hidden=true;});
      };
      if('requestIdleCallback' in window)requestIdleCallback(init,{timeout:1500});
      else setTimeout(init,650);
    }
    window.dispatchEvent(new Event('motionchange'));
  }
  toggle.hidden=false;
  toggle.onclick=()=>{stopped=!stopped;sync();};
  preference.addEventListener('change',()=>{stopped=preference.matches||save;sync();});
  document.addEventListener('visibilitychange',sync);
  try{
    const address=new URL(window.SITE_CONFIG?.affiliate);
    if(address.protocol!=='https:'||address.username||address.password)throw Error('URL');
    link.href=address.href;link.hidden=false;
  }catch{$('#unavailable').hidden=false;}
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
