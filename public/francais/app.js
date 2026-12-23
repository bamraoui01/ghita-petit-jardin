'use strict';
{
const $ = id => document.getElementById(id);
const img = n => `<img src="img/${n}.svg" alt="">`;
const melange = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nb = t => t.replace(/ ([!?:])/g, '\u00a0$1');
const hasard = a => a[Math.random() * a.length | 0];
const MOTS = {};
for (const k in PIECES) MOTS[k] = (PIECES[k].mots || []).map(([m, i]) => ({ m: m.replace('+', ''), i, pl: m[0] === '+' }));

MOTS.alphabet = LETTRES.map(([l, d, w, i]) => ({ m: l, i, d, w, v: `<span class="glyphe">${l}</span>`, q: `Où est la lettre ${d} ?`, qt: `Où est la lettre ${l} ?`, ca: `la lettre ${d}`, cat: `la lettre ${l}` }));
MOTS.chiffres = NOMBRES.map((d, i) => ({ m: String(i + 1), n: i + 1, d, v: `<span class="glyphe">${i + 1}</span>`, q: `Où est le ${d} ?`, qt: `Où est le ${i + 1} ?`, ca: `le ${d}`, cat: `le ${i + 1}` }));
MOTS.couleurs = Object.entries(COULEURS).map(([d, c]) => ({ m: d, d, c, v: `<span class="tache" style="--c:${c}"></span>`, q: `Où est le ${d} ?`, qt: `Où est le ${d} ?`, ca: `le ${d}`, cat: `le ${d}` }));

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
const porte = k => { const p = PIECES[k]; return `<button type="button" class="porte${etoiles[k] ? ' gagne' : ''}" data-k="${k}" style="--fond:${p.fond};--sol:${p.sol}"><span class="deco">${p.enseigne ? `<em>${p.enseigne}</em>` : p.deco.map(img).join('')}</span><b>${p.nom}</b></button>`; };
function maison() {
  $('maison').innerHTML = `<div class="toit">${porte('grenier')}</div>` + ['cuisine', 'chambre', 'bain', 'salon', 'garage', 'chansons'].map(porte).join('');
  $('dehors').innerHTML = porte('jardin') + porte('cour');
  $('train').innerHTML = ['alphabet', 'chiffres', 'couleurs'].map(porte).join('');
}
document.addEventListener('click', e => { const b = e.target.closest('.porte'); if (b) { location.hash = b.dataset.k; dire(PIECES[b.dataset.k].nom); } });
$('bonjour').onclick = () => dire('Bonjour Ghita ! Touche une pièce de la maison.');
$('essai').onclick = () => { choisirVoix(); dire('Bonjour ! Je parle français.'); };
$('retour').onclick = () => { location.hash = ''; };

/* Une pièce */
let k = null, P = null, tour = 0, serie = [];
const MODES = [['ecouter', 'J’écoute', 'ear'], ['trouver', 'Je trouve', 'eye'], ['parler', 'Je parle', 'mouth']];
const COMPTER = ['compter', 'Je compte', 'abacus'], TRACER = ['tracer', 'Je trace', 'pencil'];
const modes = () => P.abc ? [...MODES.slice(0, 2), TRACER, ['prenom', 'Mon nom', 'name-badge']]
  : P.nb ? [MODES[0], COMPTER, MODES[1], TRACER]
  : P.coul ? [...MODES.slice(0, 2), ['associer', 'J’associe', 'puzzle-piece'], ['peindre', 'Je peins', 'artist-palette']] : MODES;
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
  $('modes').innerHTML = modes().map(([id, t, i]) => `<button type="button" aria-pressed="${id === m}" data-m="${id}">${img(i)}${t}</button>`).join('');
  $('dit').textContent = ''; tour = 0;
  if (m === 'ecouter') P.abc || P.nb || P.coul ? panneau() : ecouter();
  if (m === 'tracer') { serie = P.nb ? MOTS.chiffres.slice(0, 5) : (deja++ ? melange(MOTS.alphabet).slice(0, 5) : [...PRENOM].map(l => MOTS.alphabet.find(o => o.m === l))); tracer(); }
  if (m === 'compter') { serie = melange([1, 2, 3, 4, 5]); compter(); }
  if (m === 'associer') { serie = melange(DE_COULEUR).slice(0, 5); associer(); }
  if (m === 'prenom') prenom();
  if (m === 'peindre') peindre(0);
  if (m === 'trouver') { serie = melange(P.nb ? MOTS[k].slice(0, 5) : MOTS[k]).slice(0, 5); trouver(); }
  if (m === 'parler') { serie = melange(MOTS[k]).slice(0, 5); parler(); }
}
$('modes').onclick = e => { const b = e.target.closest('button'); if (b) mode(b.dataset.m); };
const saute = b => { b.classList.remove('parle'); void b.offsetWidth; b.classList.add('parle'); };
const pas = () => `<div class="pas" aria-label="${tour + 1} sur ${serie.length}">${serie.map((_, i) => `<i class="${i < tour ? 'ok' : ''}"></i>`).join('')}</div>`;

