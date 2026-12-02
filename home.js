(function(){
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function $$(q){return Array.prototype.slice.call(document.querySelectorAll(q))}

  // La hoja: arranca inclinada, se endereza y cada fila viaja con el scroll.
  var hero=document.querySelector('.hero'),sheet=document.querySelector('.sheet'),rows=$$('.row'),me=document.querySelector('.me'),tick=0;
  var wide,h;function size(){wide=rows.map(function(r){return r.scrollWidth});h=hero.offsetHeight;move()}
  function move(){tick=0;var p=Math.min(1,Math.max(0,scrollY/h));
    sheet.style.transform='rotateX('+(22*(1-Math.min(1,p*2.2))).toFixed(2)+'deg)';
    rows.forEach(function(r,i){var s=+r.dataset.speed,base=s<0?0:-(wide[i]-innerWidth)*.5;r.style.transform='translate3d('+(base+s*p*420).toFixed(1)+'px,0,0)'});
    me.style.transform='translate3d(0,'+(p*70).toFixed(1)+'px,0)'}
  if(!reduce){addEventListener('scroll',function(){if(!tick&&scrollY<h*1.2)tick=requestAnimationFrame(move)},{passive:true});addEventListener('resize',size);addEventListener('load',size);size()}

  var peek=document.getElementById('peek'),rest=peek.innerHTML;
  sheet.addEventListener('pointerover',function(e){var f=e.target.closest('.frame');if(f)peek.textContent=f.dataset.name});
  sheet.addEventListener('pointerleave',function(){peek.innerHTML=rest});

  // Docencia: el paso que cruza el centro cambia la pantalla.
  var steps=$$('.step'),screens=$$('.screen img');
  function show(n){steps.forEach(function(s,i){s.classList.toggle('on',i===n)});screens.forEach(function(s,i){s.classList.toggle('on',i===n);s.classList.toggle('past',i<n)})}
  if('IntersectionObserver' in window){var so=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)show(+e.target.dataset.step)})},{rootMargin:'-45% 0px -45% 0px'});steps.forEach(function(s){so.observe(s)})}
  show(0);

  // Fila arrastrable con inercia (el táctil usa el desplazamiento nativo).
  var strip=document.querySelector('.strip'),down=false,x0,s0,lx,lt,v=0,glide=0;
  strip.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.button)return;down=true;cancelAnimationFrame(glide);x0=lx=e.clientX;s0=strip.scrollLeft;lt=e.timeStamp;v=0;strip.setPointerCapture(e.pointerId);strip.classList.add('dragging');e.preventDefault()});
  strip.addEventListener('pointermove',function(e){if(!down)return;strip.scrollLeft=s0-(e.clientX-x0);var dt=e.timeStamp-lt;if(dt>0)v=(lx-e.clientX)/dt;lx=e.clientX;lt=e.timeStamp});
  function up(){if(!down)return;down=false;if(reduce){strip.classList.remove('dragging');return}var s=v*16;(function f(){s*=.93;strip.scrollLeft+=s;if(Math.abs(s)>.6)glide=requestAnimationFrame(f);else strip.classList.remove('dragging')})()}
  strip.addEventListener('pointerup',up);strip.addEventListener('pointercancel',up);strip.addEventListener('lostpointercapture',up);

  // «¿Qué pide tu vacante?»: enciende y reordena los proyectos que lo demuestran.
  var chips=$$('.chipf'),list=document.querySelector('.tiles'),tiles=$$('.tiles li'),out=document.getElementById('verdict'),mail=document.getElementById('matchmail'),to=mail.getAttribute('href').split('?')[0];
  tiles.forEach(function(t,i){t.dataset.order=i});
  function update(animate){
    var en=document.documentElement.lang==='en',on=chips.filter(function(c){return c.getAttribute('aria-pressed')==='true'});
    var tags=on.map(function(c){return c.dataset.tag}),names=on.map(function(c){return c.querySelector(en?'.en':'.es').textContent});
    var first=tiles.map(function(t){return t.getBoundingClientRect()});
    var scored=tiles.map(function(t){var has=t.dataset.tags.split(' ');return {t:t,n:tags.filter(function(g){return has.indexOf(g)>-1}).length}});
    var hits=scored.filter(function(s){return !tags.length||s.n});
    scored.slice().sort(function(a,b){return b.n-a.n||a.t.dataset.order-b.t.dataset.order}).forEach(function(s){s.t.classList.toggle('off',tags.length>0&&!s.n);list.appendChild(s.t)});
    if(animate&&!reduce&&list.animate)tiles.forEach(function(t,i){var l=t.getBoundingClientRect(),dx=first[i].left-l.left,dy=first[i].top-l.top;if(dx||dy)t.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'none'}],{duration:300,easing:'cubic-bezier(.77,0,.175,1)'})});
    var full=scored.filter(function(s){return tags.length&&s.n===tags.length}).length;
    if(!tags.length)out.textContent=en?'11 projects. Pick a technology to filter.':'11 proyectos. Elige una tecnología para filtrar.';
    else{var w=hits.length===1?(en?' project':' proyecto'):(en?' projects':' proyectos');
      out.textContent=(en?'I have worked with '+names.join(', ')+' in '+hits.length+w:'He trabajado con '+names.join(', ')+' en '+hits.length+w)+(tags.length>1?(en?'; '+full+(full===1?' combines everything.':' combine everything.'):'; '+full+(full===1?' lo combina todo.':' lo combinan todo.')):'.')}
    var subject=tags.length?(en?'Role: ':'Vacante: ')+names.join(', '):(en?'Role for you':'Una vacante para ti');
    var body=en?'Hi Braulio, I saw your portfolio and I want to talk about a role'+(tags.length?' that needs '+names.join(', '):'')+'.':'Hola Braulio, vi tu portafolio y quiero hablarte de una vacante'+(tags.length?' que requiere '+names.join(', '):'')+'.';
    mail.href=to+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  }
  chips.forEach(function(c){c.addEventListener('click',function(){c.setAttribute('aria-pressed',String(c.getAttribute('aria-pressed')!=='true'));update(true)})});
  document.addEventListener('langchange',function(){rest=peek.innerHTML;update(false)});
  update(false);
})();
