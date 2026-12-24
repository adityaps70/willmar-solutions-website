
(function(){
  var COMBINED = false;
  var CONTACT_EMAIL = "services@willmarsolutions.com"; // enquiry form hands off to this inbox via the visitor's email app
  var header = document.getElementById('header');
  var drawer = document.getElementById('drawer');
  var svcLi = document.querySelector('.has-menu');
  var svcBtn = document.getElementById('svc-toggle');

  // header state
  function updateHeader(){
    var hero = document.getElementById('hero');
    var dark = false;
    if (hero && !hero.closest('.page[hidden]')){ dark = window.scrollY < hero.offsetHeight - 70; }
    header.classList.toggle('on-dark', dark);
    header.classList.toggle('scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', updateHeader, {passive:true});

  // services dropdown
  if (svcBtn && svcLi){
    svcBtn.addEventListener('click', function(ev){ ev.stopPropagation(); var open = svcLi.getAttribute('aria-expanded') === 'true'; svcLi.setAttribute('aria-expanded', open ? 'false' : 'true'); });
    document.addEventListener('click', function(){ svcLi.setAttribute('aria-expanded','false'); });
  }
  document.addEventListener('keydown', function(ev){ if (ev.key === 'Escape'){ if (svcLi) svcLi.setAttribute('aria-expanded','false'); closeDrawer(); } });

  // mobile drawer
  function closeDrawer(){ drawer.classList.remove('open'); drawer.setAttribute('aria-hidden','true'); document.body.style.overflow=''; }
  document.getElementById('burger').addEventListener('click', function(){ drawer.classList.add('open'); drawer.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden'; });
  document.getElementById('drawer-close').addEventListener('click', closeDrawer);
  drawer.addEventListener('click', function(ev){ if (ev.target.closest('a')) closeDrawer(); });

  // services rail
  document.querySelectorAll('.carousel').forEach(function(c){
    var rail = c.querySelector('.rail'); var head = c.parentElement.querySelector('.arrows'); if(!rail||!head) return;
    var step = function(){ var first = rail.firstElementChild; return first ? first.getBoundingClientRect().width + 18 : 300; };
    head.querySelector('.prev').addEventListener('click', function(){ rail.scrollBy({left:-step(), behavior:'smooth'}); });
    head.querySelector('.next').addEventListener('click', function(){ rail.scrollBy({left: step(), behavior:'smooth'}); });
  });

  // reveal: only elements below the fold start hidden; everything at rest is visible
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function(entries){ entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.remove('pre'); io.unobserve(en.target); } }); }, {rootMargin:'0px 0px -8% 0px'}) : null;
  function armReveal(scope){
    if(!io) return;
    scope.querySelectorAll('.rv').forEach(function(el){
      el.classList.remove('pre');
      if (el.getBoundingClientRect().top > window.innerHeight){ el.classList.add('pre'); io.observe(el); }
    });
  }

  // count-up stats (35+, 1,000+, 6 …); non-numeric labels stay as written
  var cio = ('IntersectionObserver' in window) ? new IntersectionObserver(function(entries){ entries.forEach(function(en){ if(!en.isIntersecting) return; cio.unobserve(en.target); var el=en.target, raw=el.dataset.count||'', m=/^([\d,]+)(.*)$/.exec(raw); if(!m) return; var target=parseInt(m[1].replace(/,/g,''),10), suffix=m[2], t0=null; if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; function step(ts){ if(!t0) t0=ts; var p=Math.min(1,(ts-t0)/1400); var v=Math.round(target*(1-Math.pow(1-p,3))); el.textContent=v.toLocaleString('en-US')+suffix; if(p<1) requestAnimationFrame(step); } el.textContent='0'+suffix; requestAnimationFrame(step); }); }, {threshold:.6}) : null;
  function armCounters(scope){ if(!cio) return; scope.querySelectorAll('[data-count]').forEach(function(el){ cio.observe(el); }); }

  // contact form
  function initForm(scope){
    var form = scope.querySelector('#enquiry'); if(!form) return;
    var sel = form.querySelector('#f-service');
    var q = COMBINED ? (location.hash.split('?')[1] || '') : location.search.slice(1);
    var m = /(?:^|&)service=([^&]+)/.exec(q);
    if (m && sel){ var v = decodeURIComponent(m[1]); if ([].some.call(sel.options, function(o){return o.value===v;})) sel.value = v; }
    var msg = form.querySelector('#form-msg');
    form.addEventListener('submit', function(ev){
      ev.preventDefault();
      var val = function(id){ var el = form.querySelector(id); return el ? el.value.trim() : ''; };
      var name = val('#f-name'), email = val('#f-email');
      if(!(name && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))){ msg.textContent = 'Please add your name and a valid email address so we can reply.'; msg.classList.remove('ok'); msg.classList.add('show'); return; }
      var svc = sel && sel.value ? sel.options[sel.selectedIndex].text : '';
      var d = val('#f-date');
      if (d){ var p = d.split('-'); if (p.length === 3) d = p[2] + '/' + p[1] + '/' + p[0]; }
      var rows = [['Name', name], ['Company', val('#f-company')], ['Email', email], ['Telephone / WhatsApp', val('#f-phone')], ['Service required', svc], ['Vessel / Location', val('#f-vessel')], ['Required date', d]];
      var body = 'Dear Willmar Solutions,\n\nPlease find my enquiry below.\n\n';
      rows.forEach(function(r){ if (r[1]) body += r[0] + ': ' + r[1] + '\n'; });
      var note = val('#f-message'); if (note) body += '\nMessage:\n' + note + '\n';
      body += '\n(Attach any documents or photographs to this email.)\n\nRegards,\n' + name;
      var subject = 'Enquiry' + (svc ? ' — ' + svc : '') + ' — ' + name;
      window.location.href = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      msg.innerHTML = '<strong>Your email app should now open with the enquiry ready to send.</strong> If it doesn\'t, email <a href="mailto:' + CONTACT_EMAIL + '">' + CONTACT_EMAIL + '</a> directly.';
      msg.classList.add('show','ok');
    });
  }

  // hero: word-by-word reveal, cursor + scroll parallax, magnetic button
  function initHero(scope){
    var hero = scope.querySelector('.hero2'); if(!hero || hero.dataset.ready) return; hero.dataset.ready = '1';
    var rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    [].forEach.call([], function(el){
      var base = parseInt(el.dataset.delay||'0',10), idx = 0;
      function walk(node){
        [].slice.call(node.childNodes).forEach(function(n){
          if (n.nodeType === 3){
            var frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach(function(part){
              if (!part) return;
              if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
              var w = document.createElement('span'); w.className = 'w'; var i = document.createElement('span'); i.textContent = part; i.style.animationDelay = ((base + idx++) * 55) + 'ms'; w.appendChild(i); frag.appendChild(w);
            });
            node.replaceChild(frag, n);
          } else if (n.nodeType === 1) walk(n);
        });
      }
      if (!rm) walk(el); el.classList.add('is-words');
    });
    var vis = hero.querySelector('#hero-visual'); if(!vis || rm) return;
    var mx = 0, my = 0, tx = 0, ty = 0, sy = 0, raf = null;
    function tick(){ tx += (mx - tx) * .08; ty += (my - ty) * .08; vis.style.setProperty('--mx', tx.toFixed(3)); vis.style.setProperty('--my', ty.toFixed(3)); vis.style.setProperty('--sy', sy.toFixed(1)); raf = (Math.abs(mx-tx) > .001 || Math.abs(my-ty) > .001) ? requestAnimationFrame(tick) : null; }
    function kick(){ if(!raf) raf = requestAnimationFrame(tick); }
    hero.addEventListener('mousemove', function(ev){ var r = hero.getBoundingClientRect(); mx = (ev.clientX - r.left) / r.width - .5; my = (ev.clientY - r.top) / r.height - .5; kick(); });
    hero.addEventListener('mouseleave', function(){ mx = 0; my = 0; kick(); });
    window.addEventListener('scroll', function(){ sy = Math.min(window.scrollY, 900); vis.style.setProperty('--sy', sy.toFixed(1)); }, {passive:true});
    hero.querySelectorAll('.magnetic').forEach(function(btn){
      btn.addEventListener('mousemove', function(ev){ var r = btn.getBoundingClientRect(); var dx = ev.clientX - (r.left + r.width/2), dy = ev.clientY - (r.top + r.height/2); btn.style.transform = 'translate(' + (dx*.18).toFixed(1) + 'px,' + (dy*.28).toFixed(1) + 'px)'; });
      btn.addEventListener('mouseleave', function(){ btn.style.transform = ''; });
    });
  }

  // combined-file router
  function route(){
    if(!COMBINED){ updateHeader(); armReveal(document); armCounters(document); initForm(document); initHero(document); return; }
    var h = location.hash.replace(/^#\/?/, '').split('?')[0] || 'home';
    var pages = document.querySelectorAll('.page'); var found = null;
    pages.forEach(function(p){ var on = p.dataset.page === h; p.hidden = !on; if(on) found = p; });
    var anchor = null;
    if(!found){ pages.forEach(function(p){ p.hidden = p.dataset.page !== 'home'; if(p.dataset.page==='home') found=p; }); anchor = document.getElementById(h); }
    document.title = (found.dataset.title ? found.dataset.title + ' — ' : '') + 'Willmar Solutions';
    document.querySelectorAll('.nav a[data-page]').forEach(function(a){ a.classList.toggle('active', a.dataset.page === h); });
    closeDrawer(); if (svcLi) svcLi.setAttribute('aria-expanded','false');
    if (anchor){ anchor.scrollIntoView({behavior:'smooth',block:'start'}); } else { window.scrollTo(0,0); }
    updateHeader(); armReveal(found); armCounters(found); initForm(found); initHero(found);
  }
  // rev2: back-to-top button and the Services jump bar
  var toTop = document.getElementById('to-top');
  if (toTop){
    window.addEventListener('scroll', function(){ toTop.classList.toggle('show', window.scrollY > 700); }, {passive:true});
    toTop.addEventListener('click', function(ev){ ev.preventDefault(); window.scrollTo({top:0, behavior:'smooth'}); });
  }
  var jump = document.getElementById('jump');
  if (jump && 'IntersectionObserver' in window){
    var links = {}, current = null;
    jump.querySelectorAll('a').forEach(function(a){ links[a.getAttribute('href').slice(1)] = a; });
    var mark = function(id){
      if (id === current) return; current = id;
      Object.keys(links).forEach(function(k){ links[k].classList.toggle('on', k === id); });
      var a = links[id], box = jump.querySelector('.jump-links');
      if (a && box) box.scrollTo({left: a.offsetLeft - box.offsetLeft - 16, behavior:'smooth'});
    };
    var jio = new IntersectionObserver(function(entries){ entries.forEach(function(en){ if (en.isIntersecting) mark(en.target.id); }); }, {rootMargin:'-30% 0px -60% 0px'});
    Object.keys(links).forEach(function(id){ var el = document.getElementById(id); if (el) jio.observe(el); });
  }
  // hero clip: respect reduced-motion, and never let a blocked autoplay leave a blank frame (the poster stays)
  var hv = document.querySelector('.frame-video');
  if (hv){
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches){ hv.removeAttribute('autoplay'); hv.pause(); }
    else { var pr = hv.play && hv.play(); if (pr && pr.catch) pr.catch(function(){}); }
  }


  // hero slideshow (two photographs, cross-fade with drift)
  (function(){
    var hero=document.querySelector('.hero3'); if(!hero) return;
    var slides=hero.querySelectorAll('.slide'), tabs=hero.querySelectorAll('.hero3-tabs button'), bar=hero.querySelector('.hero3-tabs');
    var ms=7000, i=0, timer=null, rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    hero.style.setProperty('--slide-ms', ms+'ms');
    function show(n){ i=(n+slides.length)%slides.length;
      slides.forEach(function(s,k){ s.classList.toggle('is-on',k===i); });
      tabs.forEach(function(t,k){ var on=k===i; t.classList.remove('on'); void t.offsetWidth; if(on) t.classList.add('on'); t.setAttribute('aria-selected',on?'true':'false'); }); }
    function start(){ stop(); if(!rm) timer=setInterval(function(){ show(i+1); }, ms); }
    function stop(){ if(timer) clearInterval(timer); timer=null; }
    tabs.forEach(function(t,k){ t.addEventListener('click',function(){ show(k); start(); }); });
    document.addEventListener('visibilitychange',function(){ document.hidden?stop():start(); });
    start();
  })();

  // keep the back-to-top button off the enquiry button on phones
  (function(){
    var tt=document.getElementById('to-top'), sb=document.querySelector('#enquiry button[type=submit]');
    if(!tt||!sb||!('IntersectionObserver' in window)) return;
    new IntersectionObserver(function(es){ es.forEach(function(e){ tt.classList.toggle('hide-near', e.isIntersecting); }); }).observe(sb);
  })();

  // load Home service-card photos only as they approach the screen
  (function(){
    var g=document.querySelector('.svc-grid.lazy-bg'); if(!g) return;
    if(!('IntersectionObserver' in window)){ g.classList.remove('lazy-bg'); return; }
    var o=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ g.classList.remove('lazy-bg'); o.disconnect(); } }); },{rootMargin:'600px 0px'}); o.observe(g);
  })();

  // motion pass: word-rise headings, image wipes, hero parallax, reading progress
  (function(){
    var rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches; if(rm||!('IntersectionObserver' in window)) return;
    // split section headings into words
    document.querySelectorAll('main .h2, .page-hero h1, .svc-group-head .h3, .pta-head .h3').forEach(function(h){
      if(h.closest('.hero3')||h.dataset.split) return; h.dataset.split='1';
      var n=0; (function walk(node){ [].slice.call(node.childNodes).forEach(function(c){
        if(c.nodeType===3){ var frag=document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(function(t){ if(!t) return; if(/^\s+$/.test(t)){ frag.appendChild(document.createTextNode(t)); return; } var w=document.createElement('span'); w.className='w'; var i=document.createElement('i'); i.style.setProperty('--wi',n++); i.textContent=t; w.appendChild(i); frag.appendChild(w); }); c.parentNode.replaceChild(frag,c); }
        else if(c.nodeType===1) walk(c); }); })(h);
      h.classList.add('split-words');
      if(h.getBoundingClientRect().top>innerHeight*0.9) h.classList.add('pre');
    });
    // image wipes
    document.querySelectorAll('.page-hero-img, .exp-img, .svc-row-img, .risk-media').forEach(function(el){ el.classList.add('wipe'); if(el.getBoundingClientRect().top>innerHeight*0.92) el.classList.add('pre'); });
    var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.remove('pre'); io.unobserve(e.target); } }); },{rootMargin:'0px 0px -12% 0px'});
    document.querySelectorAll('.split-words.pre, .wipe.pre').forEach(function(el){ io.observe(el); });
    // more things rise in
    document.querySelectorAll('.prose > p, .facts .fact, .pta-stat, .pta-hero, .team-intro, .network, .contact-side .card, .form').forEach(function(el,k){ if(el.classList.contains('rv')) return; if(el.getBoundingClientRect().top>innerHeight){ el.classList.add('rv','pre'); el.style.setProperty('--i',k%4); io.observe(el); } });
    // hero parallax
    var slides=document.querySelector('.hero3 .slides'), inner=document.querySelector('.hero3-inner');
    var bar=document.createElement('div'); bar.className='read-progress'; document.body.appendChild(bar);
    var tick=false;
    function onScroll(){ if(tick) return; tick=true; requestAnimationFrame(function(){ var y=scrollY;
      if(slides && y<innerHeight*1.2){ slides.style.transform='translate3d(0,'+(y*0.25).toFixed(1)+'px,0)'; if(inner && innerWidth>900) inner.style.opacity=Math.max(0,1-y/(innerHeight*0.85)).toFixed(3); }
      var max=document.documentElement.scrollHeight-innerHeight; bar.style.setProperty('--p',max>0?(y/max).toFixed(4):0); tick=false; }); }
    window.addEventListener('scroll',onScroll,{passive:true}); onScroll();
  })();

  window.addEventListener('hashchange', route);
  route();
})();
