// Catálogo de arreglos. Precios en centavos de MXN.
// Imagen de cada arreglo, en este orden: foto subida desde /admin → foto de banco (`photo`) → ilustración (`art`).

import type { Art } from "@/components/ArrangementArt";

export type Occasion = "Amor" | "Cumpleaños" | "Disculpas" | "Condolencias" | "Agradecimiento" | "Recupérate";

export type Product = {
  id: string;
  name: string;
  description: string;
  priceCents: number;
  emoji: string;
  art: Art;
  // Foto de banco de imágenes de dominio público, de referencia hasta que la florería suba la suya desde /admin.
  photo?: { src: string; source: string; license: string; url: string };
  gradient: string; // clases de Tailwind
  occasions: Occasion[];
  bestseller?: boolean;
};

export const PRODUCTS: Product[] = [
  {
    id: "rosas-rojas-12",
    photo: { src: "/fotos/rosas-rojas-12.jpg", source: "WordPress Photo Directory", license: "CC0 1.0", url: "https://wordpress.org/photos/photo/3976af714f/" },
    art: { container: "wrap", paper: "#d6b48a", flowers: [{ kind: "rose", color: "#dc2626", count: 12 }, { kind: "filler", color: "#ffffff", count: 6 }] },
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
    photo: { src: "/fotos/caja-rosas-24.jpg", source: "StockSnap", license: "CC0 1.0", url: "https://stocksnap.io/photo/box-pink-GIWDYUAVTC" },
    art: { container: "box", paper: "#1c1917", flowers: [{ kind: "rose", color: "#e11d48", count: 24 }], dome: { cy: 205, rx: 100, ry: 38, size: 0.9 } },
    name: "Caja de 24 rosas",
    description: "Caja redonda con 24 rosas a elegir entre rojo, rosa o blanco. Para impresionar de verdad.",
    priceCents: 159900,
    emoji: "🎁",
    gradient: "from-pink-200 to-rose-300 dark:from-pink-900 dark:to-rose-950",
    occasions: ["Amor", "Cumpleaños"],
  },
  {
    id: "girasoles",
    photo: { src: "/fotos/girasoles.jpg", source: "Flickr", license: "Dominio público", url: "https://www.flickr.com/photos/41284017@N08/8425085741" },
    art: { container: "wrap", paper: "#c4a574", flowers: [{ kind: "sunflower", color: "#fbbf24", count: 6 }, { kind: "filler", color: "#c4b5fd", count: 6 }], dome: { cy: 165, rx: 92, ry: 66, size: 1.05 } },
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
    photo: { src: "/fotos/tulipanes.webp", source: "rawpixel", license: "CC0 1.0", url: "https://www.rawpixel.com/image/5907212/photo-image-background-flower-public-domain" },
    art: { container: "vase", flowers: [{ kind: "tulip", color: "#ec4899", count: 5 }, { kind: "tulip", color: "#a855f7", count: 5 }], dome: { cy: 160, rx: 85, ry: 60, size: 1.1 } },
    name: "Tulipanes en florero",
    description: "10 tulipanes de temporada en florero de cristal, listos para lucir.",
    priceCents: 99900,
    emoji: "🌷",
    gradient: "from-fuchsia-200 to-pink-300 dark:from-fuchsia-900 dark:to-pink-950",
    occasions: ["Cumpleaños", "Agradecimiento"],
  },
  {
    id: "mixto-primavera",
    photo: { src: "/fotos/mixto-primavera.webp", source: "rawpixel", license: "CC0 1.0", url: "https://www.rawpixel.com/image/6037127/photo-image-background-flower-public-domain" },
    art: { container: "pot", paper: "#e7e5e4", flowers: [{ kind: "gerbera", color: "#f472b6", count: 4 }, { kind: "rose", color: "#fdba74", count: 4 }, { kind: "gerbera", color: "#fde047", count: 3 }, { kind: "filler", color: "#c4b5fd", count: 5 }], dome: { cy: 175, rx: 100, ry: 68, size: 1 } },
    name: "Arreglo mixto primavera",
    description: "Gerberas, alstroemerias y rosas en tonos pastel, en base de cerámica.",
    priceCents: 74900,
    emoji: "💐",
    gradient: "from-violet-200 to-pink-200 dark:from-violet-900 dark:to-pink-950",
    occasions: ["Cumpleaños", "Recupérate", "Agradecimiento"],
  },
  {
    id: "orquidea",
    photo: { src: "/fotos/orquidea.jpg", source: "WordPress Photo Directory", license: "CC0 1.0", url: "https://wordpress.org/photos/photo/9746abb8cb/" },
    art: { container: "orchid", paper: "#fafaf9", flowers: [{ kind: "lily", color: "#f0abfc", count: 6 }] },
    name: "Orquídea en maceta",
    description: "Orquídea phalaenopsis de dos varas. Dura semanas y es fácil de cuidar.",
    priceCents: 84900,
    emoji: "🪻",
    gradient: "from-purple-200 to-violet-300 dark:from-purple-900 dark:to-violet-950",
    occasions: ["Agradecimiento", "Recupérate"],
  },
  {
    id: "rosas-globo",
    photo: { src: "/fotos/rosas-globo.jpg", source: "StockSnap", license: "CC0 1.0", url: "https://stocksnap.io/photo/box-red-KTXVUK1OWR" },
    art: { container: "wrap", paper: "#fbcfe8", flowers: [{ kind: "rose", color: "#dc2626", count: 6 }, { kind: "filler", color: "#ffffff", count: 5 }], extras: ["balloon", "chocolates"], dome: { cy: 180, rx: 78, ry: 55, size: 1.05 } },
    name: "Rosas con globo y chocolates",
    description: "6 rosas, globo metálico de ‘Feliz cumpleaños’ o ‘Te quiero’ y caja de chocolates.",
    priceCents: 94900,
    emoji: "🎈",
    gradient: "from-red-200 to-orange-200 dark:from-red-900 dark:to-orange-950",
    occasions: ["Cumpleaños", "Amor"],
  },
  {
    id: "condolencias-blanco",
    photo: { src: "/fotos/condolencias-blanco.webp", source: "rawpixel", license: "CC0 1.0", url: "https://www.rawpixel.com/image/5965535/bouquet-roses-and-white-lilies" },
    art: { container: "stand", flowers: [{ kind: "lily", color: "#ffffff", count: 6 }, { kind: "rose", color: "#f5f5f4", count: 7 }, { kind: "filler", color: "#ffffff", count: 4 }], dome: { cy: 160, rx: 105, ry: 72, size: 1 } },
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
