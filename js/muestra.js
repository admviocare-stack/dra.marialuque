/* ============================================================
   Hoja de muestra · Dra. María Luque
   Cimientos técnicos de la skill + firma “se abre el ojo”.
   ============================================================ */
(() => {
  'use strict';

  /* ---------- 1. Ayudantes y banderas ---------- */
  const d = document;
  const html = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SAVE_DATA = !!(navigator.connection && navigator.connection.saveData);
  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const safe = (fn) => { try { fn(); } catch (e) { console.warn('[muestra]', e); } };

  /* ---------- 2. Tokens de movimiento ---------- */
  const M = {
    ease: 'power3.out',
    easeIO: 'power2.inOut',
    pop: 'back.out(1.2)',
    dur: 0.95,
    stagger: 0.08,
    dist: 26,
    lerp: 0.1,
  };

  /* ---------- 3. El anillo: se construye una vez ---------- */
  const buildTicks = () => {
    const grupos = $$('[data-ticks]');
    grupos.forEach((g) => {
      if (g.childElementCount) return;
      const total = 48;
      for (let i = 0; i < total; i++) {
        const a = (i / total) * Math.PI * 2 - Math.PI / 2;
        const largo = i % 4 === 0 ? 172 : 160;
        const l = d.createElementNS('http://www.w3.org/2000/svg', 'line');
        l.setAttribute('x1', (200 + Math.cos(a) * 148).toFixed(2));
        l.setAttribute('y1', (200 + Math.sin(a) * 148).toFixed(2));
        l.setAttribute('x2', (200 + Math.cos(a) * largo).toFixed(2));
        l.setAttribute('y2', (200 + Math.sin(a) * largo).toFixed(2));
        l.style.transformBox = 'fill-box';
        l.style.transformOrigin = 'center';
        g.appendChild(l);
      }
    });
  };

  /* ---------- 4. El arco bajo la palabra clave ---------- */
  const arco = $('[data-trazo-clave]');
  const arcoPath = arco ? $('path', arco) : null;
  const titulo = $('.portada__titulo');
  const clave = $('.clave');
  const cajaTitulo = $('.portada__titulo-caja');

  const colocarTrazo = () => {
    if (!arco || !titulo || !clave || !cajaTitulo) return;
    const x = titulo.offsetLeft + clave.offsetLeft;
    const y = titulo.offsetTop + clave.offsetTop + clave.offsetHeight - 2;
    const w = clave.offsetWidth;
    if (!w) return;
    arco.style.left = x + 'px';
    arco.style.top = y + 'px';
    arco.style.width = w + 'px';
  };

  /* ---------- 5. Lo que sirve siempre ---------- */
  safe(buildTicks);
  safe(colocarTrazo);

  let lenis = null;
  let repeatBtn = $('[data-ver-de-nuevo]');
  let avisoRM = $('[data-aviso-rm]');

  // Scroll suave de las anclas, con o sin Lenis
  const scrollToEl = (el) => {
    if (lenis) lenis.scrollTo(el, { offset: -10, duration: 1.3 });
    else el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  };
  d.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const hash = a.getAttribute('href');
    const el = hash.length > 1 && d.getElementById(hash.slice(1));
    if (!el) return;
    e.preventDefault();
    scrollToEl(el);
    history.replaceState(null, '', hash);
  });

  if (!hasGSAP) {
    // Sin librerías: todo completo y quieto
    html.classList.remove('js');
    if (repeatBtn) repeatBtn.hidden = true;
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });

  if (!RM && window.Lenis && M.lerp) {
    lenis = new Lenis({ lerp: M.lerp, smoothWheel: true, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- 6. Menos movimiento ---------- */
  if (RM) {
    if (avisoRM) avisoRM.hidden = false;
    if (arcoPath) gsap.set(arcoPath, { strokeDasharray: 'none', strokeDashoffset: 0 });
    if (repeatBtn) {
      repeatBtn.addEventListener('click', () => {
        gsap.fromTo('[data-portada] [data-pieza], .nav, .portada__foto, .portada__disco',
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.45, stagger: 0.06, ease: 'none' });
      });
    }
    return;
  }

  /* ---------- 7. Estados iniciales (solo con GSAP) ---------- */
  const aros = $$('[data-anillo] .anillo__aro, [data-anillo] .anillo__pupila');
  aros.forEach((p) => {
    const L = p.getTotalLength();
    gsap.set(p, { strokeDasharray: L + ' ' + (L + 4), strokeDashoffset: L + 4 });
  });
  gsap.set('.anillo__giro', { rotate: -14, transformOrigin: '200px 200px' });
  gsap.set('.anillo__ticks line', { opacity: 0, scale: 0.55 });
  gsap.set('.portada__disco', { scale: 0.24, opacity: 0 });
  gsap.set('.portada__foto', { opacity: 0, y: 28, scale: 1.04 });
  gsap.set('.portada__sello', { opacity: 0, y: 12 });
  gsap.set('.linea__in', { yPercent: 120, y: 0 });
  gsap.set('[data-pieza]:not(.linea__in)', { opacity: 0, y: 18 });
  gsap.set('.nav', { opacity: 0, y: -14 });
  if (arcoPath) {
    const L = arcoPath.getTotalLength();
    gsap.set(arcoPath, { strokeDasharray: L + ' ' + (L + 6), strokeDashoffset: L + 6 });
  }

  /* ---------- 8. La firma dentro de la portada ---------- */
  const firmaPortada = () => {
    const tl = gsap.timeline({ defaults: { ease: M.ease } });

    tl.to('.nav', { opacity: 1, y: 0, duration: M.dur }, 0)
      .to('.portada__disco', { scale: 1, opacity: 1, duration: 1.2, ease: M.easeIO }, 0.08)
      .to(aros, { strokeDashoffset: 0, duration: 1.45, stagger: 0.09 }, 0.14)
      .to('.anillo__giro', { rotate: 0, duration: 2.4, ease: 'none' }, 0.14)
      .to('.anillo__ticks line', { opacity: 1, scale: 1, duration: 0.6, stagger: { each: 0.012, from: 'random' } }, 0.5)
      .to('.portada__foto', { opacity: 1, y: 0, scale: 1, duration: 1.25 }, 0.42)
      .to('.linea__in', { yPercent: 0, duration: 1.1, stagger: 0.09 }, 0.36)
      .to('.sobretitulo', { opacity: 1, y: 0, duration: 0.8 }, 0.55)
      .to('.portada__lead', { opacity: 1, y: 0, duration: 0.9 }, 0.72)
      .to('.portada__acciones', { opacity: 1, y: 0, duration: 0.9 }, 0.86)
      .to('.portada__sello', { opacity: 1, y: 0, duration: 0.7 }, 1.05);

    if (arcoPath) {
      const L = arcoPath.getTotalLength();
      tl.to(arcoPath, { strokeDashoffset: 0, duration: 0.9, ease: M.ease }, 1.15);
    }
    return tl;
  };

  let firma = null;
  const arrancarFirma = () => {
    if (firma) return;
    firma = firmaPortada();
    if (repeatBtn) {
      repeatBtn.addEventListener('click', () => {
        safe(colocarTrazo);
        firma.restart();
      });
    }
    // Respaldo: si algo congela la línea de tiempo, la portada queda completa
    setTimeout(() => {
      if (firma && firma.progress() === 0) firma.progress(1);
    }, 6000);
  };

  Promise.race([
    d.fonts ? d.fonts.ready : Promise.resolve(),
    new Promise((r) => setTimeout(r, 1200)),
  ]).then(() => {
    safe(colocarTrazo);
    safe(arrancarFirma);
  });

  /* ---------- 9. Títulos por líneas ---------- */
  const sintitulo = () => safe(() => {
    if (!window.SplitText) return;
    $$('[data-split]').forEach((el) => {
      SplitText.create(el, {
        type: 'lines',
        mask: 'lines',
        linesClass: 'linea-split',
        autoSplit: true,
        onSplit: (self) => gsap.from(self.lines, {
          yPercent: 130,
          duration: M.dur,
          stagger: M.stagger,
          ease: M.ease,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        }),
      });
    });
  });

  /* ---------- 10. Revelados ---------- */
  gsap.set('[data-reveal]', { y: M.dist, opacity: 0 });
  safe(() => {
    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 92%',
      once: true,
      onEnter: (batch) => gsap.to(batch, {
        y: 0, opacity: 1, duration: M.dur, ease: M.ease,
        stagger: Math.min(M.stagger, 0.6 / batch.length),
        overwrite: true,
      }),
    });
  });

  /* ---------- 11. Trazos que se dibujan ---------- */
  safe(() => {
    $$('[data-draw]').forEach((svg) => {
      const lineas = $$('path, line, polyline, circle, ellipse', svg);
      lineas.forEach((p) => {
        const L = p.getTotalLength();
        gsap.set(p, { strokeDasharray: L + ' ' + (L + 4), strokeDashoffset: L + 4 });
      });
      gsap.to(lineas, {
        strokeDashoffset: 0,
        duration: M.dur * 1.4,
        stagger: M.stagger,
        ease: M.ease,
        scrollTrigger: { trigger: svg, start: 'top 90%', once: true },
      });
    });
  });

  /* ---------- 12. Al cambiar el ancho ---------- */
  let ancho = window.innerWidth;
  let r;
  window.addEventListener('resize', () => {
    if (window.innerWidth === ancho) return;
    ancho = window.innerWidth;
    clearTimeout(r);
    r = setTimeout(() => {
      safe(colocarTrazo);
      if (arcoPath) gsap.set(arcoPath, { strokeDasharray: 'none', strokeDashoffset: 0 });
    }, 200);
  });

  /* ---------- 13. Arranque ---------- */
  sintitulo();
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
