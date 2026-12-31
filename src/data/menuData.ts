export interface CategoryItem {
  id: string;
  name: string;
  desc: string;
  items: number;
  img: string;
  sectionIds?: string[];
}

export interface CustomizationOption {
  label: string;
  price: number;
}

export interface CustomizationGroup {
  id: string;
  label: string;
  type: 'single' | 'multi';
  required: boolean;
  options: CustomizationOption[];
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  veg: boolean;
  bestseller: boolean;
  available: boolean;
  desc: string;
  img: string;
  question?: string;
  parcelEligible?: boolean;
  parcelCharge?: number;
  groups: CustomizationGroup[];
}

export interface MenuSection {
  id: string;
  title: string;
  items: MenuItem[];
}

export interface CartItem {
  id: string;
  name: string;
  price: number;
  qty: number;
  img: string;
  orderType: 'Dine-In' | 'Parcel';
  parcelFee: number;
  selectedOptions: string[];
  customs: string[];
  unitExtra: number;
  note?: string;
}

export type OrderStatus =
  | 'New Order'
  | 'Accepted'
  | 'Preparing'
  | 'Ready'
  | 'Completed'
  | 'Cancelled';

export interface OrderItem {
  id?: string;
  name: string;
  qty: number;
  price: number;
  unitExtra: number;
  orderType?: 'Dine-In' | 'Parcel';
  parcelFee?: number;
  customs: string[];
  note?: string;
}

export interface OrderTimestamps {
  createdAt?: string;
  acceptedAt?: string;
  preparingAt?: string;
  readyAt?: string;
  completedAt?: string;
  cancelledAt?: string;
}

export interface Order {
  id: string;
  cafeId?: string;
  sessionId?: string;
  time: string;
  expiresAt?: string;
  status: OrderStatus;
  paymentStatus?: 'Pending' | 'Paid';
  paymentMethod?: string;
  subtotal?: number;
  customTotal?: number;
  parcelTotal?: number;
  tax?: number;
  total: number;
  items: OrderItem[];
  cancelReason?: string;
  timestamps?: OrderTimestamps;
}
