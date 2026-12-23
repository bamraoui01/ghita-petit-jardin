'use strict';
{
const $ = id => document.getElementById(id);
const img = n => `<img src="img/${n}.svg" alt="">`;
const melange = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nb = t => t.replace(/ ([!?:])/g, '\u00a0$1');
const hasard = a => a[Math.random() * a.length | 0];
const MOTS = {};
for (const k in PIECES) MOTS[k] = (PIECES[k].mots || []).map(([m, i]) => ({ m: m.replace('+', ''), i, pl: m[0] === '+' }));

/* Étoiles gardées sur cet appareil seulement */
const CLE = 'ghita-maison-des-mots-v1';
let etoiles = {};
try { const o = JSON.parse(localStorage.getItem(CLE)); if (o && typeof o === 'object') etoiles = o; } catch (e) {}
const gagner = k => { etoiles[k] = 1; try { localStorage.setItem(CLE, JSON.stringify(etoiles)); } catch (e) {} etoile(); };

/* Voix du téléphone. Android écrit « fr_CA », les autres « fr-CA ». */
const synth = window.speechSynthesis;
let voix = null, parole = null;
const code = v => v.lang.replace('_', '-').toLowerCase();
function choisirVoix() {
  const v = synth ? synth.getVoices() : [], fr = v.filter(x => /^fr/.test(code(x)));
  voix = fr.find(x => code(x) === 'fr-ca') || fr.find(x => code(x) === 'fr-fr') || fr[0] || null;
  $('voix').textContent = !synth ? 'Ce navigateur n’a pas de voix : lisez les mots avec elle.'
    : voix ? 'Voix française prête.'
    : v.length ? 'Aucune voix française sur cet appareil. Ajoutez le français dans les réglages de synthèse vocale.' : 'Touchez le bouton pour vérifier la voix.';
}
function dire(t, fin) {
  let fait = false;
  const ok = () => { if (!fait && parole === ok) { fait = true; clearTimeout(garde); fin && fin(); } };
  const garde = setTimeout(ok, 1600 + t.length * 110);
  parole = ok;
  if (!synth) return;
  try {
    synth.cancel();
    const u = new SpeechSynthesisUtterance(t);
    u.lang = voix ? voix.lang.replace('_', '-') : 'fr-CA'; if (voix) u.voice = voix;
    u.rate = .82; u.pitch = 1.08; u.onend = ok;
    window.__u = u; /* évite que Chrome l’efface avant la fin */
    synth.speak(u);
  } catch (e) {}
}
function silence() { parole = null; if (synth) synth.cancel(); arreterMusique(); }
choisirVoix();
if (synth && 'onvoiceschanged' in synth) synth.onvoiceschanged = choisirVoix;

/* La maison */
const porte = k => { const p = PIECES[k]; return `<button type="button" class="porte${etoiles[k] ? ' gagne' : ''}" data-k="${k}" style="--fond:${p.fond};--sol:${p.sol}"><span class="deco">${p.deco.map(img).join('')}</span><b>${p.nom}</b></button>`; };
function maison() {
  $('maison').innerHTML = `<div class="toit">${porte('grenier')}</div>` + ['cuisine', 'chambre', 'bain', 'salon', 'garage', 'chansons'].map(porte).join('');
  $('dehors').innerHTML = porte('jardin') + porte('cour');
}
document.addEventListener('click', e => { const b = e.target.closest('.porte'); if (b) { location.hash = b.dataset.k; dire(PIECES[b.dataset.k].nom); } });
$('bonjour').onclick = () => dire('Bonjour Ghita ! Touche une pièce de la maison.');
$('essai').onclick = () => { choisirVoix(); dire('Bonjour ! Je parle français.'); };
$('retour').onclick = () => { location.hash = ''; };

/* Une pièce */
let k = null, P = null, tour = 0, serie = [];
const MODES = [['ecouter', 'J’écoute', 'ear'], ['trouver', 'Je trouve', 'eye'], ['parler', 'Je parle', 'mouth']];
const etoile = () => { $('etoile').innerHTML = etoiles[k] ? '<img src="img/star.svg" alt="Étoile gagnée">' : ''; };
function route() {
  silence();
  const h = location.hash.slice(1);
  k = Object.hasOwn(PIECES, h) ? h : null;
  $('accueil').hidden = !!k; $('piece').hidden = !k;
  if (!k) { maison(); scrollTo(0, 0); return; }
  P = PIECES[k];
  $('piece').style.cssText = `--fond:${P.fond};--sol:${P.sol}`;
  $('titre').textContent = P.nom; etoile(); $('modes').innerHTML = ''; $('dit').textContent = '';
  if (P.chansons) menuChansons();
  else if (P.bouge) { serie = melange(MOTS[k].slice(0, -1)).slice(0, 5).concat(MOTS[k].at(-1)); tour = 0; bouger(); }
  else mode('ecouter');
  scrollTo(0, 0); $('titre').focus({ preventScroll: true });
}
addEventListener('hashchange', route);

function mode(m) {
  silence();
  $('modes').innerHTML = MODES.map(([id, t, i]) => `<button type="button" aria-pressed="${id === m}" data-m="${id}">${img(i)}${t}</button>`).join('');
  $('dit').textContent = ''; tour = 0;
  if (m === 'ecouter') ecouter();
  if (m === 'trouver') { serie = melange(MOTS[k]).slice(0, 5); trouver(true); }
  if (m === 'parler') { serie = melange(MOTS[k]).slice(0, 5); parler(); }
}
$('modes').onclick = e => { const b = e.target.closest('button'); if (b) mode(b.dataset.m); };
const saute = b => { b.classList.remove('parle'); void b.offsetWidth; b.classList.add('parle'); };
const pas = () => `<div class="pas" aria-label="${tour + 1} sur ${serie.length}">${serie.map((_, i) => `<i class="${i < tour ? 'ok' : ''}"></i>`).join('')}</div>`;

function ecouter() {
  $('scene').innerHTML = `<div class="grille">${MOTS[k].map((o, i) => `<button type="button" class="carte" data-i="${i}">${img(o.i)}<span>${o.m}</span></button>`).join('')}</div>`;
  $('scene').onclick = e => { const b = e.target.closest('.carte'); if (b) { saute(b); dire(MOTS[k][b.dataset.i].m); } };
}

function trouver(debut) {
  const but = serie[tour], n = tour < 2 ? 1 : 2;
  const choix = melange([but, ...melange(MOTS[k].filter(o => o !== but)).slice(0, n)]);
  const q = P.phrase ? `Trouve : ${but.m}` : `Où ${but.pl ? 'sont' : 'est'} ${but.m} ?`;
  $('scene').innerHTML = pas() + `<div class="choix">${choix.map((o, i) => `<button type="button" class="carte" data-i="${i}" aria-label="${o.m}">${img(o.i)}</button>`).join('')}</div><div class="suite"><button type="button" class="clair" data-re aria-label="Réécouter">${img('speaker-high-volume')}</button></div>`;
  $('dit').textContent = nb(q); dire(q);
  let fini = false;
  $('scene').onclick = e => {
    if (e.target.closest('[data-re]')) { dire(q); return; }
    const b = e.target.closest('.carte'); if (!b || fini) return;
    const o = choix[b.dataset.i]; saute(b);
    if (o === but) {
      fini = true; b.classList.add('bon');
      const t = `${hasard(['Bravo', 'Super', 'Oui'])} ! ${P.phrase ? '' : but.pl ? 'Ce sont ' : 'C’est '}${but.m}${P.phrase ? '' : '.'}`;
      $('dit').textContent = nb(t);
      dire(t, () => { tour++; tour < serie.length ? trouver() : fete('trouver'); });
    } else {
      b.classList.add('non');
      dire(P.phrase ? `Ça, c’est : ${o.m} ${q}` : `Ça, ${o.pl ? 'ce sont' : 'c’est'} ${o.m}. ${q}`);
    }
  };
}

function parler() {
  const o = serie[tour], q = P.phrase ? 'Qu’est-ce qu’on dit ?' : P.qui ? 'Qui est-ce ?' : 'Qu’est-ce que c’est ?';
  $('scene').innerHTML = pas() + `<button type="button" class="carte seule" aria-label="Écouter la réponse">${img(o.i)}<span></span></button><div class="suite"><button type="button" data-suite hidden>Encore un</button></div>`;
  $('dit').textContent = nb(q); dire(q);
  $('scene').onclick = e => {
    if (e.target.closest('[data-suite]')) { tour++; tour < serie.length ? parler() : fete('parler'); return; }
    const b = e.target.closest('.carte'); if (!b) return;
    saute(b); b.querySelector('span').textContent = o.m; $('dit').textContent = nb('Répète avec moi !');
    dire(`${o.m}${/[.!]$/.test(o.m) ? '' : '.'} À toi !`);
    $('scene').querySelector('[data-suite]').hidden = false;
  };
}

function bouger() {
  const o = serie[tour];
  $('scene').innerHTML = pas() + `<button type="button" class="carte seule">${img(o.i)}<span>${o.m}</span></button><div class="suite"><button type="button" data-suite>${tour < serie.length - 1 ? 'Encore' : 'C’est fini'}</button></div>`;
  dire(o.m);
  $('scene').onclick = e => {
    if (e.target.closest('[data-suite]')) { tour++; tour < serie.length ? bouger() : fete('bouger'); return; }
    const b = e.target.closest('.carte'); if (b) { saute(b); dire(o.m); }
  };
}

function fete(m) {
  gagner(k); $('dit').textContent = '';
  $('scene').innerHTML = `<div class="fete">${img('glowing-star')}<p>Bravo Ghita !</p></div><div class="suite"><button type="button" data-re>Encore</button><button type="button" class="clair" data-maison>${img('house')}Maison</button></div>`;
  dire('Bravo Ghita ! Tu as gagné une étoile !');
  $('scene').onclick = e => {
    if (e.target.closest('[data-maison]')) location.hash = '';
    else if (e.target.closest('[data-re]')) m === 'bouger' ? route() : mode(m);
  };
}

/* Chansons : une petite boîte à musique, les grands chantent */
let ctx = null, sons = [], minuteurs = [];
const DEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function arreterMusique() { minuteurs.forEach(clearTimeout); minuteurs = []; sons.forEach(o => { try { o.stop(); } catch (e) {} }); sons = []; }
function menuChansons() {
  $('dit').textContent = '';
  $('scene').innerHTML = `<div class="choix">${CHANSONS.map((c, i) => `<button type="button" class="carte" data-i="${i}">${img(c.image)}<span>${c.nom}</span></button>`).join('')}</div>`;
  $('scene').onclick = e => { const b = e.target.closest('.carte'); if (b) chanson(CHANSONS[b.dataset.i]); };
}
function chanson(c) {
  silence();
  $('scene').innerHTML = `<div class="paroles">${c.lignes.map(l => `<p>${l[0]}</p>`).join('')}</div><div class="suite"><button type="button" data-re>Encore</button><button type="button" class="clair" data-menu>Les chansons</button></div>`;
  $('dit').textContent = nb('Chante avec un grand !');
  $('scene').onclick = e => { if (e.target.closest('[data-re]')) chanson(c); else if (e.target.closest('[data-menu]')) { silence(); menuChansons(); } };
  try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); } catch (e) { return; }
  const p = [...$('scene').querySelectorAll('.paroles p')], temps = 60 / c.tempo, t0 = ctx.currentTime + .3;
  let t = 0;
  c.lignes.forEach((l, i) => {
    minuteurs.push(setTimeout(() => { p.forEach((x, j) => x.classList.toggle('la', j === i)); p[i].scrollIntoView({ block: 'nearest' }); }, (t + .3) * 1000));
    for (const n of l[1].split(' ')) {
      const d = parseFloat(n.slice(2)) * temps, f = 440 * 2 ** ((DEMI[n[0]] + 12 * (+n[1] + 2) - 69) / 12), o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle'; o.frequency.value = f; o.connect(g).connect(ctx.destination);
      g.gain.setValueAtTime(0, t0 + t); g.gain.linearRampToValueAtTime(.28, t0 + t + .02); g.gain.exponentialRampToValueAtTime(.002, t0 + t + d * .97);
      o.start(t0 + t); o.stop(t0 + t + d); sons.push(o); t += d;
    }
  });
  minuteurs.push(setTimeout(() => { p.forEach(x => x.classList.remove('la')); gagner('chansons'); dire('Bravo Ghita !'); }, (t + .6) * 1000));
}
route();
}
