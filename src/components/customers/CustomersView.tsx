import React, { useState } from 'react';
import {
  Users2,
  Plus,
  Search,
  Mail,
  Phone,
  Building2,
  DollarSign,
  FileText,
  Edit,
  Trash2,
  ExternalLink,
  CreditCard,
  LayoutGrid,
  List,
  ArrowUpDown,
  Filter,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Copy,
  Receipt
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CustomerModal, DeleteCustomerModal } from './CustomerModal';
import { CustomerProfileView } from './CustomerProfileView';
import { RecordPaymentModal } from '../payments/RecordPaymentModal';

interface CustomersViewProps {
  onViewInvoice: (invoiceId: string) => void;
  onOpenCreateInvoice: (customerId?: string) => void;
}

export const CustomersView: React.FC<CustomersViewProps> = ({
  onViewInvoice,
  onOpenCreateInvoice,
}) => {
  const { customers, invoices, payments, formatCurrency, showToast, userRole } = useApp();

  // Selected customer for Profile Page Drilldown
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  // Search, filter & sort state
  const [searchQuery, setSearchQuery] = useState('');
  const [balanceFilter, setBalanceFilter] = useState<'all' | 'outstanding' | 'settled'>('all');
  const [sortBy, setSortBy] = useState<'name_asc' | 'name_desc' | 'invoiced_desc' | 'outstanding_desc' | 'newest'>('name_asc');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  // Modal states
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [editingCustomerId, setEditingCustomerId] = useState<string | null>(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletingCustomerId, setDeletingCustomerId] = useState<string | null>(null);

  const [isRecordPaymentOpen, setIsRecordPaymentOpen] = useState(false);
  const [paymentCustomerId, setPaymentCustomerId] = useState<string | null>(null);

  // Aggregated Financials
  const totalInvoicedAll = customers.reduce((acc, c) => acc + c.totalInvoiced, 0);
  const totalOutstandingAll = customers.reduce((acc, c) => acc + c.outstandingBalance, 0);
  const totalCollectedAll = payments.reduce((acc, p) => acc + p.amount, 0);

  // Filter customers
  const filteredCustomers = customers
    .filter((c) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        (c.companyName && c.companyName.toLowerCase().includes(q)) ||
        c.email.toLowerCase().includes(q) ||
        (c.phone && c.phone.toLowerCase().includes(q)) ||
        (c.city && c.city.toLowerCase().includes(q)) ||
        (c.state && c.state.toLowerCase().includes(q)) ||
        (c.gstNumber && c.gstNumber.toLowerCase().includes(q));

      const matchesBalance =
        balanceFilter === 'all' ||
        (balanceFilter === 'outstanding' && c.outstandingBalance > 0) ||
        (balanceFilter === 'settled' && c.outstandingBalance <= 0);

      return matchesSearch && matchesBalance;
    })
    .sort((a, b) => {
      if (sortBy === 'name_asc') return a.name.localeCompare(b.name);
      if (sortBy === 'name_desc') return b.name.localeCompare(a.name);
      if (sortBy === 'invoiced_desc') return b.totalInvoiced - a.totalInvoiced;
      if (sortBy === 'outstanding_desc') return b.outstandingBalance - a.outstandingBalance;
      if (sortBy === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return 0;
    });

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    showToast('Copied to Clipboard', `${label} copied successfully.`, 'info');
  };

  // If a customer is selected, show their full Customer Profile Page
  if (selectedCustomerId) {
    return (
      <CustomerProfileView
        customerId={selectedCustomerId}
        onBack={() => setSelectedCustomerId(null)}
        onViewInvoice={onViewInvoice}
        onOpenCreateInvoice={(cId) => onOpenCreateInvoice(cId)}
        onOpenRecordPayment={(cId) => {
          setPaymentCustomerId(cId);
          setIsRecordPaymentOpen(true);
        }}
        onEditCustomer={(cId) => {
          setEditingCustomerId(cId);
          setIsCustomerModalOpen(true);
        }}
        onDeleteCustomer={(cId) => {
          setDeletingCustomerId(cId);
          setIsDeleteModalOpen(true);
        }}
      />
    );
  }

  return (
    <div id="customers-view" className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Customer Directory</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Client accounts, contact information, purchase history, and automated balances
          </p>
        </div>

        <button
          id="customers-add-btn"
          onClick={() => {
            setEditingCustomerId(null);
            setIsCustomerModalOpen(true);
          }}
          className="flex items-center gap-2 py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 text-emerald-400" />
          <span>Add New Customer</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Active Customers</p>
            <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <Users2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900">{customers.length}</p>
          <p className="text-[11px] text-slate-400">Registered business clients</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Invoiced Volume</p>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black font-mono text-slate-900">{formatCurrency(totalInvoicedAll)}</p>
          <p className="text-[11px] text-slate-400">{invoices.length} total invoices issued</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">Total Revenue Collected</p>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black font-mono text-emerald-700">{formatCurrency(totalCollectedAll)}</p>
          <p className="text-[11px] text-emerald-600/80">{payments.length} payment receipts</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold text-rose-600 uppercase tracking-wider">Outstanding Balance</p>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black font-mono text-rose-700">{formatCurrency(totalOutstandingAll)}</p>
          <p className="text-[11px] text-rose-600/80">
            {customers.filter((c) => c.outstandingBalance > 0).length} customer(s) with dues
          </p>
        </div>
      </div>

      {/* Search, Filters & View Toggle Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            id="customers-search-input"
            type="text"
            placeholder="Search by customer name, company, email, phone, city, or GST..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-slate-800"
          />
        </div>

        {/* Filter, Sort & View Mode */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Balance Filter */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setBalanceFilter('all')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                balanceFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({customers.length})
            </button>
            <button
              onClick={() => setBalanceFilter('outstanding')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                balanceFilter === 'outstanding'
                  ? 'bg-white text-rose-700 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              With Balance
            </button>
            <button
              onClick={() => setBalanceFilter('settled')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                balanceFilter === 'settled'
                  ? 'bg-white text-emerald-700 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Settled
            </button>
          </div>

          {/* Sort Dropdown */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:outline-none cursor-pointer"
            >
              <option value="name_asc">Sort: Name (A-Z)</option>
              <option value="name_desc">Sort: Name (Z-A)</option>
              <option value="invoiced_desc">Sort: Highest Invoiced</option>
              <option value="outstanding_desc">Sort: Highest Outstanding</option>
              <option value="newest">Sort: Recently Added</option>
            </select>
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === 'table' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === 'cards' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Cards View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Content: Table or Cards */}
      {filteredCustomers.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-xs space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Users2 className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-800">No Customers Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {searchQuery
              ? `No customer profiles matched "${searchQuery}".`
              : 'Add customer accounts to manage invoices, payments, and client ledgers.'}
          </p>
          <button
            onClick={() => {
              setEditingCustomerId(null);
              setIsCustomerModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-emerald-400" />
            <span>Add New Customer</span>
          </button>
        </div>
      ) : viewMode === 'table' ? (
        /* Table View */
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4">Customer Name</th>
                  <th className="px-4 py-4">Company</th>
                  <th className="px-4 py-4">Contact Info</th>
                  <th className="px-4 py-4">Location</th>
                  <th className="px-4 py-4">Total Invoiced</th>
                  <th className="px-4 py-4">Outstanding Balance</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCustomers.map((c) => {
                  const custInvoices = invoices.filter((i) => i.customerId === c.id);
                  return (
                    <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Customer Info */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => setSelectedCustomerId(c.id)}
                            className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-xs shrink-0 hover:opacity-90 cursor-pointer"
                          >
                            {c.name.charAt(0).toUpperCase()}
                          </button>
                          <div>
                            <button
                              onClick={() => setSelectedCustomerId(c.id)}
                              className="font-bold text-slate-900 hover:text-indigo-600 hover:underline text-left cursor-pointer flex items-center gap-1.5"
                            >
                              <span>{c.name}</span>
                              <ExternalLink className="w-3 h-3 text-slate-400" />
                            </button>
                            {c.gstNumber && (
                              <span className="text-[10px] font-mono text-slate-400 block">
                                GST: {c.gstNumber}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Company */}
                      <td className="px-4 py-4 font-semibold text-slate-700">
                        {c.companyName ? (
                          <div className="flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{c.companyName}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>

                      {/* Contact Info */}
                      <td className="px-4 py-4 space-y-1 text-slate-600">
                        <a
                          href={`mailto:${c.email}`}
                          className="flex items-center gap-1.5 text-indigo-600 hover:underline"
                        >
                          <Mail className="w-3 h-3 text-slate-400" />
                          <span>{c.email}</span>
                        </a>
                        {c.phone && (
                          <a
                            href={`tel:${c.phone}`}
                            className="flex items-center gap-1.5 text-[11px] text-slate-500 hover:text-slate-800"
                          >
                            <Phone className="w-3 h-3 text-slate-400" />
                            <span>{c.phone}</span>
                          </a>
                        )}
                      </td>

                      {/* Location */}
                      <td className="px-4 py-4 text-slate-600">
                        {c.city ? (
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                            <span>{c.city}{c.state ? `, ${c.state}` : ''}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>

                      {/* Total Invoiced */}
                      <td className="px-4 py-4">
                        <span className="font-mono font-bold text-slate-900">
                          {formatCurrency(c.totalInvoiced)}
                        </span>
                        <span className="text-[10px] text-slate-400 block">
                          {custInvoices.length} invoice(s)
                        </span>
                      </td>

                      {/* Outstanding Balance */}
                      <td className="px-4 py-4 font-mono font-bold">
                        {c.outstandingBalance > 0 ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-rose-700 bg-rose-50 border border-rose-100">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                            {formatCurrency(c.outstandingBalance)}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-emerald-700 bg-emerald-50 border border-emerald-100">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            Settled
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setSelectedCustomerId(c.id)}
                            className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                            title="View Customer Profile"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => onOpenCreateInvoice(c.id)}
                            className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                            title="Create Invoice for Customer"
                          >
                            <Plus className="w-4 h-4 text-emerald-600" />
                          </button>

                          <button
                            onClick={() => {
                              setPaymentCustomerId(c.id);
                              setIsRecordPaymentOpen(true);
                            }}
                            className="p-1.5 text-slate-600 hover:text-emerald-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                            title="Record Payment"
                          >
                            <CreditCard className="w-4 h-4 text-emerald-600" />
                          </button>

                          <button
                            onClick={() => {
                              setEditingCustomerId(c.id);
                              setIsCustomerModalOpen(true);
                            }}
                            className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                            title="Edit Customer"
                          >
                            <Edit className="w-4 h-4" />
                          </button>

                          {userRole === 'admin' && (
                            <button
                              onClick={() => {
                                setDeletingCustomerId(c.id);
                                setIsDeleteModalOpen(true);
                              }}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                              title="Delete Customer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Grid Cards View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCustomers.map((c) => {
            const custInvoices = invoices.filter((i) => i.customerId === c.id);
            return (
              <div
                key={c.id}
                className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                <div>
                  {/* Top card row */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-black text-sm shrink-0">
                        {c.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <button
                          onClick={() => setSelectedCustomerId(c.id)}
                          className="font-bold text-slate-900 hover:text-indigo-600 hover:underline text-left text-sm"
                        >
                          {c.name}
                        </button>
                        {c.companyName && (
                          <p className="text-xs text-slate-500 font-medium truncate max-w-[180px]">
                            {c.companyName}
                          </p>
                        )}
                      </div>
                    </div>

                    {c.outstandingBalance > 0 ? (
                      <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200 shrink-0">
                        Due
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 shrink-0">
                        Settled
                      </span>
                    )}
                  </div>

                  {/* Contact details */}
                  <div className="mt-3.5 space-y-1.5 text-xs text-slate-600">
                    <a
                      href={`mailto:${c.email}`}
                      className="flex items-center gap-1.5 text-indigo-600 hover:underline truncate"
                    >
                      <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{c.email}</span>
                    </a>
                    {c.phone && (
                      <a
                        href={`tel:${c.phone}`}
                        className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900"
                      >
                        <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{c.phone}</span>
                      </a>
                    )}
                    {(c.city || c.country) && (
                      <p className="flex items-center gap-1.5 text-slate-500 truncate">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{c.city ? `${c.city}, ` : ''}{c.country}</span>
                      </p>
                    )}
                  </div>

                  {/* Financial Stats Bar */}
                  <div className="mt-4 grid grid-cols-2 gap-2 p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Invoiced</span>
                      <p className="font-mono font-bold text-slate-800">{formatCurrency(c.totalInvoiced)}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Outstanding</span>
                      <p className={`font-mono font-bold ${c.outstandingBalance > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {formatCurrency(c.outstandingBalance)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Card Actions Footer */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                  <button
                    onClick={() => setSelectedCustomerId(c.id)}
                    className="flex-1 py-1.5 px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold transition-all text-center cursor-pointer"
                  >
                    View Profile
                  </button>

                  <button
                    onClick={() => onOpenCreateInvoice(c.id)}
                    className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
                    title="Create Invoice"
                  >
                    <Plus className="w-4 h-4 text-emerald-600" />
                  </button>

                  <button
                    onClick={() => {
                      setEditingCustomerId(c.id);
                      setIsCustomerModalOpen(true);
                    }}
                    className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
                    title="Edit Customer"
                  >
                    <Edit className="w-4 h-4" />
                  </button>

                  {userRole === 'admin' && (
                    <button
                      onClick={() => {
                        setDeletingCustomerId(c.id);
                        setIsDeleteModalOpen(true);
                      }}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all cursor-pointer"
                      title="Delete Customer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Customer Create/Edit Modal */}
      <CustomerModal
        isOpen={isCustomerModalOpen}
        onClose={() => {
          setIsCustomerModalOpen(false);
          setEditingCustomerId(null);
        }}
        editingCustomerId={editingCustomerId}
      />

      {/* Delete Customer Confirmation Modal */}
      <DeleteCustomerModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setDeletingCustomerId(null);
        }}
        customerId={deletingCustomerId}
        onDeleted={() => {
          if (selectedCustomerId === deletingCustomerId) {
            setSelectedCustomerId(null);
          }
        }}
      />

      {/* Record Payment Modal */}
      <RecordPaymentModal
        isOpen={isRecordPaymentOpen}
        onClose={() => {
          setIsRecordPaymentOpen(false);
          setPaymentCustomerId(null);
        }}
        prefillCustomerId={paymentCustomerId}
      />
    </div>
  );
};
