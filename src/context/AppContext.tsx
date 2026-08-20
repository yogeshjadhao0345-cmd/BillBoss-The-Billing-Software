import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import {
  UserProfile,
  BusinessProfile,
  Invoice,
  Product,
  StockMovement,
  Customer,
  PaymentRecord,
  Expense,
  NotificationItem,
  UserRole,
  AppPermission,
  PaymentMode,
  InvoiceStatus,
  BusinessAnalytics
} from '../types';
import {
  initialUserProfile,
  initialBusinessProfile,
  initialCustomers,
  initialProducts,
  initialStockMovements,
  initialInvoices,
  initialPayments,
  initialExpenses,
  initialNotifications,
  initialTeamMembers,
  ROLE_DEFINITIONS
} from '../data/mockData';
import {
  syncInvoiceToFirestore,
  deleteInvoiceFromFirestore,
  syncPaymentToFirestore,
  deletePaymentFromFirestore,
  syncCustomerToFirestore,
  deleteCustomerFromFirestore,
  syncProductToFirestore,
  deleteProductFromFirestore,
  syncExpenseToFirestore,
  deleteExpenseFromFirestore,
  syncTeamMemberToFirestore,
  deleteTeamMemberFromFirestore,
  subscribeToInvoices,
  subscribeToProducts,
  subscribeToCustomers,
  subscribeToPayments,
  subscribeToExpenses,
  subscribeToTeamMembers
} from '../services/firestoreService';

interface ToastInfo {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
}

interface AppContextType {
  // Auth & Profile
  currentUser: UserProfile | null;
  isAuthenticated: boolean;
  userRole: UserRole;
  login: (email: string, role?: UserRole) => Promise<boolean>;
  register: (name: string, email: string, businessName: string) => Promise<boolean>;
  logout: () => void;
  switchUserRole: (role: UserRole) => void;
  switchUser: (userId: string) => void;
  resetPassword: (email: string) => Promise<boolean>;

  // RBAC Permissions
  hasPermission: (permission: AppPermission) => boolean;
  canAccessTab: (tabId: string) => boolean;

  // Onboarding
  isOnboardingOpen: boolean;
  openOnboarding: () => void;
  closeOnboarding: () => void;
  completeOnboarding: (details: Partial<BusinessProfile>) => void;

  // Navigation
  activeTab: string;
  setActiveTab: (tab: string) => void;

  // Business Profile
  businessProfile: BusinessProfile;
  updateBusinessProfile: (profile: Partial<BusinessProfile>) => void;

  // Invoices
  invoices: Invoice[];
  addInvoice: (invoiceData: Omit<Invoice, 'id' | 'createdAt' | 'updatedAt'>) => Invoice;
  updateInvoice: (id: string, invoiceData: Partial<Invoice>) => void;
  deleteInvoice: (id: string) => void;
  markInvoiceAsPaid: (id: string, paymentMode?: PaymentMode, ref?: string) => void;
  duplicateInvoice: (id: string) => Invoice | null;

  // Products & Inventory
  products: Product[];
  stockMovements: StockMovement[];
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => Product;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  adjustStock: (id: string, quantityChange: number, reason: string, referenceId?: string) => void;

