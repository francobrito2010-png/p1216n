(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  let lang = new URLSearchParams(location.search).get('lang');
  try { lang = lang || localStorage.getItem('nuvola-lang') } catch (e) {}
  if (lang !== 'pt' && lang !== 'en') lang = (navigator.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en';

  function estado() {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
    const m = +p.hour * 60 + +p.minute, d = p.weekday;
    const ini = d === 'Sun' ? null : (d === 'Fri' || d === 'Sat') ? 720 : 1080;
    const on = ini !== null && m >= ini && m < 1320;
    $('#estado').classList.toggle('on', on);
    $('#estado').textContent = T[lang][on ? 'aberto' : 'agora_fechado'];
  }
  function aplicar() {
    const t = T[lang];
    document.documentElement.lang = lang === 'pt' ? 'pt-PT' : 'en';
    $$('[data-t]').forEach(e => { if (t[e.dataset.t] != null) e.textContent = t[e.dataset.t] });
    $$('[data-alt]').forEach(e => e.alt = e.dataset.alt.split('|')[lang === 'pt' ? 0 : 1]);
    $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
    document.title = lang === 'pt' ? 'Nuvola Pizzaria · Pizza napolitana e vinho em Campo de Ourique' : 'Nuvola · Neapolitan pizza and wine in Campo de Ourique, Lisbon';
    estado(); sonido();
  }
  $$('[data-lang]').forEach(b => b.onclick = () => { lang = b.dataset.lang; try { localStorage.setItem('nuvola-lang', lang) } catch (e) {} aplicar() });

  const menu = $('#menu'), burger = $('#burger');
  const verMenu = on => { menu.classList.toggle('on', on); burger.setAttribute('aria-expanded', on); document.body.classList.toggle('lock', on) };
  burger.onclick = () => verMenu(true);
  $('#menuX').onclick = () => verMenu(false);
  $$('.menu nav a').forEach(a => a.addEventListener('click', () => verMenu(false)));

  const top_ = $('#top'), onScroll = () => top_.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -6% 0px' });
  $$('.rv').forEach(e => io.observe(e));

  const hero = $('.hero video');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { hero.removeAttribute('autoplay'); hero.pause() }
  else hero.play().catch(() => {});

  const bc = $('#boxCarta'), li = $('#lienzo');
  $('#hoja').onclick = e => { e.preventDefault(); li.classList.remove('z'); bc.hidden = false; document.body.classList.add('lock') };
  li.onclick = e => {
    if (e.target.tagName !== 'IMG') return cerrar();
    const r = e.target.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
    if (li.classList.toggle('z')) { const i = e.target; li.scrollTo(i.offsetLeft + i.offsetWidth * fx - li.clientWidth / 2, i.offsetTop + i.offsetHeight * fy - li.clientHeight / 2) }
  };

  const br = $('#boxReels'), rs = $('#reels'), son = $('#son'); let mudo = false, vio = null;
  function sonido() { son.textContent = lang === 'pt' ? (mudo ? 'Ligar o som' : 'Sem som') : (mudo ? 'Sound on' : 'Mute') }
  function abrir(i) {
    rs.textContent = '';
    $$('#feed a').forEach(a => {
      const d = document.createElement('div'), v = document.createElement('video'), b = document.createElement('b');
      d.className = 'reel'; v.src = a.getAttribute('href'); v.poster = a.querySelector('img').src;
      v.loop = true; v.playsInline = true; v.preload = 'none'; v.muted = mudo;
      v.onclick = () => v.paused ? v.play() : v.pause();
      b.textContent = a.querySelector('span').textContent; d.append(v, b); rs.append(d);
    });
    br.hidden = false; document.body.classList.add('lock');
    rs.scrollTop = i * rs.clientHeight;
    const play = v => { v.muted = mudo; v.play().catch(() => { mudo = true; sonido(); v.muted = true; v.play().catch(() => {}) }) };
    play(rs.children[i].firstChild);
    vio = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target.firstChild;
      if (e.intersectionRatio >= .6) { if (v.paused) play(v) } else if (!v.paused) v.pause();
    }), { root: rs, threshold: [0, .6] });
    [...rs.children].forEach(c => vio.observe(c));
    hero.pause();
  }
  son.onclick = () => { mudo = !mudo; $$('#reels video').forEach(v => v.muted = mudo); sonido() };
  $$('#feed a').forEach((a, i) => a.onclick = e => { e.preventDefault(); abrir(i) });
  function cerrar() {
    bc.hidden = br.hidden = true; document.body.classList.remove('lock');
    if (vio) { vio.disconnect(); vio = null }
    $$('#reels video').forEach(v => { v.pause(); v.removeAttribute('src'); v.load() }); rs.textContent = '';
    hero.play().catch(() => {});
  }
  $$('.box .x').forEach(b => b.onclick = cerrar);

  ['contextmenu', 'dragstart', 'selectstart', 'copy', 'cut'].forEach(ev => document.addEventListener(ev, e => e.preventDefault()));

  // la pizza sale del horno con el scroll
  (() => {
    const sc = $('#forno-scena'), pala = $('#pala'), suelo = $('#fn-suelo'), vapor = $('#vapore');
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const c = x => Math.min(1, Math.max(0, x)), suave = x => x * x * (3 - 2 * x);
    let meta = 0, p = -1, raf = 0;
    function pintar() {
      p = p < 0 || quieto ? meta : p + (meta - p) * .16;
      if (Math.abs(meta - p) < .001) p = meta;
      const e = suave(p), s = .4 + .35 * e, y = 655 + 250 * e;
      pala.setAttribute('transform', `translate(512 ${y}) scale(${s}) translate(-516 -250)`);
      pala.style.opacity = c(p / .12);
      suelo.setAttribute('y', 752 - 1000 * suave(c((p - .4) / .4)));
      if (vapor) vapor.style.opacity = c((p - .7) / .25);
      raf = p === meta ? 0 : requestAnimationFrame(pintar);
    }
    function medir() {
      const r = sc.getBoundingClientRect(), total = r.height - innerHeight;
      meta = quieto || total <= 0 ? 1 : c((-r.top / total - .06) / .76);
      if (!raf) raf = requestAnimationFrame(pintar);
    }
    addEventListener('scroll', medir, { passive: true }); addEventListener('resize', medir);
    medir();
  })();

  aplicar();
})();
