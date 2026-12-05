export type Gender = 'women' | 'men';

export type JewelryCategory =
  | 'rings'
  | 'chains'
  | 'bracelets'
  | 'earrings_nose_rings'
  | 'sacred_statues';

export type Premium3DModelId = 'ganesha' | 'lakshmi' | 'nataraja' | 'solitaire';

export type MetalType = 'gold' | 'silver' | 'platinum' | 'diamond';

export type AgeGroup = 'kids' | 'young_adult' | 'adult' | 'heritage';

export type StyleTradition = 'folk' | 'contemporary' | 'bridal';

export type IndianFolkRegion =
  | 'bengal'
  | 'rajasthan'
  | 'odisha'
  | 'south_temple'
  | 'west_maharashtra'
  | 'pan_india';

export type CurationFilter =
  | 'all'
  | 'best_seller'
  | 'admin_choice'
  | 'antique';

export type SortOption = 'featured' | 'price_asc' | 'price_desc';

export interface JewelryProduct {
  id: string;
  name: string;
  gender: Gender;
  category: JewelryCategory;
  subCategory: string;
  metal: MetalType;
  purity: string;
  style: StyleTradition;
  region: IndianFolkRegion;
  craftOrigin: string;
  ageGroups: AgeGroup[];
  priceInr: number;
  weightGrams: number;
  sizes: string[];
  description: string;
  isBestSeller: boolean;
  isAdminChoice: boolean;
  isAntique: boolean;
  isPremium: boolean;
  uniquenessStory?: string;
  artisanHours?: number;
  certification?: string;
  royalEra?: string;
  antiqueProvenance?: string;
  model3dId?: Premium3DModelId;
  adminNote: string;
  imageUrl: string;
  imageFocusClass?: string;
}

export interface FilterState {
  gender: 'all' | Gender;
  category: 'all' | JewelryCategory;
  curation: CurationFilter;
  metal: 'all' | MetalType;
  ageGroup: 'all' | AgeGroup;
  style: 'all' | StyleTradition;
  region: 'all' | IndianFolkRegion;
  maxPriceInr: number;
  searchQuery: string;
  sortBy: SortOption;
}

export interface CartItem {
  productId: string;
  selectedSize: string;
  quantity: number;
}

export interface OrderReceipt {
  orderId: string;
  customerName: string;
  phone: string;
  address: string;
  city: string;
  pinCode: string;
  paymentMethod: 'UPI' | 'Card' | 'Cash on Delivery';
  items: Array<{
    product: JewelryProduct;
    selectedSize: string;
    quantity: number;
  }>;
  subtotalInr: number;
  deliveryFeeInr: number;
  totalInr: number;
  placedAtIso: string;
}

export interface KarigarWorker {
  id: string;
  name: string;
  craftTitle: string;
  workshopLocation: string;
  experienceYears: number;
  specialties: string[];
  metals: string;
  languages: string;
  responseWindow: string;
  directLineLabel: string;
}

export interface CustomJewelryRequest {
  ticketId: string;
  workerId: string;
  workerName: string;
  category: JewelryCategory;
  forGender: Gender;
  metal: MetalType;
  folkTradition: string;
  budgetInr: string;
  contactMethod: 'Workshop Call' | 'WhatsApp Video' | 'Kolkata Atelier Visit';
  customerName: string;
  customerPhone: string;
  designBrief: string;
  createdAtLabel: string;
}

export interface UserProfile {
  name: string;
  phone: string;
  homeAddress: string;
  createdAtLabel: string;
}

export interface CustomerReview {
  id: string;
  reviewerName: string;
  city: string;
  rating: 1 | 2 | 3 | 4 | 5;
  productId: string;
  productName: string;
  title: string;
  experience: string;
  createdAtLabel: string;
}

export const CATEGORY_LABELS: Record<JewelryCategory, string> = {
  rings: 'Rings',
  chains: 'Chains',
  bracelets: 'Bracelets',
  earrings_nose_rings: 'Earrings & Nose Rings',
  sacred_statues: 'Sacred Gold & Diamond Statues',
};

export const GENDER_LABELS: Record<Gender, string> = {
  women: 'Women',
  men: 'Men',
};

export const METAL_LABELS: Record<MetalType, string> = {
  gold: 'Gold',
  silver: 'Silver',
  platinum: 'Platinum',
  diamond: 'Diamond',
};

export const AGE_GROUP_LABELS: Record<AgeGroup, string> = {
  kids: 'Kids & Teens (6–17)',
  young_adult: 'Young Adult (18–25)',
  adult: 'Adult (26–45)',
  heritage: 'Heritage & Senior (45+)',
};

export const STYLE_LABELS: Record<StyleTradition, string> = {
  folk: 'Folk & Heritage',
  contemporary: 'Folk-Modern Fusion',
  bridal: 'Bridal & Heirloom',
};

export const REGION_LABELS: Record<IndianFolkRegion, string> = {
  bengal: 'Bengal Folk (Alpona & Bowbazar)',
  rajasthan: 'Rajasthani (Kundan & Jadau)',
  odisha: 'Odisha (Cuttack Tarakasi)',
  south_temple: 'South India (Temple Nakshi)',
  west_maharashtra: 'Maharashtra & Gujarat (Nath & Kutch)',
  pan_india: 'Pan-Indian Folk Guild',
};

export const INDIAN_REGION_ORDER: IndianFolkRegion[] = [
  'bengal',
  'rajasthan',
  'odisha',
  'south_temple',
  'west_maharashtra',
  'pan_india',
];
