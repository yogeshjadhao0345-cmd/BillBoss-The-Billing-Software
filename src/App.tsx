import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { ToastContainer } from './components/common/Toast';
import { DashboardView } from './components/dashboard/DashboardView';
import { InvoicesView } from './components/invoices/InvoicesView';
import { ProductsView } from './components/products/ProductsView';
import { CustomersView } from './components/customers/CustomersView';
import { PaymentsView } from './components/payments/PaymentsView';
import { ExpensesView } from './components/expenses/ExpensesView';
import { ReportsView } from './components/reports/ReportsView';
import { UsersView } from './components/users/UsersView';
import { SettingsView } from './components/settings/SettingsView';
import { NotificationsView } from './components/notifications/NotificationsView';
import { AccessDeniedView } from './components/common/AccessDeniedView';
import { InvoiceEditorModal } from './components/invoices/InvoiceEditorModal';
import { InvoiceViewModal } from './components/invoices/InvoiceViewModal';
import { CustomerModal } from './components/customers/CustomerModal';
import { ProductModal } from './components/products/ProductModal';
import { RecordPaymentModal } from './components/payments/RecordPaymentModal';
import { ExpenseModal } from './components/expenses/ExpenseModal';
import { AuthModal } from './components/auth/AuthModal';
import { OnboardingModal } from './components/auth/OnboardingModal';

const MainLayout: React.FC = () => {
  const { activeTab, hasPermission, canAccessTab, isOnboardingOpen, closeOnboarding } = useApp();

  // Mobile sidebar state
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Modal states
  const [isInvoiceEditorOpen, setIsInvoiceEditorOpen] = useState(false);
  const [editingInvoiceId, setEditingInvoiceId] = useState<string | null>(null);
  const [prefillCustomerId, setPrefillCustomerId] = useState<string | null>(null);

  const [viewingInvoiceId, setViewingInvoiceId] = useState<string | null>(null);
  const [isInvoiceViewOpen, setIsInvoiceViewOpen] = useState(false);

  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Handlers
  const handleOpenCreateInvoice = (customerId?: string) => {
    setEditingInvoiceId(null);
    setPrefillCustomerId(customerId || null);
    setIsInvoiceEditorOpen(true);
  };

  const handleOpenEditInvoice = (invoiceId?: string) => {
    setEditingInvoiceId(invoiceId || null);
    setIsInvoiceEditorOpen(true);
  };

  const handleViewInvoice = (invoiceId: string) => {
    setViewingInvoiceId(invoiceId);
    setIsInvoiceViewOpen(true);
  };

  return (
    <div className="flex h-screen w-full bg-slate-100/70 text-slate-900 overflow-hidden font-sans antialiased">
      {/* Sidebar Navigation */}
      <Sidebar
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top Header */}
        <Header
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onOpenInvoiceEditor={() => handleOpenCreateInvoice()}
          onOpenCustomerModal={() => setIsCustomerModalOpen(true)}
          onOpenProductModal={() => setIsProductModalOpen(true)}
          onOpenPaymentModal={() => setIsPaymentModalOpen(true)}
          onOpenExpenseModal={() => setIsExpenseModalOpen(true)}
          onOpenAuthModal={() => setIsAuthModalOpen(true)}
        />

        {/* Dynamic View Canvas */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              onOpenInvoiceEditor={() => handleOpenCreateInvoice()}
              onOpenCustomerModal={() => setIsCustomerModalOpen(true)}
              onOpenProductModal={() => setIsProductModalOpen(true)}
              onOpenPaymentModal={() => setIsPaymentModalOpen(true)}
              onViewInvoice={handleViewInvoice}
            />
          )}

          {activeTab === 'invoices' && (
            hasPermission('invoices') ? (
              <InvoicesView
                onOpenInvoiceEditor={handleOpenEditInvoice}
                onViewInvoice={handleViewInvoice}
              />
            ) : (
              <AccessDeniedView requiredPermission="invoices" resourceName="Invoices & Billing" />
            )
          )}

          {activeTab === 'products' && (
            hasPermission('products') ? (
              <ProductsView />
            ) : (
              <AccessDeniedView requiredPermission="products" resourceName="Products & Stock Management" />
            )
          )}

          {activeTab === 'customers' && (
            hasPermission('customers') ? (
              <CustomersView
                onViewInvoice={handleViewInvoice}
                onOpenCreateInvoice={handleOpenCreateInvoice}
              />
            ) : (
              <AccessDeniedView requiredPermission="customers" resourceName="Customer Directory" />
            )
          )}

          {activeTab === 'payments' && (
            hasPermission('payments') ? (
              <PaymentsView onViewInvoice={handleViewInvoice} />
            ) : (
              <AccessDeniedView requiredPermission="payments" resourceName="Payments & Transactions" />
            )
          )}

          {activeTab === 'expenses' && (
            hasPermission('expenses') ? (
              <ExpensesView />
            ) : (
              <AccessDeniedView requiredPermission="expenses" resourceName="Operating Expenses" />
            )
          )}

          {activeTab === 'reports' && (
            hasPermission('reports') ? (
              <ReportsView />
            ) : (
              <AccessDeniedView requiredPermission="reports" resourceName="Financial Reports & Analytics" />
            )
          )}

          {activeTab === 'users' && (
            canAccessTab('users') ? (
              <UsersView />
            ) : (
              <AccessDeniedView requiredPermission="settings" resourceName="Users & Permissions" />
            )
          )}

          {activeTab === 'notifications' && (
            <NotificationsView />
          )}

          {activeTab === 'settings' && (
            hasPermission('settings') ? (
              <SettingsView />
            ) : (
              <AccessDeniedView requiredPermission="settings" resourceName="Business Settings" />
            )
          )}
        </main>
      </div>

      {/* Modals and Overlays */}
      <InvoiceEditorModal
        isOpen={isInvoiceEditorOpen}
        onClose={() => setIsInvoiceEditorOpen(false)}
        editingInvoiceId={editingInvoiceId}
        prefillCustomerId={prefillCustomerId}
      />

      <InvoiceViewModal
        invoiceId={viewingInvoiceId}
        onClose={() => setIsInvoiceViewOpen(false)}
        onEdit={handleOpenEditInvoice}
      />

      <CustomerModal
        isOpen={isCustomerModalOpen}
        onClose={() => setIsCustomerModalOpen(false)}
      />

      <ProductModal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
      />

      <RecordPaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
      />

      <ExpenseModal
        isOpen={isExpenseModalOpen}
        onClose={() => setIsExpenseModalOpen(false)}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      <OnboardingModal
        isOpen={isOnboardingOpen}
        onClose={closeOnboarding}
      />

      {/* Global Notifications */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
