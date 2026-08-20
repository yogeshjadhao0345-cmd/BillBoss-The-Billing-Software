import React, { useState } from 'react';
import {
  ArrowLeft,
  User,
  Building2,
  Mail,
  Phone,
  MapPin,
  FileText,
  CreditCard,
  Plus,
  Edit,
  Trash2,
  DollarSign,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Receipt,
  FileSpreadsheet,
  Download,
  Printer,
  Copy,
  Info
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Customer, Invoice, PaymentRecord } from '../../types';
import { InvoiceStatusBadge, PaymentModeBadge } from '../common/Badge';

interface CustomerProfileViewProps {
  customerId: string;
  onBack: () => void;
  onViewInvoice: (invoiceId: string) => void;
  onOpenCreateInvoice: (customerId: string) => void;
  onOpenRecordPayment: (customerId: string) => void;
  onEditCustomer: (customerId: string) => void;
  onDeleteCustomer: (customerId: string) => void;
}

export const CustomerProfileView: React.FC<CustomerProfileViewProps> = ({
  customerId,
  onBack,
  onViewInvoice,
  onOpenCreateInvoice,
  onOpenRecordPayment,
  onEditCustomer,
  onDeleteCustomer,
}) => {
  const { customers, invoices, payments, formatCurrency, showToast, userRole } = useApp();
  const [activeTab, setActiveTab] = useState<'invoices' | 'payments' | 'details'>('invoices');
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState<string>('all');

  const customer = customers.find((c) => c.id === customerId);

  if (!customer) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
          <AlertCircle className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-slate-800">Customer Not Found</h2>
        <p className="text-sm text-slate-500">This customer profile may have been deleted or does not exist.</p>
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Directory
        </button>
      </div>
    );
  }

  // Filter invoices for this customer
  const customerInvoices = invoices.filter((inv) => inv.customerId === customer.id);
  const customerPayments = payments.filter((p) => p.customerId === customer.id);

  // Financial aggregates
  const totalBilled = customerInvoices.reduce((acc, inv) => acc + inv.grandTotal, 0);
  const totalPaid = customerInvoices.reduce((acc, inv) => acc + inv.amountPaid, 0);
  const currentOutstanding = customerInvoices.reduce((acc, inv) => acc + inv.balanceDue, 0);
  const paidInvoicesCount = customerInvoices.filter((inv) => inv.status === 'paid').length;
  const overdueInvoicesCount = customerInvoices.filter((inv) => inv.status === 'overdue').length;
  const pendingInvoicesCount = customerInvoices.filter((inv) => inv.status === 'pending').length;

  const filteredInvoices = customerInvoices.filter((inv) => {
    if (invoiceStatusFilter === 'all') return true;
    return inv.status === invoiceStatusFilter;
  });

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    showToast('Copied to Clipboard', `${label} copied successfully.`, 'info');
  };

  return (
    <div id="customer-profile-page" className="space-y-6 animate-in fade-in duration-200">
      {/* Top Navigation & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          id="customer-back-btn"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200/80 shadow-2xs transition-all w-fit cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-slate-500" />
          <span>Back to Customers</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            id="customer-profile-new-invoice-btn"
            onClick={() => onOpenCreateInvoice(customer.id)}
            className="flex items-center gap-2 py-2 px-3.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-xs hover:shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-emerald-400" />
            <span>Create Invoice</span>
          </button>

          <button
            id="customer-profile-record-payment-btn"
            onClick={() => onOpenRecordPayment(customer.id)}
            className="flex items-center gap-2 py-2 px-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs hover:shadow-md transition-all cursor-pointer"
          >
            <CreditCard className="w-3.5 h-3.5 text-emerald-100" />
            <span>Record Payment</span>
          </button>

          <button
            id="customer-profile-edit-btn"
            onClick={() => onEditCustomer(customer.id)}
            className="flex items-center gap-2 py-2 px-3.5 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold border border-slate-200/80 shadow-2xs transition-all cursor-pointer"
          >
            <Edit className="w-3.5 h-3.5 text-slate-500" />
            <span>Edit</span>
          </button>

          {userRole === 'admin' && (
            <button
              id="customer-profile-delete-btn"
              onClick={() => onDeleteCustomer(customer.id)}
              className="flex items-center gap-2 py-2 px-3.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold border border-rose-200 transition-all cursor-pointer"
              title="Delete customer record"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-600" />
              <span>Delete</span>
            </button>
          )}
        </div>
      </div>

      {/* Customer Hero Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start sm:items-center gap-4 sm:gap-5">
            {/* Customer Avatar / Badge */}
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 text-white flex items-center justify-center text-2xl sm:text-3xl font-black shadow-md shrink-0 border border-slate-800">
              {customer.name.charAt(0).toUpperCase()}
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  {customer.name}
                </h1>
                {currentOutstanding > 0 ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
                    Outstanding Due
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    Settled Account
                  </span>
                )}
              </div>

              {customer.companyName && (
                <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                  <Building2 className="w-4 h-4 text-slate-400" />
                  <span>{customer.companyName}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-slate-500 pt-1">
                <a
                  href={`mailto:${customer.email}`}
                  className="flex items-center gap-1.5 text-indigo-600 hover:underline hover:text-indigo-800"
                >
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  {customer.email}
                </a>

                {customer.phone && (
                  <a
                    href={`tel:${customer.phone}`}
                    className="flex items-center gap-1.5 hover:text-slate-800"
                  >
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {customer.phone}
                  </a>
                )}

                {(customer.city || customer.country) && (
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{customer.city ? `${customer.city}, ` : ''}{customer.state ? `${customer.state}, ` : ''}{customer.country}</span>
                  </div>
                )}

                {customer.gstNumber && (
                  <button
                    onClick={() => handleCopy(customer.gstNumber!, 'GST Number')}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono text-[11px] hover:bg-slate-200 transition-colors"
                    title="Click to copy GST number"
                  >
                    <span>GST: {customer.gstNumber}</span>
                    <Copy className="w-3 h-3 text-slate-400" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Quick Balance Callout */}
          <div className="flex md:flex-col items-center md:items-end justify-between border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Balance Status</p>
            <p className={`text-2xl sm:text-3xl font-mono font-black mt-1 ${currentOutstanding > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
              {formatCurrency(currentOutstanding)}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {currentOutstanding > 0 ? 'Pending collection' : 'All invoices cleared'}
            </p>
          </div>
        </div>
      </div>

      {/* Financial Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Billed */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Billed Amount</span>
            <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-2xl font-black font-mono text-slate-900">{formatCurrency(totalBilled)}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">{customerInvoices.length} lifetime invoices</p>
          </div>
        </div>

        {/* Total Paid */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">Total Paid Amount</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-2xl font-black font-mono text-emerald-700">{formatCurrency(totalPaid)}</p>
            <p className="text-[11px] text-emerald-600/80 mt-0.5">{customerPayments.length} payment transactions</p>
          </div>
        </div>

        {/* Outstanding Balance */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-rose-600 uppercase tracking-wider">Outstanding Balance</span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div>
            <p className="text-2xl font-black font-mono text-rose-700">{formatCurrency(currentOutstanding)}</p>
            <p className="text-[11px] text-rose-600/80 mt-0.5">
              {overdueInvoicesCount > 0 ? `${overdueInvoicesCount} overdue invoice(s)` : `${pendingInvoicesCount} pending invoice(s)`}
            </p>
          </div>
        </div>

        {/* Invoices Status Breakdown */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Invoice Health</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                {paidInvoicesCount} Paid
              </span>
              <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
                {pendingInvoicesCount} Pending
              </span>
              {overdueInvoicesCount > 0 && (
                <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md">
                  {overdueInvoicesCount} Overdue
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5">
              {customerInvoices.length > 0
                ? `${Math.round((paidInvoicesCount / customerInvoices.length) * 100)}% payment completion rate`
                : 'No invoice history'}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('invoices')}
          className={`flex items-center gap-2 py-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition-all cursor-pointer ${
            activeTab === 'invoices'
              ? 'border-slate-900 text-slate-900'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Purchase History & Invoices</span>
          <span className="ml-1 px-2 py-0.5 text-[11px] rounded-full bg-slate-100 text-slate-700 font-mono">
            {customerInvoices.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('payments')}
          className={`flex items-center gap-2 py-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition-all cursor-pointer ${
            activeTab === 'payments'
              ? 'border-slate-900 text-slate-900'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Payment Ledger</span>
          <span className="ml-1 px-2 py-0.5 text-[11px] rounded-full bg-slate-100 text-slate-700 font-mono">
            {customerPayments.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('details')}
          className={`flex items-center gap-2 py-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition-all cursor-pointer ${
            activeTab === 'details'
              ? 'border-slate-900 text-slate-900'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Info className="w-4 h-4" />
          <span>Profile & Billing Records</span>
        </button>
      </div>

      {/* Tab 1: Invoices & Purchase History */}
      {activeTab === 'invoices' && (
        <div className="space-y-4">
          {/* Status Filter */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              <span className="text-xs font-bold text-slate-500 mr-1 hidden sm:inline">Filter Status:</span>
              {['all', 'paid', 'pending', 'overdue', 'draft'].map((st) => (
                <button
                  key={st}
                  onClick={() => setInvoiceStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${
                    invoiceStatusFilter === st
                      ? 'bg-slate-900 text-white shadow-2xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <button
              onClick={() => onOpenCreateInvoice(customer.id)}
              className="flex items-center gap-1.5 py-1.5 px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-2xs transition-all cursor-pointer ml-auto"
            >
              <Plus className="w-3.5 h-3.5 text-emerald-400" />
              <span>New Invoice</span>
            </button>
          </div>

          {/* Invoices Table */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
            {filteredInvoices.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                  <FileText className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-800">No Invoices Found</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  {invoiceStatusFilter === 'all'
                    ? `No invoices have been generated for ${customer.name} yet.`
                    : `No ${invoiceStatusFilter} invoices found for this customer.`}
                </p>
                {invoiceStatusFilter === 'all' && (
                  <button
                    onClick={() => onOpenCreateInvoice(customer.id)}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-emerald-400" />
                    Create First Invoice
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-4">Invoice #</th>
                      <th className="px-4 py-4">Date Issued</th>
                      <th className="px-4 py-4">Due Date</th>
                      <th className="px-4 py-4">Items / Scope</th>
                      <th className="px-4 py-4">Total Amount</th>
                      <th className="px-4 py-4">Amount Paid</th>
                      <th className="px-4 py-4">Balance Due</th>
                      <th className="px-4 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredInvoices.map((inv) => (
                      <tr key={inv.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-6 py-4">
                          <button
                            onClick={() => onViewInvoice(inv.id)}
                            className="font-mono font-bold text-indigo-600 hover:text-indigo-800 hover:underline flex items-center gap-1.5"
                          >
                            <span>{inv.invoiceNumber}</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </td>
                        <td className="px-4 py-4 text-slate-600">{inv.issueDate}</td>
                        <td className="px-4 py-4 text-slate-600">{inv.dueDate}</td>
                        <td className="px-4 py-4 text-slate-700">
                          <span className="font-semibold">{inv.items.length} item(s)</span>
                          {inv.items.length > 0 && (
                            <p className="text-[11px] text-slate-400 truncate max-w-[150px]">
                              {inv.items.map((i) => i.description).join(', ')}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-4 font-mono font-bold text-slate-900">
                          {formatCurrency(inv.grandTotal)}
                        </td>
                        <td className="px-4 py-4 font-mono text-emerald-700 font-semibold">
                          {formatCurrency(inv.amountPaid)}
                        </td>
                        <td className="px-4 py-4 font-mono font-bold">
                          {inv.balanceDue > 0 ? (
                            <span className="text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md">
                              {formatCurrency(inv.balanceDue)}
                            </span>
                          ) : (
                            <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                              $0.00
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-4">
                          <InvoiceStatusBadge status={inv.status} />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => onViewInvoice(inv.id)}
                              className="px-2.5 py-1 text-slate-700 hover:text-indigo-600 hover:bg-slate-100 rounded-lg font-semibold transition-colors"
                            >
                              View
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Payment History */}
      {activeTab === 'payments' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs">
            <span className="text-xs font-bold text-slate-700">
              Payments Received ({customerPayments.length})
            </span>
            <button
              onClick={() => onOpenRecordPayment(customer.id)}
              className="flex items-center gap-1.5 py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-2xs transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-emerald-100" />
              <span>Record Payment</span>
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
            {customerPayments.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                  <CreditCard className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-800">No Payment History</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  No payment transactions have been recorded for {customer.name} yet.
                </p>
                <button
                  onClick={() => onOpenRecordPayment(customer.id)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-emerald-100" />
                  Record First Payment
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-4">Receipt #</th>
                      <th className="px-4 py-4">Payment Date</th>
                      <th className="px-4 py-4">Invoice Reference</th>
                      <th className="px-4 py-4">Payment Method</th>
                      <th className="px-4 py-4">Transaction Ref</th>
                      <th className="px-4 py-4">Amount</th>
                      <th className="px-6 py-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {customerPayments.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-6 py-4 font-mono font-bold text-slate-900">
                          {p.receiptNumber}
                        </td>
                        <td className="px-4 py-4 text-slate-600">{p.paymentDate}</td>
                        <td className="px-4 py-4 font-mono text-indigo-600 font-semibold">
                          {p.invoiceNumber || '—'}
                        </td>
                        <td className="px-4 py-4">
                          <PaymentModeBadge mode={p.paymentMode} />
                        </td>
                        <td className="px-4 py-4 font-mono text-slate-500">
                          {p.transactionReference || '—'}
                        </td>
                        <td className="px-4 py-4 font-mono font-black text-emerald-700 text-sm">
                          +{formatCurrency(p.amount)}
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            Completed
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Customer Details & Notes */}
      {activeTab === 'details' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Contact & Company Details */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <User className="w-4 h-4 text-slate-400" />
              Primary Contact & Business Info
            </h3>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-2 py-2 border-b border-slate-100">
                <span className="text-slate-500 font-semibold">Full Name</span>
                <span className="col-span-2 font-bold text-slate-800">{customer.name}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 py-2 border-b border-slate-100">
                <span className="text-slate-500 font-semibold">Company / Org</span>
                <span className="col-span-2 font-bold text-slate-800">{customer.companyName || '—'}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 py-2 border-b border-slate-100">
                <span className="text-slate-500 font-semibold">Email Address</span>
                <a href={`mailto:${customer.email}`} className="col-span-2 font-semibold text-indigo-600 hover:underline">
                  {customer.email}
                </a>
              </div>

              <div className="grid grid-cols-3 gap-2 py-2 border-b border-slate-100">
                <span className="text-slate-500 font-semibold">Phone</span>
                <span className="col-span-2 font-semibold text-slate-800">{customer.phone || '—'}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 py-2 border-b border-slate-100">
                <span className="text-slate-500 font-semibold">GST / Tax ID</span>
                <span className="col-span-2 font-mono font-bold text-slate-800">{customer.gstNumber || '—'}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 py-2">
                <span className="text-slate-500 font-semibold">Account Since</span>
                <span className="col-span-2 text-slate-600">
                  {new Date(customer.createdAt).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </span>
              </div>
            </div>
          </div>

          {/* Billing & Address Info */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <MapPin className="w-4 h-4 text-slate-400" />
              Address & Billing Terms
            </h3>

            <div className="space-y-3 text-xs">
              <div className="py-2 border-b border-slate-100">
                <p className="text-slate-500 font-semibold mb-1">Billing Street Address</p>
                <p className="font-bold text-slate-800">{customer.billingAddress || '—'}</p>
              </div>

              <div className="grid grid-cols-3 gap-2 py-2 border-b border-slate-100">
                <div>
                  <span className="text-slate-500 font-semibold">City</span>
                  <p className="font-bold text-slate-800">{customer.city || '—'}</p>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold">State</span>
                  <p className="font-bold text-slate-800">{customer.state || '—'}</p>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold">Postal / ZIP</span>
                  <p className="font-mono font-bold text-slate-800">{customer.postalCode || '—'}</p>
                </div>
              </div>

              <div className="py-2 border-b border-slate-100">
                <p className="text-slate-500 font-semibold mb-1">Country</p>
                <p className="font-bold text-slate-800">{customer.country}</p>
              </div>

              {customer.shippingAddress && (
                <div className="py-2 border-b border-slate-100">
                  <p className="text-slate-500 font-semibold mb-1">Shipping Address</p>
                  <p className="font-medium text-slate-700">{customer.shippingAddress}</p>
                </div>
              )}

              <div className="py-2">
                <p className="text-slate-500 font-semibold mb-1">Client Notes & Instructions</p>
                <p className="font-medium text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {customer.notes || 'No specific notes recorded for this customer.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
