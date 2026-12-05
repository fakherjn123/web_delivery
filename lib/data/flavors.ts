export interface Flavor {
  id: string;
  name: string;
  description: string;
  emoji?: string;
}

export const flavors: Flavor[] = [
  {
    id: "harissa",
    name: "Harissa",
    emoji: "🌶️",
    description:
      "La reine des sauces tunisiennes. Piment rouge, ail, coriandre et huile d'olive. Brûlante et irrésistible.",
  },
  {
    id: "tabel",
    name: "Tabel",
    emoji: "🌿",
    description:
      "Mélange d'épices tunisien à base de coriandre, carvi, ail séché et piment. Le secret de nos grillades.",
  },
  {
    id: "chermoula",
    name: "Chermoula",
    emoji: "🧄",
    description:
      "Marinade parfumée à base d'herbes fraîches, ail, citron, cumin et paprika. Idéale pour les poissons et viandes.",
  },
  {
    id: "ras-el-hanout",
    name: "Ras el Hanout",
    emoji: "🫙",
    description:
      "Mélange royal de plus de 20 épices : cannelle, curcuma, gingembre, poivre noir et bien plus. Complexe et envoûtant.",
  },
  {
    id: "citron-confit",
    name: "Citron Confit",
    emoji: "🍋",
    description:
      "Citrons marinés dans le sel pendant des semaines. Un goût intense, acidulé et légèrement amer qui sublime tout plat.",
  },
  {
    id: "kamoun",
    name: "Kamoun (Cumin)",
    emoji: "🌾",
    description:
      "Le cumin tunisien, utilisé dans presque tous les plats. Chaud, terreux et légèrement amer. Incontournable.",
  },
];
