/* Portfolio de Yasmine Denguir - JavaScript Vanilla */
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
root.classList.add('js');

/* Petit message temporaire */
let timer;
function toast(message) {
  $('#toast').textContent = message;
  clearTimeout(timer);
  timer = setTimeout(() => ($('#toast').textContent = ''), 3500);
}

/* 1. Mode sombre / clair (mémorisé) */
function setTheme(dark) {
  root.classList.toggle('dark', dark);
  $('#theme').textContent = dark ? '☀' : '☾';
  $('#theme').setAttribute('aria-label', dark ? 'Activer le mode clair' : 'Activer le mode sombre');
}
let saved = null;
try { saved = localStorage.getItem('theme'); } catch (e) { /* stockage indisponible */ }
setTheme(saved ? saved === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
$('#theme').addEventListener('click', () => {
  const dark = !root.classList.contains('dark');
  setTheme(dark);
  try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) { /* ignoré */ }
});

/* 2. Menu hamburger */
function setMenu(open) {
  $('#menu').classList.toggle('open', open);
  $('#burger').setAttribute('aria-expanded', open);
}
$('#burger').addEventListener('click', () => setMenu(!$('#menu').classList.contains('open')));
$$('#menu a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));

/* 3. Apparition des sections (et animation des compétences) */
const reveal = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      reveal.unobserve(entry.target);
    }
  });
}, { threshold: 0.08 });
$$('.reveal').forEach((section) => reveal.observe(section));

/* 4. Lien actif dans la navigation */
const spy = new IntersectionObserver((entries) => {
  entries.filter((e) => e.isIntersecting).forEach((e) => {
    $$('#menu a').forEach((a) => a.classList.toggle('active', a.hash === '#' + e.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
$$('main section').forEach((section) => spy.observe(section));

/* 5. Effet machine à écrire */
const phrases = ['Étudiante en Business Information Systems', 'Passionnée de technologie', 'Étudiante entrepreneur', 'Curieuse et déterminée'];
let p = 0, length = phrases[0].length, step = -1;
function type() {
  length += step;
  $('#typed').textContent = phrases[p].slice(0, length);
  let delay = step > 0 ? 70 : 35;
  if (length === phrases[p].length) { step = -1; delay = 1800; }
  if (length === 0) { step = 1; p = (p + 1) % phrases.length; delay = 300; }
  setTimeout(type, delay);
}
if (!calm) setTimeout(type, 1800);

/* 6. Retour en haut */
window.addEventListener('scroll', () => $('#top').classList.toggle('show', scrollY > 500), { passive: true });
$('#top').addEventListener('click', () => scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }));

/* 7. Images manquantes et visionneuse */
$$('.media img').forEach((img) => {
  const missing = () => img.parentElement.classList.add('empty');
  img.addEventListener('error', missing);
  if (img.complete && !img.naturalWidth) missing();
});
$$('.zoom').forEach((button) => button.addEventListener('click', () => {
  if (button.classList.contains('empty')) return toast('Image pas encore ajoutée.');
  const img = button.querySelector('img');
  $('#viewer img').src = img.src;
  $('#viewer img').alt = img.alt;
  $('#viewer').showModal();
}));

/* 8. Liens de projets pas encore renseignés */
$$('.soon').forEach((link) => link.addEventListener('click', (e) => {
  if (link.getAttribute('href') === '#') {
    e.preventDefault();
    toast('Ce lien sera bientôt disponible.');
  }
}));

/* 9. Téléchargement du CV : vérifie que le fichier existe */
$('#cv').addEventListener('click', async (e) => {
  e.preventDefault();
  try {
    const response = await fetch('cv.pdf', { method: 'HEAD' });
    if (!response.ok) throw new Error('absent');
    const link = document.createElement('a');
    link.href = 'cv.pdf';
    link.download = 'CV_Yasmine_Denguir.pdf';
    link.click();
  } catch (error) {
    toast('Le CV sera bientôt disponible.');
  }
});

/* 10. Validation du formulaire */
const form = $('#form');
const rules = {
  nom: (v) => (v.length >= 2 ? '' : 'Saisissez au moins 2 caractères.'),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Saisissez un email valide, ex. nom@domaine.com.'),
  sujet: (v) => (v.length >= 3 ? '' : 'Saisissez au moins 3 caractères.'),
  message: (v) => (v.length >= 10 ? '' : 'Saisissez au moins 10 caractères.'),
};
function check(name) {
  const field = form.elements[name];
  const error = rules[name](field.value.trim());
  field.setAttribute('aria-invalid', Boolean(error));
  field.nextElementSibling.textContent = error;
  return !error;
}
form.addEventListener('input', (e) => e.target.hasAttribute('aria-invalid') && check(e.target.name));
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const valid = Object.keys(rules).map(check).every(Boolean);
  if (!valid) return form.querySelector('[aria-invalid="true"]').focus();
  /* Sans serveur : on ouvre la messagerie avec le message prérempli */
  const data = new FormData(form);
  const to = $('#mail').textContent.trim();
  const body = `${data.get('message')}\n\n${data.get('nom')} (${data.get('email')})`;
  location.href = `mailto:${to}?subject=${encodeURIComponent(data.get('sujet'))}&body=${encodeURIComponent(body)}`;
  toast('Votre messagerie va s’ouvrir : cliquez sur Envoyer.');
});