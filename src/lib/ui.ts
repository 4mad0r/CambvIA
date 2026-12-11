/** Pequeñas mejoras de interfaz sin dependencias. */

/** Menú móvil: botón [data-menu-toggle] controla #mobile-menu. */
export function initMobileMenu(): void {
  const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const menu = document.getElementById('mobile-menu');
  if (!toggle || !menu) return;

  const setOpen = (open: boolean) => {
    toggle.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => {
    if ((e.target as Element).closest('a')) setOpen(false);
  });
}

/** Rellena [data-year] con el año actual. */
export function initYear(): void {
  const year = String(new Date().getFullYear());
  document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = year));
}

/** Animación de entrada para [data-reveal] (respeta prefers-reduced-motion vía CSS). */
export function initReveal(): void {
  const els = document.querySelectorAll<HTMLElement>('[data-reveal]');
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.15 },
  );
  els.forEach((el) => observer.observe(el));
}

/** Barra CTA fija en móvil: aparece al pasar el hero y se oculta al llegar al calendario. */
export function initStickyCta(): void {
  const bar = document.getElementById('sticky-cta');
  const hero = document.getElementById('hero');
  const booking = document.getElementById('reservar');
  if (!bar || !hero || !booking) return;

  let pastHero = false;
  let atBooking = false;
  const update = () => bar.classList.toggle('is-visible', pastHero && !atBooking);

  new IntersectionObserver(([e]) => {
    pastHero = !e!.isIntersecting;
    update();
  }).observe(hero);
  new IntersectionObserver(([e]) => {
    atBooking = e!.isIntersecting;
    update();
  }).observe(booking);
}