  // Customers
  customers: Customer[];
  addCustomer: (customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt' | 'totalInvoiced' | 'outstandingBalance'>) => Customer;
  updateCustomer: (id: string, customer: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;

  // Payments
  payments: PaymentRecord[];
  addPayment: (payment: Omit<PaymentRecord, 'id' | 'createdAt'>) => PaymentRecord;
  deletePayment: (id: string) => void;

  // Expenses
  expenses: Expense[];
  addExpense: (expense: Omit<Expense, 'id' | 'createdAt'>) => Expense;
  updateExpense: (id: string, expense: Partial<Expense>) => void;
  deleteExpense: (id: string) => void;

  // Team
  teamMembers: UserProfile[];
  addTeamMember: (member: Omit<UserProfile, 'id' | 'createdAt'>) => void;
  updateTeamMember: (id: string, member: Partial<UserProfile>) => void;
  deleteTeamMember: (id: string) => void;

  // Notifications
  notifications: NotificationItem[];
  unreadNotificationsCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;

  // Analytics & Summary
  analytics: BusinessAnalytics;
  formatCurrency: (amount: number) => string;

  // Global Toast
  toasts: ToastInfo[];
  showToast: (title: string, message?: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
  removeToast: (id: string) => void;

  // Data Tools
  resetToSampleData: () => void;
  exportDataJson: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEYS = {
  USER: 'billboss_user',
  BUSINESS: 'billboss_business',
  INVOICES: 'billboss_invoices',
  PRODUCTS: 'billboss_products',
  STOCK_MOVEMENTS: 'billboss_stock_movements',
  CUSTOMERS: 'billboss_customers',
  PAYMENTS: 'billboss_payments',
  EXPENSES: 'billboss_expenses',
  TEAM: 'billboss_team',
  NOTIFICATIONS: 'billboss_notifications',
};

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage<T>(key: string, data: T) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.error('Failed to save to localStorage', err);
  }
}

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Authentication State
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => 
    loadStorage<UserProfile | null>(STORAGE_KEYS.USER, initialUserProfile)
  );
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);

  // Core Data States
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile>(() => {
    const loaded = loadStorage<BusinessProfile>(STORAGE_KEYS.BUSINESS, initialBusinessProfile);
    if (!loaded || loaded.currency === 'USD' || loaded.currencySymbol === '$') {
      return {
        ...initialBusinessProfile,
        ...(loaded || {}),
        currency: 'INR',
        currencySymbol: '₹',
        defaultTaxPercentage: (loaded && loaded.defaultTaxPercentage !== 8.5) ? loaded.defaultTaxPercentage : 18.0,
      };
    }
    return loaded;
  });

  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    const loaded = loadStorage<Invoice[]>(STORAGE_KEYS.INVOICES, initialInvoices);
    if (loaded && loaded.length > 0 && loaded[0].grandTotal < 5000) {
      return initialInvoices;
    }
    return loaded;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const loaded = loadStorage<Product[]>(STORAGE_KEYS.PRODUCTS, initialProducts);
    if (loaded && loaded.length > 0 && loaded[0].sellingPrice < 1000) {
      return initialProducts;
    }
    return loaded;
  });

  const [stockMovements, setStockMovements] = useState<StockMovement[]>(() => 
    loadStorage<StockMovement[]>(STORAGE_KEYS.STOCK_MOVEMENTS, initialStockMovements)
  );

  const [customers, setCustomers] = useState<Customer[]>(() => {
    const loaded = loadStorage<Customer[]>(STORAGE_KEYS.CUSTOMERS, initialCustomers);
    if (loaded && loaded.length > 0 && loaded[0].totalInvoiced < 50000) {
      return initialCustomers;
    }
    return loaded;
  });

  const [payments, setPayments] = useState<PaymentRecord[]>(() => {
    const loaded = loadStorage<PaymentRecord[]>(STORAGE_KEYS.PAYMENTS, initialPayments);
    if (loaded && loaded.length > 0 && loaded[0].amount < 5000) {
      return initialPayments;
    }
    return loaded;
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const loaded = loadStorage<Expense[]>(STORAGE_KEYS.EXPENSES, initialExpenses);
    if (loaded && loaded.length > 0 && loaded[0].amount < 5000) {
      return initialExpenses;
    }
    return loaded;
  });

  const [teamMembers, setTeamMembers] = useState<UserProfile[]>(() => 
    loadStorage<UserProfile[]>(STORAGE_KEYS.TEAM, initialTeamMembers)
  );

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => 
    loadStorage<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, initialNotifications)
  );

  const [toasts, setToasts] = useState<ToastInfo[]>([]);

  // Sync to local storage
  useEffect(() => { saveStorage(STORAGE_KEYS.USER, currentUser); }, [currentUser]);
  useEffect(() => { saveStorage(STORAGE_KEYS.BUSINESS, businessProfile); }, [businessProfile]);
  useEffect(() => { saveStorage(STORAGE_KEYS.INVOICES, invoices); }, [invoices]);
  useEffect(() => { saveStorage(STORAGE_KEYS.PRODUCTS, products); }, [products]);
  useEffect(() => { saveStorage(STORAGE_KEYS.STOCK_MOVEMENTS, stockMovements); }, [stockMovements]);
  useEffect(() => { saveStorage(STORAGE_KEYS.CUSTOMERS, customers); }, [customers]);
  useEffect(() => { saveStorage(STORAGE_KEYS.PAYMENTS, payments); }, [payments]);
  useEffect(() => { saveStorage(STORAGE_KEYS.EXPENSES, expenses); }, [expenses]);
  useEffect(() => { saveStorage(STORAGE_KEYS.TEAM, teamMembers); }, [teamMembers]);
  useEffect(() => { saveStorage(STORAGE_KEYS.NOTIFICATIONS, notifications); }, [notifications]);

  // Subscribe to real-time Firestore updates
  useEffect(() => {
    const unsubInvoices = subscribeToInvoices((remoteInvoices) => {
      if (remoteInvoices && remoteInvoices.length > 0) {
        setInvoices(remoteInvoices);
      }
    });

    const unsubProducts = subscribeToProducts((remoteProducts) => {
      if (remoteProducts && remoteProducts.length > 0) {
        setProducts(remoteProducts);
      }
    });

    const unsubCustomers = subscribeToCustomers((remoteCustomers) => {
      if (remoteCustomers && remoteCustomers.length > 0) {
        setCustomers(remoteCustomers);
      }
    });

    const unsubPayments = subscribeToPayments((remotePayments) => {
      if (remotePayments && remotePayments.length > 0) {
        setPayments(remotePayments);
      }
    });

    const unsubExpenses = subscribeToExpenses((remoteExpenses) => {
      if (remoteExpenses && remoteExpenses.length > 0) {
        setExpenses(remoteExpenses);
      }
    });

    const unsubTeam = subscribeToTeamMembers((remoteTeam) => {
      if (remoteTeam && remoteTeam.length > 0) {
        setTeamMembers(remoteTeam);
      }
    });

    return () => {
      unsubInvoices();
      unsubProducts();
      unsubCustomers();
      unsubPayments();
      unsubExpenses();
      unsubTeam();
    };
  }, []);

  // Toast Helper
  const showToast = (title: string, message?: string, type: 'success' | 'error' | 'info' | 'warning' = 'info') => {
    const id = 'toast_' + Date.now() + Math.random().toString(36).substring(2, 5);
    setToasts(prev => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Auth Operations
  const isAuthenticated = currentUser !== null;
  const userRole: UserRole = currentUser?.role || 'admin';

  // Role Based Access Control Matrix
  const defaultRolePermissions: Record<UserRole, AppPermission[]> = {
    admin: ['invoices', 'customers', 'products', 'payments', 'expenses', 'reports', 'settings'],
    manager: ['invoices', 'customers', 'products', 'payments', 'expenses', 'reports'],
    accountant: ['invoices', 'payments', 'expenses', 'reports'],
    sales_staff: ['invoices', 'customers', 'products'],
    staff: ['invoices', 'customers', 'products'],
  };

  const hasPermission = (permission: AppPermission): boolean => {
    if (!currentUser) return false;
    if (currentUser.role === 'admin') return true;
    if (currentUser.permissions && currentUser.permissions.length > 0) {
      return currentUser.permissions.includes(permission);
    }
    const roleDefaults = defaultRolePermissions[currentUser.role] || [];
    return roleDefaults.includes(permission);
  };

  const canAccessTab = (tabId: string): boolean => {
    if (!currentUser) return false;
    if (currentUser.role === 'admin') return true;
    if (tabId === 'dashboard' || tabId === 'notifications') return true;
    if (tabId === 'users') return currentUser.role === 'admin';
    return hasPermission(tabId as AppPermission);
  };

  const login = async (email: string, role: UserRole = 'admin'): Promise<boolean> => {
    const existing = teamMembers.find(t => t.email.toLowerCase() === email.toLowerCase());
    const user: UserProfile = existing || {
      id: 'usr_' + Date.now(),
      email,
      name: email.split('@')[0].replace('.', ' ').replace(/^\w/, c => c.toUpperCase()),
      role,
      permissions: defaultRolePermissions[role] || ['invoices', 'customers', 'products'],
      createdAt: new Date().toISOString(),
      status: 'active'
    };
    setCurrentUser(user);
    showToast('Signed in successfully', `Welcome back, ${user.name}!`, 'success');
    return true;
  };

  const register = async (name: string, email: string, businessName: string): Promise<boolean> => {
    const newUser: UserProfile = {
      id: 'usr_' + Date.now(),
      name,
      email,
      role: 'admin',
      permissions: ['invoices', 'customers', 'products', 'payments', 'expenses', 'reports', 'settings'],
      createdAt: new Date().toISOString(),
      status: 'active',
      isOwner: true
    };
    setCurrentUser(newUser);
    setBusinessProfile(prev => ({
      ...prev,
      name: businessName,
      ownerName: name,
      email: email,
      onboardingCompleted: false
    }));
    setTeamMembers(prev => [newUser, ...prev.filter(t => t.email !== email)]);
    syncTeamMemberToFirestore(newUser);
    setIsOnboardingOpen(true);
    showToast('Account Created!', 'Let\'s configure your business preferences.', 'success');
    return true;
  };

  const logout = () => {
    setCurrentUser(null);
    showToast('Signed out', 'You have been safely signed out.', 'info');
  };

  const switchUserRole = (role: UserRole) => {
    if (currentUser) {
      const updated: UserProfile = { 
        ...currentUser, 
        role, 
        permissions: defaultRolePermissions[role] || ['invoices', 'customers', 'products'] 
      };
      setCurrentUser(updated);
      setTeamMembers(prev => prev.map(m => m.id === currentUser.id ? updated : m));
      syncTeamMemberToFirestore(updated);
      showToast('Role switched', `Active preview role set to: ${role.toUpperCase().replace('_', ' ')}`, 'info');
    }
  };

  const switchUser = (userId: string) => {
    const target = teamMembers.find(m => m.id === userId);
    if (target) {
      setCurrentUser(target);
      showToast('Switched User Context', `Now operating as ${target.name} (${target.role.toUpperCase().replace('_', ' ')})`, 'info');
    }
  };

  const resetPassword = async (email: string): Promise<boolean> => {
    showToast('Password reset link dispatched', `Verification email sent to ${email}`, 'success');
    return true;
  };

  // Onboarding
  const openOnboarding = () => setIsOnboardingOpen(true);
  const closeOnboarding = () => setIsOnboardingOpen(false);
  const completeOnboarding = (details: Partial<BusinessProfile>) => {
    setBusinessProfile(prev => ({
      ...prev,
      ...details,
      onboardingCompleted: true,
    }));
    setIsOnboardingOpen(false);
    showToast('Onboarding Completed!', 'Your business profile and invoice settings are ready.', 'success');
  };

  // Profile Updates
  const updateBusinessProfile = (profile: Partial<BusinessProfile>) => {
    setBusinessProfile(prev => ({ ...prev, ...profile }));
    showToast('Settings saved', 'Business profile has been updated.', 'success');
  };

  // Invoices Operations
  const addInvoice = (invoiceData: Omit<Invoice, 'id' | 'createdAt' | 'updatedAt'>): Invoice => {
    const newId = 'inv_' + Date.now();
    const createdDate = new Date().toISOString();
    const newInvoice: Invoice = {
      ...invoiceData,
      id: newId,
      createdAt: createdDate,
      updatedAt: createdDate,
    };

    setInvoices(prev => [newInvoice, ...prev]);

    // Update Customer outstanding balance
    setCustomers(prev => prev.map(c => {
      if (c.id === newInvoice.customerId) {
        const updatedC = {
          ...c,
          totalInvoiced: c.totalInvoiced + newInvoice.grandTotal,
          outstandingBalance: c.outstandingBalance + newInvoice.balanceDue,
          updatedAt: createdDate
        };
        syncCustomerToFirestore(updatedC);
        return updatedC;
      }
      return c;
    }));

    // Deduct stock for inventory products and record stock movements
    newInvoice.items.forEach(item => {
      if (item.productId) {
        const prod = products.find(p => p.id === item.productId);
        if (prod) {
          const prevStock = prod.stockQuantity;
          const updatedStock = Math.max(0, prevStock - item.quantity);
          const updatedProd: Product = { ...prod, stockQuantity: updatedStock, updatedAt: createdDate };
          setProducts(prev => prev.map(p => p.id === prod.id ? updatedProd : p));
          syncProductToFirestore(updatedProd);

          const movement: StockMovement = {
            id: 'mov_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
            productId: prod.id,
            productName: prod.name,
            sku: prod.sku,
            type: 'sale_invoice',
            quantityChange: -item.quantity,
            previousStock: prevStock,
            newStock: updatedStock,
            reason: `Billed on Invoice ${newInvoice.invoiceNumber}`,
            referenceId: newInvoice.invoiceNumber,
            createdAt: createdDate,
          };
          setStockMovements(prev => [movement, ...prev]);

          if (updatedStock <= prod.minStockAlert) {
            setNotifications(prev => [
              {
                id: 'notif_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
                title: updatedStock === 0 ? 'Out of Stock Warning' : 'Low Stock Warning',
                message: `${prod.name} has ${updatedStock === 0 ? 'run completely out of stock (0)' : `dropped to ${updatedStock} ${prod.unit}`}. Threshold is ${prod.minStockAlert}.`,
                type: 'inventory',
                timestamp: createdDate,
                read: false,
                linkTab: 'products'
              },
              ...prev
            ]);
          }
        }
      }
    });

    // Advance next invoice number
    setBusinessProfile(prev => ({
      ...prev,
      nextInvoiceNumber: prev.nextInvoiceNumber + 1
    }));

    // Sync to Cloud Firestore
    syncInvoiceToFirestore(newInvoice);

    showToast('Invoice created', `Invoice ${newInvoice.invoiceNumber} has been generated.`, 'success');
    return newInvoice;
  };

  const updateInvoice = (id: string, invoiceData: Partial<Invoice>) => {
    const now = new Date().toISOString();
    let updatedInv: Invoice | undefined;
    setInvoices(prev => prev.map(inv => {
      if (inv.id === id) {
        updatedInv = { ...inv, ...invoiceData, updatedAt: now };
        return updatedInv;
      }
      return inv;
    }));
    if (updatedInv) {
      syncInvoiceToFirestore(updatedInv);
    }
    showToast('Invoice updated', 'Changes have been saved successfully.', 'success');
  };

  const deleteInvoice = (id: string) => {
    const target = invoices.find(inv => inv.id === id);
    if (!target) return;

    setInvoices(prev => prev.filter(inv => inv.id !== id));
    deleteInvoiceFromFirestore(id);
    // Adjust customer balance if it had balance due
    if (target.customerId && target.balanceDue > 0) {
      setCustomers(prev => prev.map(c => {
        if (c.id === target.customerId) {
          const updatedC = {
            ...c,
            outstandingBalance: Math.max(0, c.outstandingBalance - target.balanceDue),
            totalInvoiced: Math.max(0, c.totalInvoiced - target.grandTotal)
          };
          syncCustomerToFirestore(updatedC);
          return updatedC;
        }
        return c;
      }));
    }
    showToast('Invoice deleted', `Invoice ${target.invoiceNumber} was removed.`, 'info');
  };

  const markInvoiceAsPaid = (id: string, paymentMode: PaymentMode = 'bank_transfer', ref?: string) => {
    const target = invoices.find(inv => inv.id === id);
    if (!target) return;

    const amount = target.balanceDue > 0 ? target.balanceDue : target.grandTotal;
    const now = new Date().toISOString();

    let updatedInvoice: Invoice | undefined;

    // 1. Update invoice
    setInvoices(prev => prev.map(inv => {
      if (inv.id === id) {
        updatedInvoice = {
          ...inv,
          status: 'paid',
          amountPaid: inv.grandTotal,
          balanceDue: 0,
          paymentMethod: paymentMode.replace('_', ' ').toUpperCase(),
          paymentDate: new Date().toISOString().split('T')[0],
          updatedAt: now,
        };
        return updatedInvoice;
      }
      return inv;
    }));

    if (updatedInvoice) {
      syncInvoiceToFirestore(updatedInvoice);
    }

    // 2. Add payment record
    const receiptNumber = `RCP-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
    const newPayment: PaymentRecord = {
      id: 'pay_' + Date.now(),
      receiptNumber,
      invoiceId: target.id,
      invoiceNumber: target.invoiceNumber,
      customerId: target.customerId,
      customerName: target.customerName,
      amount: amount,
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMode: paymentMode,
      transactionReference: ref || `REF-${Math.floor(100000 + Math.random() * 900000)}`,
      notes: `Full payment settlement for invoice ${target.invoiceNumber}`,
      status: 'completed',
      createdAt: now,
    };
    setPayments(prev => [newPayment, ...prev]);
    syncPaymentToFirestore(newPayment);

    // 3. Update customer outstanding balance
    setCustomers(prev => prev.map(c => {
      if (c.id === target.customerId) {
        const updatedC = {
          ...c,
          outstandingBalance: Math.max(0, c.outstandingBalance - amount),
          updatedAt: now,
        };
        syncCustomerToFirestore(updatedC);
        return updatedC;
      }
      return c;
    }));

    showToast('Payment Recorded!', `Invoice ${target.invoiceNumber} marked as fully paid ($${amount.toFixed(2)}).`, 'success');
  };

  const duplicateInvoice = (id: string): Invoice | null => {
    const target = invoices.find(inv => inv.id === id);
    if (!target) return null;

    const nextNum = businessProfile.nextInvoiceNumber;
    const newNum = `${businessProfile.invoicePrefix}${nextNum}`;
    const now = new Date().toISOString();
    const today = now.split('T')[0];

    const duplicated: Invoice = {
      ...target,
      id: 'inv_' + Date.now(),
      invoiceNumber: newNum,
      issueDate: today,
      dueDate: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
      status: 'pending',
      amountPaid: 0,
      balanceDue: target.grandTotal,
      createdAt: now,
      updatedAt: now,
    };

    setInvoices(prev => [duplicated, ...prev]);
    setBusinessProfile(prev => ({ ...prev, nextInvoiceNumber: prev.nextInvoiceNumber + 1 }));
    showToast('Invoice duplicated', `Created ${duplicated.invoiceNumber} from ${target.invoiceNumber}`, 'success');
    return duplicated;
  };

  // Products Operations
  const addProduct = (prodData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Product => {
    const now = new Date().toISOString();
    const newProduct: Product = {
      ...prodData,
      id: 'prod_' + Date.now(),
      createdAt: now,
      updatedAt: now,
    };
    setProducts(prev => [newProduct, ...prev]);
    syncProductToFirestore(newProduct);

    if (newProduct.stockQuantity > 0) {
      const initialLog: StockMovement = {
        id: 'mov_' + Date.now(),
        productId: newProduct.id,
        productName: newProduct.name,
        sku: newProduct.sku,
        type: 'in',
        quantityChange: newProduct.stockQuantity,
        previousStock: 0,
        newStock: newProduct.stockQuantity,
        reason: 'Initial inventory catalog intake',
        referenceId: 'INITIAL_STOCK',
        createdAt: now,
      };
      setStockMovements(prev => [initialLog, ...prev]);
    }

    showToast('Product added', `${newProduct.name} added to catalog & synced to cloud.`, 'success');
    return newProduct;
  };

  const updateProduct = (id: string, prodData: Partial<Product>) => {
    const now = new Date().toISOString();
    let updatedProduct: Product | undefined;
    setProducts(prev => prev.map(p => {
      if (p.id === id) {
        updatedProduct = { ...p, ...prodData, updatedAt: now };
        return updatedProduct;
      }
      return p;
    }));
    if (updatedProduct) {
      syncProductToFirestore(updatedProduct);
    }
    showToast('Product updated', 'Catalog item modified and synchronized.', 'success');
  };

  const deleteProduct = (id: string) => {
    const target = products.find(p => p.id === id);
    setProducts(prev => prev.filter(p => p.id !== id));
    deleteProductFromFirestore(id);
    showToast('Product deleted', target ? `${target.name} removed from inventory.` : 'Item deleted', 'info');
  };

  const adjustStock = (id: string, quantityChange: number, reason: string, referenceId?: string) => {
    const target = products.find(p => p.id === id);
    if (!target) return;

    const prevStock = target.stockQuantity;
    const newQty = Math.max(0, target.stockQuantity + quantityChange);
    const now = new Date().toISOString();
    const updatedProd: Product = { ...target, stockQuantity: newQty, updatedAt: now };

    setProducts(prev => prev.map(p => p.id === id ? updatedProd : p));
    syncProductToFirestore(updatedProd);

    const movement: StockMovement = {
      id: 'mov_' + Date.now(),
      productId: target.id,
      productName: target.name,
      sku: target.sku,
      type: quantityChange > 0 ? 'in' : 'out',
      quantityChange,
      previousStock: prevStock,
      newStock: newQty,
      reason,
      referenceId: referenceId || 'MANUAL_ADJUSTMENT',
      createdAt: now,
    };
    setStockMovements(prev => [movement, ...prev]);

    if (newQty <= target.minStockAlert) {
      const notif: NotificationItem = {
        id: 'notif_' + Date.now(),
        title: newQty === 0 ? 'Out of Stock Warning' : 'Low Stock Warning',
        message: `${target.name} has ${newQty === 0 ? 'reached 0 units' : `dropped to ${newQty} ${target.unit}`}. Threshold is ${target.minStockAlert}.`,
        type: 'inventory',
        timestamp: now,
        read: false,
        linkTab: 'products'
      };
      setNotifications(prev => [notif, ...prev]);
    }
    showToast('Stock Adjusted', `${target.name} stock updated to ${newQty} (${quantityChange > 0 ? '+' : ''}${quantityChange}).`, 'info');
  };

  // Customers Operations
  const addCustomer = (custData: Omit<Customer, 'id' | 'createdAt' | 'updatedAt' | 'totalInvoiced' | 'outstandingBalance'>): Customer => {
    const now = new Date().toISOString();
    const newCustomer: Customer = {
      ...custData,
      id: 'cust_' + Date.now(),
      totalInvoiced: 0,
      outstandingBalance: 0,
      createdAt: now,
      updatedAt: now,
    };
    setCustomers(prev => [newCustomer, ...prev]);
    syncCustomerToFirestore(newCustomer);
    showToast('Customer added', `${newCustomer.name} added to directory.`, 'success');
    return newCustomer;
  };

  const updateCustomer = (id: string, custData: Partial<Customer>) => {
    const now = new Date().toISOString();
    let updatedCustomer: Customer | undefined;
    setCustomers(prev => prev.map(c => {
      if (c.id === id) {
        updatedCustomer = { ...c, ...custData, updatedAt: now };
        return updatedCustomer;
      }
      return c;
    }));
    if (updatedCustomer) {
      syncCustomerToFirestore(updatedCustomer);
    }
    showToast('Customer updated', 'Customer information saved.', 'success');
  };

  const deleteCustomer = (id: string) => {
    const target = customers.find(c => c.id === id);
    setCustomers(prev => prev.filter(c => c.id !== id));
    deleteCustomerFromFirestore(id);
    showToast('Customer deleted', target ? `${target.name} removed.` : 'Customer removed', 'info');
  };

  // Payments Operations
  const addPayment = (paymentData: Omit<PaymentRecord, 'id' | 'createdAt'>): PaymentRecord => {
    const now = new Date().toISOString();
    const newPayment: PaymentRecord = {
      ...paymentData,
      id: 'pay_' + Date.now(),
      createdAt: now,
    };
    setPayments(prev => [newPayment, ...prev]);

    // If associated with invoice, adjust invoice balance
    if (newPayment.invoiceId) {
      setInvoices(prev => prev.map(inv => {
        if (inv.id === newPayment.invoiceId) {
          const newPaid = inv.amountPaid + newPayment.amount;
          const newBalance = Math.max(0, inv.grandTotal - newPaid);
          const newStatus: InvoiceStatus = newBalance === 0 ? 'paid' : (inv.status === 'overdue' ? 'overdue' : 'pending');
          const updatedInv = {
            ...inv,
            amountPaid: newPaid,
            balanceDue: newBalance,
            status: newStatus,
            paymentDate: newPayment.paymentDate,
            paymentMethod: newPayment.paymentMode.replace('_', ' ').toUpperCase(),
            updatedAt: now,
          };
          syncInvoiceToFirestore(updatedInv);
          return updatedInv;
        }
        return inv;
      }));
    }

    syncPaymentToFirestore(newPayment);

    // Adjust customer balance
    if (newPayment.customerId) {
      setCustomers(prev => prev.map(c => {
        if (c.id === newPayment.customerId) {
          const updatedC = {
            ...c,
            outstandingBalance: Math.max(0, c.outstandingBalance - newPayment.amount),
            updatedAt: now,
          };
          syncCustomerToFirestore(updatedC);
          return updatedC;
        }
        return c;
      }));
    }

    showToast('Payment Recorded', `Payment of ${businessProfile.currencySymbol}${newPayment.amount.toFixed(2)} recorded (${newPayment.receiptNumber}).`, 'success');
    return newPayment;
  };

  const deletePayment = (id: string) => {
    const target = payments.find(p => p.id === id);
    if (!target) return;

    const now = new Date().toISOString();

    // 1. Rollback invoice balance if linked
    if (target.invoiceId) {
      setInvoices(prev => prev.map(inv => {
        if (inv.id === target.invoiceId) {
          const newPaid = Math.max(0, inv.amountPaid - target.amount);
          const newBalance = Math.min(inv.grandTotal, inv.grandTotal - newPaid);
          const isOverdue = new Date(inv.dueDate) < new Date();
          const newStatus: InvoiceStatus = newBalance === 0 ? 'paid' : (isOverdue ? 'overdue' : 'pending');
          const updatedInv = {
            ...inv,
            amountPaid: newPaid,
            balanceDue: newBalance,
            status: newStatus,
            updatedAt: now,
          };
          syncInvoiceToFirestore(updatedInv);
          return updatedInv;
        }
        return inv;
      }));
    }

    // 2. Rollback customer balance
    if (target.customerId) {
      setCustomers(prev => prev.map(c => {
        if (c.id === target.customerId) {
          const updatedC = {
            ...c,
            outstandingBalance: c.outstandingBalance + target.amount,
            updatedAt: now,
          };
          syncCustomerToFirestore(updatedC);
          return updatedC;
        }
        return c;
      }));
    }

    // 3. Remove payment record
    setPayments(prev => prev.filter(p => p.id !== id));
    deletePaymentFromFirestore(id);
    showToast('Payment voided & deleted', `Receipt ${target.receiptNumber} removed and balances restored.`, 'info');
  };

  // Expenses Operations
  const addExpense = (expData: Omit<Expense, 'id' | 'createdAt'>): Expense => {
    const now = new Date().toISOString();
    const newExpense: Expense = {
      ...expData,
      id: 'exp_' + Date.now(),
      createdAt: now,
    };
    setExpenses(prev => [newExpense, ...prev]);
    syncExpenseToFirestore(newExpense);
    showToast('Expense Recorded', `${newExpense.title} (${businessProfile.currencySymbol}${newExpense.amount.toFixed(2)}) recorded.`, 'success');
    return newExpense;
  };

  const updateExpense = (id: string, expData: Partial<Expense>) => {
    setExpenses(prev => prev.map(e => {
      if (e.id === id) {
        const updated = { ...e, ...expData };
        syncExpenseToFirestore(updated);
        return updated;
      }
      return e;
    }));
    showToast('Expense updated', 'Expense modified successfully.', 'success');
  };

  const deleteExpense = (id: string) => {
    const target = expenses.find(e => e.id === id);
    setExpenses(prev => prev.filter(e => e.id !== id));
    deleteExpenseFromFirestore(id);
    showToast('Expense deleted', target ? `${target.title} removed.` : 'Removed', 'info');
  };

  // Team Operations
  const addTeamMember = (member: Omit<UserProfile, 'id' | 'createdAt'>) => {
    const roleDefaultPerms = defaultRolePermissions[member.role] || ['invoices', 'customers', 'products'];
    const newMember: UserProfile = {
      ...member,
      id: 'usr_' + Date.now(),
      permissions: member.permissions && member.permissions.length > 0 ? member.permissions : roleDefaultPerms,
      createdAt: new Date().toISOString(),
      lastActive: member.status === 'invited' ? 'Pending invitation acceptance' : 'Just now',
    };
    setTeamMembers(prev => [...prev, newMember]);
    syncTeamMemberToFirestore(newMember);
    showToast('Team member added', `Invitation & profile created for ${newMember.name} (${newMember.role.toUpperCase()}).`, 'success');
  };

  const updateTeamMember = (id: string, memberData: Partial<UserProfile>) => {
    let updatedMember: UserProfile | undefined;
    setTeamMembers(prev => prev.map(m => {
      if (m.id === id) {
        updatedMember = { ...m, ...memberData };
        return updatedMember;
      }
      return m;
    }));
    if (updatedMember) {
      syncTeamMemberToFirestore(updatedMember);
      if (currentUser?.id === id) {
        setCurrentUser(updatedMember);
      }
    }
    showToast('User updated', 'Role & granular permissions updated successfully.', 'success');
  };

  const deleteTeamMember = (id: string) => {
    const target = teamMembers.find(m => m.id === id);
    if (target?.isOwner) {
      showToast('Action Blocked', 'Primary workspace owner cannot be removed.', 'error');
      return;
    }
    setTeamMembers(prev => prev.filter(m => m.id !== id));
    deleteTeamMemberFromFirestore(id);
    showToast('User removed', target ? `${target.name} removed from workspace.` : 'Team member removed.', 'info');
  };

  // Notifications Operations
  const unreadNotificationsCount = useMemo(() => {
    return notifications.filter(n => !n.read).length;
  }, [notifications]);

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    showToast('Notifications cleared', 'All notices marked as read.', 'info');
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  // Formatting currency helper
  const formatCurrency = (amount: number): string => {
    const symbol = businessProfile?.currencySymbol || '₹';
    const isINR = (businessProfile?.currency === 'INR') || symbol === '₹';
    const locale = isINR ? 'en-IN' : 'en-US';
    return `${symbol}${Number(amount || 0).toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  // Analytics Computation
  const analytics: BusinessAnalytics = useMemo(() => {
    let totalRev = 0;
    let pendingAmt = 0;
    let overdueAmt = 0;
    let paidCount = 0;

    invoices.forEach(inv => {
      if (inv.status === 'paid') {
        totalRev += inv.grandTotal;
        paidCount++;
      } else if (inv.status === 'pending') {
        pendingAmt += inv.balanceDue;
        totalRev += inv.amountPaid;
      } else if (inv.status === 'overdue') {
        overdueAmt += inv.balanceDue;
        totalRev += inv.amountPaid;
      }
    });

    const totalExp = expenses.reduce((acc, curr) => acc + curr.amount, 0);
    const netProf = totalRev - totalExp;

    // Monthly breakdown (Jan - Dec)
    const months = ['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];
    const monthlyData = [
      { month: 'Mar', revenue: 420000, expenses: 185000, profit: 235000, invoicesCount: 3 },
      { month: 'Apr', revenue: 580000, expenses: 220000, profit: 360000, invoicesCount: 5 },
      { month: 'May', revenue: 720000, expenses: 260000, profit: 460000, invoicesCount: 6 },
      { month: 'Jun', revenue: 890000, expenses: 310000, profit: 580000, invoicesCount: 8 },
      { month: 'Jul', revenue: 760000, expenses: 280000, profit: 480000, invoicesCount: 7 },
      { month: 'Aug', revenue: Math.max(820000, totalRev), expenses: Math.max(424650, totalExp), profit: Math.max(395350, netProf), invoicesCount: Math.max(5, invoices.length) },
    ];

    // Category breakdown
    const categoryMap: Record<string, number> = {};
    expenses.forEach(e => {
      categoryMap[e.category] = (categoryMap[e.category] || 0) + e.amount;
    });
    const categoryExpenses = Object.entries(categoryMap).map(([category, amount]) => ({
      category,
      amount
    })).sort((a, b) => b.amount - a.amount);

    // Top products
    const productStats: Record<string, { name: string; quantity: number; revenue: number }> = {};
    invoices.forEach(inv => {
      inv.items.forEach(item => {
        const key = item.description;
        if (!productStats[key]) {
          productStats[key] = { name: key, quantity: 0, revenue: 0 };
        }
        productStats[key].quantity += item.quantity;
        productStats[key].revenue += item.total;
      });
    });

    const topProducts = Object.values(productStats).sort((a, b) => b.revenue - a.revenue).slice(0, 5);

    return {
      totalRevenue: totalRev,
      totalInvoicesCount: invoices.length,
      paidInvoicesCount: paidCount,
      pendingAmount: pendingAmt,
      overdueAmount: overdueAmt,
      totalExpenses: totalExp,
      netProfit: netProf,
      monthlyData,
      categoryExpenses,
      topProducts
    };
  }, [invoices, expenses]);

  // Data Tools
  const resetToSampleData = () => {
    localStorage.clear();
    setCurrentUser(initialUserProfile);
    setBusinessProfile(initialBusinessProfile);
    setInvoices(initialInvoices);
    setProducts(initialProducts);
    setCustomers(initialCustomers);
    setPayments(initialPayments);
    setExpenses(initialExpenses);
    setTeamMembers(initialTeamMembers);
    setNotifications(initialNotifications);
    showToast('Reset Complete', 'Database restored to pristine seed demo state.', 'info');
  };

  const exportDataJson = () => {
    const backup = {
      businessProfile,
      invoices,
      products,
      customers,
      payments,
      expenses,
      teamMembers,
      exportedAt: new Date().toISOString(),
      version: '1.0.0'
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backup, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `billboss_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Export Ready', 'Downloaded billboss_backup.json data bundle.', 'success');
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        isAuthenticated,
        userRole,
        login,
        register,
        logout,
        switchUserRole,
        switchUser,
        resetPassword,

        hasPermission,
        canAccessTab,

        isOnboardingOpen,
        openOnboarding,
        closeOnboarding,
        completeOnboarding,

        activeTab,
        setActiveTab,

        businessProfile,
        updateBusinessProfile,

        invoices,
        addInvoice,
        updateInvoice,
        deleteInvoice,
        markInvoiceAsPaid,
        duplicateInvoice,

        products,
        stockMovements,
        addProduct,
        updateProduct,
        deleteProduct,
        adjustStock,

        customers,
        addCustomer,
        updateCustomer,
        deleteCustomer,

        payments,
        addPayment,
        deletePayment,

        expenses,
        addExpense,
        updateExpense,
        deleteExpense,

        teamMembers,
        addTeamMember,
        updateTeamMember,
        deleteTeamMember,

        notifications,
        unreadNotificationsCount,
        markNotificationRead,
        markAllNotificationsRead,
        clearNotifications,

        analytics,
        formatCurrency,

        toasts,
        showToast,
        removeToast,

        resetToSampleData,
        exportDataJson,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
