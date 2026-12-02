(function(){
  var root=document.documentElement;
  function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function set(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  var lang=get('lang')||((navigator.language||'es').slice(0,2)==='en'?'en':'es');
  function setLang(l){lang=l;root.setAttribute('data-lang',l);root.lang=l;set('lang',l);
    var b=document.getElementById('langbtn');if(b)b.textContent=l==='es'?'EN':'ES';
    var t=document.documentElement.getAttribute('data-t-'+l);if(t)document.title=t;
    translate(l);}
  function attr(id,v){var e=document.getElementById(id);if(e)e.setAttribute('aria-label',v)}
  function each(q,f){Array.prototype.forEach.call(document.querySelectorAll(q),f)}
  // Atributos que el CSS de idioma no alcanza: etiquetas y textos alternativos.
  function translate(l){var en=l==='en';
    attr('langbtn',en?'ES: switch to Spanish':'EN: cambiar a inglés');
    attr('themebtn',en?'Light / dark theme':'Tema claro / oscuro');
    attr('burger',en?'Menu':'Menú');
    attr('windbtn',windLabel(en));
    each('[data-label-en]',function(e){if(!e.dataset.labelEs)e.dataset.labelEs=e.getAttribute('aria-label');e.setAttribute('aria-label',en?e.dataset.labelEn:e.dataset.labelEs)});
    each('.thumbs button[data-en]',function(b){b.setAttribute('aria-label',en?b.dataset.en:b.dataset.es)});
    each('img[data-main]',function(i){var g=i.closest('[data-gallery]'),b=g&&g.querySelector('.thumbs button[aria-pressed="true"]');
      if(!i.dataset.altEs)i.dataset.altEs=i.alt;if(b)i.dataset.altEn=b.dataset.en;i.alt=en&&i.dataset.altEn?i.dataset.altEn:i.dataset.altEs});
    each('.phone',function(f){var i=f.querySelector('img'),c=f.querySelector('figcaption .en');if(!i||!c)return;if(!i.dataset.altEs)i.dataset.altEs=i.alt;i.alt=en?c.textContent:i.dataset.altEs});
  }
  var paused=get('wind')==='paused';
  function windLabel(en){return paused?(en?'Resume background animation':'Reanudar animación de fondo'):(en?'Pause background animation':'Pausar animación de fondo')}
  setLang(lang);
  var lb=document.getElementById('langbtn');if(lb)lb.onclick=function(){setLang(lang==='es'?'en':'es')};

  var th=get('theme');if(th)root.setAttribute('data-theme',th);
  var tb=document.getElementById('themebtn');
  if(tb)tb.onclick=function(){
    var dark=root.getAttribute('data-theme')==='dark'||(!root.getAttribute('data-theme')&&matchMedia('(prefers-color-scheme:dark)').matches);
    var n=dark?'light':'dark';root.setAttribute('data-theme',n);set('theme',n);};

  var bg=document.getElementById('burger'),nav=document.getElementById('nav');
  function menu(o){nav.classList.toggle('open',o);bg.setAttribute('aria-expanded',String(o))}
  if(bg){bg.onclick=function(){menu(!nav.classList.contains('open'))};
    nav.addEventListener('click',function(e){if(e.target.closest('a'))menu(false)});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);bg.focus()}})}

  // Listas de funciones: abiertas en escritorio, plegadas en pantallas angostas.
  var narrow=matchMedia('(max-width:820px)');
  function fold(){each('details.more',function(d){d.open=!narrow.matches})}
  fold();if(narrow.addEventListener)narrow.addEventListener('change',fold);

  var cp=document.getElementById('copymail');
  if(cp)cp.onclick=function(){
    var m=cp.getAttribute('data-mail');
    var ok=function(){var s=cp.querySelector('.es'),e=cp.querySelector('.en');
      var a=[s.textContent,e.textContent];s.textContent='¡Copiado!';e.textContent='Copied!';
      setTimeout(function(){s.textContent=a[0];e.textContent=a[1]},1600)};
    var fail=function(){var range=document.createRange();range.selectNodeContents(cp.previousElementSibling);var selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);};
    if(navigator.clipboard)navigator.clipboard.writeText(m).then(ok,fail);else fail();};

  // hero: viento del Istmo
  var c=document.getElementById('wind');if(!c)return;
  var x=c.getContext('2d'),W,H,L=[],reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function size(){W=c.width=c.offsetWidth;H=c.height=c.offsetHeight;L=[];
    var n=Math.max(18,Math.floor(H/16));
    for(var i=0;i<n;i++)L.push({y:Math.random()*H,x:Math.random()*W,l:60+Math.random()*180,s:.5+Math.random()*1.6,a:.08+Math.random()*.25,p:Math.random()*6})}
  var visible=true,frame=0,clock=0,last=0;
  function paint(){x.clearRect(0,0,W,H);
    L.forEach(function(o){
      x.beginPath();x.strokeStyle='rgba(255,138,61,'+o.a+')';x.lineWidth=1.2;
      x.moveTo(o.x-o.l,o.y);
      x.bezierCurveTo(o.x-o.l*.6,o.y+Math.sin(o.p+clock/1500)*10,o.x-o.l*.3,o.y-Math.sin(o.p+clock/1500)*10,o.x,o.y);x.stroke();});}
  function draw(t){frame=0;clock+=last?t-last:0;last=t;
    L.forEach(function(o){o.x+=o.s;if(o.x-o.l>W){o.x=-20;o.y=Math.random()*H}});
    paint();run()}
  // Solo anima si se ve, la pestaña está activa y nadie la pausó.
  function run(){var go=!reduce&&!paused&&visible&&!document.hidden;
    if(go){if(!frame)frame=requestAnimationFrame(draw)}else{cancelAnimationFrame(frame);frame=0;last=0}}
  size();paint();addEventListener('resize',function(){size();paint()});
  document.addEventListener('visibilitychange',run);
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){visible=e[0].isIntersecting;run()}).observe(c);
  if(!reduce){var w=document.createElement('button');w.type='button';w.id='windbtn';w.className='windbtn';
    var icon=function(){w.innerHTML=paused?'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z"/></svg>':'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h3.5v12H3zM9.500 2H13v12H9.500z"/></svg>';w.setAttribute('aria-label',windLabel(lang==='en'))};
    w.onclick=function(){paused=!paused;set('wind',paused?'paused':'on');icon();run()};
    icon();c.parentNode.appendChild(w)}
  run();
})();
