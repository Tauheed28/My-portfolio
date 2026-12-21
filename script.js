const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Mobile menu
const menu = $('#menu-icon'), nav = $('.navbar');
menu.addEventListener('click', () => { nav.classList.toggle('active'); menu.classList.toggle('bx-x'); });
$$('.navbar a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('active'); menu.classList.remove('bx-x'); }));

// Rotating role in the hero heading
const word = $('#word');
if (word && !reduce) {
  const words = word.dataset.words.split('|');
  let w = 0;
  setInterval(() => {
    w = (w + 1) % words.length;
    word.textContent = words[w];
    word.classList.remove('swap'); void word.offsetWidth; word.classList.add('swap');
  }, 2800);
}

// Scroll progress, sticky header state, active nav link
const bar = $('#progress'), header = $('.header'), links = $$('.navbar a'), secs = $$('section');
function onScroll() {
  const h = document.documentElement;
  bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + '%';
  header.classList.toggle('scrolled', scrollY > 30);
  let cur = secs[0].id;
  secs.forEach(s => { if (scrollY >= s.offsetTop - 200) cur = s.id; });
  links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// Reveal on scroll (also draws the lines beside section titles)
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .1, rootMargin: '0px 0px -40px 0px' });
$$('.reveal').forEach((el, i) => { if (!el.classList.contains('sec-title')) el.style.transitionDelay = (i % 3) * 70 + 'ms'; io.observe(el); });

// Gentle portrait movement with the mouse (2D)
const portrait = $('#portrait');
if (portrait && !reduce && matchMedia('(hover:hover)').matches) {
  $('.home').addEventListener('mousemove', e => {
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    portrait.style.translate = `${x * -14}px ${y * -14}px`;
  });
}

// Contact form: sends messages to your email through a form service
// 1) Sign up at formspree.io (or web3forms.com), create a form, and copy its endpoint link.
// 2) Paste it below, replacing the placeholder text.
const FORM_ENDPOINT = 'https://formspree.io/f/mvkrwbvj';

const toast = $('#toast'), form = $('.contact form'), sendBtn = $('.contact .btn');
let toastTimer;
function showToast(msg, isError) {
  toast.textContent = msg;
  toast.classList.toggle('error', !!isError);
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 4500);
}
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (FORM_ENDPOINT.startsWith('PASTE_')) {
    showToast('The contact form is not connected yet. Please email me directly.', true);
    return;
  }
  const original = sendBtn.value;
  sendBtn.value = 'Sending...'; sendBtn.disabled = true;
  try {
    const res = await fetch(FORM_ENDPOINT, {
      method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' }
    });
    if (!res.ok) throw new Error('Request failed');
    form.reset();
    showToast('Message sent. Thanks for reaching out!');
  } catch (err) {
    showToast('Could not send your message. Please try again later.', true);
  } finally {
    sendBtn.value = original; sendBtn.disabled = false;
  }
});

// Dust particles: tiny drifting specks that glow softly and ease away from the cursor
(function () {
  const canvas = $('#dust');
  if (!canvas || reduce) { if (canvas) canvas.style.display = 'none'; return; }
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1, parts = [];
  const mouse = { x: -9999, y: -9999 };
  const rand = (a, b) => a + Math.random() * (b - a);

  function make(init) {
    const depth = Math.random();                       // 0 = far, 1 = near
    return {
      x: rand(0, W), y: init ? rand(0, H) : H + 10,
      r: .5 + depth * 1.9,
      vx: rand(-.12, .12) * (.4 + depth),
      vy: -rand(.08, .3) * (.4 + depth),
      ph: rand(0, 6.283), tw: rand(.4, 1.2),
      a: .25 + depth * .55, depth,
      warm: Math.random() < .18
    };
  }
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(150, Math.round(W * H / (innerWidth < 700 ? 14000 : 9000)));
    parts = Array.from({ length: n }, () => make(true));
  }
  addEventListener('resize', resize); resize();

  addEventListener('mousemove', e => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  }, { passive: true });
  addEventListener('mouseout', () => { mouse.x = mouse.y = -9999; });

  let last = performance.now(), scrollPrev = scrollY;
  (function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden) { last = now; return; }
    const dt = Math.min((now - last) / 16.67, 3); last = now;
    const sv = (scrollY - scrollPrev) * .25; scrollPrev = scrollY;   // scrolling makes the dust trail slightly
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.ph += .01 * p.tw * dt;
      p.x += (p.vx + Math.sin(p.ph) * .12) * dt;
      p.y += (p.vy - sv * p.depth) * dt;
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < 14000) {                                  // gentle push away from the cursor
        const d = Math.sqrt(d2) || 1, f = (1 - d / 118) * 1.6 * (.4 + p.depth);
        p.x += dx / d * f * dt; p.y += dy / d * f * dt;
      }
      if (p.y < -12) Object.assign(p, make(false), { x: rand(0, W) });   // drifted off the top: respawn at the bottom
      else if (p.x < -14) p.x = W + 12;
      else if (p.x > W + 14) p.x = -12;
      else if (p.y > H + 24) p.y = H + 10;
      const tw = .65 + .35 * Math.sin(p.ph * 2.2);
      const col = p.warm ? '255,214,170' : '190,208,226';
      ctx.fillStyle = `rgba(${col},${p.a * tw * .16})`;           // soft halo
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.2, 0, 6.283); ctx.fill();
      ctx.fillStyle = `rgba(${col},${p.a * tw})`;                 // core
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
    }
  })(performance.now());
})();
