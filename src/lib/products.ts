import { Product } from "./types";

// بيانات وهمية مؤقتة — استبدلها بمنتجات حقيقية لاحقاً
export const products: Product[] = [
  {
    id: "1",
    name: "Cute Bear Keychain",
    nameAr: "ميدالية دب كيوت",
    description: "Handmade polymer clay keychain with a cute bear design.",
    descriptionAr: "ميدالية مصنوعة يدوياً من الصلصال البوليمري بتصميم دب كيوت.",
    price: 85,
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=600&h=600&fit=crop",
    category: "accessories",
    isBestSeller: true,
    isNew: true,
    stock: 12,
  },
  {
    id: "2",
    name: "Mini Gift Box Set",
    nameAr: "طقم علب هدايا صغيرة",
    description: "Set of 3 handmade decorative mini boxes perfect for small gifts.",
    descriptionAr: "طقم من 3 علب صغيرة مزخرفة يدوياً مثالية للهدايا الصغيرة.",
    price: 120,
    image: "https://images.unsplash.com/photo-1513885535751-8b9238bd345a?w=600&h=600&fit=crop",
    category: "gifts",
    isBestSeller: true,
    stock: 8,
  },
  {
    id: "3",
    name: "Handmade Candle",
    nameAr: "شمعة يدوية",
    description: "Soy wax candle with soft vanilla scent, hand-poured.",
    descriptionAr: "شمعة من شمع الصويا برائحة فانيليا ناعمة، مصبوبة يدوياً.",
    price: 95,
    image: "https://images.unsplash.com/photo-1602607388960-4c5f5b0b5b5b?w=600&h=600&fit=crop",
    category: "home",
    isNew: true,
    stock: 15,
  },
  {
    id: "4",
    name: "Crochet Flower Brooch",
    nameAr: "بروش وردة كروشيه",
    description: "Delicate crochet flower brooch in soft pastel colors.",
    descriptionAr: "بروش وردة كروشيه رقيقة بألوان باستيل ناعمة.",
    price: 65,
    image: "https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=600&h=600&fit=crop",
    category: "accessories",
    isBestSeller: true,
    stock: 20,
  },
  {
    id: "5",
    name: "Resin Coaster Set",
    nameAr: "طقم كوسترز ريزن",
    description: "Set of 4 handmade resin coasters with gold flakes.",
    descriptionAr: "طقم من 4 كوسترز ريزن يدوية مع رقائق ذهبية.",
    price: 180,
    image: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=600&h=600&fit=crop",
    category: "home",
    isNew: true,
    stock: 6,
  },
  {
    id: "6",
    name: "Felt Animal Plush",
    nameAr: "دُمية حيوان فيلت",
    description: "Soft handmade felt animal plush toy for kids.",
    descriptionAr: "دُمية حيوان ناعمة من الفيلت مصنوعة يدوياً للأطفال.",
    price: 150,
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=600&h=600&fit=crop",
    category: "toys",
    stock: 10,
  },
  {
    id: "7",
    name: "Embroidered Pouch",
    nameAr: "محفظة مطرزة",
    description: "Small embroidered pouch for coins or jewelry.",
    descriptionAr: "محفظة صغيرة مطرزة للعملات أو المجوهرات.",
    price: 75,
    image: "https://images.unsplash.com/photo-1590874103328-eac38a674fdc?w=600&h=600&fit=crop",
    category: "accessories",
    isNew: true,
    stock: 14,
  },
  {
    id: "8",
    name: "Wooden Photo Stand",
    nameAr: "ستاند صور خشبي",
    description: "Hand-painted wooden photo stand with cute design.",
    descriptionAr: "ستاند صور خشبي مرسوم يدوياً بتصميم كيوت.",
    price: 110,
    image: "https://images.unsplash.com/photo-1513519245088-0e12902e35ca?w=600&h=600&fit=crop",
    category: "home",
    stock: 9,
  },
];

export function getProductById(id: string) {
  return products.find((p) => p.id === id);
}

export function getBestSellers() {
  return products.filter((p) => p.isBestSeller);
}

export function getNewProducts() {
  return products.filter((p) => p.isNew);
}
