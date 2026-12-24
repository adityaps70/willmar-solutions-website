/* Willmar Solutions */
(function(){
  'use strict';
  var EMAIL='services@willmarsolutions.com', WA='6596468406';
  var $=function(s,r){ return (r||document).querySelector(s); }, $$=function(s,r){ return [].slice.call((r||document).querySelectorAll(s)); };
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches, hasIO='IntersectionObserver' in window;

  /* ---------- header, compass, contact dock ---------- */
  var header=$('#header'), hero=$('#hero'), tt=$('#to-top'), dock=$('#dock'), footer=$('.footer'), slides=$('.hero3 .slides'), sea=$('#sea'), inner=$('.hero3-inner'), ticking=false;
  function onScroll(){
    ticking=false;
    var y=scrollY, max=document.documentElement.scrollHeight-innerHeight, p=max>0?Math.min(1,y/max):0;
    header.classList.toggle('on-dark', !!hero && y<hero.offsetHeight-70);
    header.classList.toggle('scrolled', y>24);
    if(tt){ tt.classList.toggle('show', y>700); tt.style.setProperty('--p',p.toFixed(4)); }
    if(dock){ var past=y>(hero?hero.offsetHeight*.75:400), end=footer && footer.getBoundingClientRect().top<innerHeight-40; dock.classList.toggle('show', past&&!end); }
    if(!still && inner && y<innerHeight*1.2){
      var t='translate3d(0,'+(y*.22).toFixed(1)+'px,0)'; if(slides) slides.style.transform=t; if(sea) sea.style.transform=t;
      inner.style.opacity=innerWidth>900?Math.max(0,1-y/(innerHeight*.85)).toFixed(3):'';
    }
  }
  function req(){ if(!ticking){ ticking=true; requestAnimationFrame(onScroll); } }
  addEventListener('scroll',req,{passive:true}); addEventListener('resize',req); onScroll();
  if(tt) tt.addEventListener('click',function(e){ e.preventDefault(); scrollTo({top:0,behavior:still?'auto':'smooth'}); });

  /* ---------- phone menu ---------- */
  var drawer=$('#drawer'), burger=$('#burger');
  function menu(open){ drawer.classList.toggle('open',open); drawer.setAttribute('aria-hidden',open?'false':'true'); burger.setAttribute('aria-expanded',open?'true':'false'); document.body.style.overflow=open?'hidden':''; (open?$('#drawer-close'):burger).focus({preventScroll:true}); }
  burger.setAttribute('aria-expanded','false');
  burger.addEventListener('click',function(){ menu(true); });
  $('#drawer-close').addEventListener('click',function(){ menu(false); });
  drawer.addEventListener('click',function(e){ if(e.target.closest('a')){ drawer.classList.remove('open'); document.body.style.overflow=''; } });
  addEventListener('keydown',function(e){ if(e.key==='Escape'&&drawer.classList.contains('open')) menu(false); });

  /* ---------- things arrive as they are reached ---------- */
  if(hasIO && !still){
    var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.remove('pre'); io.unobserve(e.target); } }); },{rootMargin:'0px 0px -8% 0px'});
    $$('.rv,.wipe,.crew-list li,.step').forEach(function(el){ if(el.getBoundingClientRect().top>innerHeight*.95){ el.classList.add('pre'); io.observe(el); } });
    var cio=new IntersectionObserver(function(es){ es.forEach(function(e){ if(!e.isIntersecting) return; cio.unobserve(e.target);
      var el=e.target, m=/^([\d,]+)(.*)$/.exec(el.dataset.count||''); if(!m) return; var n=+m[1].replace(/,/g,''), t0=0;
      (function step(ts){ if(!t0) t0=ts||performance.now(); var q=Math.min(1,((ts||t0)-t0)/1000); el.textContent=q<1?Math.round(n*(1-Math.pow(1-q,3))).toLocaleString('en-US')+m[2]:el.dataset.count; if(q<1) requestAnimationFrame(step); })(); }); },{threshold:.6});
    $$('[data-count]').forEach(function(el){ cio.observe(el); });
  }

  /* ---------- hero: two ships on a moving sea ---------- */
  (function(){
    var h=$('.hero3'); if(!h) return;
    var pics=$$('.slide',h), tabs=$$('.hero3-tabs button',h), MS=8000, i=0, timer=null, changed=-1e9, prev=0;
    h.style.setProperty('--slide-ms',MS+'ms');
    function show(n){ n=(n+pics.length)%pics.length; prev=i; i=n; changed=performance.now();
      pics.forEach(function(s,k){ s.classList.toggle('is-on',k===i); });
      tabs.forEach(function(t,k){ t.classList.remove('on'); void t.offsetWidth; t.classList.toggle('on',k===i); t.setAttribute('aria-selected',k===i?'true':'false'); }); }
    function stop(){ clearInterval(timer); timer=null; } function start(){ stop(); if(!still) timer=setInterval(function(){ show(i+1); },MS); }
    tabs.forEach(function(t,k){ t.addEventListener('click',function(){ if(k!==i) show(k); start(); }); });
    document.addEventListener('visibilitychange',function(){ document.hidden?stop():start(); }); start();

    var cv=$('#sea'); if(!cv||still||(navigator.connection&&navigator.connection.saveData)) return;
    var gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'}); if(!gl) return;
    var FS='precision highp float;uniform vec2 R;uniform float T,X,A,B,G;uniform sampler2D S0,S1;uniform vec4 Q0,Q1;uniform vec2 M;'+
    'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}'+
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}'+
    'vec3 base(vec2 p,float w){vec3 a=vec3(.035,.150,.430),b=vec3(.082,.245,.420);float d=length((p/R-vec2(.7,.5))*vec2(1.,1.1));return w<.5?a:mix(b,vec3(.045,.165,.320),smoothstep(0.,.8,d));}'+
    'vec3 pic(vec2 p,float w){vec4 q=w<.5?Q0:Q1;vec2 u=(p-q.xy)/q.zw;vec3 b=base(p,w);if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return b;vec4 c=w<.5?texture2D(S0,u):texture2D(S1,u);return w<.5?c.rgb:c.rgb+b*(1.-c.a);}'+
    'float wet(vec3 c){float l=dot(c,vec3(.3,.59,.11));return smoothstep(.05,.14,c.b-c.r)*smoothstep(-.01,.06,c.b-c.g)*(1.-smoothstep(.34,.46,l));}'+
    'vec3 scene(vec2 p,float w){vec3 c=pic(p,w);float m=wet(c);float s=90.*G;vec2 a=p/s;float t=T*.35;'+
    'float n1=n(a*1.6+vec2(t,t*.6)),n2=n(a*3.7-vec2(t*1.3,-t*.5)),n3=n(a*9.+vec2(-t*1.7,t*2.1));'+
    'vec2 o=(vec2(n1+n2*.6,n2+n1*.5)-vec2(.8,.75))*5.*G*m;vec3 d=pic(p+o,w);c=mix(c,d,min(m,wet(d)));'+
    'vec2 q=mat2(.86,.5,-.5,.86)*p/G;vec2 e1=q*vec2(.045,.115),e2=q*vec2(.10,.24);float r1=n(e1+vec2(T*.16,T*.42)),r2=n(e2+vec2(-T*.22,T*.55)),r3=n(q*vec2(.21,.5)+vec2(T*.3,-T*.7));'+
    'float w1=r1*.5+r2*.32+r3*.18;float crest=smoothstep(.60,.82,w1);float patchy=smoothstep(.35,.75,n(a*.9+t*.3));'+
    'float near=exp(-dot(p-M,p-M)/(2.*pow(210.*G,2.)));'+
    'return c+m*(vec3(.22,.42,.62)*crest*(.07+.15*patchy+near*.42)+vec3(.05,.09,.13)*(w1-.5)*.9);}'+
    'void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec3 c;if(X>=1.)c=scene(p,B);else if(X<=0.)c=scene(p,A);else{float k=n(p/(190.*G))*.6+n(p/(60.*G))*.4;float e=smoothstep(k-.12,k+.12,X*1.3-.15);c=mix(scene(p,A),scene(p,B),e);}gl_FragColor=vec4(c,1.);}';
    function sh(t,s){ var o=gl.createShader(t); gl.shaderSource(o,s); gl.compileShader(o); return o; }
    var pr=gl.createProgram(); gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS)); gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) return;
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr,0,'a'); gl.linkProgram(pr); gl.useProgram(pr); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    var U={}; ['R','T','X','A','B','G','S0','S1','Q0','Q1','M'].forEach(function(k){ U[k]=gl.getUniformLocation(pr,k); });
    var im=[new Image(),new Image()], ready=0, W=0,H=0,D=1, mx=-9e3,my=-9e3,cx=-9e3,cy=-9e3, vis=true, raf=0, slow=0,lastT=0;
    im.forEach(function(o,k){ o.onload=function(){ try{ gl.activeTexture(gl.TEXTURE0+k); gl.bindTexture(gl.TEXTURE_2D,gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,o); [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(function(z){ gl.texParameteri(gl.TEXTURE_2D,z[0],z[1]); }); }catch(e){ return; } if(++ready===2){ size(); go(); h.classList.add('sea-on'); } }; });
    im[0].src='img/hero-slide-tanker.webp'; im[1].src='img/hero-slide-bulk-wide.webp';
    function size(){ D=Math.min(devicePixelRatio||1,1.5); W=cv.clientWidth; H=cv.clientHeight; cv.width=Math.round(W*D); cv.height=Math.round(H*D); gl.viewport(0,0,cv.width,cv.height); }
    function rect(k,z){ var o=im[k], r=o.naturalWidth/o.naturalHeight, m=innerWidth<=900, w,hh,x,y;
      if(k===0){ if(W/H>r){ w=W; hh=W/r; } else { hh=H; w=H*r; } x=(W-w)*(m?.62:.5); y=(H-hh)*.5; }
      else if(m){ w=W*1.35; hh=w/r; x=(W-w)*.5; y=(H-hh)*.42; } else { hh=Math.min(H*.7,W*.4); w=hh*r; x=W-w*.97; y=(H-hh)*.5; }
      var ax=W*(m?.5:.68), ay=H*.5; x=ax+(x-ax)*z; y=ay+(y-ay)*z; return [x*D,y*D,w*z*D,hh*z*D]; }
    function frame(t){ raf=0; if(!vis||document.hidden) return; raf=requestAnimationFrame(frame);
      if(lastT){ var dt=t-lastT; slow=dt>45?slow+1:Math.max(0,slow-1); if(slow>50){ cancelAnimationFrame(raf); raf=0; h.classList.remove('sea-on'); return; } } lastT=t;
      cx+=(mx-cx)*.08; cy+=(my-cy)*.08; var x=Math.min(1,(t-changed)/1700), z=function(k){ return 1+.05*Math.min(1,(k===i?t-Math.max(changed,0):MS)/MS); };
      gl.uniform2f(U.R,cv.width,cv.height); gl.uniform1f(U.T,t/1000); gl.uniform1f(U.G,D); gl.uniform1f(U.X,x); gl.uniform1f(U.A,prev); gl.uniform1f(U.B,i); gl.uniform1i(U.S0,0); gl.uniform1i(U.S1,1); gl.uniform4fv(U.Q0,rect(0,z(0))); gl.uniform4fv(U.Q1,rect(1,z(1))); gl.uniform2f(U.M,cx*D,cy*D); gl.drawArrays(gl.TRIANGLES,0,3); }
    function go(){ if(!raf&&ready===2){ lastT=0; raf=requestAnimationFrame(frame); } }
    addEventListener('resize',function(){ if(ready===2) size(); });
    h.addEventListener('pointermove',function(e){ var b=cv.getBoundingClientRect(); mx=e.clientX-b.left; my=e.clientY-b.top; if(cx<-8e3){ cx=mx; cy=my; } });
    document.addEventListener('visibilitychange',go);
    if(hasIO) new IntersectionObserver(function(e){ vis=e[0].isIntersecting; go(); }).observe(h);
  })();

  /* ---------- Home: the services stage ---------- */
  (function(){
    var st=$('.stage'); if(!st) return; var rows=$$('.st-row',st), pics=$$('.st-pic',st), t=0;
    function load(k){ var p=pics[k]; if(p&&p.dataset.src){ p.style.backgroundImage='url('+p.dataset.src+')'; p.removeAttribute('data-src'); } }
    function pick(k){ load(k); rows.forEach(function(r,j){ r.classList.toggle('on',j===k); }); pics.forEach(function(p,j){ p.classList.toggle('on',j===k); }); }
    rows.forEach(function(r,k){ r.addEventListener('mouseenter',function(){ clearTimeout(t); t=setTimeout(function(){ pick(k); },70); }); r.addEventListener('focus',function(){ pick(k); }); });
    function near(){ st.classList.add('near'); if(innerWidth>900) pics.forEach(function(_,k){ setTimeout(function(){ load(k); },k*120); }); }
    if(hasIO){ var o=new IntersectionObserver(function(e){ if(e[0].isIntersecting){ near(); o.disconnect(); } },{rootMargin:'700px 0px'}); o.observe(st); } else near();
  })();

  /* ---------- Services: where am I, and enquire about exactly that ---------- */
  (function(){
    var jump=$('#jump'); if(!jump||!hasIO) return; var links={}, box=$('.jump-links',jump), cta=$('#jump-cta'), cur='';
    $$('.jump-links a',jump).forEach(function(a){ links[a.getAttribute('href').slice(1)]=a; });
    function mark(id){ if(id===cur) return; cur=id; Object.keys(links).forEach(function(k){ links[k].classList.toggle('on',k===id); if(k===id) links[k].setAttribute('aria-current','true'); else links[k].removeAttribute('aria-current'); });
      var a=links[id]; box.scrollTo({left:a.offsetLeft-box.clientWidth/2+a.offsetWidth/2,behavior:still?'auto':'smooth'});
      if(id!=='cargo-assurance'){ cta.href='contact.html?service='+id; cta.textContent='Enquire: '+a.textContent; } else { cta.href='contact.html'; cta.textContent='Enquire: Cargo'; } }
    var o=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ if(links[e.target.id]) mark(e.target.id); else { mark('cargo-assurance'); cta.href='contact.html?service='+e.target.id; } } }); },{rootMargin:'-35% 0px -60% 0px'});
    Object.keys(links).concat(['oil-tanker-cargo','dry-cargo']).forEach(function(id){ var el=document.getElementById(id); if(el) o.observe(el); });
  })();

  /* ---------- Services on phones: details open on demand ---------- */
  $$('.svc-row .facts').forEach(function(d,k){ var b=document.createElement('button'); b.type='button'; b.className='fold'; b.textContent='Scope and delivery'; d.id=d.id||'facts-'+k; b.setAttribute('aria-controls',d.id); b.setAttribute('aria-expanded','false'); d.parentNode.insertBefore(b,d); b.addEventListener('click',function(){ b.setAttribute('aria-expanded',b.getAttribute('aria-expanded')==='true'?'false':'true'); }); });

  /* ---------- About: profiles open over the page ---------- */
  (function(){
    var dlg=$('#bio-dialog'); if(!dlg||!dlg.showModal) return;
    function open(m){ var q=function(s){ return $(s,m); };
      dlg.innerHTML='<button class="bd-x" type="button" aria-label="Close profile"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m5 5 10 10M15 5 5 15"/></svg></button><div class="bd-photo">'+q('.m-photo').innerHTML+'</div><div class="bd-body"><p class="m-fact">'+q('.m-fact').innerHTML+'</p><h2 class="h3" id="bd-name">'+q('.m-name').innerHTML+'</h2><p class="m-role">'+q('.m-role').innerHTML+'</p>'+q('.bio-text').innerHTML+'<a class="btn navy" href="contact.html"><span>Discuss your requirement</span></a></div>';
      dlg.showModal(); dlg.scrollTop=0; document.body.style.overflow='hidden'; }
    $$('.member').forEach(function(m){ var d=$('.bio',m); if(!d) return; m.classList.add('opens');
      $('summary',d).addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation(); open(m); }); m.addEventListener('click',function(){ open(m); }); });
    dlg.addEventListener('click',function(e){ if(e.target===dlg||e.target.closest('.bd-x')) dlg.close(); }); dlg.addEventListener('close',function(){ document.body.style.overflow=''; });
    var id=location.hash.slice(1), el=id&&document.getElementById(id); if(el&&el.classList.contains('member')) setTimeout(function(){ open(el); },500);
  })();

  /* ---------- enquiry ---------- */
  (function(){
    var f=$('#enquiry'); if(!f) return; var sel=$('#f-service'), msg=$('#form-msg'), date=$('#f-date');
    var m=/[?&]service=([^&]+)/.exec(location.search); if(m){ var v=decodeURIComponent(m[1]); if([].some.call(sel.options,function(o){ return o.value===v; })) sel.value=v; }
    var now=new Date(); date.min=now.getFullYear()+'-'+('0'+(now.getMonth()+1)).slice(-2)+'-'+('0'+now.getDate()).slice(-2);
    var val=function(id){ return $(id).value.trim(); };
    function err(id,t){ var i=$('#f-'+id); $('#e-'+id).textContent=t; if(t) i.setAttribute('aria-invalid','true'); else i.removeAttribute('aria-invalid'); return !t; }
    function check(needMail){ var a=err('name',val('#f-name')?'':'Please add your name.'), e=val('#f-email'), ok=/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e), b=err('email',(needMail?ok:(!e||ok))?'':'Please add a valid email so we can reply.'); if(!a) $('#f-name').focus(); else if(!b) $('#f-email').focus(); return a&&b; }
    ['name','email'].forEach(function(k){ $('#f-'+k).addEventListener('input',function(){ if(this.getAttribute('aria-invalid')) err(k,''); }); });
    function text(){ var d=val('#f-date').split('-'), svc=sel.value?sel.options[sel.selectedIndex].text:'';
      var rows=[['Service required',svc],['Vessel and location',val('#f-vessel')],['Required date',d.length===3?d[2]+'/'+d[1]+'/'+d[0]:''],['Name',val('#f-name')],['Company',val('#f-company')],['Email',val('#f-email')],['Telephone / WhatsApp',val('#f-phone')]];
      var b='Dear Willmar Solutions,\n\nPlease find my enquiry below.\n\n'; rows.forEach(function(r){ if(r[1]) b+=r[0]+': '+r[1]+'\n'; }); var n=val('#f-message'); if(n) b+='\nRequirement:\n'+n+'\n';
      return {svc:svc, body:b+'\nRegards,\n'+val('#f-name')}; }
    function done(t,how){ msg.innerHTML='<strong>'+how+'</strong> <span>If nothing opened, copy the enquiry and send it to <a href="mailto:'+EMAIL+'">'+EMAIL+'</a>.</span> <button type="button">Copy enquiry</button>'; msg.classList.add('show','ok');
      $('button',msg).addEventListener('click',function(){ var b=this; if(navigator.clipboard) navigator.clipboard.writeText(t.body).then(function(){ b.textContent='Copied'; },function(){ b.textContent='Copy failed'; }); }); }
    f.addEventListener('submit',function(e){ e.preventDefault(); if(!check(true)) return; var t=text(); location.href='mailto:'+EMAIL+'?subject='+encodeURIComponent('Enquiry'+(t.svc?' — '+t.svc:'')+' — '+val('#f-name'))+'&body='+encodeURIComponent(t.body); done(t,'Your email is ready to send in your email app.'); });
    $('#send-wa').addEventListener('click',function(){ if(!check(false)) return; var t=text(); window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(t.body),'_blank','noopener'); done(t,'Your message is ready to send in WhatsApp.'); });
  })();
})();
