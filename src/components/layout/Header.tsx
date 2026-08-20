import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Search,
  Bell,
  Plus,
  FileText,
  UserPlus,
  PackagePlus,
  CreditCard,
  Receipt,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  Shield,
  LogOut,
  Sparkles,
  Settings,
  X
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';

interface HeaderProps {
  onOpenMobileSidebar: () => void;
  onOpenInvoiceEditor: () => void;
  onOpenCustomerModal: () => void;
  onOpenProductModal: () => void;
  onOpenPaymentModal: () => void;
  onOpenExpenseModal: () => void;
  onOpenAuthModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenMobileSidebar,
  onOpenInvoiceEditor,
  onOpenCustomerModal,
  onOpenProductModal,
  onOpenPaymentModal,
  onOpenExpenseModal,
  onOpenAuthModal,
}) => {
  const {
    currentUser,
    userRole,
    switchUserRole,
    hasPermission,
    canAccessTab,
    logout,
    notifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
    setActiveTab,
    businessProfile,
    invoices,
    customers,
    products,
    openOnboarding
  } = useApp();

  const [isQuickActionOpen, setIsQuickActionOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const quickActionRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  // Click outside listeners
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (quickActionRef.current && !quickActionRef.current.contains(e.target as Node)) {
        setIsQuickActionOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotificationsOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter search results
  const searchResults = React.useMemo(() => {
    if (!searchQuery.trim()) return null;
    const q = searchQuery.toLowerCase();

    const matchedInvoices = invoices.filter(
      (inv) =>
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.customerName.toLowerCase().includes(q)
    ).slice(0, 3);

    const matchedCustomers = customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.companyName && c.companyName.toLowerCase().includes(q)) ||
        c.email.toLowerCase().includes(q)
    ).slice(0, 3);

    const matchedProducts = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
    ).slice(0, 3);

    return {
      invoices: matchedInvoices,
      customers: matchedCustomers,
      products: matchedProducts,
      total: matchedInvoices.length + matchedCustomers.length + matchedProducts.length
    };
  }, [searchQuery, invoices, customers, products]);

  return (
    <header
      id="top-header"
      className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4 no-print"
    >
      {/* Left side: Hamburger + Mobile Brand + Search */}
      <div className="flex items-center gap-3 flex-1 max-w-xl">
        <button
          id="mobile-sidebar-toggle-btn"
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Mobile Brand Title & Tagline */}
        <div className="flex items-center gap-2 lg:hidden shrink-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 flex items-center justify-center font-black text-xs shadow-xs">
            BB
          </div>
          <div className="hidden sm:block">
            <span className="font-black text-sm text-slate-900 tracking-wider">BILLBOSS</span>
            <p className="text-[9px] font-semibold text-emerald-600 leading-none">Smart Billing. simple Business.</p>
          </div>
        </div>

        {/* Global Search Bar */}
        <div ref={searchRef} className="relative w-full">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
            <input
              id="global-search-input"
              type="text"
              placeholder="Search invoices, clients, products (e.g. INV, Sarah, Gateway)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              className="w-full pl-10 pr-8 py-2 bg-slate-100/80 hover:bg-slate-100 focus:bg-white border border-transparent focus:border-slate-300 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/5 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Search Results Dropdown */}
          {isSearchFocused && searchResults && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden z-50 p-2 text-xs">
              {searchResults.total === 0 ? (
                <div className="p-4 text-center text-slate-500">
                  No matching records found for "{searchQuery}"
                </div>
              ) : (
                <div className="space-y-2">
                  {searchResults.invoices.length > 0 && (
                    <div>
                      <p className="px-3 py-1 font-bold text-[10px] text-slate-400 uppercase tracking-wider">Invoices</p>
                      {searchResults.invoices.map((inv) => (
                        <div
                          key={inv.id}
                          onClick={() => {
                            setActiveTab('invoices');
                            setIsSearchFocused(false);
                            setSearchQuery('');
                          }}
                          className="px-3 py-2 hover:bg-slate-50 rounded-lg cursor-pointer flex items-center justify-between"
                        >
                          <span className="font-semibold text-slate-800">{inv.invoiceNumber} — {inv.customerName}</span>
                          <span className="font-mono text-slate-500">${inv.grandTotal.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {searchResults.customers.length > 0 && (
                    <div>
                      <p className="px-3 py-1 font-bold text-[10px] text-slate-400 uppercase tracking-wider">Customers</p>
                      {searchResults.customers.map((c) => (
                        <div
                          key={c.id}
                          onClick={() => {
                            setActiveTab('customers');
                            setIsSearchFocused(false);
                            setSearchQuery('');
                          }}
                          className="px-3 py-2 hover:bg-slate-50 rounded-lg cursor-pointer flex items-center justify-between"
                        >
                          <span className="font-semibold text-slate-800">{c.name}</span>
                          <span className="text-slate-500">{c.companyName || c.email}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {searchResults.products.length > 0 && (
                    <div>
                      <p className="px-3 py-1 font-bold text-[10px] text-slate-400 uppercase tracking-wider">Products</p>
                      {searchResults.products.map((p) => (
                        <div
                          key={p.id}
                          onClick={() => {
                            setActiveTab('products');
                            setIsSearchFocused(false);
                            setSearchQuery('');
                          }}
                          className="px-3 py-2 hover:bg-slate-50 rounded-lg cursor-pointer flex items-center justify-between"
                        >
                          <span className="font-semibold text-slate-800">{p.name} ({p.sku})</span>
                          <span className="font-mono text-emerald-600 font-bold">${p.sellingPrice.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right side: Quick Action, Notifications, Role, User */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Quick Action Button & Menu */}
        <div ref={quickActionRef} className="relative">
          <button
            id="header-create-action-btn"
            onClick={() => setIsQuickActionOpen(!isQuickActionOpen)}
            className="flex items-center gap-1.5 py-2 px-3.5 bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">Create New</span>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isQuickActionOpen ? 'rotate-180' : ''}`} />
          </button>

          {isQuickActionOpen && (
            <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-slate-100 p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
              {hasPermission('invoices') && (
                <button
                  id="quick-create-invoice-btn"
                  onClick={() => {
                    onOpenInvoiceEditor();
                    setIsQuickActionOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-colors text-left cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-emerald-600" />
                  <span>New Invoice</span>
                </button>
              )}
              {hasPermission('customers') && (
                <button
                  id="quick-add-customer-btn"
                  onClick={() => {
                    onOpenCustomerModal();
                    setIsQuickActionOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-colors text-left cursor-pointer"
                >
                  <UserPlus className="w-4 h-4 text-sky-600" />
                  <span>Add Customer</span>
                </button>
              )}
              {hasPermission('products') && (
                <button
                  id="quick-add-product-btn"
                  onClick={() => {
                    onOpenProductModal();
                    setIsQuickActionOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-colors text-left cursor-pointer"
                >
                  <PackagePlus className="w-4 h-4 text-indigo-600" />
                  <span>Add Product</span>
                </button>
              )}
              {(hasPermission('payments') || hasPermission('expenses')) && (
                <div className="my-1 border-t border-slate-100" />
              )}
              {hasPermission('payments') && (
                <button
                  id="quick-record-payment-btn"
                  onClick={() => {
                    onOpenPaymentModal();
                    setIsQuickActionOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-colors text-left cursor-pointer"
                >
                  <CreditCard className="w-4 h-4 text-emerald-600" />
                  <span>Record Payment</span>
                </button>
              )}
              {hasPermission('expenses') && (
                <button
                  id="quick-add-expense-btn"
                  onClick={() => {
                    onOpenExpenseModal();
                    setIsQuickActionOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-colors text-left cursor-pointer"
                >
                  <Receipt className="w-4 h-4 text-rose-500" />
                  <span>Add Expense</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Notifications Bell */}
        <div ref={notifRef} className="relative">
          <button
            id="header-notification-btn"
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 relative transition-colors"
            aria-label="View notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white" />
            )}
          </button>

          {isNotificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-slate-900">Notifications</h4>
                  {unreadNotificationsCount > 0 && (
                    <span className="px-2 py-0.5 text-[11px] font-bold bg-rose-100 text-rose-700 rounded-full">
                      {unreadNotificationsCount} new
                    </span>
                  )}
                </div>
                {unreadNotificationsCount > 0 && (
                  <button
                    onClick={markAllNotificationsRead}
                    className="text-xs text-slate-500 hover:text-slate-800 font-semibold"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-400">
                    No active notifications
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        markNotificationRead(n.id);
                        if (n.linkTab) setActiveTab(n.linkTab);
                        setIsNotificationsOpen(false);
                      }}
                      className={`p-3.5 hover:bg-slate-50 transition-colors cursor-pointer flex gap-3 items-start ${
                        !n.read ? 'bg-slate-50/70' : ''
                      }`}
                    >
                      <div className="mt-0.5">
                        {n.type === 'warning' && (
                          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                        )}
                        {n.type === 'payment' && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                        {n.type === 'inventory' && (
                          <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                        )}
                        {n.type === 'system' && (
                          <Sparkles className="w-4 h-4 text-indigo-500 shrink-0" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-900 leading-snug">{n.title}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2 leading-relaxed">
                          {n.message}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="p-2.5 bg-slate-50 border-t border-slate-100 text-center">
                <button
                  onClick={() => {
                    setActiveTab('notifications');
                    setIsNotificationsOpen(false);
                  }}
                  className="text-xs font-bold text-slate-800 hover:text-slate-900"
                >
                  View All Activity & Notices
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User / Role Dropdown */}
        <div ref={userMenuRef} className="relative">
          {currentUser ? (
            <button
              id="header-user-avatar-btn"
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition-colors"
            >
              <div className="w-8 h-8 rounded-lg bg-slate-900 text-emerald-400 flex items-center justify-center font-bold text-xs">
                {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-bold text-slate-800 leading-tight">{currentUser.name}</p>
                <p className="text-[10px] text-slate-400 uppercase font-semibold">{userRole}</p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
            </button>
          ) : (
            <button
              id="header-signin-btn"
              onClick={onOpenAuthModal}
              className="py-1.5 px-3.5 bg-slate-900 text-white rounded-xl text-xs font-semibold hover:bg-slate-800"
            >
              Sign In
            </button>
          )}

          {isUserMenuOpen && currentUser && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-50 animate-in fade-in zoom-in-95 duration-150 text-xs">
              <div className="p-2 border-b border-slate-100 mb-1">
                <p className="font-bold text-slate-900">{currentUser.name}</p>
                <p className="text-slate-400 text-[11px] truncate">{currentUser.email}</p>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Role:</span>
                  <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 font-semibold text-[10px] uppercase">
                    {userRole}
                  </span>
                </div>
              </div>

              <div className="py-1">
                <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Role Simulator</p>
                <button
                  onClick={() => { switchUserRole('admin'); setIsUserMenuOpen(false); }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between cursor-pointer ${userRole === 'admin' ? 'bg-slate-100 font-bold text-slate-900' : 'text-slate-700 hover:bg-slate-50'}`}
                >
                  <span>Admin / Owner</span>
                  {userRole === 'admin' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                </button>
                <button
                  onClick={() => { switchUserRole('manager'); setIsUserMenuOpen(false); }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between cursor-pointer ${userRole === 'manager' ? 'bg-slate-100 font-bold text-slate-900' : 'text-slate-700 hover:bg-slate-50'}`}
                >
                  <span>Manager</span>
                  {userRole === 'manager' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                </button>
                <button
                  onClick={() => { switchUserRole('accountant'); setIsUserMenuOpen(false); }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between cursor-pointer ${userRole === 'accountant' ? 'bg-slate-100 font-bold text-slate-900' : 'text-slate-700 hover:bg-slate-50'}`}
                >
                  <span>Accountant</span>
                  {userRole === 'accountant' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                </button>
                <button
                  onClick={() => { switchUserRole('sales_staff'); setIsUserMenuOpen(false); }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between cursor-pointer ${(userRole === 'sales_staff' || userRole === 'staff') ? 'bg-slate-100 font-bold text-slate-900' : 'text-slate-700 hover:bg-slate-50'}`}
                >
                  <span>Sales Staff</span>
                  {(userRole === 'sales_staff' || userRole === 'staff') && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                </button>
              </div>

              <div className="border-t border-slate-100 my-1 pt-1">
                {canAccessTab('users') && (
                  <button
                    onClick={() => { setActiveTab('users'); setIsUserMenuOpen(false); }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-medium"
                  >
                    <Shield className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Users & Permissions</span>
                  </button>
                )}
                <button
                  onClick={() => { setActiveTab('settings'); setIsUserMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5 text-slate-400" />
                  <span>Business Settings</span>
                </button>
                <button
                  onClick={() => { openOnboarding(); setIsUserMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Run Onboarding Wizard</span>
                </button>
                <button
                  id="header-logout-btn"
                  onClick={() => { logout(); setIsUserMenuOpen(false); }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg font-medium cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5 text-rose-500" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