function ecouter() {
  $('scene').innerHTML = `<div class="grille">${MOTS[k].map((o, i) => `<button type="button" class="carte" data-i="${i}">${img(o.i)}<span>${o.m}</span></button>`).join('')}</div>`;
  $('scene').onclick = e => { const b = e.target.closest('.carte'); if (b) { saute(b); dire(MOTS[k][b.dataset.i].m); } };
}

/* Alphabet, chiffres, couleurs : une grande image et toutes les touches */
let deja = 0;
const objets = (n, i) => `<div class="objets">${`<span>${img(i)}</span>`.repeat(n)}</div>`;
function panneau() {
  const T = MOTS[k];
  $('scene').innerHTML = `<div class="vitrine" id="vitrine"></div><div class="touches ${k}">${T.map((o, i) => `<button type="button" data-i="${i}" aria-label="${o.m}">${o.v}</button>`).join('')}</div>`;
  const montre = o => {
    $('vitrine').innerHTML = P.abc ? `<span class="glyphe">${o.m}</span><div>${img(o.i)}<b>${o.w}</b></div>` : P.nb ? `<span class="glyphe">${o.m}</span>${objets(o.n, 'red-apple')}` : `${o.v}<b>${o.m}</b>`;
    saute($('vitrine'));
    $('scene').querySelectorAll('.touches button').forEach((b, i) => b.classList.toggle('la', T[i] === o));
  };
  montre(T[0]);
  $('scene').onclick = e => { const b = e.target.closest('.touches button'); if (!b) return; const o = T[b.dataset.i]; montre(o); dire(P.abc ? `${o.d}. ${o.d}, comme ${o.w}.` : o.d); };
}

