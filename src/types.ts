export type Locale = 'fr' | 'en' | 'ar';

export interface Plan {
  id: string;
  slug: string;
  nameFr: string;
  nameEn: string;
  nameAr: string;
  durationMonths: number;
  priceEur: number;
  isHighlighted: boolean;
  isActive: boolean;
  featuresFr: string[];
  featuresEn: string[];
  featuresAr: string[];
  sortOrder: number;
  updatedAt?: unknown;
}

export type PaymentMethod = 'card' | 'sepa' | 'paypal';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type OrderStatus = 'pending' | 'active' | 'expired' | 'cancelled';

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deviceType: string;
  planId: string;
  planName: string;
  durationMonths: number;
  amountEur: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentReference: string;
  cardLast4?: string;
  status: OrderStatus;
  locale: Locale;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Customer {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  deviceType: string;
  status: 'active' | 'pending' | 'suspended';
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SupportTicket {
  id: string;
  userId: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved';
  adminReply?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SiteContent {
  heroTitleFr: string;
  heroTitleEn: string;
  heroTitleAr: string;
  heroSubtitleFr: string;
  heroSubtitleEn: string;
  heroSubtitleAr: string;
  whatsappNumber: string;
  supportEmail: string;
  licensingNoticeFr: string;
  licensingNoticeEn: string;
  licensingNoticeAr: string;
  updatedAt?: unknown;
}

export interface CookiePreferences {
  essential: true;
  analytics: boolean;
  savedAt: string;
}

export type LegalPageId = 'privacy' | 'terms' | 'legal' | 'cookies';
export type AdminTabId =
  | 'overview'
  | 'plans'
  | 'orders'
  | 'customers'
  | 'support'
  | 'chat'
  | 'meet'
  | 'picker'
  | 'forms'
  | 'content';
