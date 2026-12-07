/*
 * What changed in MockupLab, newest first, for the « Nouveautés » page (/nouveautes, /en/whats-new).
 * Written for the people who use the app (not the commit log): one line per change they can see.
 * Add a release at the top when something visible ships.
 */

export type Tag = 'new' | 'improved' | 'fixed';
type Text = { fr: string; en: string };
export interface Release {
  /** ISO day the release went out. */
  date: string;
  title: Text;
  items: (Text & { tag: Tag })[];
}

export const RELEASES: Release[] = [
  {
    date: '2026-12-07',
    title: { fr: 'Créer des mock-ups depuis Claude', en: 'Make mock-ups from Claude' },
    items: [
      { tag: 'new', fr: 'Un serveur MCP : demande un mock-up à Claude (ou à une autre IA) en une phrase, il crée l’image sur ton ordinateur. Rien n’est envoyé.', en: 'An MCP server: ask Claude (or another AI) for a mock-up in one sentence, and it renders the picture on your computer. Nothing is uploaded.' },
      { tag: 'new', fr: 'Une page MCP qui explique comment l’installer dans Claude Code, Claude Desktop ou Cursor, et quoi lui demander.', en: 'An MCP page that shows how to install it in Claude Code, Claude Desktop or Cursor, and what to ask.' },
    ],
  },
  {
    date: '2026-11-25',
    title: { fr: 'Une page À propos, et une seule barre partout', en: 'An About page, and one bar everywhere' },
    items: [
      { tag: 'new', fr: 'Cette page : tout ce qui change dans MockupLab, version après version.', en: 'This page: everything that changes in MockupLab, release after release.' },
      { tag: 'new', fr: 'Une page À propos : qui fait MockupLab, pourquoi, et comment il a été développé.', en: 'An About page: who makes MockupLab, why, and how it was built.' },
      { tag: 'new', fr: 'Le choix FR / EN toujours visible dans la barre du haut.', en: 'The FR / EN switch always in sight in the top bar.' },
      { tag: 'improved', fr: 'La même barre du haut sur l’accueil et dans le Studio.', en: 'The same top bar on the landing page and in the Studio.' },
      { tag: 'fixed', fr: 'Studio photo : un objet posé debout s’arrête là où le sol est encore plat (il était coupé en biais dans l’arrondi du fond).', en: 'Photo studio: a standing object stops where the floor is still flat (the curve of the backdrop cut it on a slant).' },
    ],
  },
  {
    date: '2026-11-24',
    title: { fr: 'Une nouvelle adresse, des mises à jour automatiques', en: 'A new address, updates on their own' },
    items: [
      { tag: 'new', fr: 'MockupLab est désormais à l’adresse mockuplab.luca-leone.ch, hébergé en Suisse.', en: 'MockupLab now lives at mockuplab.luca-leone.ch, hosted in Switzerland.' },
      { tag: 'improved', fr: 'Une nouvelle version s’installe d’elle-même, au moment où l’onglet n’est pas utilisé — jamais pendant un export.', en: 'A new version installs itself while the tab is not in use — never during an export.' },
    ],
  },
  {
    date: '2026-11-17',
    title: { fr: 'Des appareils plus fidèles, et l’éditeur sur téléphone', en: 'More faithful devices, and the editor on phones' },
    items: [
      { tag: 'new', fr: 'L’éditeur fonctionne sur téléphone : barre compacte, pages du Studio en onglets en bas de l’écran.', en: 'The editor works on phones: a compact bar, the Studio’s pages as tabs at the bottom of the screen.' },
      { tag: 'new', fr: 'Une capture déposée ou collée sur l’accueil ouvre le Studio avec le mock-up déjà fait.', en: 'A capture dropped or pasted on the landing page opens the Studio with the mock-up already made.' },
      { tag: 'improved', fr: 'Phone Pro et téléphone classique refaits aux mesures des modèles actuels (bords, coins, bloc photo).', en: 'Phone Pro and the classic phone rebuilt to the measurements of current models (borders, corners, camera block).' },
      { tag: 'improved', fr: 'Rapide devient une galerie : Tout, Épuré ou Mis en scène, la première image en grand.', en: 'Rapide becomes a gallery: All, Plain or Staged, the first picture shown large.' },
      { tag: 'improved', fr: 'Studio clair plus défini : les reflets sur le métal et les écrans sont plus nets.', en: 'A more defined light studio: crisper highlights on metal and screens.' },
      { tag: 'improved', fr: 'T-shirt, enveloppe et montre redessinés pour des proportions réalistes.', en: 'T-shirt, envelope and watch redrawn to realistic proportions.' },
      { tag: 'fixed', fr: 'Les vues « Face » et « Dessus » visent l’appareil sélectionné.', en: 'The “Front” and “Top” views aim at the selected device.' },
    ],
  },
  {
    date: '2026-11-16',
    title: { fr: 'Plus rapide, en français et en anglais', en: 'Faster, in French and in English' },
    items: [
      { tag: 'new', fr: 'Une version anglaise complète, à l’adresse /en/.', en: 'A complete English version, at /en/.' },
      { tag: 'improved', fr: 'L’accueil s’affiche avant que l’éditeur 3D ne soit chargé : la page apparaît presque instantanément.', en: 'The landing page shows before the 3D editor has loaded: the page appears almost instantly.' },
      { tag: 'improved', fr: 'L’histoire 3D de l’accueil se joue aussi sur téléphone.', en: 'The landing page’s 3D story plays on phones too.' },
      { tag: 'new', fr: 'Une FAQ en bas de l’accueil.', en: 'An FAQ at the bottom of the landing page.' },
      { tag: 'improved', fr: 'Nouvelle identité : un logo en relief, un seul bleu partout, de nouvelles polices.', en: 'A new identity: a logo with depth, one blue everywhere, new typefaces.' },
    ],
  },
  {
    date: '2026-10-21',
    title: { fr: 'Du verre, une histoire en 3D et Rapide par couleur', en: 'Glass, a 3D story and Rapide by colour' },
    items: [
      { tag: 'new', fr: 'Rapide par couleur : une teinte de studio, et six photos prêtes (face, trois-quarts, podium, dessus…).', en: 'Rapide by colour: one studio tint, six ready photos (front, three-quarter, podium, top…).' },
      { tag: 'new', fr: 'L’accueil raconte l’app en 3D : les appareils suivent le défilement, dans les deux sens.', en: 'The landing page tells the app’s story in 3D: the devices follow the scroll, both ways.' },
      { tag: 'improved', fr: 'Panneaux en verre dépoli, et la scène 3D occupe toute la fenêtre du Studio.', en: 'Frosted-glass panels, and the 3D scene fills the whole Studio window.' },
      { tag: 'improved', fr: 'Projet : la palette est tirée des images, puis chaque couleur se modifie à la main.', en: 'Projet: the palette comes from the images, then each colour can be changed by hand.' },
      { tag: 'improved', fr: 'Les écrans s’enchaînent en fondu, sauf si les animations réduites sont demandées.', en: 'Screens cross-fade into each other, unless reduced motion is requested.' },
    ],
  },
  {
    date: '2026-10-20',
    title: { fr: 'Un Studio plus clair, un seul export', en: 'A clearer Studio, one export' },
    items: [
      { tag: 'new', fr: 'Une fenêtre unique pour exporter une image ou une vidéo, avec des aperçus animés.', en: 'One window to export an image or a video, with animated previews.' },
      { tag: 'new', fr: '« Voir sur… » : le mock-up dans un post Insta, une story, un TikTok ou une vidéo YouTube.', en: '“View on…”: the mock-up inside an Insta post, a story, a TikTok or a YouTube video.' },
      { tag: 'new', fr: 'Chaque export garde ses réglages et peut être repris plus tard.', en: 'Every export keeps its settings and can be picked up again later.' },
      { tag: 'new', fr: 'Des projets nommés, avec une page qui liste tous leurs exports.', en: 'Named projects, with a page listing all their exports.' },
      { tag: 'new', fr: 'Un téléphone « réseau social » qui montre l’image dans un post, une story ou un Reel.', en: 'A “social” phone that shows the image inside a post, a story or a Reel.' },
      { tag: 'improved', fr: 'Un catalogue d’appareils en fenêtre, une page Décor réorganisée (la couleur de fond d’abord).', en: 'A device catalogue in its own window, a reorganised Décor page (the background colour first).' },
      { tag: 'improved', fr: 'Tous les imprimés ont leurs formats et « Adapter à mon image ».', en: 'Every print has its sizes and “Adapt to my image”.' },
    ],
  },
  {
    date: '2026-10-13',
    title: { fr: 'Des modes clairs, l’impression et les réseaux sociaux', en: 'Clear modes, print and social media' },
    items: [
      { tag: 'improved', fr: 'L’accueil fait choisir un mode d’abord, et chaque mode explique à quoi il sert.', en: 'The landing page asks for a mode first, and each mode explains what it is for.' },
      { tag: 'new', fr: 'Formats d’impression réels (affiche, flyer, carte postale, carte de visite) et « Adapter à mon image ».', en: 'Real print sizes (poster, flyer, postcard, business card) and “Adapt to my image”.' },
      { tag: 'new', fr: 'Formats réseaux sociaux au pixel près : Insta, Story, TikTok, YouTube, LinkedIn, Pinterest.', en: 'Social formats to the exact pixel: Insta, Story, TikTok, YouTube, LinkedIn, Pinterest.' },
      { tag: 'new', fr: 'Vidéo : une « boucle parfaite » pour les plans qui ne bouclent pas d’eux-mêmes.', en: 'Video: a “perfect loop” for shots that don’t loop by themselves.' },
      { tag: 'new', fr: 'Projet : des couleurs de pack tirées des images ou de la marque.', en: 'Projet: pack colours taken from the images or from the brand.' },
      { tag: 'improved', fr: 'Des adresses claires : /studio, /rapide, /projet.', en: 'Clean addresses: /studio, /rapide, /projet.' },
    ],
  },
  {
    date: '2026-10-12',
    title: { fr: 'Une nouvelle interface, trois modes', en: 'A new interface, three modes' },
    items: [
      { tag: 'new', fr: 'Trois modes : Studio pour composer, Rapide pour un mock-up en un clic, Projet pour un pack complet.', en: 'Three modes: Studio to compose, Rapide for a one-click mock-up, Projet for a full pack.' },
      { tag: 'new', fr: 'Plusieurs projets, chacun avec ses images et ses exports.', en: 'Several projects, each with its images and exports.' },
      { tag: 'new', fr: 'Import de PDF : la première page devient une image.', en: 'PDF import: the first page becomes an image.' },
      { tag: 'new', fr: 'MockupLab s’installe comme une app et fonctionne hors ligne.', en: 'MockupLab installs like an app and works offline.' },
    ],
  },
  {
    date: '2026-10-05',
    title: { fr: 'Les débuts', en: 'The beginning' },
    items: [
      { tag: 'new', fr: 'Un studio 3D dans le navigateur : téléphones, tablettes, ordinateurs, écrans, montre et fenêtre de navigateur.', en: 'A 3D studio in the browser: phones, tablets, laptops, displays, a watch and a browser window.' },
      { tag: 'new', fr: 'Fonds, décors, lumière, caméra et sol, avec de vrais matériaux photographiés.', en: 'Backgrounds, sets, light, camera and floor, with real photographed materials.' },
      { tag: 'new', fr: 'Compositions de plusieurs appareils, texte et logo, sauvegarde automatique.', en: 'Several devices in one scene, text and logo, autosave.' },
      { tag: 'new', fr: 'Imprimés et objets, affichage urbain, kit de marque.', en: 'Prints and objects, signage, a brand kit.' },
      { tag: 'new', fr: 'Variantes, export en série, animations et export vidéo, import de modèles .glb.', en: 'Variants, batch export, animation and video export, .glb model import.' },
    ],
  },
];
