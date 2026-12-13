export type Category = 'robes' | 'hauts' | 'sacs' | 'chaussures' | 'accessoires';

export type Product = {
  id: string;
  name: string;
  price: number;
  oldPrice?: number;
  category: Category;
  image: string;
  tagline: string;
  description: string;
  colors: { name: string; hex: string }[];
  sizes: string[];
  rating: number;
  reviews: number;
  badge?: string;
  tryOn?: {
    zone: 'haut' | 'bas' | 'pieds' | 'tete' | 'main';
    tint: string;
    /** silhouette d'incrustation */
    shape?: 'robe' | 'ensemble' | 'sac' | 'chaussure' | 'lunettes' | 'turban' | 'boucles';
    /** PNG détouré (fond transparent) utilisé pour l'incrustation */
    cutout?: string;
  };
  stock: number;
};

export const CATEGORIES: { id: Category | 'tout'; label: string; icon: string; sub: string }[] = [
  { id: 'tout', label: 'Tout', icon: '✦', sub: 'La collection' },
  { id: 'robes', label: 'Robes', icon: '◈', sub: 'Soirée & jour' },
  { id: 'hauts', label: 'Ensembles', icon: '❖', sub: 'Coordonnés' },
  { id: 'sacs', label: 'Sacs', icon: '◆', sub: 'Maroquinerie' },
  { id: 'chaussures', label: 'Chaussures', icon: '◇', sub: 'Talons & sneakers' },
  { id: 'accessoires', label: 'Accessoires', icon: '✧', sub: 'Bijoux & lunettes' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'robe-doree',
    name: 'Robe Majesté',
    price: 28500,
    oldPrice: 34000,
    category: 'robes',
    image: '/img/p-robe-doree.jpg',
    tagline: 'Satin doré, drapé à l’épaule',
    description:
      'Une robe de soirée en satin lourd, drapée à l’épaule et fendue sur la jambe. Coupe sirène qui épouse la silhouette. Doublure satinée, fermeture invisible au dos.',
    colors: [
      { name: 'Or champagne', hex: '#D8B05C' },
      { name: 'Noir profond', hex: '#1A1618' },
      { name: 'Rose poudré', hex: '#E3A0B2' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    rating: 4.9,
    reviews: 128,
    badge: 'Best-seller',
    tryOn: { zone: 'haut', tint: '#D8B05C' , shape: 'robe', cutout: '/img/cut/p-robe-doree.png' },
    stock: 7,
  },
  {
    id: 'ensemble-rose',
    name: 'Ensemble Impératrice',
    price: 24000,
    category: 'hauts',
    image: '/img/p-ensemble-rose.jpg',
    tagline: 'Blazer court & pantalon fluide',
    description:
      'Ensemble deux pièces en satin rose : blazer cropped à manches longues et pantalon large taille haute. Le duo parfait pour un déjeuner chic ou un mariage.',
    colors: [
      { name: 'Rose poudré', hex: '#E3A0B2' },
      { name: 'Ivoire', hex: '#F1E6D8' },
      { name: 'Bordeaux', hex: '#6B2136' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    rating: 4.8,
    reviews: 96,
    badge: 'Nouveau',
    tryOn: { zone: 'haut', tint: '#E3A0B2' , shape: 'ensemble', cutout: '/img/cut/p-ensemble-rose.png' },
    stock: 12,
  },
  {
    id: 'ensemble-blanc',
    name: 'Ensemble Lumière',
    price: 21000,
    oldPrice: 26000,
    category: 'hauts',
    image: '/img/p-ensemble-blanc.jpg',
    tagline: 'Lin ivoire, top & jupe longue',
    description:
      'Coordonné en lin lavé ivoire : top sans manches et jupe longue fluide. Respirant, idéal pour la chaleur de Cotonou, du bureau au sunset.',
    colors: [
      { name: 'Ivoire', hex: '#F1E6D8' },
      { name: 'Sable', hex: '#D5C0A6' },
    ],
    sizes: ['S', 'M', 'L'],
    rating: 4.7,
    reviews: 61,
    tryOn: { zone: 'haut', tint: '#F1E6D8' , shape: 'ensemble', cutout: '/img/cut/p-ensemble-blanc.png' },
    stock: 9,
  },
  {
    id: 'sac-majeste',
    name: 'Sac Majesté',
    price: 32000,
    category: 'sacs',
    image: '/img/p-sac-majeste.jpg',
    tagline: 'Cuir matelassé, chaîne dorée',
    description:
      'Sac à main en cuir grainé matelassé, chaîne dorée et fermoir couronne signature OlaShop. Doublure en suédine, poche intérieure zippée.',
    colors: [
      { name: 'Or', hex: '#D8B05C' },
      { name: 'Noir', hex: '#1A1618' },
      { name: 'Nude', hex: '#C9A38B' },
    ],
    sizes: ['Unique'],
    rating: 5,
    reviews: 47,
    badge: 'Pièce signature',
    tryOn: { zone: 'main', tint: '#D8B05C' , shape: 'sac', cutout: '/img/cut/p-sac-majeste.png' },
    stock: 4,
  },
  {
    id: 'pochette-rose',
    name: 'Pochette Rose',
    price: 18500,
    category: 'sacs',
    image: '/img/p-pochette.jpg',
    tagline: 'Mini sac chaîne, rose poudré',
    description:
      'Pochette compacte en cuir matelassé rose avec chaîne dorée amovible. Se porte à l’épaule ou en bandoulière. L’essentiel du soir.',
    colors: [
      { name: 'Rose poudré', hex: '#E3A0B2' },
      { name: 'Noir', hex: '#1A1618' },
    ],
    sizes: ['Unique'],
    rating: 4.8,
    reviews: 33,
    tryOn: { zone: 'main', tint: '#E3A0B2' , shape: 'sac', cutout: '/img/cut/p-pochette-rose.png' },
    stock: 8,
  },
  {
    id: 'escarpins-or',
    name: 'Escarpins Éclat',
    price: 26500,
    category: 'chaussures',
    image: '/img/p-escarpins.jpg',
    tagline: 'Talon 10 cm, finition métallisée',
    description:
      'Escarpins à bout pointu en cuir métallisé or, talon aiguille de 10 cm avec semelle intérieure rembourrée. La touche finale de chaque tenue.',
    colors: [
      { name: 'Or', hex: '#D8B05C' },
      { name: 'Argent', hex: '#C9CDD2' },
    ],
    sizes: ['36', '37', '38', '39', '40', '41'],
    rating: 4.6,
    reviews: 74,
    badge: 'Coup de cœur',
    tryOn: { zone: 'pieds', tint: '#D8B05C' , shape: 'chaussure', cutout: '/img/cut/p-escarpins-or.png' },
    stock: 11,
  },
  {
    id: 'sneakers-blanc',
    name: 'Sneakers Prestige',
    price: 23000,
    oldPrice: 27000,
    category: 'chaussures',
    image: '/img/p-sneakers.jpg',
    tagline: 'Cuir blanc, détails dorés',
    description:
      'Sneakers premium en cuir blanc, semelle épaisse et détails dorés. Confort toute la journée, style affûté du matin au soir.',
    colors: [
      { name: 'Blanc', hex: '#F7F4EF' },
      { name: 'Noir', hex: '#1A1618' },
    ],
    sizes: ['36', '37', '38', '39', '40', '41'],
    rating: 4.7,
    reviews: 88,
    tryOn: { zone: 'pieds', tint: '#F7F4EF' , shape: 'chaussure', cutout: '/img/cut/p-sneakers-blanc.png' },
    stock: 15,
  },
  {
    id: 'lunettes-cat',
    name: 'Lunettes Cat-Eye',
    price: 12000,
    category: 'accessoires',
    image: '/img/p-lunettes.jpg',
    tagline: 'Monture dorée, verres dégradés',
    description:
      'Lunettes de soleil cat-eye à monture dorée et verres dégradés rose. Protection UV400, étui rigide OlaShop inclus.',
    colors: [
      { name: 'Or / rose', hex: '#D8B05C' },
      { name: 'Noir', hex: '#1A1618' },
    ],
    sizes: ['Unique'],
    rating: 4.9,
    reviews: 152,
    tryOn: { zone: 'tete', tint: '#D8B05C' , shape: 'lunettes', cutout: '/img/cut/p-lunettes-cat.png' },
    stock: 20,
  },
  {
    id: 'turban-rose',
    name: 'Turban Soie Rose',
    price: 8500,
    category: 'accessoires',
    image: '/img/p-turban.jpg',
    tagline: 'Soie satinée, broche dorée',
    description:
      'Turban en soie satinée rose avec broche dorée amovible. Se noue de plusieurs façons, protège les cheveux et couronne chaque tenue.',
    colors: [
      { name: 'Rose poudré', hex: '#E3A0B2' },
      { name: 'Or', hex: '#D8B05C' },
      { name: 'Noir', hex: '#1A1618' },
    ],
    sizes: ['Unique'],
    rating: 4.8,
    reviews: 41,
    tryOn: { zone: 'tete', tint: '#E3A0B2' , shape: 'turban', cutout: '/img/cut/p-turban-rose.png' },
    stock: 18,
  },
  {
    id: 'hoops-or',
    name: 'Créoles Impériales',
    price: 9500,
    category: 'accessoires',
    image: '/img/p-hoops.jpg',
    tagline: 'Laiton martelé plaqué or',
    description:
      'Grandes créoles en laiton martelé plaqué or 18 carats. Légères malgré leur taille, elles captent la lumière à chaque mouvement.',
    colors: [
      { name: 'Or', hex: '#D8B05C' },
      { name: 'Or rose', hex: '#E0A388' },
    ],
    sizes: ['Unique'],
    rating: 5,
    reviews: 96,
    badge: 'Best-seller',
    tryOn: { zone: 'tete', tint: '#D8B05C' , shape: 'boucles', cutout: '/img/cut/p-hoops-or.png' },
    stock: 24,
  },
];

export const findProduct = (id?: string) => PRODUCTS.find((p) => p.id === id);

export const formatPrice = (n: number) =>
  new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n) + ' F';

export const SHOP = {
  name: 'OlaShop',
  phone: '22967021811',
  phonePretty: '+229 67 02 18 11',
  whatsapp: '22967021811',
  city: 'Cotonou, Bénin',
  instagram: '@olashop',
  delivery: 1500,
  freeDeliveryFrom: 40000,
};
