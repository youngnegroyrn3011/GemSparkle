import { useState, useEffect } from "react";
import { getTranslations, type SupportedLanguage, type TranslationTexts } from "@/lib/translations";

export interface LanguageTranslations {
  // Navigation
  home: string;
  products: string;
  categories: string;
  cart: string;
  admin: string;
  
  // Product related
  addToCart: string;
  price: string;
  description: string;
  inStock: string;
  outOfStock: string;
  viewDetails: string;
  
  // Cart related
  cartEmpty: string;
  total: string;
  checkout: string;
  quantity: string;
  remove: string;
  
  // Common actions
  save: string;
  cancel: string;
  edit: string;
  delete: string;
  confirm: string;
  loading: string;
  
  // Collection categories
  healingStones: string;
  birthstones: string;
  rareSpecimens: string;
  rawCrystals: string;
  
  // Company info
  aboutUs: string;
  contactUs: string;
  whatsappSupport: string;
  locations: string;
  
  // Quality assurance
  authenticGemstones: string;
  premiumQuality: string;
  trustedSource: string;
  
  // Hero section
  heroTitle: string;
  heroSubtitle: string;
  heroTitleEnd: string;
  heroDescription: string;
  exploreCollection: string;
  browseCategories: string;
  
  // Best Seller section
  bestSellerMonth: string;
  featuredPremium: string;
  bestSellerDescription: string;
  addToCartFree: string;
  limitedStock: string;
  
  // New Arrivals section  
  newArrivals: string;
  freshFromMines: string;
  newArrivalsDescription: string;
  viewAllNew: string;
  
  // Wholesale section
  wholesaleDivision: string;
  professionalWholesale: string;
  wholesaleDescription: string;
  downloadCatalog: string;
  becomePartner: string;
  applyWholesale: string;
  contactWholesale: string;
}

