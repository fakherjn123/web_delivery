export interface ProductCustomization {
  selectedFlavors: string[];
  selectedItems: Record<string, string[]>;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  tags: string[];
  rating?: "Highly rated" | string | number;
  calories?: string;
  wingsCount?: number;
  maxFlavors?: number;
  baseProductId?: string;
  customization?: ProductCustomization;
}

export interface Category {
  id: string;
  name: string;
  emoji: string;
  description: string;
  products: Product[];
  imageUrl: string;
}

export interface SuggestionGroup {
  categoryId: string;
  category: string;
  items: Product[];
}

export const productCategories: Category[] = [
  {
    id: "sandwichs",
    name: "SANDWICHS",
    emoji: "🥙",
    description: "Sandwichs tunisiens authentiques préparés à la minute.",
    imageUrl: "https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=800&q=80",
    products: [
      {
        id: "sandwich-fricasse",
        name: "Fricassé",
        description: "Pain frit garni de thon, harissa, pomme de terre, olive et câpres. Le classique tunisien par excellence.",
        price: 3.5,
        rating: "Highly rated",
        tags: ["Populaire", "Sandwichs"],
        imageUrl: "https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=400&q=80",
      },
      {
        id: "sandwich-tunisien",
        name: "Sandwich Tunisien",
        description: "Baguette croustillante garnie de thon, œuf dur, harrisa, citron confit et olives noires.",
        price: 4.0,
        tags: ["Sandwichs"],
        imageUrl: "https://images.unsplash.com/photo-1619740455993-9d6a4a5bf1c3?w=400&q=80",
      },
      {
        id: "sandwich-merguez",
        name: "Sandwich Merguez",
        description: "Merguez grillées dans une baguette avec frites, harissa et sauce tomate maison.",
        price: 5.0,
        tags: ["Sandwichs", "Grillé"],
        imageUrl: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&q=80",
      },
      {
        id: "sandwich-kafteji",
        name: "Sandwich Kafteji",
        description: "Légumes frits (poivrons, potiron, pommes de terre) mélangés à l'œuf avec harissa et citron.",
        price: 4.5,
        tags: ["Sandwichs", "Végétarien"],
        imageUrl: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400&q=80",
      },
    ],
  },
  {
    id: "plats",
    name: "PLATS CHAUDS",
    emoji: "🍲",
    description: "Plats traditionnels tunisiens cuisinés avec amour et épices authentiques.",
    imageUrl: "https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=800&q=80",
    products: [
      {
        id: "couscous-agneau",
        name: "Couscous Agneau",
        description: "Semoule fine avec ragoût d'agneau, légumes de saison, pois chiches et sauce rouge relevée.",
        price: 14.0,
        rating: "Highly rated",
        calories: "680 kcal",
        tags: ["Couscous", "Populaire"],
        imageUrl: "https://images.unsplash.com/photo-1541518763669-27fef04b14ea?w=400&q=80",
      },
      {
        id: "couscous-poulet",
        name: "Couscous Poulet",
        description: "Semoule légère avec morceaux de poulet fondants, légumes mijotés et bouillon parfumé.",
        price: 12.0,
        calories: "580 kcal",
        tags: ["Couscous"],
        imageUrl: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400&q=80",
      },
      {
        id: "lablabi",
        name: "Lablabi",
        description: "Soupe épaisse de pois chiches avec pain rassis, harissa, citron, cumin et huile d'olive. Le plat du peuple.",
        price: 7.0,
        rating: "Highly rated",
        tags: ["Soupe", "Populaire"],
        imageUrl: "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400&q=80",
      },
      {
        id: "tajine-tunisien",
        name: "Tajine Tunisien",
        description: "Omelette épaisse cuite au four avec viande hachée, fromage, persil et épices tunisiennes.",
        price: 9.0,
        tags: ["Plats"],
        imageUrl: "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=400&q=80",
      },
      {
        id: "ojja-merguez",
        name: "Ojja Merguez",
        description: "Œufs pochés dans une sauce tomate épicée avec merguez, poivrons et harissa.",
        price: 10.0,
        tags: ["Plats", "Épicé"],
        imageUrl: "https://images.unsplash.com/photo-1525351484163-7529414344d8?w=400&q=80",
      },
    ],
  },
  {
    id: "entrees",
    name: "ENTRÉES",
    emoji: "🥗",
    description: "Entrées fraîches et chaudes pour commencer votre repas en beauté.",
    imageUrl: "https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=800&q=80",
    products: [
      {
        id: "brik-oeuf",
        name: "Brik à l'œuf",
        description: "Feuille de brick croustillante farcie d'un œuf coulant, thon, câpres et persil. Craquant à souhait.",
        price: 3.0,
        rating: "Highly rated",
        tags: ["Entrées", "Populaire"],
        imageUrl: "https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=400&q=80",
      },
      {
        id: "salade-mechouia",
        name: "Salade Méchouia",
        description: "Poivrons et tomates grillés mixés avec ail, harissa, huile d'olive et thon. Fraîche et parfumée.",
        price: 5.0,
        calories: "180 kcal",
        tags: ["Entrées", "Végétarien"],
        imageUrl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&q=80",
      },
      {
        id: "chorba-frik",
        name: "Chorba Frik",
        description: "Soupe traditionnelle à base de blé vert concassé, agneau, tomate, coriandre et menthe fraîche.",
        price: 6.0,
        calories: "250 kcal",
        tags: ["Entrées", "Soupe"],
        imageUrl: "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400&q=80",
      },
      {
        id: "brik-fromage",
        name: "Brik au Fromage",
        description: "Feuille de brick dorée fourrée de fromage fondant, menthe et poivron. Idéale pour les gourmands.",
        price: 2.5,
        tags: ["Entrées"],
        imageUrl: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400&q=80",
      },
    ],
  },
  {
    id: "brochettes",
    name: "BROCHETTES",
    emoji: "🍢",
    description: "Viandes grillées à la braise avec épices et marinades maison.",
    imageUrl: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80",
    products: [
      {
        id: "brochette-agneau",
        name: "Brochette Agneau",
        description: "Morceaux d'agneau marinés aux épices (cumin, coriandre, tabel) et grillés à la braise. Servi avec pain.",
        price: 12.0,
        rating: "Highly rated",
        tags: ["Brochettes", "Grillé"],
        imageUrl: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&q=80",
      },
      {
        id: "brochette-poulet",
        name: "Brochette Poulet",
        description: "Poulet mariné au citron, ail, paprika et herbes fraîches, grillé à point. Tendre et savoureux.",
        price: 10.0,
        tags: ["Brochettes", "Grillé"],
        imageUrl: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400&q=80",
      },
      {
        id: "merguez-grillees",
        name: "Merguez Grillées (x4)",
        description: "4 saucisses merguez épicées grillées à la braise. Servies avec salade et pain maison.",
        price: 8.0,
        tags: ["Brochettes", "Épicé"],
        imageUrl: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&q=80",
      },
    ],
  },
  {
    id: "desserts",
    name: "DESSERTS",
    emoji: "🍰",
    description: "Pâtisseries orientales et douceurs tunisiennes faites maison.",
    imageUrl: "https://images.unsplash.com/photo-1519676867240-f03562e64548?w=800&q=80",
    products: [
      {
        id: "makroudh",
        name: "Makroudh",
        description: "Gâteau de semoule fourré aux dattes et parfumé à l'eau de fleur d'oranger. La fierté de Kairouan.",
        price: 1.5,
        rating: "Highly rated",
        tags: ["Desserts", "Pâtisserie"],
        imageUrl: "https://images.unsplash.com/photo-1519676867240-f03562e64548?w=400&q=80",
      },
      {
        id: "zlabia",
        name: "Zlabia",
        description: "Beignets en spirale trempés dans le miel, croustillants à l'extérieur et moelleux à l'intérieur.",
        price: 2.0,
        tags: ["Desserts", "Pâtisserie"],
        imageUrl: "https://images.unsplash.com/photo-1486427944299-d1955d23e34d?w=400&q=80",
      },
      {
        id: "baklawa",
        name: "Baklawa",
        description: "Feuilleté de pâte phyllo aux noix et pistaches, imbibé de miel et d'eau de rose. Un délice raffiné.",
        price: 2.5,
        tags: ["Desserts", "Pâtisserie"],
        imageUrl: "https://images.unsplash.com/photo-1519676867240-f03562e64548?w=400&q=80",
      },
      {
        id: "assida",
        name: "Assida au Zgougou",
        description: "Crème épaisse à base de graines de pin d'Alep, ornée de grenade et pistaches. Typique des fêtes.",
        price: 5.0,
        rating: "Highly rated",
        tags: ["Desserts"],
        imageUrl: "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&q=80",
      },
    ],
  },
  {
    id: "boissons",
    name: "BOISSONS",
    emoji: "🍵",
    description: "Boissons chaudes et fraîches pour accompagner votre repas.",
    imageUrl: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=800&q=80",
    products: [
      {
        id: "the-menthe",
        name: "Thé à la Menthe",
        description: "Thé vert parfumé à la menthe fraîche avec sucre. Servi traditionnel dans un verre à l'orientale.",
        price: 2.0,
        rating: "Highly rated",
        tags: ["Boissons", "Chaud"],
        imageUrl: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=400&q=80",
      },
      {
        id: "cafe-turc",
        name: "Café Turc",
        description: "Café noir fort préparé à la cezve, avec une mousse crémeuse. Parfumé à la cardamome.",
        price: 1.5,
        tags: ["Boissons", "Chaud"],
        imageUrl: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&q=80",
      },
      {
        id: "jus-grenade",
        name: "Jus de Grenade Frais",
        description: "Jus de grenade pressée à la minute, riche en antioxydants. Rafraîchissant et naturel.",
        price: 4.0,
        tags: ["Boissons", "Frais", "Naturel"],
        imageUrl: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400&q=80",
      },
      {
        id: "limonade-menthe",
        name: "Limonade Menthe",
        description: "Citron pressé avec menthe fraîche, eau gazeuze et sirop de sucre. Idéale par temps chaud.",
        price: 3.0,
        tags: ["Boissons", "Frais"],
        imageUrl: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400&q=80",
      },
      {
        id: "eau-minerale",
        name: "Eau Minérale",
        description: "Eau minérale fraîche 50cl.",
        price: 0.5,
        tags: ["Boissons"],
        imageUrl: "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=400&q=80",
      },
    ],
  },
];
