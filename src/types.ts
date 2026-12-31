export type ProductCategory = 'Clothing' | 'Footwear' | 'Shoe Care & Accessories';

export type OrderStatus = 'Pending' | 'Confirmed' | 'Dispatched' | 'Delivered';

export type PaymentMethod = 'COD' | 'JazzCash / EasyPaisa' | 'Bank Transfer';

export type ComplaintIssue =
  | 'Wrong Size'
  | 'Delivery Delay'
  | 'Damaged Item'
  | 'Payment Issue'
  | 'Quality Inquiry'
  | 'Other';

export type TicketStatus = 'Open' | 'Resolved';

export type TicketPriority = 'High' | 'Medium' | 'Standard';

export type AppView = 'gate' | 'store' | 'admin-login' | 'admin';

export type EditorialPlateType = 'boski' | 'oxford' | 'watch';

export interface Product {
  id: string;
  title: string;
  subtitle: string;
  category: ProductCategory;
  subcategory: string;
  price: number; // PKR
  stock: number;
  sizes: string[];
  imageUrl?: string;
  editorialPlate?: EditorialPlateType;
  description: string;
  craftNotes: string[];
  featured?: boolean;
  isNew?: boolean;
}

export interface CartItem {
  productId: string;
  size: string;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  title: string;
  size: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  paymentMethod: PaymentMethod;
  paymentRef?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  notes?: string;
}

export interface ComplaintTicket {
  id: string;
  createdAt: string;
  orderId?: string;
  customerName: string;
  phone: string;
  issueType: ComplaintIssue;
  description: string;
  priority: TicketPriority;
  aiSuggestion: string;
  status: TicketStatus;
  adminNote?: string;
}

export interface StoreSettings {
  codEnabled: boolean;
  jazzCashEnabled: boolean;
  bankTransferEnabled: boolean;
  jazzCashNumber: string;
  easyPaisaNumber: string;
  mobileWalletTitle: string;
  bankName: string;
  bankAccountTitle: string;
  bankIban: string;
  announcement: string;
  showAnnouncement: boolean;
  freeDeliveryThreshold: number;
  standardDeliveryFee: number;
  supportHours: string;
}

export interface CustomerProfile {
  name: string;
  phone: string;
  city: string;
  address: string;
}

export interface SystemCheckResult {
  id: string;
  label: string;
  category: string;
  status: 'pass' | 'warn' | 'fail';
  detail: string;
}
