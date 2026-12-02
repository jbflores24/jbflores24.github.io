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
    attr('langbtn',en?'ES: switch to Spanish':'EN: cambiar a inglés');attr('burger',en?'Menu':'Menú');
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

  var bg=document.getElementById('burger'),nav=document.getElementById('nav');
  function menu(o){nav.classList.toggle('open',o);bg.setAttribute('aria-expanded',String(o))}
  if(bg){bg.onclick=function(){menu(!nav.classList.contains('open'))};
    nav.addEventListener('click',function(e){if(e.target.closest('a'))menu(false)});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);bg.focus()}})}

  var narrow=matchMedia('(max-width:820px)');
  function fold(){each('details.more',function(d){d.open=!narrow.matches})}
  fold();if(narrow.addEventListener)narrow.addEventListener('change',fold);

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
    each('.head>*,.step,.shot,.tiles li,.bio p,.facts li,.contact>*,.foot .name,.card,.path,.tl li,.case .txt,.case .gallery,.fw .txt',function(el){
      var i=Array.prototype.indexOf.call(el.parentNode.children,el);el.classList.add('rv');el.style.setProperty('--d',Math.min(i,5)*70+'ms');io.observe(el)});
    each('.code',function(c){each('.code .l',function(l,i){l.style.transitionDelay=i*45+'ms'});io.observe(c)});
  }else root.classList.remove('js');
})();
