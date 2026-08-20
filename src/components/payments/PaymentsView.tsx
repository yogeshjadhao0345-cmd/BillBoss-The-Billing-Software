import React, { useState, useMemo } from 'react';
import {
  CreditCard,
  Plus,
  Search,
  CheckCircle2,
  IndianRupee,
  Calendar,
  ArrowDownLeft,
  FileText,
  Printer,
  Receipt,
  Download,
  Filter,
  Trash2,
  ExternalLink,
  Eye,
  TrendingUp,
  Wallet,
  Building2,
  Clock,
  ChevronDown,
  XCircle,
  BarChart3,
  PieChart as PieChartIcon
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { RecordPaymentModal } from './RecordPaymentModal';
import { PaymentReceiptModal } from './PaymentReceiptModal';
import { PaymentModeBadge } from '../common/Badge';
import { PaymentRecord, PaymentMode } from '../../types';

interface PaymentsViewProps {
  onViewInvoice?: (invoiceId: string) => void;
}

const METHOD_COLORS: Record<string, string> = {
  cash: '#f59e0b', // amber
  upi: '#10b981', // emerald
  bank_transfer: '#0284c7', // sky
  credit_card: '#6366f1', // indigo
  debit_card: '#3b82f6', // blue
  stripe: '#8b5cf6', // purple
  cheque: '#64748b', // slate
  other: '#94a3b8', // gray
};

const METHOD_LABELS: Record<string, string> = {
  all: 'All Methods',
  cash: 'Cash',
  upi: 'UPI',
  bank_transfer: 'Bank Transfer',
  credit_card: 'Credit Card',
  debit_card: 'Debit Card',
  stripe: 'Stripe',
  cheque: 'Cheque',
  other: 'Other',
};

export const PaymentsView: React.FC<PaymentsViewProps> = ({ onViewInvoice }) => {
  const { payments, invoices, customers, deletePayment, formatCurrency, businessProfile, showToast } = useApp();

  // State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'this_week' | 'this_month' | 'last_month' | 'custom'>('all');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [selectedCustomerFilter, setSelectedCustomerFilter] = useState<string>('all');
  const [activeChartTab, setActiveChartTab] = useState<'trend' | 'methods' | 'top_customers'>('trend');

  // Modals
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<PaymentRecord | null>(null);
  const [paymentToDelete, setPaymentToDelete] = useState<PaymentRecord | null>(null);

  // Sorting
  const [sortBy, setSortBy] = useState<'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc'>('date_desc');

  // Today & Month helper dates
  const todayStr = new Date().toISOString().split('T')[0];
  const currentMonthStr = todayStr.substring(0, 7); // YYYY-MM

  // Filtered Payments Calculation
  const filteredPayments = useMemo(() => {
    return payments.filter((p) => {
      // 1. Method Filter
      if (selectedMethod !== 'all' && p.paymentMode !== selectedMethod) {
        return false;
      }

      // 2. Customer Filter
      if (selectedCustomerFilter !== 'all' && p.customerId !== selectedCustomerFilter) {
        return false;
      }

      // 3. Date Filter
      if (dateFilter === 'today') {
        if (p.paymentDate !== todayStr) return false;
      } else if (dateFilter === 'this_week') {
        const pDate = new Date(p.paymentDate);
        const now = new Date();
        const diffDays = Math.floor((now.getTime() - pDate.getTime()) / (1000 * 3600 * 24));
        if (diffDays < 0 || diffDays > 7) return false;
      } else if (dateFilter === 'this_month') {
        if (!p.paymentDate.startsWith(currentMonthStr)) return false;
      } else if (dateFilter === 'last_month') {
        const lastMonth = new Date();
        lastMonth.setMonth(lastMonth.getMonth() - 1);
        const lastMonthStr = lastMonth.toISOString().substring(0, 7);
        if (!p.paymentDate.startsWith(lastMonthStr)) return false;
      } else if (dateFilter === 'custom') {
        if (customStartDate && p.paymentDate < customStartDate) return false;
        if (customEndDate && p.paymentDate > customEndDate) return false;
      }

      // 4. Search Filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesReceipt = p.receiptNumber?.toLowerCase().includes(q);
        const matchesCust = p.customerName?.toLowerCase().includes(q);
        const matchesInv = p.invoiceNumber?.toLowerCase().includes(q);
        const matchesRef = p.transactionReference?.toLowerCase().includes(q);
        const matchesNotes = p.notes?.toLowerCase().includes(q);
        if (!matchesReceipt && !matchesCust && !matchesInv && !matchesRef && !matchesNotes) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'date_desc') return new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime();
      if (sortBy === 'date_asc') return new Date(a.paymentDate).getTime() - new Date(b.paymentDate).getTime();
      if (sortBy === 'amount_desc') return b.amount - a.amount;
      if (sortBy === 'amount_asc') return a.amount - b.amount;
      return 0;
    });
  }, [
    payments,
    selectedMethod,
    selectedCustomerFilter,
    dateFilter,
    todayStr,
    currentMonthStr,
    customStartDate,
    customEndDate,
    searchQuery,
    sortBy,
  ]);

  // Dashboard Metrics
  const totalCollected = useMemo(() => {
    return payments.reduce((sum, p) => sum + p.amount, 0);
  }, [payments]);

  const thisMonthCollected = useMemo(() => {
    return payments
      .filter((p) => p.paymentDate.startsWith(currentMonthStr))
      .reduce((sum, p) => sum + p.amount, 0);
  }, [payments, currentMonthStr]);

  const todayCollected = useMemo(() => {
    return payments
      .filter((p) => p.paymentDate === todayStr)
      .reduce((sum, p) => sum + p.amount, 0);
  }, [payments, todayStr]);

  const totalOutstandingDue = useMemo(() => {
    return invoices.reduce((sum, i) => sum + (i.balanceDue || 0), 0);
  }, [invoices]);

  const avgPaymentSize = payments.length > 0 ? totalCollected / payments.length : 0;

  // Chart Data 1: Trend over time (Last 6 Months)
  const timelineChartData = useMemo(() => {
    const monthsMap: Record<string, number> = {};
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    // Generate past 6 months
    const d = new Date();
    for (let i = 5; i >= 0; i--) {
      const past = new Date(d.getFullYear(), d.getMonth() - i, 1);
      const key = `${past.getFullYear()}-${String(past.getMonth() + 1).padStart(2, '0')}`;
      const label = `${monthNames[past.getMonth()]} ${past.getFullYear().toString().slice(-2)}`;
      monthsMap[key] = 0;
    }

    payments.forEach((p) => {
      const ym = p.paymentDate.substring(0, 7);
      if (monthsMap[ym] !== undefined) {
        monthsMap[ym] += p.amount;
      }
    });

    return Object.keys(monthsMap).map((key) => {
      const [year, month] = key.split('-');
      const monthIdx = parseInt(month, 10) - 1;
      return {
        monthKey: key,
        displayMonth: `${monthNames[monthIdx]} '${year.slice(-2)}`,
        amount: Math.round(monthsMap[key] * 100) / 100,
      };
    });
  }, [payments]);

  // Chart Data 2: Payment Method Breakdown
  const methodChartData = useMemo(() => {
    const counts: Record<string, { name: string; value: number; count: number; color: string }> = {};

    payments.forEach((p) => {
      const mode = p.paymentMode || 'other';
      if (!counts[mode]) {
        counts[mode] = {
          name: METHOD_LABELS[mode] || mode,
          value: 0,
          count: 0,
          color: METHOD_COLORS[mode] || '#94a3b8',
        };
      }
      counts[mode].value += p.amount;
      counts[mode].count += 1;
    });

    return Object.values(counts).sort((a, b) => b.value - a.value);
  }, [payments]);

  // Chart Data 3: Top Paying Customers
  const topCustomerChartData = useMemo(() => {
    const custMap: Record<string, { name: string; totalPaid: number; count: number }> = {};

    payments.forEach((p) => {
      const name = p.customerName || 'Other Customer';
      if (!custMap[name]) {
        custMap[name] = { name, totalPaid: 0, count: 0 };
      }
      custMap[name].totalPaid += p.amount;
      custMap[name].count += 1;
    });

    return Object.values(custMap)
      .sort((a, b) => b.totalPaid - a.totalPaid)
      .slice(0, 5);
  }, [payments]);

  // Export to CSV
  const handleExportCSV = () => {
    if (filteredPayments.length === 0) {
      showToast('No Records', 'No payment records match your filters to export.', 'info');
      return;
    }

    const headers = ['Receipt Number', 'Invoice Number', 'Customer Name', 'Payment Date', 'Payment Method', 'Amount', 'Reference Number', 'Status', 'Notes'];
    const rows = filteredPayments.map((p) => [
      `"${p.receiptNumber}"`,
      `"${p.invoiceNumber || 'DIRECT'}"`,
      `"${p.customerName.replace(/"/g, '""')}"`,
      `"${p.paymentDate}"`,
      `"${p.paymentMode}"`,
      p.amount.toFixed(2),
      `"${(p.transactionReference || '').replace(/"/g, '""')}"`,
      `"${p.status}"`,
      `"${(p.notes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `payments_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('Export Complete', `Exported ${filteredPayments.length} payment records.`, 'success');
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedMethod('all');
    setDateFilter('all');
    setCustomStartDate('');
    setCustomEndDate('');
    setSelectedCustomerFilter('all');
  };

  const hasActiveFilters =
    searchQuery !== '' ||
    selectedMethod !== 'all' ||
    dateFilter !== 'all' ||
    selectedCustomerFilter !== 'all';

  return (
    <div id="payments-view" className="space-y-6 animate-in fade-in duration-200">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Payments & Collections</h1>
            <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-2.5 py-0.5 rounded-full border border-emerald-200/70">
              {payments.length} Transactions
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Track revenue inflows, record client settlements, view payment analytics & issue receipts
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 py-2.5 px-3.5 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold border border-slate-200 shadow-2xs transition-all cursor-pointer"
            title="Export filtered records to CSV"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>

          <button
            id="payments-record-btn"
            onClick={() => setIsRecordModalOpen(true)}
            className="flex items-center gap-2 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4 text-emerald-200" />
            <span>Record Payment</span>
          </button>
        </div>
      </div>

      {/* 2. Dashboard KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Collected */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Collected</p>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black font-mono text-emerald-700 mt-2 tracking-tight">
            {formatCurrency(totalCollected)}
          </p>
          <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-1 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            <span>{payments.length} verified settlements</span>
          </div>
        </div>

        {/* This Month */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">This Month</p>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black font-mono text-slate-900 mt-2 tracking-tight">
            {formatCurrency(thisMonthCollected)}
          </p>
          <div className="flex items-center gap-1 text-[11px] text-indigo-600 mt-1 font-semibold">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Current month collections</span>
          </div>
        </div>

        {/* Today's Collections */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Today's Revenue</p>
            <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black font-mono text-slate-900 mt-2 tracking-tight">
            {formatCurrency(todayCollected)}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {payments.filter((p) => p.paymentDate === todayStr).length} receipts issued today
          </p>
        </div>

        {/* Pending Receivables */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Pending Dues</p>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black font-mono text-amber-700 mt-2 tracking-tight">
            {formatCurrency(totalOutstandingDue)}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Avg ticket: <span className="font-mono font-semibold">{formatCurrency(avgPaymentSize)}</span>
          </p>
        </div>
      </div>

      {/* 3. Visual Charts & Analytics Section */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight">Payment Analytics</h2>
              <p className="text-xs text-slate-500">Revenue inflows breakdown and collection trends</p>
            </div>
          </div>

          {/* Chart View Toggles */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold self-start sm:self-auto">
            <button
              onClick={() => setActiveChartTab('trend')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeChartTab === 'trend' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Collections Timeline
            </button>
            <button
              onClick={() => setActiveChartTab('methods')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeChartTab === 'methods' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Payment Methods
            </button>
            <button
              onClick={() => setActiveChartTab('top_customers')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeChartTab === 'top_customers' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Top Payers
            </button>
          </div>
        </div>

        {/* Chart View 1: Timeline Area Chart */}
        {activeChartTab === 'trend' && (
          <div className="space-y-2">
            <div className="h-64 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timelineChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="paymentGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="displayMonth" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(val) => `${businessProfile.currencySymbol}${val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val}`}
                  />
                  <Tooltip
                    formatter={(value: any) => [formatCurrency(Number(value)), 'Collected Amount']}
                    labelFormatter={(label) => `Month: ${label}`}
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '12px',
                      color: '#fff',
                      border: 'none',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#paymentGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[11px] text-center text-slate-400 font-medium">
              Monthly collection settlements across all payment modes
            </p>
          </div>
        )}

        {/* Chart View 2: Payment Methods Donut */}
        {activeChartTab === 'methods' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center py-2">
            <div className="h-60 w-full flex items-center justify-center">
              {methodChartData.length === 0 ? (
                <p className="text-xs text-slate-400">No payment data available yet.</p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={methodChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {methodChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: any) => [formatCurrency(Number(value)), 'Total Volume']}
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderRadius: '12px',
                        color: '#fff',
                        border: 'none',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Methods Breakdown Legend & Stats */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Method Share</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {methodChartData.map((item) => {
                  const percentage = totalCollected > 0 ? ((item.value / totalCollected) * 100).toFixed(1) : '0';
                  return (
                    <div key={item.name} className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                        <div>
                          <p className="text-xs font-bold text-slate-800 leading-tight">{item.name}</p>
                          <p className="text-[10px] text-slate-400">{item.count} settlements ({percentage}%)</p>
                        </div>
                      </div>
                      <span className="text-xs font-mono font-bold text-slate-900">{formatCurrency(item.value)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Chart View 3: Top Revenue Contributors */}
        {activeChartTab === 'top_customers' && (
          <div className="space-y-3 py-2">
            <div className="h-56 w-full">
              {topCustomerChartData.length === 0 ? (
                <p className="text-xs text-slate-400 text-center pt-20">No customer payment records yet.</p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topCustomerChartData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                    <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${businessProfile.currencySymbol}${v}`} />
                    <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: '#334155' }} axisLine={false} tickLine={false} width={120} />
                    <Tooltip
                      formatter={(val: any) => [formatCurrency(Number(val)), 'Total Paid']}
                      contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', border: 'none', fontSize: '12px' }}
                    />
                    <Bar dataKey="totalPaid" fill="#6366f1" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
            <p className="text-[11px] text-center text-slate-400 font-medium">
              Top 5 customers ranked by settled revenue volume
            </p>
          </div>
        )}
      </div>

      {/* 4. Filters, Search & View Controls Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/80 shadow-2xs space-y-4">
        {/* Method Pills */}
        <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
          <div className="flex items-center gap-1.5 shrink-0">
            {['all', 'cash', 'upi', 'bank_transfer', 'credit_card', 'debit_card', 'cheque', 'other'].map((mode) => {
              const count = mode === 'all' ? payments.length : payments.filter((p) => p.paymentMode === mode).length;
              return (
                <button
                  key={mode}
                  onClick={() => setSelectedMethod(mode)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                    selectedMethod === mode
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-slate-100/70 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span>{METHOD_LABELS[mode] || mode.replace('_', ' ')}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                      selectedMethod === mode ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-xs text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-rose-50 transition-colors shrink-0 cursor-pointer"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Search, Date Filter, Customer Filter & Sort Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              id="payments-search-input"
              type="text"
              placeholder="Search receipt #, ref, customer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:border-slate-800"
            />
          </div>

          {/* Date Range Dropdown */}
          <div className="relative">
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value as any)}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:border-slate-800 cursor-pointer"
            >
              <option value="all">Date: All Time</option>
              <option value="today">Date: Today</option>
              <option value="this_week">Date: This Week (Last 7 Days)</option>
              <option value="this_month">Date: This Month</option>
              <option value="last_month">Date: Last Month</option>
              <option value="custom">Date: Custom Date Range</option>
            </select>
          </div>

          {/* Customer Filter */}
          <div className="relative">
            <select
              value={selectedCustomerFilter}
              onChange={(e) => setSelectedCustomerFilter(e.target.value)}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:border-slate-800 cursor-pointer"
            >
              <option value="all">Customer: All Clients</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sort By */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:border-slate-800 cursor-pointer"
            >
              <option value="date_desc">Sort: Date (Newest First)</option>
              <option value="date_asc">Sort: Date (Oldest First)</option>
              <option value="amount_desc">Sort: Amount (Highest First)</option>
              <option value="amount_asc">Sort: Amount (Lowest First)</option>
            </select>
          </div>
        </div>

        {/* Custom Date Pickers (if dateFilter === 'custom') */}
        {dateFilter === 'custom' && (
          <div className="flex flex-wrap items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-200/80 animate-in fade-in">
            <span className="text-xs font-bold text-slate-600">Select Date Span:</span>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-500">From:</span>
              <input
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-500">To:</span>
              <input
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs"
              />
            </div>
          </div>
        )}
      </div>

      {/* 5. Payment History Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2">
            <Receipt className="w-4 h-4 text-slate-600" />
            <h2 className="text-sm font-extrabold text-slate-900 tracking-tight">Payment Ledger & Receipts</h2>
            <span className="text-xs font-mono text-slate-400">({filteredPayments.length} of {payments.length})</span>
          </div>
        </div>

        {filteredPayments.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <CreditCard className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-slate-800">No Payment Records Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {hasActiveFilters
                ? 'No transactions matched your current filters. Try changing or clearing your search criteria.'
                : 'Record customer settlements to automatically mark invoices as paid and issue digital vouchers.'}
            </p>
            {hasActiveFilters ? (
              <button
                onClick={clearFilters}
                className="py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Clear Filters
              </button>
            ) : (
              <button
                onClick={() => setIsRecordModalOpen(true)}
                className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4 inline mr-1" />
                Record First Payment
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4">Receipt #</th>
                  <th className="px-4 py-4">Date</th>
                  <th className="px-4 py-4">Customer</th>
                  <th className="px-4 py-4">Linked Invoice</th>
                  <th className="px-4 py-4">Payment Method</th>
                  <th className="px-4 py-4">Reference / UTR</th>
                  <th className="px-6 py-4 text-right">Amount Settled</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPayments.map((p) => {
                  const linkedInv = invoices.find((i) => i.id === p.invoiceId || i.invoiceNumber === p.invoiceNumber);

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70 transition-colors group">
                      {/* Receipt # */}
                      <td className="px-6 py-4">
                        <button
                          onClick={() => setSelectedReceipt(p)}
                          className="font-mono font-bold text-emerald-700 hover:text-emerald-800 hover:underline flex items-center gap-1 cursor-pointer"
                          title="View Official Receipt Voucher"
                        >
                          <Receipt className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span>{p.receiptNumber}</span>
                        </button>
                        {p.notes && (
                          <p className="text-[10px] text-slate-400 truncate max-w-xs mt-0.5" title={p.notes}>
                            {p.notes}
                          </p>
                        )}
                      </td>

                      {/* Date */}
                      <td className="px-4 py-4 text-slate-700 font-medium whitespace-nowrap">
                        {p.paymentDate}
                      </td>

                      {/* Customer */}
                      <td className="px-4 py-4">
                        <p className="font-bold text-slate-900 leading-tight">{p.customerName}</p>
                      </td>

                      {/* Linked Invoice */}
                      <td className="px-4 py-4">
                        {p.invoiceId && linkedInv ? (
                          <button
                            onClick={() => onViewInvoice && onViewInvoice(linkedInv.id)}
                            className="font-mono font-bold text-indigo-600 hover:text-indigo-800 hover:underline flex items-center gap-1 cursor-pointer"
                            title={`Open Invoice ${linkedInv.invoiceNumber}`}
                          >
                            <span>{p.invoiceNumber}</span>
                            <ExternalLink className="w-3 h-3 text-indigo-400" />
                          </button>
                        ) : (
                          <span className="font-mono text-slate-400">
                            {p.invoiceNumber || 'Direct Payment'}
                          </span>
                        )}
                      </td>

                      {/* Payment Method */}
                      <td className="px-4 py-4 whitespace-nowrap">
                        <PaymentModeBadge mode={p.paymentMode} />
                      </td>

                      {/* Reference # */}
                      <td className="px-4 py-4 font-mono text-slate-500 whitespace-nowrap">
                        {p.transactionReference || '—'}
                      </td>

                      {/* Amount */}
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <span className="font-mono font-black text-emerald-700 text-sm">
                          +{formatCurrency(p.amount)}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedReceipt(p)}
                            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                            title="View / Print Receipt Voucher"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => setPaymentToDelete(p)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Void and Delete Payment"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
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

      {/* Record Payment Modal */}
      <RecordPaymentModal
        isOpen={isRecordModalOpen}
        onClose={() => setIsRecordModalOpen(false)}
      />

      {/* Official Payment Receipt Modal */}
      <PaymentReceiptModal
        isOpen={Boolean(selectedReceipt)}
        onClose={() => setSelectedReceipt(null)}
        payment={selectedReceipt}
        onViewInvoice={onViewInvoice}
      />

      {/* Delete / Void Confirmation Modal */}
      {paymentToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 space-y-4 animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-base font-bold text-slate-900">Void & Delete Payment?</h3>
              <p className="text-xs text-slate-500">
                Are you sure you want to remove receipt <span className="font-mono font-bold text-slate-700">{paymentToDelete.receiptNumber}</span> for <span className="font-bold text-slate-800">{formatCurrency(paymentToDelete.amount)}</span>?
              </p>
              <p className="text-[11px] text-amber-600 font-medium pt-1">
                This will automatically restore the customer's outstanding balance and mark any linked invoices as unpaid/due.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPaymentToDelete(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deletePayment(paymentToDelete.id);
                  setPaymentToDelete(null);
                }}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md hover:shadow-lg transition-all cursor-pointer"
              >
                Yes, Void & Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
