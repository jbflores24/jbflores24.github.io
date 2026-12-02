(function(){
  var root=document.documentElement;
  function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function set(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  function each(q,f){Array.prototype.forEach.call(document.querySelectorAll(q),f)}
  function attr(id,v){var e=document.getElementById(id);if(e)e.setAttribute('aria-label',v)}
  var lang=get('lang')||((navigator.language||'es').slice(0,2)==='en'?'en':'es');
  function setLang(l){lang=l;root.setAttribute('data-lang',l);root.lang=l;set('lang',l);
    var en=l==='en',b=document.getElementById('langbtn');if(b)b.textContent=en?'ES':'EN';
    var t=root.getAttribute('data-t-'+l);if(t)document.title=t;
    attr('themebtn',en?'Dark theme':'Tema oscuro');attr('langbtn',en?'ES: switch to Spanish':'EN: cambiar a inglés');attr('burger',en?'Menu':'Menú');
    each('[data-label-en]',function(e){if(!e.dataset.labelEs)e.dataset.labelEs=e.getAttribute('aria-label');e.setAttribute('aria-label',en?e.dataset.labelEn:e.dataset.labelEs)});
    each('img[data-alt-en]',function(i){if(!i.dataset.altEs)i.dataset.altEs=i.alt;i.alt=en?i.dataset.altEn:i.dataset.altEs});
    each('.thumbs button[data-en]',function(b){b.setAttribute('aria-label',en?b.dataset.en:b.dataset.es)});
    each('img[data-main]',function(i){var g=i.closest('[data-gallery]'),b=g&&g.querySelector('.thumbs button[aria-pressed="true"]');
      if(!i.dataset.altEs)i.dataset.altEs=i.alt;if(b)i.dataset.altEn=b.dataset.en;i.alt=en&&i.dataset.altEn?i.dataset.altEn:i.dataset.altEs});
    each('.phone',function(f){var i=f.querySelector('img'),c=f.querySelector('figcaption .en');if(!i||!c)return;if(!i.dataset.altEs)i.dataset.altEs=i.alt;i.alt=en?c.textContent:i.dataset.altEs});
    document.dispatchEvent(new CustomEvent('langchange'));
  }
  setLang(lang);
  var lb=document.getElementById('langbtn');if(lb)lb.onclick=function(){setLang(lang==='es'?'en':'es')};

  var tb=document.getElementById('themebtn'),meta=document.querySelector('meta[name="theme-color"]'),system=matchMedia('(prefers-color-scheme:dark)');
  function paint(t){root.setAttribute('data-theme',t);if(tb)tb.setAttribute('aria-pressed',String(t==='dark'));if(meta)meta.content=t==='dark'?'#101838':'#0a2590'}
  paint(root.getAttribute('data-theme')||(system.matches?'dark':'blue'));
  if(system.addEventListener)system.addEventListener('change',function(){if(!get('theme'))paint(system.matches?'dark':'blue')});
  if(tb)tb.addEventListener('click',function(e){
    var t=root.getAttribute('data-theme')==='dark'?'blue':'dark';set('theme',t);
    // El barrido circular nace en el botón; con teclado o movimiento reducido el cambio es inmediato.
    if(!document.startViewTransition||!e.detail||matchMedia('(prefers-reduced-motion:reduce)').matches){paint(t);return}
    var r=tb.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,R=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
    document.startViewTransition(function(){paint(t)}).ready.then(function(){
      root.animate({clipPath:['circle(0 at '+x+'px '+y+'px)','circle('+R+'px at '+x+'px '+y+'px)']},{duration:520,easing:'cubic-bezier(.77,0,.175,1)',pseudoElement:'::view-transition-new(root)'})},function(){})});

  var bg=document.getElementById('burger'),nav=document.getElementById('nav');
  function menu(o){nav.classList.toggle('open',o);bg.setAttribute('aria-expanded',String(o))}
  if(bg){bg.onclick=function(){menu(!nav.classList.contains('open'))};
    nav.addEventListener('click',function(e){if(e.target.closest('a'))menu(false)});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);bg.focus()}})}


  function copy(text,btn){var es=btn.querySelector('.es'),en=btn.querySelector('.en'),a=[es.textContent,en.textContent];
    function done(x,y){es.textContent=x;en.textContent=y;setTimeout(function(){es.textContent=a[0];en.textContent=a[1]},1600)}
    function fail(){done(text,text)}
    if(navigator.clipboard)navigator.clipboard.writeText(text).then(function(){done('Copiado','Copied')},fail);else fail()}
  each('[data-copy]',function(b){b.addEventListener('click',function(){copy(b.dataset.copy,b)})});
  var cp=document.getElementById('copymail');if(cp)cp.onclick=function(){copy(cp.dataset.mail,cp)};

  // Entradas: cada pieza llega en orden de lectura, una sola vez.
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
    root.classList.add('js');
    // Lo que ya está a la vista al cargar no se esconde: solo entra lo que llega con el scroll.
    function reveal(q,cls){each(q,function(el){if(el.getBoundingClientRect().top<innerHeight)return;
      var i=Array.prototype.indexOf.call(el.parentNode.children,el);el.classList.add(cls);if(cls==='rv')el.style.setProperty('--d',Math.min(i,3)*60+'ms');io.observe(el)})}
    reveal('.head>*,.band>h2,.copytxt h3,.copytxt p,.career li,.flow li,.duo>*,.wall li,.case h2,.fw h2,.about h2,.foot .name,.contact>img','rv');
    reveal('.pshot,.shot,.gallery .browser,.phone','wipe');
    each('.code',function(c){each('.code .l',function(l,i){l.style.transitionDelay=i*45+'ms'});io.observe(c)});
  }else root.classList.remove('js');
})();
