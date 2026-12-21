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