/* Tracer : le doigt remplit la lettre */
function tracer() {
  const o = serie[tour], N = 360, q = `Trace ${o.ca} avec ton doigt.`;
  $('scene').innerHTML = pas() + `<canvas class="ardoise" id="ardoise" width="${N}" height="${N}" aria-label="${o.m} à tracer"></canvas><div class="suite"><button type="button" class="clair" data-re>Effacer</button><button type="button" data-suite>Encore un</button></div>`;
  $('dit').textContent = nb(`Trace ${o.cat} avec ton doigt.`); dire(q);
  const x = $('ardoise').getContext('2d', { willReadFrequently: true });
  let total = 0, fini = false, prec = null;
  const compte = bleu => { const d = x.getImageData(0, 0, N, N).data; let n = 0; for (let i = 0; i < d.length; i += 16) if (d[i + 3] > 128 && (!bleu || d[i] < 120)) n++; return n; };
  const pret = () => { x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, N, N); x.fillStyle = '#d9d4ea'; x.font = `700 ${o.m.length > 1 ? 250 : 330}px Andika,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; const b = x.measureText(o.m); x.fillText(o.m, N / 2, N / 2 + (b.actualBoundingBoxAscent - b.actualBoundingBoxDescent) / 2); total = compte(); x.globalCompositeOperation = 'source-atop'; x.strokeStyle = '#3b2fb0'; x.lineWidth = 58; x.lineCap = x.lineJoin = 'round'; fini = false; };
  pret();
  const ici = e => { const r = $('ardoise').getBoundingClientRect(); return [(e.clientX - r.left) * N / r.width, (e.clientY - r.top) * N / r.height]; };
  const trait = e => { if (!prec) return; const p = ici(e); x.beginPath(); x.moveTo(...prec); x.lineTo(p[0] + .1, p[1]); x.stroke(); prec = p; };
  const c = $('ardoise');
  c.onpointerdown = e => { try { c.setPointerCapture(e.pointerId); } catch (_) {} prec = ici(e); trait(e); };
  c.onpointermove = trait;
  c.onpointerup = c.onpointercancel = () => { prec = null; if (!fini && compte(true) > total * .82) { fini = true; saute(c); $('dit').textContent = nb(`Bravo ! ${o.m}`); dire(`Bravo ! ${o.d}.`); } };
  $('scene').onclick = e => {
    if (e.target.closest('[data-re]')) pret();
    else if (e.target.closest('[data-suite]')) { tour++; tour < serie.length ? tracer() : fete('tracer'); }
  };
}

function prenom() {
  const L = [...PRENOM], ordre = melange(L.map((_, i) => i)); let n = 0;
  const nom = l => MOTS.alphabet.find(o => o.m === l).d;
  const demande = () => { $('dit').textContent = nb(`Où est ${L[n]} ?`); dire(`Où est ${nom(L[n])} ?`); };
  $('scene').innerHTML = `<div class="cases">${L.map(l => `<span>${l}</span>`).join('')}</div><div class="lettres">${ordre.map(i => `<button type="button" class="carte" data-i="${i}" aria-label="${L[i]}"><span class="glyphe">${L[i]}</span></button>`).join('')}</div>`;
  const cases = $('scene').querySelectorAll('.cases span'); cases[0].classList.add('la');
  $('dit').textContent = nb(`Écris ton nom ! Où est ${L[0]} ?`); dire(`Écris ton nom ! Où est ${nom(L[0])} ?`);
  $('scene').onclick = e => {
    const b = e.target.closest('.carte'); if (!b || n >= L.length) return;
    const l = L[b.dataset.i]; saute(b);
    if (l !== L[n]) { dire(`Ça, c’est ${nom(l)}. Où est ${nom(L[n])} ?`); return; }
    cases[n].className = 'ok'; b.style.visibility = 'hidden'; b.disabled = true; n++;
    if (n < L.length) { cases[n].classList.add('la'); demande(); }
    else { $('dit').textContent = 'Ghita'; dire(`${L.map(nom).join(', ')}. Ghita !`, () => fete('prenom')); }
  };
}

function compter() {
  const n = serie[tour], [un, plus, i] = A_COMPTER[(tour + n) % A_COMPTER.length]; let c = 0;
  $('scene').innerHTML = pas() + `<div class="compte">${Array(n).fill(`<button type="button" class="carte" aria-label="${un}">${img(i)}<span></span></button>`).join('')}</div>`;
  $('dit').textContent = 'Touche et compte.'; dire('Touche et compte.');
  $('scene').onclick = e => {
    const b = e.target.closest('.carte'); if (!b || b.classList.contains('bon')) return;
    c++; b.classList.add('bon'); b.querySelector('span').textContent = c; saute(b);
    if (c < n) { dire(NOMBRES[c - 1]); return; }
    const t = n === 1 ? un : `${NOMBRES[n - 1]} ${plus}`;
    $('dit').textContent = nb(`${n} ${n === 1 ? un.split(' ')[1] : plus} !`);
    dire(`${NOMBRES[n - 1]}. Bravo ! Il y a ${t}.`, () => { tour++; tour < serie.length ? compter() : fete('compter'); });
  };
}

function associer() {
  const [quoi, rep, coul, i] = serie[tour], q = `De quelle couleur ${quoi} ?`, T = MOTS.couleurs.filter(o => !['noir', 'blanc'].includes(o.m));
  /* orange, rouge, rose et brun se ressemblent : jamais deux proches ensemble */
  const proches = ['rouge', 'orange', 'rose', 'brun'], but = T.find(o => o.m === coul);
  const autres = melange(T.filter(o => o !== but && !(proches.includes(coul) && proches.includes(o.m)))), choix = melange([but, autres[0], autres.find((o, j) => j && !(proches.includes(o.m) && proches.includes(autres[0].m)))]);
  $('scene').innerHTML = pas() + `<div class="carte seule modele">${img(i)}</div><div class="pots">${choix.map((o, j) => `<button type="button" data-i="${j}" aria-label="${o.m}">${o.v}</button>`).join('')}</div>`;
  $('dit').textContent = nb(q); dire(q);
  let fini = false;
  $('scene').onclick = e => {
    if (e.target.closest('.modele')) { if (!fini) dire(q); return; }
    const b = e.target.closest('.pots button'); if (!b || fini) return; saute(b);
    const o = choix[b.dataset.i];
    if (o !== but) { dire(`Ça, c’est ${o.ca}. ${q}`); return; }
    fini = true; b.classList.add('la'); $('dit').textContent = nb(`Bravo ! ${rep}.`);
    dire(`Bravo ! ${rep}.`, () => { tour++; tour < serie.length ? associer() : fete('associer'); });
  };
}

function peindre(d) {
  let c = MOTS.couleurs[0];
  $('scene').innerHTML = `<svg class="dessin" viewBox="0 0 400 300" role="img" aria-label="Dessin à peindre">${DESSINS[d]}</svg><div class="touches couleurs">${MOTS.couleurs.map((o, i) => `<button type="button" data-i="${i}" class="${i ? '' : 'la'}" aria-label="${o.m}">${o.v}</button>`).join('')}</div><div class="suite"><button type="button" class="clair" data-autre>Autre dessin</button><button type="button" data-fini>Fini</button></div>`;
  $('dit').textContent = nb('Choisis une couleur et peins !'); dire('Choisis une couleur et peins !');
  $('scene').onclick = e => {
    const b = e.target.closest('.touches button');
    if (b) { c = MOTS.couleurs[b.dataset.i]; $('scene').querySelectorAll('.touches button').forEach(x => x.classList.toggle('la', x === b)); dire(c.m); }
    else if (e.target.closest('.z')) e.target.style.fill = c.c;
    else if (e.target.closest('[data-autre]')) peindre((d + 1) % DESSINS.length);
    else if (e.target.closest('[data-fini]')) fete('peindre');
  };
}

function trouver() {
  const but = serie[tour], n = tour < 2 ? 1 : 2;
  const choix = melange([but, ...melange((P.nb ? MOTS[k].slice(0, 5) : MOTS[k]).filter(o => o !== but)).slice(0, n)]);
  const q = but.q || (P.phrase ? `Trouve : ${but.m}` : `Où ${but.pl ? 'sont' : 'est'} ${but.m} ?`);
  $('scene').innerHTML = pas() + `<div class="choix">${choix.map((o, i) => `<button type="button" class="carte" data-i="${i}" aria-label="${o.m}">${o.v || img(o.i)}</button>`).join('')}</div><div class="suite"><button type="button" class="clair" data-re aria-label="Réécouter">${img('speaker-high-volume')}</button></div>`;
  $('dit').textContent = nb(but.qt || q); dire(q);
  let fini = false;
  $('scene').onclick = e => {
    if (e.target.closest('[data-re]')) { dire(q); return; }
    const b = e.target.closest('.carte'); if (!b || fini) return;
    const o = choix[b.dataset.i]; saute(b);
    if (o === but) {
      fini = true; b.classList.add('bon');
      const t = `${hasard(['Bravo', 'Super', 'Oui'])} ! ${P.phrase ? '' : but.pl ? 'Ce sont ' : 'C’est '}${but.m}${P.phrase ? '' : '.'}`;
      $('dit').textContent = nb(but.cat ? `Bravo ! C’est ${but.cat}.` : t);
      dire(but.ca ? `Bravo ! C’est ${but.ca}.` : t, () => { tour++; tour < serie.length ? trouver() : fete('trouver'); });
    } else {
      b.classList.add('non');
      dire(o.ca ? `Ça, c’est ${o.ca}. ${q}` : P.phrase ? `Ça, c’est : ${o.m} ${q}` : `Ça, ${o.pl ? 'ce sont' : 'c’est'} ${o.m}. ${q}`);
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
