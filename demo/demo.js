(() => {
  const $ = s => document.querySelector(s);
  const sc = $('#scena'), fijo = $('#fisso'), fondo = $('#fondo'), pala = $('#pala'), fin = $('#fin');
  const dos = document.body.dataset.demo === '2';
  const arma = dos ? [...document.querySelectorAll('#arma img')] : [], caja = $('#arma');
  const pasos = dos ? [...document.querySelectorAll('#pasos li')] : [];
  const c = x => Math.min(1, Math.max(0, x));
  const t = (p, a, b) => { const x = c((p - a) / (b - a)); return x * x * (3 - 2 * x) };
  const mix = (a, b, x) => a + (b - a) * x;
  function boca(W, H) {
    const ancho = matchMedia('(orientation:landscape)').matches;
    const [iw, ih, x0, x1, y0, y1] = ancho ? [1536, 1024, 140, 1404, 284, 704] : [1024, 1536, 17, 1007, 382, 880];
    const k = Math.max(W / iw, H / ih), ox = (W - iw * k) / 2, oy = (H - ih * k) / 2;
    return { w: (x1 - x0) * k, cx: ox + (x0 + x1) / 2 * k, top: oy + y0 * k, suelo: oy + y1 * k };
  }
  function salida(q) {
    const W = fijo.clientWidth, H = fijo.clientHeight, b = boca(W, H), e = t(q, 0, 1);
    const hoja0 = Math.min(b.w, W) * .36, hoja1 = Math.min(W * 1.08, H * .9);
    const s = mix(hoja0, hoja1, e * e * .55 + e * .45) / 680;
    const x = mix(b.cx, W / 2, e), y = mix(b.suelo - (b.suelo - b.top) * .3, H * .45, e);
    pala.style.transform = `translate(${x - 516 * s}px,${y - 250 * s}px) scale(${s})`;
    pala.style.opacity = t(q, 0, .1);
    pala.style.filter = `brightness(${mix(.6, 1, t(q, 0, .45))}) saturate(${mix(1.35, 1, t(q, 0, .45))})`;
    pala.dataset.s = s.toFixed(3);
    document.body.classList.toggle('humo', q > .6);
    fin.style.opacity = t(q, .82, .96);
    return { b, W, H };
  }
  function pintar(p) {
    if (!dos) {
      const q = c((p - .08) / .78);
      salida(q);
      fondo.style.transform = `scale(${1 + .16 * t(q, 0, 1)})`;
      fondo.style.opacity = 1 - .5 * t(q, .35, 1);
      return;
    }
    const q = c((p - .72) / .24);
    const { b, W, H } = salida(q);
    fondo.style.opacity = t(p, .55, .64) * (1 - .5 * t(q, .35, 1));
    fondo.style.transform = `scale(${1 + .16 * t(q, 0, 1)})`;
    const vuelo = t(p, .6, .71), fuera = 1 - t(p, .69, .72);
    arma[0].style.opacity = t(p, 0, .03) * fuera;
    arma[0].style.transform = `scale(${mix(.7, 1, t(p, 0, .09))})`;
    arma[1].style.opacity = (p > .12 ? 1 : 0) * fuera;
    arma[1].style.clipPath = `circle(${71 * t(p, .12, .27)}% at 50% 50%)`;
    arma[2].style.opacity = t(p, .29, .37) * fuera;
    arma[2].style.transform = `scale(${mix(1.22, 1, t(p, .29, .4))})`;
    arma[3].style.opacity = t(p, .43, .5) * fuera;
    arma[3].style.transform = `scale(${mix(1.28, 1, t(p, .43, .53))})`;
    const s = mix(1, b.w * .34 / caja.clientWidth, vuelo);
    const dx = (b.cx - W / 2) * vuelo, dy = (b.suelo - (b.suelo - b.top) * .28 - H * .46) * vuelo;
    caja.style.transform = `translate(${dx}px,${dy}px) scale(${s},${s * mix(1, .42, vuelo)}) rotate(${40 * vuelo}deg)`;
    const n = p < .12 ? 0 : p < .29 ? 1 : p < .43 ? 2 : p < .58 ? 3 : p < .9 ? 4 : 5;
    pasos.forEach((li, i) => li.classList.toggle('on', i === n));
  }
  let meta = 0, p = -1, raf = 0;
  function paso() {
    p = p < 0 ? meta : p + (meta - p) * .15;
    if (Math.abs(meta - p) < .0008) p = meta;
    pintar(p);
    raf = p === meta ? 0 : requestAnimationFrame(paso);
  }
  function medir() {
    const r = sc.getBoundingClientRect();
    meta = c(-r.top / (r.height - fijo.clientHeight));
    if (!raf) raf = requestAnimationFrame(paso);
  }
  addEventListener('scroll', medir, { passive: true });
  addEventListener('resize', () => { p = -1; medir() });
  medir();
})();
