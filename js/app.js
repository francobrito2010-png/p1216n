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

  // la pizza se arma y sale del horno con el scroll
  (() => {
    const sc = $('#forno-scena'), fijo = $('.fz-fijo'), fondo = $('.fz-fondo'), pala = $('.fz-pala'), fin = $('.fz-fin');
    const caja = $('.fz-arma'), arma = $$('.fz-arma img'), pasos = $$('.fz-pasos li');
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const c = x => Math.min(1, Math.max(0, x));
    const t = (p, a, b) => { const x = c((p - a) / (b - a)); return x * x * (3 - 2 * x) };
    const mix = (a, b, x) => a + (b - a) * x;
    function boca(W, H) {
      const [iw, ih, x0, x1, y0, y1] = matchMedia('(orientation:landscape)').matches ? [1536, 1024, 140, 1404, 284, 704] : [1024, 1536, 17, 1007, 382, 880];
      const k = Math.max(W / iw, H / ih), ox = (W - iw * k) / 2, oy = (H - ih * k) / 2;
      return { w: (x1 - x0) * k, cx: ox + (x0 + x1) / 2 * k, top: oy + y0 * k, suelo: oy + y1 * k };
    }
    function pintar(p) {
      const W = fijo.clientWidth, H = fijo.clientHeight, b = boca(W, H);
      const q = c((p - .7) / .25), e = t(q, 0, 1);
      const s = mix(Math.min(b.w, W) * .36, Math.min(W * 1.08, H * .9), e * e * .55 + e * .45) / 680;
      pala.style.transform = `translate(${mix(b.cx, W / 2, e) - 516 * s}px,${mix(b.suelo - (b.suelo - b.top) * .3, H * .45, e) - 250 * s}px) scale(${s})`;
      pala.style.opacity = t(q, 0, .1);
      pala.style.filter = q < .45 ? `brightness(${mix(.6, 1, t(q, 0, .45))})` : 'none';
      fijo.classList.toggle('humo', q > .6);
      fin.style.opacity = t(q, .75, .95);
      fondo.style.opacity = t(p, .52, .61) * (1 - .5 * t(q, .35, 1));
      fondo.style.transform = `scale(${1 + .16 * e})`;
      const vuelo = t(p, .57, .69), fuera = 1 - t(p, .67, .71);
      arma[0].style.opacity = fuera;
      arma[1].style.opacity = (p > .08 ? 1 : 0) * fuera;
      arma[1].style.clipPath = `circle(${71 * t(p, .08, .23)}% at 50% 50%)`;
      arma[2].style.opacity = t(p, .24, .32) * fuera;
      arma[2].style.transform = `scale(${mix(1.22, 1, t(p, .24, .36))})`;
      arma[3].style.opacity = t(p, .39, .47) * fuera;
      arma[3].style.transform = `scale(${mix(1.28, 1, t(p, .39, .51))})`;
      const k = mix(1, b.w * .34 / caja.clientWidth, vuelo);
      caja.style.transform = `translate(${(b.cx - W / 2) * vuelo}px,${(b.suelo - (b.suelo - b.top) * .28 - H * .48) * vuelo}px) scale(${k},${k * mix(1, .42, vuelo)}) rotate(${40 * vuelo}deg)`;
      const n = p < .08 ? 0 : p < .24 ? 1 : p < .39 ? 2 : p < .55 ? 3 : p < .88 ? 4 : 5;
      pasos.forEach((li, i) => li.classList.toggle('on', i === n));
      sc.dataset.p = p.toFixed(2);
    }
    let meta = 0, p = -1, raf = 0;
    function paso() {
      p = p < 0 || quieto ? meta : p + (meta - p) * .22;
      if (Math.abs(meta - p) < .001) p = meta;
      pintar(p);
      raf = p === meta ? 0 : requestAnimationFrame(paso);
    }
    function medir() {
      const r = sc.getBoundingClientRect(), total = r.height - fijo.clientHeight;
      meta = quieto || total <= 0 ? 1 : c(-r.top / total);
      if (!raf) raf = requestAnimationFrame(paso);
    }
    addEventListener('scroll', medir, { passive: true });
    addEventListener('resize', () => { p = -1; medir() });
    medir();
  })();

  aplicar();
})();
