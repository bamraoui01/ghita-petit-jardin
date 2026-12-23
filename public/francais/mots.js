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
