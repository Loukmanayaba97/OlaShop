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
  /** numéro de modèle, cité par la cliente sur WhatsApp (« le N° 07 ») */
  numero: string;
  /** mention factuelle uniquement (ex. « Nouveau ») — jamais de « best-seller » inventé */
  badge?: string;
  /** présent = essayable (vêtements seulement pour la démo) */
  tryOn?: { zone: 'haut' | 'bas' | 'pieds' | 'tete' | 'main'; tint: string };
  stock: number;
};

export const CATEGORIES: { id: Category | 'tout'; label: string; sub: string }[] = [
  { id: 'tout', label: 'Tout', sub: 'La collection' },
  { id: 'robes', label: 'Robes', sub: 'Soirée & jour' },
  { id: 'hauts', label: 'Ensembles', sub: 'Coordonnés' },
  { id: 'sacs', label: 'Sacs', sub: 'Maroquinerie' },
  { id: 'chaussures', label: 'Chaussures', sub: 'Talons & sneakers' },
  { id: 'accessoires', label: 'Accessoires', sub: 'Bijoux & lunettes' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'robe-doree',
    numero: '01',
    name: 'Robe Majesté',
    price: 28500,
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
    tryOn: { zone: 'haut', tint: '#D8B05C' },
    stock: 7,
  },
  {
    id: 'ensemble-rose',
    numero: '02',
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
    tryOn: { zone: 'haut', tint: '#E3A0B2' },
    stock: 12,
  },
  {
    id: 'ensemble-blanc',
    numero: '03',
    name: 'Ensemble Lumière',
    price: 21000,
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
    tryOn: { zone: 'haut', tint: '#F1E6D8' },
    stock: 9,
  },
  {
    id: 'sac-majeste',
    numero: '04',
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
    stock: 4,
  },
  {
    id: 'pochette-rose',
    numero: '05',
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
    stock: 8,
  },
  {
    id: 'escarpins-or',
    numero: '06',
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
    stock: 11,
  },
  {
    id: 'sneakers-blanc',
    numero: '07',
    name: 'Sneakers Prestige',
    price: 23000,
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
    stock: 15,
  },
  {
    id: 'lunettes-cat',
    numero: '08',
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
    stock: 20,
  },
  {
    id: 'turban-rose',
    numero: '09',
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
    stock: 18,
  },
  {
    id: 'hoops-or',
    numero: '10',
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
  /** à renseigner quand la propriétaire l'aura confirmé */
  instagram: '',
  delivery: 1500,
  freeDeliveryFrom: 40000,
};
