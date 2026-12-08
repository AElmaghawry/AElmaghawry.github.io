const hasIO = 'IntersectionObserver' in window;
let rail = () => {};

// Without motion nothing is hidden, so there is nothing to reveal.
if (hasIO && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('motion');
  const once = (cls, margin) => new IntersectionObserver((entries, io) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add(cls); io.unobserve(e.target); }
  }), { rootMargin: margin });

  const seen = once('in', '0px 0px -8% 0px');

  // Career rail: fill each job's segment as it passes 62% of the viewport; show a job once its top is on screen.
  // shortcut: reads 5 rects per frame, fine at this size; cache offsets if the list grows past ~20 jobs.
  const jobs = [...document.querySelectorAll('.career .job')];
  document.documentElement.classList.add('rail'); // CSS hides jobs only once this script runs, so a stale cached script can't leave them hidden
  rail = () => jobs.forEach((job) => {
    const r = job.getBoundingClientRect();
    const f = Math.min(Math.max((innerHeight * 0.62 - r.top) / r.height, 0), 1);
    job.style.setProperty('--f', f.toFixed(3));
    if (r.top < innerHeight * 0.92) job.classList.add('lit');
  });
  rail();
  addEventListener('resize', rail);
  document.querySelectorAll('.rise, .stagger > *, .wipe, main h2, .connect h2').forEach((el) => seen.observe(el));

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
}

// Nav marker: the last section whose top has passed mid-screen is current; at the page bottom, the last one.
const links = [...document.querySelectorAll('.bar nav a')];
const targets = links.map((a) => document.getElementById(a.hash.slice(1)));
let queued = false;
const mark = () => {
  queued = false;
  rail();
  const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  let i = atEnd ? targets.length - 1 : -1;
  if (!atEnd) targets.forEach((t, n) => { if (t.getBoundingClientRect().top <= innerHeight * 0.45) i = n; });
  // Leaving Projects for the unlisted skills section clears nothing: Experience stays current, which is close enough.
  links.forEach((a, n) => (n === i ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
};
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(mark); } }, { passive: true });
mark();
