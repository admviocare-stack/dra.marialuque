(() => {
  const d = document;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => Array.from(c.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const burger = $('[data-burger]');
  const menu = $('#menu');
  if (burger && menu) {
    const close = () => { burger.setAttribute('aria-expanded', 'false'); menu.classList.remove('is-open'); };
    burger.addEventListener('click', () => {
      const open = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', String(!open));
      menu.classList.toggle('is-open', !open);
    });
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
    window.addEventListener('resize', () => { if (window.innerWidth >= 1120) close(); });
  }

  d.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    const el = id && id.length > 1 ? d.querySelector(id) : null;
    if (!el) return;
    e.preventDefault();
    // Ir al contenido real de la sección (título), no al borde con padding.
    let target = el;
    if (id === '#nosotros') {
      // Mostrar desde la foto/tarjeta, no desde el titulo.
      target = el;
    } else if (id !== '#inicio') {
      target = el.querySelector('.section__head, .why__copy, h1, h2') || el;
    }
    const headerH = d.querySelector('[data-nav]')?.closest('header')?.getBoundingClientRect().height || 80;
    const offset = id === '#inicio' ? 0 : headerH + 18;
    const y = id === '#inicio' ? 0 : (target.getBoundingClientRect().top + window.scrollY - offset);
    window.scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' });
    history.pushState(null, '', id);
  });

// Reels: carrusel automático circular + audio por video + arrastre
const viewport = $('[data-reels-viewport]');
const track = $('[data-reels-track]');
if (viewport && track) {
  const getCards = () => $$('.reel:not([data-clone])', track);
  const getVideos = () => $$('.reel:not([data-clone]) video', track);
  const getAudioBtns = () => $$('[data-reel-audio]', track);

  const syncAudioBtn = (btn, on) => {
    btn.classList.toggle('is-on', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    const label = btn.getAttribute('aria-label') || 'Audio';
    const base = label.replace(/^(Activar|Desactivar) audio:\s*/i, '');
    btn.setAttribute('aria-label', (on ? 'Desactivar audio: ' : 'Activar audio: ') + base);
    const txt = btn.querySelector('.reel__audio-txt');
    if (txt) txt.textContent = on ? 'Con audio' : 'Audio';
  };

  const muteAll = (exceptVideo = null) => {
    getVideos().forEach(v => { v.muted = (v !== exceptVideo); });
    getAudioBtns().forEach(btn => {
      const v = btn.closest('.reel')?.querySelector('video');
      syncAudioBtn(btn, !!(exceptVideo && v === exceptVideo && !v.muted));
    });
  };

  // Audio por tarjeta (solo esa tarjeta)
  track.addEventListener('click', (e) => {
    if (drag.moved) return;
    const btn = e.target.closest('[data-reel-audio]');
    if (!btn) return;
    e.preventDefault();
    const card = btn.closest('.reel');
    const video = card?.querySelector('video');
    if (!video) return;
    const turningOn = video.muted;
    muteAll(turningOn ? video : null);
    if (turningOn) {
      video.muted = false;
      const p = video.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
      pause();
    } else {
      video.muted = true;
      syncAudioBtn(btn, false);
      setTimeout(resume, 200);
    }
  });

  // Autoplay silencioso al entrar en pantalla (solo tarjetas reales)
  if ('IntersectionObserver' in window) {
    const vio = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        const v = en.target;
        if (en.isIntersecting) {
          const p = v.play();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } else {
          if (v.muted) {
            v.pause();
          }
        }
      });
    }, { threshold: 0.2 });
    getVideos().forEach(v => vio.observe(v));
  }

  // --- Clones estáticos para bucle visual sin mover nodos DOM ---
  const clonesPerSide = 3;
  let realWidth = 0;
  let cloneOffset = 0;
  let clonesBuilt = false;
  let offset = 0;

  const buildClones = () => {
    // eliminar clones previos si los hay (por resize)
    track.querySelectorAll('[data-clone]').forEach(c => c.remove());
    clonesBuilt = false;

    const cards = $$('.reel', track);
    if (cards.length === 0) return;

    const gapVal = gap();
    realWidth = cards.reduce((sum, c) => sum + c.getBoundingClientRect().width + gapVal, 0) - gapVal;

    const lastN = cards.slice(-clonesPerSide).map(c => {
      const cl = c.cloneNode(true);
      cl.setAttribute('data-clone', 'true');
      return cl;
    });
    const firstN = cards.slice(0, clonesPerSide).map(c => {
      const cl = c.cloneNode(true);
      cl.setAttribute('data-clone', 'true');
      return cl;
    });
    lastN.forEach(cl => track.insertBefore(cl, track.firstChild));
    firstN.forEach(cl => track.appendChild(cl));

    track.querySelectorAll('[data-clone] video').forEach(v => {
      v.muted = true;
      v.pause();
      v.setAttribute('preload', 'none');
    });

    cloneOffset = lastN.reduce((sum, c) => sum + c.getBoundingClientRect().width + gapVal, 0) - gapVal;
    clonesBuilt = true;

    // empezar mostrando el primer video real (despues de los clones iniciales)
    offset = -cloneOffset;
    apply();
  };

  // Estado del carrusel
  let paused = false;
  let rafId = 0;
  let last = 0;
  const drag = { active: false, startX: 0, startOffset: 0, moved: false, pointerId: null };

  const gap = () => {
    const cards = getCards();
    if (cards.length < 2) return 22;
    const r1 = cards[0].getBoundingClientRect();
    const r2 = cards[1].getBoundingClientRect();
    return Math.max(0, r2.left - r1.right);
  };

  const cardStep = () => {
    const first = getCards()[0];
    if (!first) return 300;
    return first.getBoundingClientRect().width + gap();
  };

  // normalize ya NO mueve nodos DOM. Solo corrige el offset para el bucle visual.
  const normalize = () => {
    if (!clonesBuilt || realWidth === 0) return;
    const stepW = cardStep();
    if (offset <= -(cloneOffset + realWidth)) {
      offset += realWidth;
      apply();
    }
    if (offset > -cloneOffset) {
      offset -= realWidth;
      apply();
    }
  };

  const apply = () => { track.style.transform = `translate3d(${offset}px,0,0)`; };

  const hasActiveAudio = () => getVideos().some(v => !v.muted);
  const pause = () => { paused = true; };
  const resume = () => {
    if (drag.active) return;
    if (hasActiveAudio()) return;
    if (viewport.matches(':hover')) return;
    if (viewport.contains(document.activeElement)) return;
    paused = false; last = 0;
  };

  const step = (ts) => {
    if (!last) last = ts;
    const dt = ts - last;
    last = ts;
    if (!paused && !reduce && !drag.active) {
      offset -= dt * 0.032;
      normalize();
      apply();
    }
    rafId = window.requestAnimationFrame(step);
  };

  // Pausa hover/focus
  viewport.addEventListener('mouseenter', pause);
  viewport.addEventListener('mouseleave', () => { if (!drag.active) { paused = false; last = 0; resume(); } });
  viewport.addEventListener('focusin', pause);
  viewport.addEventListener('focusout', (e) => { if (!viewport.contains(e.relatedTarget)) { paused = false; last = 0; resume(); } });

  // Arrastrar: solo modifica offset y aplica transform. No toca el DOM.
  viewport.addEventListener('pointerdown', (e) => {
    if (e.target.closest('[data-reel-audio]')) return;
    if (e.button !== 0) return;
    drag.pending = true;
    drag.active = false;
    drag.moved = false;
    drag.startX = e.clientX;
    drag.startY = e.clientY;
    drag.startOffset = offset;
    drag.pointerId = e.pointerId;
  });
  viewport.addEventListener('pointermove', (e) => {
    if (!drag.pending && !drag.active) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (drag.pending && !drag.active) {
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 6) {
        drag.pending = false;
        return;
      }
      if (Math.abs(dx) > 8) {
        drag.active = true;
        drag.pending = false;
        drag.moved = true;
        paused = true;
        viewport.classList.add('is-dragging');
        if (viewport.setPointerCapture) viewport.setPointerCapture(e.pointerId);
      } else {
        return;
      }
    }
    if (!drag.active) return;
    offset = drag.startOffset + dx;
    normalize();
    apply();
  });
  const endDrag = () => {
    if (!drag.active && !drag.pending) return;
    const wasActive = drag.active;
    drag.active = false;
    drag.pending = false;
    viewport.classList.remove('is-dragging');
    if (wasActive) {
      setTimeout(() => { drag.moved = false; }, 0);
      resume();
    }
  };
  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);
  viewport.addEventListener('pointerleave', (e) => { if ((drag.active || drag.pending) && e.pressure === 0) endDrag(); });

  viewport.addEventListener('dragstart', (e) => e.preventDefault());

  buildClones();
  window.addEventListener('resize', () => { buildClones(); normalize(); apply(); });
  window.addEventListener('load', () => { buildClones(); normalize(); apply(); }, { once: true });

  if (!reduce) {
    rafId = window.requestAnimationFrame(step);
  } else {
    viewport.style.overflowX = 'auto';
    viewport.style.scrollSnapType = 'x mandatory';
    viewport.style.scrollbarWidth = 'none';
    viewport.style.webkitOverflowScrolling = 'touch';
    track.style.transform = 'none';
    $$('.reel', track).forEach(r => { r.style.scrollSnapAlign = 'start'; });
  }
}


  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  if (!hasGSAP || reduce) return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.from('.hero__left > *', { y: 28, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power2.out' });
  gsap.from('.hero__portrait', { y: 30, opacity: 0, duration: 1, ease: 'power2.out', delay: 0.15 });
  gsap.from('.hero__right > *', { y: 24, opacity: 0, duration: 0.8, stagger: 0.12, ease: 'power2.out', delay: 0.25 });
  $$('.svc, .crow, .why__photo, .contact__card, .statement__title, .section__head, .why__values').forEach((el) => {
    gsap.from(el, { y: 24, opacity: 0, duration: 0.8, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  $$('.point').forEach((el, i) => {
    gsap.from(el, { x: 18, opacity: 0, duration: 0.7, delay: i * 0.08, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
})();