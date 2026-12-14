/* ============================================================
   Dra. María Luque · Centro Vio Care
   Portada, revelados, videos y CTA fijo.
   ============================================================ */
(() => {
  'use strict';

  const d = document;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SAVE_DATA = !!(navigator.connection && navigator.connection.saveData);
  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const safe = (fn) => { try { fn(); } catch (e) { console.warn('[sitio]', e); } };

  const M = { ease: 'power3.out', easeIO: 'power2.inOut', dur: 0.95, stagger: 0.08, dist: 26, lerp: 0.1 };

  /* (Sin anillo: la portada usa un panel de color como la referencia.) */

  /* ---------- Arco bajo la palabra clave ---------- */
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

  safe(colocarTrazo);

  /* ---------- Scroll suave ---------- */
  let lenis = null;
  const scrollToEl = (el) => {
    if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.2 });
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

  /* ============================================================
     VIDEOS
     ============================================================ */
  const videos = $$('[data-video]');
  const reducirDatos = SAVE_DATA;

  const pausar = (v) => { if (!v.paused) v.pause(); };

  const activarSonido = (btn) => {
    const caja = btn.closest('.reel');
    const v = caja ? $('[data-video]', caja) : null;
    if (!v) return;
    const encendido = btn.getAttribute('aria-pressed') === 'true';
    if (encendido) {
      v.muted = true;
      btn.setAttribute('aria-pressed', 'false');
      btn.querySelector('[data-sonido-texto]').textContent = 'Con sonido';
    } else {
      videos.forEach((otro) => {
        if (otro !== v) {
          otro.muted = true;
          const otraCaja = otro.closest('.reel');
          const otroBtn = otraCaja ? $('[data-sonido]', otraCaja) : null;
          if (otroBtn) {
            otroBtn.setAttribute('aria-pressed', 'false');
            const t = otroBtn.querySelector('[data-sonido-texto]');
            if (t) t.textContent = 'Con sonido';
          }
        }
      });
      v.muted = false;
      v.play().catch(() => {});
      btn.setAttribute('aria-pressed', 'true');
      btn.querySelector('[data-sonido-texto]').textContent = 'Sin sonido';
    }
  };

  $$('[data-sonido]').forEach((btn) => {
    btn.addEventListener('click', () => activarSonido(btn));
  });

  if (videos.length && 'IntersectionObserver' in window && !RM && !reducirDatos) {
    const io = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        const v = e.target;
        if (e.isIntersecting && e.intersectionRatio > 0.45) {
          const p = v.play();
          if (p && p.catch) p.catch(() => {});
        } else {
          pausar(v);
        }
      });
    }, { threshold: [0, 0.45, 0.75] });
    videos.forEach((v) => io.observe(v));
  } else if (RM) {
    // Con “Reducir movimiento” no se reproduce solo: portada quieta.
    $$('[data-sonido]').forEach((b) => { b.hidden = true; });
    videos.forEach((v) => {
      v.addEventListener('click', () => {
        if (v.paused) { v.muted = false; v.play().catch(() => {}); }
        else pausar(v);
      });
    });
  }

  /* ============================================================
     CTA FIJO EN MÓVIL
     ============================================================ */
  const ctaFijo = $('[data-cta-fijo]');
  const portada = $('[data-portada]');
  if (ctaFijo && portada && 'IntersectionObserver' in window) {
    const mostrar = (si) => {
      ctaFijo.classList.toggle('is-visible', si);
      ctaFijo.setAttribute('aria-hidden', si ? 'false' : 'true');
      ctaFijo.setAttribute('tabindex', si ? '0' : '-1');
    };
    const io2 = new IntersectionObserver(([e]) => mostrar(!e.isIntersecting), { threshold: 0 });
    io2.observe(portada);
  }

  if (!hasGSAP) return;

  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });

  if (!RM && window.Lenis && M.lerp) {
    lenis = new Lenis({ lerp: M.lerp, smoothWheel: true, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- Menos movimiento ---------- */
  if (RM) {
    if (arcoPath) gsap.set(arcoPath, { strokeDasharray: 'none', strokeDashoffset: 0 });
    return;
  }

  /* ---------- Estados iniciales ---------- */
  const foto = $('.portada__foto');
  const splits = $$('.portada__split');
  if (foto) foto.style.translate = 'none';

  gsap.set(splits, { opacity: 0, scaleY: 0.98, transformOrigin: '50% 100%' });
  if (foto) gsap.set(foto, { xPercent: -50, opacity: 0, y: 24 });
  gsap.set('.portada__sello', { opacity: 0, y: 10 });
  gsap.set('.linea__in', { yPercent: 120, y: 0 });
  gsap.set('[data-pieza]:not(.linea__in)', { opacity: 0, y: 18 });
  gsap.set('.nav', { opacity: 0, y: -14 });
  if (arcoPath) {
    const L = arcoPath.getTotalLength();
    gsap.set(arcoPath, { strokeDasharray: L + ' ' + (L + 6), strokeDashoffset: L + 6 });
  }

  /* ---------- Entrada de la portada ---------- */
  const firmaPortada = () => {
    const tl = gsap.timeline({ defaults: { ease: M.ease } });
    tl.to('.nav', { opacity: 1, y: 0, duration: M.dur }, 0)
      .to(splits, { opacity: 1, scaleY: 1, duration: 1, stagger: 0.06, ease: M.easeIO }, 0.05)
      .to('.portada__foto', { opacity: 1, y: 0, duration: 1.15 }, 0.25)
      .to('.linea__in', { yPercent: 0, duration: 1.05, stagger: 0.09 }, 0.2)
      .to('.sobretitulo', { opacity: 1, y: 0, duration: 0.8 }, 0.42)
      .to('.portada__lead', { opacity: 1, y: 0, duration: 0.9 }, 0.58)
      .to('.portada__acciones', { opacity: 1, y: 0, duration: 0.9 }, 0.72)
      .to('.portada__sello', { opacity: 1, y: 0, duration: 0.7 }, 0.95);
    if (arcoPath) {
      tl.to(arcoPath, { strokeDashoffset: 0, duration: 0.9, ease: M.ease }, 1.0);
    }
    return tl;
  };

  let firma = null;
  const arrancarFirma = () => {
    if (firma) return;
    firma = firmaPortada();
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

  /* ---------- Títulos por líneas ---------- */
  safe(() => {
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

  /* ---------- Revelados ---------- */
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

  /* ---------- Al cambiar el ancho ---------- */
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

  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
