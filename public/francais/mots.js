'use strict';
/* Pour ajouter un mot : [mot avec son article, image du dossier img]. Un « + » devant le mot = pluriel. */
const PIECES = {
  cuisine: { nom: 'La cuisine', fond: '#ffb938', sol: '#d9822b', deco: ['pot-of-food', 'cooking', 'baguette-bread'], mots: [
    ['le lait', 'glass-of-milk'], ['le pain', 'baguette-bread'], ['la pomme', 'red-apple'], ['la banane', 'banana'],
    ['le fromage', 'cheese-wedge'], ['l’œuf', 'egg'], ['la carotte', 'carrot'], ['la fraise', 'strawberry']] },
  chambre: { nom: 'La chambre', fond: '#c79bea', sol: '#8d5bb8', deco: ['bed', 'teddy-bear', 'dress'], mots: [
    ['la robe', 'dress'], ['le pantalon', 'jeans'], ['+les chaussettes', 'socks'], ['+les chaussures', 'running-shoe'],
    ['le manteau', 'coat'], ['+les gants', 'gloves'], ['le foulard', 'scarf'], ['le lit', 'bed']] },
  bain: { nom: 'La salle de bain', fond: '#6fd0d6', sol: '#2f9aa6', deco: ['bathtub', 'soap', 'toothbrush'], mots: [
    ['la main', 'hand-with-fingers-splayed'], ['le pied', 'foot'], ['l’œil', 'eye'], ['le nez', 'nose'],
    ['la bouche', 'mouth'], ['l’oreille', 'ear'], ['la dent', 'tooth'], ['la jambe', 'leg']] },
  salon: { nom: 'Le salon', fond: '#ff9d8a', sol: '#cf5a4a', deco: ['couch-and-lamp', 'potted-plant', 'woman'], qui: true, mots: [
    ['maman', 'woman'], ['papa', 'man'], ['la sœur', 'girl'], ['le frère', 'boy'],
    ['le bébé', 'baby'], ['mamie', 'old-woman'], ['papi', 'old-man']] },
  garage: { nom: 'Le garage', fond: '#8fb4f2', sol: '#4a6db0', deco: ['automobile', 'bicycle', 'tractor'], mots: [
    ['la voiture', 'automobile'], ['le bus', 'bus'], ['le vélo', 'bicycle'], ['le train', 'locomotive'],
    ['l’avion', 'airplane'], ['le camion', 'delivery-truck'], ['le bateau', 'sailboat'], ['le tracteur', 'tractor']] },
  chansons: { nom: 'Les chansons', fond: '#ff8fb8', sol: '#c94f80', deco: ['radio', 'musical-notes', 'bell'], chansons: true },
  grenier: { nom: 'Les petits mots', fond: '#ffd95e', sol: '#e0a92c', deco: ['waving-hand', 'red-heart'], phrase: true, mots: [
    ['Bonjour !', 'sun-with-face'], ['Au revoir !', 'waving-hand'], ['Merci !', 'wrapped-gift'], ['S’il te plaît.', 'folded-hands'],
    ['Bonne nuit !', 'crescent-moon'], ['J’ai faim.', 'fork-and-knife-with-plate'], ['J’ai soif.', 'cup-with-straw'], ['Je t’aime !', 'red-heart']] },
  jardin: { nom: 'Le jardin', fond: '#9fdc7f', sol: '#57a545', deco: ['deciduous-tree', 'cat-face', 'tulip'], mots: [
    ['le chat', 'cat-face'], ['le chien', 'dog-face'], ['le lapin', 'rabbit-face'], ['l’oiseau', 'bird'],
    ['la vache', 'cow-face'], ['la fleur', 'tulip'], ['l’arbre', 'deciduous-tree'], ['le soleil', 'sun']] },
  alphabet: { nom: 'L’alphabet', fond: '#ff8a7a', sol: '#c9483a', abc: true, enseigne: 'ABC' },
  chiffres: { nom: 'Les chiffres', fond: '#62c9f5', sol: '#1f7fb0', nb: true, enseigne: '123' },
  couleurs: { nom: 'Les couleurs', fond: '#ffe08a', sol: '#d9a531', coul: true, enseigne: '<i style="background:#e5383b"></i><i style="background:#2f7de1"></i><i style="background:#3aa845"></i>' },
  cour: { nom: 'On bouge !', fond: '#ffa95c', sol: '#d8712a', deco: ['clapping-hands', 'rabbit', 'lion'], bouge: true, mots: [
    ['Saute comme un lapin !', 'rabbit'], ['Tape dans tes mains !', 'clapping-hands'], ['Vole comme un oiseau !', 'bird'],
    ['Lève les bras !', 'raising-hands'], ['Marche comme un éléphant !', 'elephant'], ['Tourne, tourne, tourne !', 'dizzy'],
    ['Nage comme un poisson !', 'tropical-fish'], ['Rugis comme un lion !', 'lion'], ['Chut… Fais dodo.', 'sleeping-face']] }
};
/* Notes : hauteur + durée en temps. Comptines traditionnelles du domaine public. */
const CHANSONS = [
  { nom: 'Frère Jacques', image: 'bell', tempo: 132, lignes: [
    ['Frère Jacques, frère Jacques,', 'C41 D41 E41 C41 C41 D41 E41 C41'], ['Dormez-vous ? Dormez-vous ?', 'E41 F41 G42 E41 F41 G42'],
    ['Sonnez les matines ! Sonnez les matines !', 'G4.5 A4.5 G4.5 F4.5 E41 C41 G4.5 A4.5 G4.5 F4.5 E41 C41'], ['Ding, dang, dong. Ding, dang, dong.', 'C41 G31 C42 C41 G31 C42']] },
  { nom: 'Au clair de la lune', image: 'crescent-moon', tempo: 126, lignes: [
    ['Au clair de la lune,', 'C41 C41 C41 D41 E42 D42'], ['Mon ami Pierrot,', 'C41 E41 D41 D41 C44'],
    ['Prête-moi ta plume', 'C41 C41 C41 D41 E42 D42'], ['Pour écrire un mot.', 'C41 E41 D41 D41 C44'],
    ['Ma chandelle est morte,', 'D41 D41 D41 D41 A32 A32'], ['Je n’ai plus de feu.', 'D41 C41 B31 A31 G34'],
    ['Ouvre-moi ta porte,', 'C41 C41 C41 D41 E42 D42'], ['Pour l’amour de Dieu.', 'C41 E41 D41 D41 C44']] },
  { nom: 'Quand trois poules', image: 'chicken', tempo: 126, lignes: [
    ['Quand trois poules vont aux champs,', 'C41 C41 G41 G41 A41 A41 G42'], ['La première va devant.', 'F41 F41 E41 E41 D41 D41 C42'],
    ['La deuxième suit la première,', 'G41 G41 F41 F41 E41 E41 D42'], ['La troisième vient la dernière.', 'G41 G41 F41 F41 E41 E41 D42'],
    ['Quand trois poules vont aux champs,', 'C41 C41 G41 G41 A41 A41 G42'], ['La première va devant.', 'F41 F41 E41 E41 D41 D41 C42']] }
];
/* [lettre, nom de la lettre pour la voix, mot, image] */
const LETTRES = [
  ['A', 'a', 'avion', 'airplane'], ['B', 'bé', 'banane', 'banana'], ['C', 'cé', 'chat', 'cat-face'], ['D', 'dé', 'dauphin', 'dolphin'],
  ['E', 'eu', 'escargot', 'snail'], ['F', 'effe', 'fraise', 'strawberry'], ['G', 'gé', 'gâteau', 'birthday-cake'], ['H', 'ache', 'hérisson', 'hedgehog'],
  ['I', 'i', 'île', 'desert-island'], ['J', 'ji', 'jus', 'beverage-box'], ['K', 'ka', 'kangourou', 'kangaroo'], ['L', 'elle', 'lion', 'lion'],
  ['M', 'emme', 'maison', 'house'], ['N', 'enne', 'nuage', 'cloud'], ['O', 'o', 'oiseau', 'bird'], ['P', 'pé', 'pomme', 'red-apple'],
  ['Q', 'ku', 'quilles', 'bowling'], ['R', 'erre', 'renard', 'fox'], ['S', 'esse', 'soleil', 'sun'], ['T', 'té', 'tortue', 'turtle'],
  ['U', 'u', 'usine', 'factory'], ['V', 'vé', 'vache', 'cow-face'], ['W', 'double vé', 'wagon', 'railway-car'], ['X', 'ix', 'xylophone', 'xylophone'],
  ['Y', 'i grec', 'yo-yo', 'yo-yo'], ['Z', 'zède', 'zèbre', 'zebra']
];
const PRENOM = 'GHITA';
const NOMBRES = ['un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'];
/* [une chose, plusieurs choses, image] */
const A_COMPTER = [['une pomme', 'pommes', 'red-apple'], ['un lapin', 'lapins', 'rabbit-face'], ['une fraise', 'fraises', 'strawberry'], ['un ballon', 'ballons', 'balloon'], ['une fleur', 'fleurs', 'tulip'], ['un poisson', 'poissons', 'tropical-fish']];
const COULEURS = { rouge: '#e5383b', bleu: '#2f7de1', jaune: '#ffd21f', vert: '#3aa845', orange: '#ff8a1f', violet: '#8a4fd0', rose: '#ff8fc0', brun: '#8a5a34', noir: '#25222e', blanc: '#ffffff' };
/* [question, réponse, couleur, image] */
const DE_COULEUR = [['est la pomme', 'La pomme est rouge', 'rouge', 'red-apple'], ['est la banane', 'La banane est jaune', 'jaune', 'banana'], ['est la grenouille', 'La grenouille est verte', 'vert', 'frog'],
  ['est la robe', 'La robe est bleue', 'bleu', 'dress'], ['est la carotte', 'La carotte est orange', 'orange', 'carrot'], ['est le raisin', 'Le raisin est violet', 'violet', 'grapes'],
  ['est le cochon', 'Le cochon est rose', 'rose', 'pig'], ['est l’ours', 'L’ours est brun', 'brun', 'bear']];
