import React, { useState, useMemo } from 'react';
import {
  FileText,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  Eye,
  Edit,
  Trash2,
  Copy,
  Download,
  Calendar,
  DollarSign,
  Send,
  Printer,
  ArrowUpDown,
  RotateCcw,
  CheckSquare,
  Square,
  Sparkles,
  User
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { InvoiceStatusBadge } from '../common/Badge';
import { Invoice, InvoiceStatus, PaymentMode } from '../../types';
import { RecordPaymentModal } from '../payments/RecordPaymentModal';

interface InvoicesViewProps {
  onOpenInvoiceEditor: (invoiceId?: string) => void;
  onViewInvoice: (invoiceId: string) => void;
}

export const InvoicesView: React.FC<InvoicesViewProps> = ({
  onOpenInvoiceEditor,
  onViewInvoice,
}) => {
  const {
    invoices,
    deleteInvoice,
    markInvoiceAsPaid,
    updateInvoice,
    duplicateInvoice,
    formatCurrency,
    analytics,
    userRole,
    showToast
  } = useApp();

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all_time');
  const [customStartDate, setCustomStartDate] = useState<string>('');
  const [customEndDate, setCustomEndDate] = useState<string>('');
  const [sortBy, setSortBy] = useState<'date_desc' | 'date_asc' | 'due_asc' | 'amount_desc' | 'amount_asc' | 'number'>('date_desc');

  // Quick Payment Modal
  const [paymentInvoiceId, setPaymentInvoiceId] = useState<string | null>(null);

  // Selected Invoices for Batch Actions
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Calculate Date Filters
  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      // 1. Status Filter
      if (statusFilter !== 'all' && inv.status !== statusFilter) {
        return false;
      }

      // 2. Search Query (Number, Client Name, Email, Phone, Items)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesNum = inv.invoiceNumber.toLowerCase().includes(q);
        const matchesClient = inv.customerName.toLowerCase().includes(q);
        const matchesEmail = inv.customerEmail.toLowerCase().includes(q);
        const matchesPhone = inv.customerPhone ? inv.customerPhone.toLowerCase().includes(q) : false;
        const matchesItem = inv.items.some((it) => it.description.toLowerCase().includes(q));
        if (!matchesNum && !matchesClient && !matchesEmail && !matchesPhone && !matchesItem) {
          return false;
        }
      }

      // 3. Date Filter
      if (dateFilter !== 'all_time') {
        const invDate = new Date(inv.issueDate);
        const now = new Date();

        if (dateFilter === 'today') {
          const todayStr = now.toISOString().split('T')[0];
          if (inv.issueDate !== todayStr) return false;
        } else if (dateFilter === 'this_week') {
          const sevenDaysAgo = new Date(now.getTime() - 7 * 86400000);
          if (invDate < sevenDaysAgo) return false;
        } else if (dateFilter === 'this_month') {
          if (invDate.getMonth() !== now.getMonth() || invDate.getFullYear() !== now.getFullYear()) {
            return false;
          }
        } else if (dateFilter === 'last_month') {
          const lastMonth = now.getMonth() === 0 ? 11 : now.getMonth() - 1;
          const year = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
          if (invDate.getMonth() !== lastMonth || invDate.getFullYear() !== year) {
            return false;
          }
        } else if (dateFilter === 'this_year') {
          if (invDate.getFullYear() !== now.getFullYear()) return false;
        } else if (dateFilter === 'custom') {
          if (customStartDate && new Date(inv.issueDate) < new Date(customStartDate)) {
            return false;
          }
          if (customEndDate && new Date(inv.issueDate) > new Date(customEndDate)) {
            return false;
          }
        }
      }

      return true;
    }).sort((a, b) => {
      switch (sortBy) {
        case 'date_asc':
          return new Date(a.issueDate).getTime() - new Date(b.issueDate).getTime();
        case 'due_asc':
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        case 'amount_desc':
          return b.grandTotal - a.grandTotal;
        case 'amount_asc':
          return a.grandTotal - b.grandTotal;
        case 'number':
          return b.invoiceNumber.localeCompare(a.invoiceNumber);
        case 'date_desc':
        default:
          return new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime();
      }
    });
  }, [invoices, statusFilter, searchQuery, dateFilter, customStartDate, customEndDate, sortBy]);

  // Tab counters
  const filterTabs = [
    { id: 'all', label: 'All Invoices', count: invoices.length },
    { id: 'draft', label: 'Draft', count: invoices.filter((i) => i.status === 'draft').length },
    { id: 'sent', label: 'Sent', count: invoices.filter((i) => i.status === 'sent').length },
    { id: 'pending', label: 'Pending', count: invoices.filter((i) => i.status === 'pending').length },
    { id: 'paid', label: 'Paid', count: invoices.filter((i) => i.status === 'paid').length },
    { id: 'overdue', label: 'Overdue', count: invoices.filter((i) => i.status === 'overdue').length },
  ];

  // Batch Selection Handlers
  const handleSelectAll = () => {
    if (selectedIds.length === filteredInvoices.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredInvoices.map((i) => i.id));
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleBatchMarkPaid = () => {
    selectedIds.forEach((id) => markInvoiceAsPaid(id, 'bank_transfer'));
    showToast('Batch Updated', `Marked ${selectedIds.length} invoices as Paid.`, 'success');
    setSelectedIds([]);
  };

  const handleBatchDelete = () => {
    if (confirm(`Are you sure you want to delete ${selectedIds.length} selected invoices?`)) {
      selectedIds.forEach((id) => deleteInvoice(id));
      setSelectedIds([]);
    }
  };

  const handlePrintSingle = (inv: Invoice) => {
    onViewInvoice(inv.id);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setDateFilter('all_time');
    setCustomStartDate('');
    setCustomEndDate('');
    setSortBy('date_desc');
  };

  return (
    <div id="invoices-view" className="space-y-6 animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Invoices</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Create, track, search and print professional tax invoices with automated sync
          </p>
        </div>

        <button
          id="invoices-create-btn"
          onClick={() => onOpenInvoiceEditor()}
          className="flex items-center gap-2 py-2.5 px-5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 text-emerald-400" />
          <span>Create New Invoice</span>
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Invoiced</p>
          <p className="text-xl font-bold text-slate-900 mt-1 font-mono">
            {formatCurrency(invoices.reduce((a, b) => a + b.grandTotal, 0))}
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5">{invoices.length} invoices generated</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <p className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">Total Collected (Paid)</p>
          <p className="text-xl font-bold text-emerald-700 mt-1 font-mono">
            {formatCurrency(analytics.totalRevenue)}
          </p>
          <p className="text-[10px] text-emerald-600/80 mt-0.5">
            {invoices.filter((i) => i.status === 'paid').length} fully paid
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <p className="text-[11px] font-bold text-amber-600 uppercase tracking-wider">Pending Dues</p>
          <p className="text-xl font-bold text-amber-700 mt-1 font-mono">
            {formatCurrency(analytics.pendingAmount)}
          </p>
          <p className="text-[10px] text-amber-600/80 mt-0.5">
            {invoices.filter((i) => i.status === 'pending' || i.status === 'sent').length} pending settlement
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
          <p className="text-[11px] font-bold text-rose-600 uppercase tracking-wider">Overdue Dues</p>
          <p className="text-xl font-bold text-rose-700 mt-1 font-mono">
            {formatCurrency(analytics.overdueAmount)}
          </p>
          <p className="text-[10px] text-rose-600/80 mt-0.5">
            {invoices.filter((i) => i.status === 'overdue').length} overdue bills
          </p>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
        {/* Status Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                id={`filter-invoice-${tab.id}`}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100/80 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-md text-[10px] font-bold ${
                    statusFilter === tab.id ? 'bg-slate-800 text-white' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {(searchQuery || statusFilter !== 'all' || dateFilter !== 'all_time') && (
            <button
              onClick={handleResetFilters}
              className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        {/* Search & Secondary Filter Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              id="invoices-search-input"
              type="text"
              placeholder="Search by invoice #, customer name, email, phone, or items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:border-slate-800"
            />
          </div>

          {/* Date Filter Dropdown */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              <select
                id="invoices-date-filter"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="all_time">All Dates</option>
                <option value="today">Today</option>
                <option value="this_week">Last 7 Days</option>
                <option value="this_month">This Month</option>
                <option value="last_month">Last Month</option>
                <option value="this_year">This Year</option>
                <option value="custom">Custom Date Range</option>
              </select>
            </div>

            {/* Custom Date Range Pickers */}
            {dateFilter === 'custom' && (
              <div className="flex items-center gap-1.5">
                <input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  placeholder="Start date"
                />
                <span className="text-slate-400 text-xs">to</span>
                <input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  placeholder="End date"
                />
              </div>
            )}

            {/* Sort Selector */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
              <select
                id="invoices-sort-by"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="date_desc">Newest First</option>
                <option value="date_asc">Oldest First</option>
                <option value="due_asc">Due Date (Soonest)</option>
                <option value="amount_desc">Amount (High to Low)</option>
                <option value="amount_asc">Amount (Low to High)</option>
                <option value="number">Invoice Number</option>
              </select>
            </div>
          </div>
        </div>

        {/* Batch Actions Bar (when rows are selected) */}
        {selectedIds.length > 0 && (
          <div className="bg-slate-900 text-white p-3 px-4 rounded-xl flex items-center justify-between text-xs animate-in fade-in duration-150">
            <span className="font-semibold">{selectedIds.length} invoices selected</span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleBatchMarkPaid}
                className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1 rounded-lg font-bold transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Mark Paid
              </button>
              {userRole === 'admin' && (
                <button
                  onClick={handleBatchDelete}
                  className="flex items-center gap-1 bg-rose-600 hover:bg-rose-500 text-white px-3 py-1 rounded-lg font-bold transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete Selected
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Invoices List Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        {filteredInvoices.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800">No Invoices Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {searchQuery || statusFilter !== 'all' || dateFilter !== 'all_time'
                ? 'Try adjusting your search keywords or active status/date filters.'
                : 'Get started by creating your first client invoice.'}
            </p>
            <button
              onClick={() => onOpenInvoiceEditor()}
              className="py-2.5 px-5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors"
            >
              Create New Invoice
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                <tr>
                  <th className="px-4 py-4 w-10 text-center">
                    <button
                      onClick={handleSelectAll}
                      className="text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      {selectedIds.length === filteredInvoices.length && filteredInvoices.length > 0 ? (
                        <CheckSquare className="w-4 h-4 text-slate-900" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </button>
                  </th>
                  <th className="px-4 py-4">Invoice #</th>
                  <th className="px-4 py-4">Customer Details</th>
                  <th className="px-4 py-4">Items Summary</th>
                  <th className="px-4 py-4">Issue / Due Date</th>
                  <th className="px-4 py-4">Grand Total</th>
                  <th className="px-4 py-4">Balance Due</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredInvoices.map((inv) => {
                  const isSelected = selectedIds.includes(inv.id);
                  const isOverdue = inv.status === 'overdue' || (inv.status !== 'paid' && new Date(inv.dueDate) < new Date());

                  return (
                    <tr
                      key={inv.id}
                      className={`hover:bg-slate-50/70 transition-colors ${
                        isSelected ? 'bg-slate-50/90' : ''
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="px-4 py-4 text-center">
                        <button
                          onClick={() => handleToggleSelect(inv.id)}
                          className="text-slate-400 hover:text-slate-700 cursor-pointer"
                        >
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-slate-900" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                      </td>

                      {/* Invoice Number */}
                      <td className="px-4 py-4 font-mono font-bold text-slate-900">
                        <button
                          onClick={() => onViewInvoice(inv.id)}
                          className="hover:text-emerald-600 hover:underline flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>{inv.invoiceNumber}</span>
                        </button>
                      </td>

                      {/* Customer */}
                      <td className="px-4 py-4">
                        <p className="font-bold text-slate-900">{inv.customerName}</p>
                        <p className="text-[11px] text-slate-400">{inv.customerEmail}</p>
                        {inv.customerPhone && (
                          <p className="text-[10px] text-slate-400">{inv.customerPhone}</p>
                        )}
                      </td>

                      {/* Items Summary */}
                      <td className="px-4 py-4 text-slate-600">
                        <p className="font-medium text-slate-800 line-clamp-1 max-w-xs">
                          {inv.items.map((it) => it.description).join(', ')}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {inv.items.length} {inv.items.length === 1 ? 'line item' : 'line items'}
                        </p>
                      </td>

                      {/* Dates */}
                      <td className="px-4 py-4 text-slate-600">
                        <p className="font-medium text-slate-800">{inv.issueDate}</p>
                        <p className={`text-[11px] font-semibold ${isOverdue ? 'text-rose-600' : 'text-slate-400'}`}>
                          Due: {inv.dueDate}
                        </p>
                      </td>

                      {/* Total Amount */}
                      <td className="px-4 py-4 font-mono font-bold text-slate-900">
                        {formatCurrency(inv.grandTotal)}
                        {inv.taxTotal > 0 && (
                          <p className="text-[10px] text-slate-400 font-normal">incl. {formatCurrency(inv.taxTotal)} tax</p>
                        )}
                      </td>

                      {/* Balance */}
                      <td className="px-4 py-4 font-mono font-semibold">
                        {inv.balanceDue > 0 ? (
                          <span className="text-rose-600">{formatCurrency(inv.balanceDue)}</span>
                        ) : (
                          <span className="text-emerald-600 font-bold">$0.00 (Paid)</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="px-4 py-4">
                        <InvoiceStatusBadge status={inv.status} />
                      </td>

                      {/* Action buttons */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            id={`view-inv-${inv.id}`}
                            onClick={() => onViewInvoice(inv.id)}
                            className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                            title="Preview & Print Invoice"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            id={`edit-inv-${inv.id}`}
                            onClick={() => onOpenInvoiceEditor(inv.id)}
                            className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                            title="Edit Invoice"
                          >
                            <Edit className="w-4 h-4" />
                          </button>

                          {inv.status === 'draft' && (
                            <button
                              onClick={() => {
                                updateInvoice(inv.id, { status: 'sent' });
                                showToast('Marked as Sent', `Invoice ${inv.invoiceNumber} status set to Sent.`, 'success');
                              }}
                              className="p-1.5 text-sky-600 hover:text-sky-700 hover:bg-sky-50 rounded-lg transition-colors cursor-pointer"
                              title="Mark as Sent"
                            >
                              <Send className="w-4 h-4" />
                            </button>
                          )}

                          {inv.status !== 'paid' && (
                            <button
                              id={`record-pay-inv-${inv.id}`}
                              onClick={() => setPaymentInvoiceId(inv.id)}
                              className="p-1.5 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                              title="Record Payment / Mark Paid"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          )}

                          <button
                            id={`dup-inv-${inv.id}`}
                            onClick={() => duplicateInvoice(inv.id)}
                            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                            title="Duplicate Invoice"
                          >
                            <Copy className="w-4 h-4" />
                          </button>

                          {userRole === 'admin' && (
                            <button
                              id={`del-inv-${inv.id}`}
                              onClick={() => {
                                if (confirm(`Are you sure you want to delete invoice ${inv.invoiceNumber}?`)) {
                                  deleteInvoice(inv.id);
                                }
                              }}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                              title="Delete Invoice"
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
        )}
      </div>

      {/* Record Payment Modal for quick payment settlement */}
      {paymentInvoiceId && (
        <RecordPaymentModal
          isOpen={!!paymentInvoiceId}
          onClose={() => setPaymentInvoiceId(null)}
          prefillInvoiceId={paymentInvoiceId}
        />
      )}
    </div>
  );
};