const translations: Record<string, LanguageTranslations> = {
  en: {
    // Navigation
    home: "Home",
    products: "Products", 
    categories: "Categories",
    cart: "Cart",
    admin: "Admin",
    
    // Product related
    addToCart: "Add to Cart",
    price: "Price",
    description: "Description",
    inStock: "In Stock",
    outOfStock: "Out of Stock",
    viewDetails: "View Details",
    
    // Cart related
    cartEmpty: "Your cart is empty",
    total: "Total",
    checkout: "Checkout",
    quantity: "Quantity",
    remove: "Remove",
    
    // Common actions
    save: "Save",
    cancel: "Cancel",
    edit: "Edit",
    delete: "Delete",
    confirm: "Confirm",
    loading: "Loading...",
    
    // Collection categories
    healingStones: "Healing Stones",
    birthstones: "Birthstones",
    rareSpecimens: "Rare Specimens",
    rawCrystals: "Raw Crystals",
    
    // Company info
    aboutUs: "About Us",
    contactUs: "Contact Us",
    whatsappSupport: "WhatsApp Support",
    locations: "Our Locations",
    
    // Quality assurance
    authenticGemstones: "Authentic Gemstones",
    premiumQuality: "Premium Quality",
    trustedSource: "Trusted Source",
    
    // Hero section
    heroTitle: "Discover the",
    heroSubtitle: "Natural Beauty",
    heroTitleEnd: "of Premium Gemstones",
    heroDescription: "Handpicked collection of rare and exquisite gemstones, each telling its own unique story through millions of years of natural formation.",
    exploreCollection: "Explore Collection",
    browseCategories: "Browse Categories",
    
    // Best Seller section
    bestSellerMonth: "Best Seller of the Month",
    featuredPremium: "Featured Premium Gemstone",
    bestSellerDescription: "Our most popular gemstone this month, loved by customers worldwide for its exceptional beauty and healing properties.",
    addToCartFree: "Add to Cart - Free Shipping",
    limitedStock: "Limited Stock",
    
    // New Arrivals section
    newArrivals: "New Arrivals",
    freshFromMines: "Fresh from the Mines",
    newArrivalsDescription: "Latest additions to our collection, featuring newly discovered specimens and rare finds from our global network of trusted suppliers.",
    viewAllNew: "View All New Arrivals",
    
    // Wholesale section
    wholesaleDivision: "Wholesale Division",
    professionalWholesale: "Professional Wholesale Catalog",
    wholesaleDescription: "Premium gemstone collections for jewelry designers, collectors, and retail partners. Competitive pricing with certified authenticity guarantees.",
    downloadCatalog: "Download Catalog",
    becomePartner: "Become a Wholesale Partner",
    applyWholesale: "Apply for Wholesale Account",
    contactWholesale: "Contact Wholesale Team"
  },
  
  no: {
    // Navigation
    home: "Hjem",
    products: "Produkter",
    categories: "Kategorier", 
    cart: "Handlekurv",
    admin: "Admin",
    
    // Product related
    addToCart: "Legg i handlekurv",
    price: "Pris",
    description: "Beskrivelse",
    inStock: "På lager",
    outOfStock: "Utsolgt",
    viewDetails: "Se detaljer",
    
    // Cart related
    cartEmpty: "Handlekurven din er tom",
    total: "Totalt",
    checkout: "Til kasse",
    quantity: "Antall",
    remove: "Fjern",
    
    // Common actions
    save: "Lagre",
    cancel: "Avbryt",
    edit: "Rediger",
    delete: "Slett",
    confirm: "Bekreft",
    loading: "Laster...",
    
    // Collection categories
    healingStones: "Helbredende steiner",
    birthstones: "Fødselsteiner",
    rareSpecimens: "Sjeldne eksemplarer",
    rawCrystals: "Rå krystaller",
    
    // Company info
    aboutUs: "Om oss",
    contactUs: "Kontakt oss",
    whatsappSupport: "WhatsApp støtte",
    locations: "Våre lokasjoner",
    
    // Quality assurance
    authenticGemstones: "Ekte edelsteiner",
    premiumQuality: "Premium kvalitet",
    trustedSource: "Pålitelig kilde",
    
    // Hero section
    heroTitle: "Oppdag den",
    heroSubtitle: "Naturlige Skjønnhet",
    heroTitleEnd: "av Premium Edelsteiner",
    heroDescription: "Håndplukket samling av sjeldne og utsøkte edelsteiner, hver forteller sin egen unike historie gjennom millioner av år med naturlig dannelse.",
    exploreCollection: "Utforsk Samlingen",
    browseCategories: "Bla Gjennom Kategorier"
  },
  
  sw: {
    // Navigation
    home: "Nyumbani",
    products: "Bidhaa",
    categories: "Makundi",
    cart: "Kikapu",
    admin: "Msimamizi",
    
    // Product related
    addToCart: "Ongeza kwenye kikapu",
    price: "Bei",
    description: "Maelezo",
    inStock: "Ipo",
    outOfStock: "Imeisha",
    viewDetails: "Ona maelezo",
    
    // Cart related
    cartEmpty: "Kikapu chako ni tupu",
    total: "Jumla",
    checkout: "Malipo",
    quantity: "Idadi",
    remove: "Ondoa",
    
    // Common actions
    save: "Hifadhi",
    cancel: "Ghairi",
    edit: "Hariri",
    delete: "Futa",
    confirm: "Thibitisha",
    loading: "Inapakia...",
    
    // Collection categories
    healingStones: "Mawe ya uponyaji",
    birthstones: "Mawe ya kuzaliwa",
    rareSpecimens: "Viwango nadra",
    rawCrystals: "Fuwele ghafi",
    
    // Company info
    aboutUs: "Kuhusu sisi",
    contactUs: "Wasiliana nasi",
    whatsappSupport: "Msaada wa WhatsApp",
    locations: "Maeneo yetu",
    
    // Quality assurance
    authenticGemstones: "Vito halisi",
    premiumQuality: "Ubora wa juu",
    trustedSource: "Chanzo cha kuaminika",
    
    // Hero section
    heroTitle: "Gundua",
    heroSubtitle: "Uzuri wa Asili",
    heroTitleEnd: "wa Vito vya Hali ya Juu",
    heroDescription: "Mkusanyiko wa kipekee wa vito vya ajabu na vya nadra, kila kimoja kinasimuliza hadithi yake ya kipekee kupitia mamilioni ya miaka ya uumbaji wa asili.",
    exploreCollection: "Chunguza Mkusanyiko",
    browseCategories: "Vinjari Makundi"
  },
  
  fr: {
    // Navigation
    home: "Accueil",
    products: "Produits",
    categories: "Catégories",
    cart: "Panier",
    admin: "Admin",
    
    // Product related
    addToCart: "Ajouter au panier",
    price: "Prix",
    description: "Description",
    inStock: "En stock",
    outOfStock: "Rupture de stock",
    viewDetails: "Voir les détails",
    
    // Cart related
    cartEmpty: "Votre panier est vide",
    total: "Total",
    checkout: "Commander",
    quantity: "Quantité",
    remove: "Supprimer",
    
    // Common actions
    save: "Enregistrer",
    cancel: "Annuler",
    edit: "Modifier",
    delete: "Supprimer",
    confirm: "Confirmer",
    loading: "Chargement...",
    
    // Collection categories
    healingStones: "Pierres de guérison",
    birthstones: "Pierres de naissance",
    rareSpecimens: "Spécimens rares",
    rawCrystals: "Cristaux bruts",
    
    // Company info
    aboutUs: "À propos de nous",
    contactUs: "Contactez-nous",
    whatsappSupport: "Support WhatsApp",
    locations: "Nos emplacements",
    
    // Quality assurance
    authenticGemstones: "Pierres précieuses authentiques",
    premiumQuality: "Qualité premium",
    trustedSource: "Source de confiance",
    
    // Hero section
    heroTitle: "Découvrez la",
    heroSubtitle: "Beauté Naturelle",
    heroTitleEnd: "des Pierres Précieuses Premium",
    heroDescription: "Collection triée sur le volet de pierres précieuses rares et exquises, chacune racontant sa propre histoire unique à travers des millions d'années de formation naturelle.",
    exploreCollection: "Explorer la Collection",
    browseCategories: "Parcourir les Catégories"
  },
  
  de: {
    // Navigation
    home: "Startseite",
    products: "Produkte",
    categories: "Kategorien",
    cart: "Warenkorb",
    admin: "Admin",
    
    // Product related
    addToCart: "In den Warenkorb",
    price: "Preis",
    description: "Beschreibung",
    inStock: "Auf Lager",
    outOfStock: "Ausverkauft",
    viewDetails: "Details anzeigen",
    
    // Cart related
    cartEmpty: "Ihr Warenkorb ist leer",
    total: "Gesamt",
    checkout: "Zur Kasse",
    quantity: "Menge",
    remove: "Entfernen",
    
    // Common actions
    save: "Speichern",
    cancel: "Abbrechen",
    edit: "Bearbeiten",
    delete: "Löschen",
    confirm: "Bestätigen",
    loading: "Laden...",
    
    // Collection categories
    healingStones: "Heilsteine",
    birthstones: "Geburtssteine",
    rareSpecimens: "Seltene Exemplare",
    rawCrystals: "Rohkristalle",
    
    // Company info
    aboutUs: "Über uns",
    contactUs: "Kontaktieren Sie uns",
    whatsappSupport: "WhatsApp Support",
    locations: "Unsere Standorte",
    
    // Quality assurance
    authenticGemstones: "Echte Edelsteine",
    premiumQuality: "Premium Qualität",
    trustedSource: "Vertrauensvolle Quelle",
    
    // Hero section
    heroTitle: "Entdecken Sie die",
    heroSubtitle: "Natürliche Schönheit",
    heroTitleEnd: "von Premium Edelsteinen",
    heroDescription: "Handverlesene Sammlung seltener und exquisiter Edelsteine, von denen jeder seine eigene einzigartige Geschichte durch Millionen von Jahren natürlicher Entstehung erzählt.",
    exploreCollection: "Sammlung Erkunden",
    browseCategories: "Kategorien Durchsuchen"
  },
  
  es: {
    // Navigation
    home: "Inicio",
    products: "Productos",
    categories: "Categorías",
    cart: "Carrito",
    admin: "Admin",
    
    // Product related
    addToCart: "Añadir al carrito",
    price: "Precio",
    description: "Descripción",
    inStock: "En stock",
    outOfStock: "Agotado",
    viewDetails: "Ver detalles",
    
    // Cart related
    cartEmpty: "Tu carrito está vacío",
    total: "Total",
    checkout: "Finalizar compra",
    quantity: "Cantidad",
    remove: "Eliminar",
    
    // Common actions
    save: "Guardar",
    cancel: "Cancelar",
    edit: "Editar",
    delete: "Eliminar",
    confirm: "Confirmar",
    loading: "Cargando...",
    
    // Collection categories
    healingStones: "Piedras curativas",
    birthstones: "Piedras natales",
    rareSpecimens: "Especímenes raros",
    rawCrystals: "Cristales en bruto",
    
    // Company info
    aboutUs: "Acerca de nosotros",
    contactUs: "Contáctanos",
    whatsappSupport: "Soporte WhatsApp",
    locations: "Nuestras ubicaciones",
    
    // Quality assurance
    authenticGemstones: "Gemas auténticas",
    premiumQuality: "Calidad premium",
    trustedSource: "Fuente confiable",
    
    // Hero section
    heroTitle: "Descubra la",
    heroSubtitle: "Belleza Natural",
    heroTitleEnd: "de Gemas Premium",
    heroDescription: "Colección seleccionada a mano de gemas raras y exquisitas, cada una contando su propia historia única a través de millones de años de formación natural.",
    exploreCollection: "Explorar Colección",
    browseCategories: "Explorar Categorías"
  },
  
  ar: {
    // Navigation
    home: "الرئيسية",
    products: "المنتجات",
    categories: "الفئات",
    cart: "السلة",
    admin: "المدير",
    
    // Product related
    addToCart: "أضف إلى السلة",
    price: "السعر",
    description: "الوصف",
    inStock: "متوفر",
    outOfStock: "نفذت الكمية",
    viewDetails: "عرض التفاصيل",
    
    // Cart related
    cartEmpty: "سلتك فارغة",
    total: "المجموع",
    checkout: "الدفع",
    quantity: "الكمية",
    remove: "إزالة",
    
    // Common actions
    save: "حفظ",
    cancel: "إلغاء",
    edit: "تحرير",
    delete: "حذف",
    confirm: "تأكيد",
    loading: "جاري التحميل...",
    
    // Collection categories
    healingStones: "أحجار الشفاء",
    birthstones: "أحجار الميلاد",
    rareSpecimens: "عينات نادرة",
    rawCrystals: "بلورات خام",
    
    // Company info
    aboutUs: "معلومات عنا",
    contactUs: "اتصل بنا",
    whatsappSupport: "دعم واتساب",
    locations: "مواقعنا",
    
    // Quality assurance
    authenticGemstones: "أحجار كريمة أصلية",
    premiumQuality: "جودة ممتازة",
    trustedSource: "مصدر موثوق",
    
    // Hero section
    heroTitle: "اكتشف",
    heroSubtitle: "الجمال الطبيعي",
    heroTitleEnd: "للأحجار الكريمة المميزة",
    heroDescription: "مجموعة منتقاة يدوياً من الأحجار الكريمة النادرة والرائعة، كل منها يحكي قصته الفريدة عبر ملايين السنين من التكوين الطبيعي.",
    exploreCollection: "استكشف المجموعة",
    browseCategories: "تصفح الفئات"
  },
  
  zh: {
    // Navigation
    home: "主页",
    products: "产品",
    categories: "分类",
    cart: "购物车",
    admin: "管理员",
    
    // Product related
    addToCart: "加入购物车",
    price: "价格",
    description: "描述",
    inStock: "有库存",
    outOfStock: "缺货",
    viewDetails: "查看详情",
    
    // Cart related
    cartEmpty: "您的购物车是空的",
    total: "总计",
    checkout: "结账",
    quantity: "数量",
    remove: "移除",
    
    // Common actions
    save: "保存",
    cancel: "取消",
    edit: "编辑",
    delete: "删除",
    confirm: "确认",
    loading: "加载中...",
    
    // Collection categories
    healingStones: "疗愈石",
    birthstones: "诞生石",
    rareSpecimens: "稀有标本",
    rawCrystals: "原石水晶",
    
    // Company info
    aboutUs: "关于我们",
    contactUs: "联系我们",
    whatsappSupport: "WhatsApp 支持",
    locations: "我们的位置",
    
    // Quality assurance
    authenticGemstones: "正宗宝石",
    premiumQuality: "优质品质",
    trustedSource: "可信来源",
    
    // Hero section
    heroTitle: "发现",
    heroSubtitle: "天然之美",
    heroTitleEnd: "优质宝石的魅力",
    heroDescription: "精心挑选的稀有精美宝石收藏，每一颗都通过数百万年的自然形成讲述着自己独特的故事。",
    exploreCollection: "探索收藏",
    browseCategories: "浏览分类"
  }
};

