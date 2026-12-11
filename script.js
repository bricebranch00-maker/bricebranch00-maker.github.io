(function(){
  var d=document,root=d.documentElement;root.classList.add('js');
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px',threshold:.12}):null;
  d.querySelectorAll('.reveal,.kb-tile,.season-media').forEach(function(el){if(io&&!reduce){io.observe(el);}else{el.classList.add('in');}});
  // featured rail buttons
  var rail=d.getElementById('finds');
  d.querySelectorAll('[data-rail]').forEach(function(b){b.addEventListener('click',function(){if(!rail)return;var c=rail.querySelector('.find');var w=c?c.getBoundingClientRect().width+24:300;rail.scrollBy({left:(b.getAttribute('data-rail')==='next'?1:-1)*w*2,behavior:reduce?'auto':'smooth'});});});
  // reels: play only while visible, never when reduced motion is on
  var vids=d.querySelectorAll('.reel-video');
  if(!reduce&&'IntersectionObserver' in window){
    var vo=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting){v.removeAttribute('controls');v.preload='auto';var p=v.play();if(p&&p.catch)p.catch(function(){v.setAttribute('controls','');});}else{v.pause();}});},{threshold:.35});
    vids.forEach(function(v){vo.observe(v);});
  }
  // nav: show where you are
  var links={};d.querySelectorAll('.nav a[href^="/#"]').forEach(function(a){links[a.getAttribute('href').slice(2)]=a;});
  if('IntersectionObserver' in window){var so=new IntersectionObserver(function(es){es.forEach(function(e){var a=links[e.target.id];if(!a)return;if(e.isIntersecting){Object.keys(links).forEach(function(k){links[k].classList.remove('is-active');links[k].removeAttribute('aria-current');});a.classList.add('is-active');a.setAttribute('aria-current','true');}});},{rootMargin:'-45% 0px -50% 0px'});
  Object.keys(links).forEach(function(id){var s=d.getElementById(id);if(s)so.observe(s);});}
})();
