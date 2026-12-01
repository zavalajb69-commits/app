// Catálogo de arreglos. Precios en centavos de MXN.
// Para la demo se usan emojis y degradados en lugar de fotos; en producción, cambiar `image` por fotos reales.

export type Occasion = "Amor" | "Cumpleaños" | "Disculpas" | "Condolencias" | "Agradecimiento" | "Recupérate";

export type Product = {
  id: string;
  name: string;
  description: string;
  priceCents: number;
  emoji: string;
  gradient: string; // clases de Tailwind
  occasions: Occasion[];
  bestseller?: boolean;
};

export const PRODUCTS: Product[] = [
  {
    id: "rosas-rojas-12",
    name: "Docena de rosas rojas",
    description: "12 rosas rojas de tallo largo con follaje y papel coreano. El clásico que nunca falla.",
    priceCents: 89900,
    emoji: "🌹",
    gradient: "from-rose-200 to-red-300 dark:from-rose-900 dark:to-red-950",
    occasions: ["Amor", "Disculpas"],
    bestseller: true,
  },
  {
    id: "caja-rosas-24",
    name: "Caja de 24 rosas",
    description: "Caja redonda con 24 rosas a elegir entre rojo, rosa o blanco. Para impresionar de verdad.",
    priceCents: 159900,
    emoji: "🎁",
    gradient: "from-pink-200 to-rose-300 dark:from-pink-900 dark:to-rose-950",
    occasions: ["Amor", "Cumpleaños"],
  },
  {
    id: "girasoles",
    name: "Ramo de girasoles",
    description: "6 girasoles con flores silvestres. Alegría instantánea para cualquier día.",
    priceCents: 64900,
    emoji: "🌻",
    gradient: "from-amber-200 to-yellow-300 dark:from-amber-900 dark:to-yellow-950",
    occasions: ["Cumpleaños", "Agradecimiento", "Recupérate"],
    bestseller: true,
  },
  {
    id: "tulipanes",
    name: "Tulipanes en florero",
    description: "10 tulipanes de temporada en florero de cristal, listos para lucir.",
    priceCents: 99900,
    emoji: "🌷",
    gradient: "from-fuchsia-200 to-pink-300 dark:from-fuchsia-900 dark:to-pink-950",
    occasions: ["Cumpleaños", "Agradecimiento"],
  },
  {
    id: "mixto-primavera",
    name: "Arreglo mixto primavera",
    description: "Gerberas, alstroemerias y rosas en tonos pastel, en base de cerámica.",
    priceCents: 74900,
    emoji: "💐",
    gradient: "from-violet-200 to-pink-200 dark:from-violet-900 dark:to-pink-950",
    occasions: ["Cumpleaños", "Recupérate", "Agradecimiento"],
  },
  {
    id: "orquidea",
    name: "Orquídea en maceta",
    description: "Orquídea phalaenopsis de dos varas. Dura semanas y es fácil de cuidar.",
    priceCents: 84900,
    emoji: "🪻",
    gradient: "from-purple-200 to-violet-300 dark:from-purple-900 dark:to-violet-950",
    occasions: ["Agradecimiento", "Recupérate"],
  },
  {
    id: "rosas-globo",
    name: "Rosas con globo y chocolates",
    description: "6 rosas, globo metálico de ‘Feliz cumpleaños’ o ‘Te quiero’ y caja de chocolates.",
    priceCents: 94900,
    emoji: "🎈",
    gradient: "from-red-200 to-orange-200 dark:from-red-900 dark:to-orange-950",
    occasions: ["Cumpleaños", "Amor"],
  },
  {
    id: "condolencias-blanco",
    name: "Arreglo de condolencias",
    description: "Lirios y rosas blancas en arreglo sobrio. Entrega en domicilio, funeraria o capilla.",
    priceCents: 119900,
    emoji: "🤍",
    gradient: "from-stone-100 to-slate-200 dark:from-stone-800 dark:to-slate-900",
    occasions: ["Condolencias"],
  },
];

export const OCCASIONS: Occasion[] = ["Amor", "Cumpleaños", "Disculpas", "Condolencias", "Agradecimiento", "Recupérate"];

export const getProduct = (id: string) => PRODUCTS.find((p) => p.id === id);
