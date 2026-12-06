const hasIO = 'IntersectionObserver' in window;
const reveals = document.querySelectorAll('.reveal');

if (matchMedia('(prefers-reduced-motion: reduce)').matches || !hasIO) {
  reveals.forEach((el) => el.classList.add('in'));
} else {
  document.documentElement.classList.add('motion');
  const once = (cls, margin) => new IntersectionObserver((entries, io) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add(cls); io.unobserve(e.target); }
  }), { rootMargin: margin });

  const seen = once('in', '0px 0px -8% 0px');
  document.querySelectorAll('.reveal, .wipe').forEach((el) => seen.observe(el));

  // Hero figures count up once; screen readers get the final value from a hidden copy.
  document.querySelectorAll('.stats strong').forEach((el, i) => {
    const end = Number(el.textContent);
    el.setAttribute('aria-hidden', 'true');
    el.insertAdjacentHTML('afterend', `<span class="sr">${end} </span>`);
    const t0 = performance.now() + 250 + i * 90;
    const tick = (now) => {
      const k = Math.min(Math.max((now - t0) / 1100, 0), 1);
      el.textContent = Math.round(end * (1 - (1 - k) ** 3));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  const doors = once('open', '0px 0px -18% 0px');
  document.querySelectorAll('main > section:not(.hero), footer').forEach((el) => {
    el.classList.add('shift');
    doors.observe(el);
  });
}

// Nav marker: the last section whose top has passed mid-screen is current; at the page bottom, the last one.
const links = [...document.querySelectorAll('.bar nav a')];
const targets = links.map((a) => document.getElementById(a.hash.slice(1)));
let queued = false;
const mark = () => {
  queued = false;
  const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  let i = atEnd ? targets.length - 1 : -1;
  if (!atEnd) targets.forEach((t, n) => { if (t.getBoundingClientRect().top <= innerHeight * 0.45) i = n; });
  // Leaving Projects for the unlisted skills section clears nothing: Experience stays current, which is close enough.
  links.forEach((a, n) => (n === i ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
};
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(mark); } }, { passive: true });
mark();
