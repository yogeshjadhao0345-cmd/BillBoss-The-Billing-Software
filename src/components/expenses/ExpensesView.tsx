import React, { useState, useMemo } from 'react';
import {
  Receipt,
  Plus,
  Search,
  DollarSign,
  Calendar,
  Tag,
  Building2,
  Users,
  Zap,
  Wifi,
  Truck,
  Megaphone,
  Package,
  MoreHorizontal,
  Edit,
  Trash2,
  TrendingDown,
  TrendingUp,
  ShieldCheck,
  Filter,
  ArrowUpRight,
  PieChart as PieIcon,
  BarChart3,
  CheckCircle2,
  CalendarDays,
  FileSpreadsheet
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  Legend
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { Expense, ExpenseCategory } from '../../types';
import { ExpenseModal, EXPENSE_CATEGORIES } from './ExpenseModal';
import { PaymentModeBadge } from '../common/Badge';

type DateFilterType = 'all' | 'today' | 'week' | 'month' | 'last_month' | 'custom';

// Visual styles for categories
export const CATEGORY_CONFIG: Record<
  string,
  { label: string; bg: string; text: string; border: string; color: string; icon: React.FC<{ className?: string }> }
> = {
  Rent: {
    label: 'Rent',
    bg: 'bg-indigo-50',
    text: 'text-indigo-700',
    border: 'border-indigo-200',
    color: '#6366f1',
    icon: Building2,
  },
  Salary: {
    label: 'Salary',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    color: '#10b981',
    icon: Users,
  },
  Electricity: {
    label: 'Electricity',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
    color: '#f59e0b',
    icon: Zap,
  },
  Internet: {
    label: 'Internet',
    bg: 'bg-cyan-50',
    text: 'text-cyan-700',
    border: 'border-cyan-200',
    color: '#06b6d4',
    icon: Wifi,
  },
  Transportation: {
    label: 'Transportation',
    bg: 'bg-orange-50',
    text: 'text-orange-700',
    border: 'border-orange-200',
    color: '#f97316',
    icon: Truck,
  },
  Marketing: {
    label: 'Marketing',
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
    color: '#f43f5e',
    icon: Megaphone,
  },
  'Office Supplies': {
    label: 'Office Supplies',
    bg: 'bg-teal-50',
    text: 'text-teal-700',
    border: 'border-teal-200',
    color: '#14b8a6',
    icon: Package,
  },
  Other: {
    label: 'Other',
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-300',
    color: '#64748b',
    icon: MoreHorizontal,
  },
};

export const ExpensesView: React.FC = () => {
  const { expenses, deleteExpense, formatCurrency, userRole, businessProfile } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [dateFilter, setDateFilter] = useState<DateFilterType>('all');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc'>('date_desc');

  // Date filtering logic
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth(); // 0-11
  const todayStr = now.toISOString().split('T')[0];

  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      // Category filter
      if (selectedCategory !== 'All' && e.category !== selectedCategory) {
        return false;
      }

      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          e.title.toLowerCase().includes(q) ||
          (e.vendor && e.vendor.toLowerCase().includes(q)) ||
          e.category.toLowerCase().includes(q) ||
          (e.notes && e.notes.toLowerCase().includes(q)) ||
          e.amount.toString().includes(q);
        if (!matches) return false;
      }

      // Date preset filter
      const expDate = new Date(e.date);
      if (isNaN(expDate.getTime())) return true;

      if (dateFilter === 'today') {
        return e.date === todayStr;
      } else if (dateFilter === 'week') {
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        return expDate >= oneWeekAgo && expDate <= now;
      } else if (dateFilter === 'month') {
        return expDate.getFullYear() === currentYear && expDate.getMonth() === currentMonth;
      } else if (dateFilter === 'last_month') {
        const lastMonthDate = new Date(currentYear, currentMonth - 1, 1);
        const lastMonthYear = lastMonthDate.getFullYear();
        const lastMonthNum = lastMonthDate.getMonth();
        return expDate.getFullYear() === lastMonthYear && expDate.getMonth() === lastMonthNum;
      } else if (dateFilter === 'custom') {
        if (customStartDate && e.date < customStartDate) return false;
        if (customEndDate && e.date > customEndDate) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'date_desc') return new Date(b.date).getTime() - new Date(a.date).getTime();
      if (sortBy === 'date_asc') return new Date(a.date).getTime() - new Date(b.date).getTime();
      if (sortBy === 'amount_desc') return b.amount - a.amount;
      if (sortBy === 'amount_asc') return a.amount - b.amount;
      return 0;
    });
  }, [expenses, selectedCategory, searchQuery, dateFilter, customStartDate, customEndDate, sortBy, todayStr, currentYear, currentMonth]);

  // Overall KPI metrics
  const totalExpenseAmount = useMemo(() => {
    return expenses.reduce((acc, e) => acc + e.amount, 0);
  }, [expenses]);

  const currentMonthExpenses = useMemo(() => {
    return expenses
      .filter((e) => {
        const d = new Date(e.date);
        return !isNaN(d.getTime()) && d.getFullYear() === currentYear && d.getMonth() === currentMonth;
      })
      .reduce((acc, e) => acc + e.amount, 0);
  }, [expenses, currentYear, currentMonth]);

  const lastMonthExpenses = useMemo(() => {
    const lastMonthDate = new Date(currentYear, currentMonth - 1, 1);
    const y = lastMonthDate.getFullYear();
    const m = lastMonthDate.getMonth();
    return expenses
      .filter((e) => {
        const d = new Date(e.date);
        return !isNaN(d.getTime()) && d.getFullYear() === y && d.getMonth() === m;
      })
      .reduce((acc, e) => acc + e.amount, 0);
  }, [expenses, currentYear, currentMonth]);

  const taxDeductibleExpenses = useMemo(() => {
    return expenses.filter((e) => e.taxDeductible).reduce((acc, e) => acc + e.amount, 0);
  }, [expenses]);

  // Category breakdown calculation
  const categoryStats = useMemo(() => {
    const stats: Record<string, { category: string; amount: number; count: number }> = {};
    
    EXPENSE_CATEGORIES.forEach((cat) => {
      stats[cat] = { category: cat, amount: 0, count: 0 };
    });

    expenses.forEach((e) => {
      const normalizedCat = EXPENSE_CATEGORIES.includes(e.category as ExpenseCategory)
        ? e.category
        : 'Other';
      if (!stats[normalizedCat]) {
        stats[normalizedCat] = { category: normalizedCat, amount: 0, count: 0 };
      }
      stats[normalizedCat].amount += e.amount;
      stats[normalizedCat].count += 1;
    });

    return Object.values(stats)
      .filter((s) => s.amount > 0 || EXPENSE_CATEGORIES.includes(s.category as ExpenseCategory))
      .sort((a, b) => b.amount - a.amount);
  }, [expenses]);

  // Pie chart data
  const pieChartData = useMemo(() => {
    return categoryStats
      .filter((c) => c.amount > 0)
      .map((c) => ({
        name: c.category,
        value: c.amount,
        color: CATEGORY_CONFIG[c.category]?.color || '#64748b',
      }));
  }, [categoryStats]);

  // Monthly Expense Chart Data (last 6 months dynamically)
  const monthlyChartData = useMemo(() => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const result = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(currentYear, currentMonth - i, 1);
      const y = d.getFullYear();
      const m = d.getMonth();
      const monthKey = `${monthNames[m]} ${y !== currentYear ? y : ''}`.trim();

      const monthTotal = expenses
        .filter((e) => {
          const expD = new Date(e.date);
          return !isNaN(expD.getTime()) && expD.getFullYear() === y && expD.getMonth() === m;
        })
        .reduce((sum, e) => sum + e.amount, 0);

      result.push({
        month: monthKey,
        amount: monthTotal,
      });
    }
    return result;
  }, [expenses, currentYear, currentMonth]);

  // Quick export to CSV helper
  const handleExportCSV = () => {
    const headers = ['ID', 'Title', 'Category', 'Vendor', 'Date', 'Payment Method', 'Tax Deductible', 'Amount', 'Notes'];
    const rows = filteredExpenses.map((e) => [
      e.id,
      `"${e.title.replace(/"/g, '""')}"`,
      `"${e.category}"`,
      `"${(e.vendor || '').replace(/"/g, '""')}"`,
      e.date,
      e.paymentMode,
      e.taxDeductible ? 'Yes' : 'No',
      e.amount.toFixed(2),
      `"${(e.notes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `expenses_export_${todayStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getCategoryDetails = (cat: string) => {
    return CATEGORY_CONFIG[cat] || CATEGORY_CONFIG['Other'];
  };

  return (
    <div id="expenses-view" className="space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Expenses & Outflows
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 text-xs font-bold border border-rose-200">
              {expenses.length} Records
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Log vendor costs, payroll, utility overheads, and monitor monthly business cash outflows
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 py-2.5 px-3.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 shadow-2xs hover:shadow-xs transition-all cursor-pointer"
            title="Export filtered expenses to CSV"
          >
            <FileSpreadsheet className="w-4 h-4 text-slate-500" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>

          <button
            id="expenses-add-btn"
            onClick={() => {
              setEditingExpenseId(null);
              setIsExpenseModalOpen(true);
            }}
            className="flex items-center gap-2 py-2.5 px-5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-rose-400 stroke-[3]" />
            <span>Add Expense</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Expenses */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Expenses</p>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold font-mono text-rose-600 mt-2">
            {formatCurrency(totalExpenseAmount)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Lifetime total business expenditures</p>
        </div>

        {/* Monthly Expenses */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">This Month</p>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold font-mono text-slate-900 mt-2">
            {formatCurrency(currentMonthExpenses)}
          </p>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-1">
            {lastMonthExpenses > 0 ? (
              <span>
                vs {formatCurrency(lastMonthExpenses)} last mo ({Math.round(((currentMonthExpenses - lastMonthExpenses) / lastMonthExpenses) * 100)}%)
              </span>
            ) : (
              <span>Current billing cycle</span>
            )}
          </div>
        </div>

        {/* Tax Deductible */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tax Deductible</p>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold font-mono text-emerald-700 mt-2">
            {formatCurrency(taxDeductibleExpenses)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            {totalExpenseAmount > 0 ? Math.round((taxDeductibleExpenses / totalExpenseAmount) * 100) : 0}% of all recorded spending
          </p>
        </div>

        {/* Top Category / Volume */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Top Spending Category</p>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Tag className="w-4 h-4" />
            </div>
          </div>
          <p className="text-lg font-bold text-slate-900 mt-2 truncate">
            {categoryStats[0]?.amount > 0 ? categoryStats[0].category : 'None'}
          </p>
          <p className="text-[11px] font-mono text-slate-500 mt-1">
            {categoryStats[0]?.amount > 0 ? formatCurrency(categoryStats[0].amount) : '$0.00'} total
          </p>
        </div>
      </div>

      {/* Interactive Visual Analytics (Monthly Chart + Expense Breakdown Donut) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Expense Trend Chart (2 Columns) */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-indigo-600" />
                Monthly Expense Trend
              </h2>
              <p className="text-xs text-slate-400">Monthly expenditure trajectory over the past 6 billing cycles</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 11 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  tickFormatter={(val) => `${businessProfile.currencySymbol || '$'}${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl text-xs space-y-1">
                          <p className="font-bold text-slate-300">{label}</p>
                          <p className="text-rose-400 font-mono font-bold text-sm">
                            {formatCurrency(Number(payload[0].value))}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar
                  dataKey="amount"
                  fill="#f43f5e"
                  radius={[6, 6, 0, 0]}
                  name="Expenses"
                  maxBarSize={48}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expense Breakdown Donut Chart (1 Column) */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-2xs space-y-4 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-rose-500" />
              Expense Breakdown
            </h2>
            <p className="text-xs text-slate-400">Share of spending across business categories</p>
          </div>

          {pieChartData.length === 0 ? (
            <div className="h-52 flex flex-col items-center justify-center text-center p-4">
              <Tag className="w-8 h-8 text-slate-300 mb-2" />
              <p className="text-xs text-slate-400">No category data recorded yet</p>
            </div>
          ) : (
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: any) => [formatCurrency(Number(val)), 'Amount']}
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px',
                      border: 'none',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Mini Legend List */}
          <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
            {categoryStats.slice(0, 4).map((c) => {
              const conf = getCategoryDetails(c.category);
              const percentage = totalExpenseAmount > 0 ? Math.round((c.amount / totalExpenseAmount) * 100) : 0;
              return (
                <div key={c.category} className="flex items-center justify-between text-xs py-0.5">
                  <div className="flex items-center gap-2 truncate">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: conf.color }} />
                    <span className="text-slate-700 font-medium truncate">{c.category}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono font-bold text-slate-900">{formatCurrency(c.amount)}</span>
                    <span className="text-slate-400 text-[10px] w-7 text-right">({percentage}%)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Expense by Category Full List Summary Cards */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">Expense by Category</h2>
            <p className="text-xs text-slate-400">Detailed breakdown of total outflows by active expense categories</p>
          </div>
          <span className="text-xs text-slate-500 font-semibold">
            {EXPENSE_CATEGORIES.length} Configured Categories
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {EXPENSE_CATEGORIES.map((cat) => {
            const conf = getCategoryDetails(cat);
            const Icon = conf.icon;
            const stat = categoryStats.find((s) => s.category === cat) || { amount: 0, count: 0 };
            const isSelected = selectedCategory === cat;

            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(selectedCategory === cat ? 'All' : cat)}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                    : 'border-slate-200/80 bg-slate-50/50 hover:bg-slate-100/70 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`w-7 h-7 rounded-xl flex items-center justify-center ${
                      isSelected ? 'bg-white/20 text-white' : `${conf.bg} ${conf.text}`
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <span className={`text-[10px] font-bold ${isSelected ? 'text-slate-300' : 'text-slate-400'}`}>
                    {stat.count}
                  </span>
                </div>

                <div className="mt-2">
                  <p className={`text-[11px] font-bold truncate ${isSelected ? 'text-white' : 'text-slate-800'}`}>
                    {cat}
                  </p>
                  <p className={`text-xs font-mono font-bold mt-0.5 ${isSelected ? 'text-rose-300' : 'text-slate-900'}`}>
                    {formatCurrency(stat.amount)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Toolbar: Categories, Date Filters, Search, and Sort */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Category Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            <button
              onClick={() => setSelectedCategory('All')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                selectedCategory === 'All'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All Categories ({expenses.length})
            </button>
            {EXPENSE_CATEGORIES.map((cat) => {
              const count = expenses.filter((e) => e.category === cat).length;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                    selectedCategory === cat
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              id="expenses-search-input"
              type="text"
              placeholder="Search title, vendor, or notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:border-slate-800"
            />
          </div>
        </div>

        {/* Date Filter Bar & Sort */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
          {/* Date Presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-400 font-semibold text-[11px] mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3" /> Date:
            </span>
            {(
              [
                { id: 'all', label: 'All Time' },
                { id: 'today', label: 'Today' },
                { id: 'week', label: 'This Week' },
                { id: 'month', label: 'This Month' },
                { id: 'last_month', label: 'Last Month' },
                { id: 'custom', label: 'Custom Range' },
              ] as { id: DateFilterType; label: string }[]
            ).map((filter) => (
              <button
                key={filter.id}
                onClick={() => setDateFilter(filter.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  dateFilter === filter.id
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'bg-slate-100/80 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {/* Custom Date Range Pickers (if custom selected) */}
          {dateFilter === 'custom' && (
            <div className="flex items-center gap-2 animate-in fade-in">
              <input
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                placeholder="From date"
              />
              <span className="text-slate-400">to</span>
              <input
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                placeholder="To date"
              />
            </div>
          )}

          {/* Sorting */}
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-semibold text-[11px]">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none"
            >
              <option value="date_desc">Newest First</option>
              <option value="date_asc">Oldest First</option>
              <option value="amount_desc">Highest Amount</option>
              <option value="amount_asc">Lowest Amount</option>
            </select>
          </div>
        </div>
      </div>

      {/* Expense List Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Receipt className="w-4 h-4 text-slate-700" />
            <h3 className="text-sm font-bold text-slate-800">
              Expense Ledger ({filteredExpenses.length} entries)
            </h3>
          </div>
          <p className="text-xs font-mono font-bold text-slate-700">
            Total: <span className="text-rose-600">{formatCurrency(filteredExpenses.reduce((s, e) => s + e.amount, 0))}</span>
          </p>
        </div>

        {filteredExpenses.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <Receipt className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-slate-800">No Expense Records Found</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No matching expense transactions found for the selected category or date range.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('All');
                setDateFilter('all');
                setSearchQuery('');
              }}
              className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-slate-500 font-semibold border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4">Expense / Description</th>
                  <th className="px-4 py-4">Category</th>
                  <th className="px-4 py-4">Vendor / Payee</th>
                  <th className="px-4 py-4">Date</th>
                  <th className="px-4 py-4">Payment Method</th>
                  <th className="px-4 py-4">Tax Status</th>
                  <th className="px-4 py-4 font-mono">Amount</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredExpenses.map((e) => {
                  const conf = getCategoryDetails(e.category);
                  const Icon = conf.icon;

                  return (
                    <tr key={e.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Title & Notes */}
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-900 flex items-center gap-2">
                          <span>{e.title}</span>
                        </div>
                        {e.notes && (
                          <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">{e.notes}</p>
                        )}
                      </td>

                      {/* Category Badge */}
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-semibold text-[11px] ${conf.bg} ${conf.text} border ${conf.border}`}
                        >
                          <Icon className="w-3 h-3" />
                          <span>{e.category}</span>
                        </span>
                      </td>

                      {/* Vendor */}
                      <td className="px-4 py-4 font-medium text-slate-700">
                        {e.vendor || '—'}
                      </td>

                      {/* Date */}
                      <td className="px-4 py-4 text-slate-600 font-medium">
                        {e.date}
                      </td>

                      {/* Mode */}
                      <td className="px-4 py-4">
                        <PaymentModeBadge mode={e.paymentMode} />
                      </td>

                      {/* Tax Deductible */}
                      <td className="px-4 py-4">
                        {e.taxDeductible ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md text-[11px] font-semibold">
                            <ShieldCheck className="w-3 h-3" />
                            Deductible
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[11px]">Standard</span>
                        )}
                      </td>

                      {/* Amount */}
                      <td className="px-4 py-4 font-mono font-bold text-rose-600 text-sm">
                        -{formatCurrency(e.amount)}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setEditingExpenseId(e.id);
                              setIsExpenseModalOpen(true);
                            }}
                            className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                            title="Edit Expense"
                          >
                            <Edit className="w-4 h-4" />
                          </button>

                          {userRole === 'admin' && (
                            <button
                              onClick={() => {
                                if (window.confirm(`Are you sure you want to delete expense "${e.title}" (${formatCurrency(e.amount)})?`)) {
                                  deleteExpense(e.id);
                                }
                              }}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                              title="Delete Expense"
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

      {/* Modal */}
      <ExpenseModal
        isOpen={isExpenseModalOpen}
        onClose={() => setIsExpenseModalOpen(false)}
        editingExpenseId={editingExpenseId}
      />
    </div>
  );
};
