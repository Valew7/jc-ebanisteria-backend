
(function () {
  'use strict';
  const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = document.querySelectorAll('.revelar');

  if (sinMovimiento || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('visible'));
  } else {
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    items.forEach((el) => obs.observe(el));
  }

  document.querySelectorAll('.faq-pregunta').forEach((boton) => {
    boton.addEventListener('click', () => {
      const item = boton.closest('.faq-item');
      const abierto = item.classList.toggle('abierto');
      boton.setAttribute('aria-expanded', abierto);
      const a = item.querySelector('a');  
      a.href = enlaceWhatsApp('Hola, quiero información sobre sus trabajos.'); 
    });
  });
})();