export function useLanguage() {
  const [currentLanguage, setCurrentLanguage] = useState<SupportedLanguage>("en");

  useEffect(() => {
    // Load saved language preference
    const savedLanguage = (localStorage.getItem("gem-passion-language") || "en") as SupportedLanguage;
    setCurrentLanguage(savedLanguage);

    // Listen for language changes
    const handleLanguageChange = (event: CustomEvent) => {
      setCurrentLanguage(event.detail.language);
    };

    window.addEventListener("languageChanged", handleLanguageChange as EventListener);
    
    return () => {
      window.removeEventListener("languageChanged", handleLanguageChange as EventListener);
    };
  }, []);

  // Use new comprehensive translation system
  const t = getTranslations(currentLanguage);
  
  // Keep backward compatibility with old translation structure
  const legacyT = translations[currentLanguage] || translations.en;

  return {
    currentLanguage,
    t: {
      ...t,
      ...legacyT // Merge with legacy translations for backward compatibility
    } as TranslationTexts & LanguageTranslations,
    setLanguage: (languageCode: SupportedLanguage) => {
      setCurrentLanguage(languageCode);
      localStorage.setItem("gem-passion-language", languageCode);
      window.dispatchEvent(new CustomEvent("languageChanged", { 
        detail: { language: languageCode } 
      }));
    }
  };
}