/* Dessins à peindre : chaque forme avec class="z" se colorie */
const DESSINS = [
  '<path class="z" d="M285 150l90-65v130z"/><path class="z" d="M130 82q55-65 115 0z"/><ellipse class="z" cx="180" cy="150" rx="125" ry="80"/><path class="z" d="M150 76q42 74 0 148 55 10 80-8 36-66 0-132-25-18-80-8z"/><circle cx="100" cy="130" r="11" fill="#2b2350"/>',
  '<path class="z" d="M193 170h14v115h-14z"/><path class="z" d="M200 270q-70 5-80-50 65-5 80 50z"/><path class="z" d="M200 270q70 5 80-50-65-5-80 50z"/><circle class="z" cx="200" cy="55" r="37"/><circle class="z" cx="252" cy="93" r="37"/><circle class="z" cx="232" cy="154" r="37"/><circle class="z" cx="168" cy="154" r="37"/><circle class="z" cx="148" cy="93" r="37"/><circle class="z" cx="200" cy="108" r="30"/>',
  '<path class="z" d="M190 145Q90 20 45 70t120 100z"/><path class="z" d="M210 145Q310 20 355 70T235 170z"/><path class="z" d="M190 160Q70 170 90 235t105-40z"/><path class="z" d="M210 160q120 10 100 75t-105-40z"/><circle class="z" cx="100" cy="95" r="18"/><circle class="z" cx="300" cy="95" r="18"/><ellipse class="z" cx="200" cy="160" rx="17" ry="75"/><path d="M192 88q-8-40-32-48M208 88q8-40 32-48" fill="none"/>',
  '<path class="z" d="M85 140h230v140H85z"/><path class="z" d="M55 145L200 30l145 115z"/><path class="z" d="M170 200h60v80h-60z"/><path class="z" d="M105 165h45v45h-45z"/><path class="z" d="M250 165h45v45h-45z"/><circle class="z" cx="200" cy="100" r="19"/>'
];
