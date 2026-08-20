export type UserRole = 'admin' | 'manager' | 'accountant' | 'sales_staff' | 'staff';

export type AppPermission = 
  | 'invoices'
  | 'customers'
  | 'products'
  | 'payments'
  | 'expenses'
  | 'reports'
  | 'settings';

export interface RoleDefinition {
  id: UserRole;
  label: string;
  description: string;
  badgeColor: string;
  defaultPermissions: AppPermission[];
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  department?: string;
  jobTitle?: string;
  avatarUrl?: string;
  phone?: string;
  permissions?: AppPermission[];
  createdAt: string;
  lastActive?: string;
  status: 'active' | 'invited' | 'disabled';
  isOwner?: boolean;
}

export interface BusinessProfile {
  name: string;
  ownerName: string;
  logoUrl?: string;
  email: string;
  phone: string;
  address: {
    street: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;
  };
  gstNumber: string;
  panNumber?: string;
  currency: string;
  currencySymbol: string;
  invoicePrefix: string;
  nextInvoiceNumber: number;
  defaultTaxPercentage: number;
  defaultPaymentTerms: string;
  bankDetails: {
    bankName: string;
    accountNumber: string;
    ifscOrRouting: string;
    accountHolder: string;
    upiId?: string;
  };
  invoiceNotes: string;
  invoiceTerms: string;
  invoiceTemplate: 'modern-navy' | 'classic-clean' | 'compact-bold' | 'minimalist';
  onboardingCompleted: boolean;
}

export type InvoiceStatus = 'draft' | 'sent' | 'pending' | 'paid' | 'overdue' | 'cancelled';

export interface InvoiceItem {
  id: string;
  productId?: string;
  description: string;
  hsnCode?: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  discountPercentage: number;
  taxPercentage: number;
  total: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  customerAddress?: string;
  customerGst?: string;
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus;
  items: InvoiceItem[];
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  shippingFee: number;
  grandTotal: number;
  amountPaid: number;
  balanceDue: number;
  notes?: string;
  terms?: string;
  paymentMethod?: string;
  paymentDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  unit: string; // pcs, kg, box, hrs, etc.
  costPrice: number;
  sellingPrice: number;
  taxPercentage: number;
  stockQuantity: number;
  minStockAlert: number;
  hsnCode?: string;
  description?: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export type StockMovementType = 'in' | 'out' | 'adjustment' | 'sale_invoice' | 'return';

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  type: StockMovementType;
  quantityChange: number; // e.g. +10 or -3
  previousStock: number;
  newStock: number;
  reason: string;
  referenceId?: string; // e.g. invoiceNumber or PO
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  companyName?: string;
  email: string;
  phone: string;
  billingAddress: string;
  shippingAddress?: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  gstNumber?: string;
  totalInvoiced: number;
  outstandingBalance: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type PaymentMode = 'cash' | 'upi' | 'bank_transfer' | 'credit_card' | 'debit_card' | 'cheque' | 'stripe' | 'other';

export interface PaymentRecord {
  id: string;
  receiptNumber: string;
  invoiceId: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  amount: number;
  paymentDate: string;
  paymentMode: PaymentMode;
  transactionReference?: string;
  notes?: string;
  status: 'completed' | 'pending' | 'failed';
  createdAt: string;
}

export type ExpenseCategory = 
  | 'Rent'
  | 'Salary'
  | 'Electricity'
  | 'Internet'
  | 'Transportation'
  | 'Marketing'
  | 'Office Supplies'
  | 'Other'
  | 'Rent & Facilities'
  | 'Salaries & Payroll'
  | 'Utilities & Internet'
  | 'Software & Subscriptions'
  | 'Marketing & Ads'
  | 'Inventory & Raw Materials'
  | 'Logistics & Shipping'
  | 'Taxes & Compliance'
  | 'Travel & Meals'
  | 'Miscellaneous';

export interface Expense {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  vendor: string;
  paymentMode: PaymentMode;
  taxDeductible: boolean;
  notes?: string;
  receiptUrl?: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'invoice' | 'payment' | 'inventory' | 'system' | 'warning';
  timestamp: string;
  read: boolean;
  linkTab?: string;
}

export interface BusinessAnalytics {
  totalRevenue: number;
  totalInvoicesCount: number;
  paidInvoicesCount: number;
  pendingAmount: number;
  overdueAmount: number;
  totalExpenses: number;
  netProfit: number;
  monthlyData: {
    month: string;
    revenue: number;
    expenses: number;
    profit: number;
    invoicesCount: number;
  }[];
  categoryExpenses: {
    category: string;
    amount: number;
  }[];
  topProducts: {
    name: string;
    quantity: number;
    revenue: number;
  }[];
}
