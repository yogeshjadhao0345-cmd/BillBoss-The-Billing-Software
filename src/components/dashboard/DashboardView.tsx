import React from 'react';
import {
  IndianRupee,
  FileText,
  Clock,
  AlertCircle,
  TrendingUp,
  Plus,
  ArrowUpRight,
  Package,
  Users,
  CreditCard,
  Receipt,
  AlertTriangle,
  ChevronRight,
  Sparkles,
  CheckCircle2,
  Calendar
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { StatsCard } from '../common/StatsCard';
import { InvoiceStatusBadge } from '../common/Badge';

interface DashboardViewProps {
  onOpenInvoiceEditor: () => void;
  onOpenCustomerModal: () => void;
  onOpenProductModal: () => void;
  onOpenPaymentModal: () => void;
  onViewInvoice: (invoiceId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onOpenInvoiceEditor,
  onOpenCustomerModal,
  onOpenProductModal,
  onOpenPaymentModal,
  onViewInvoice,
}) => {
  const {
    analytics,
    invoices,
    payments,
    expenses,
    products,
    formatCurrency,
    setActiveTab,
    businessProfile,
    userRole
  } = useApp();

  // Filter low stock products
  const lowStockProducts = products.filter((p) => p.stockQuantity <= p.minStockAlert);
  const recentInvoices = invoices.slice(0, 5);
  const recentPayments = payments.slice(0, 5);
  const recentExpenses = expenses.slice(0, 5);

  return (
    <div id="dashboard-view" className="space-y-8 animate-in fade-in duration-200">
      {/* Welcome Banner & Quick Action Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-sm relative overflow-hidden">
        {/* Subtle decorative background graphic */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-emerald-500/10 to-transparent pointer-events-none" />

        <div className="relative z-10 space-y-1.5 max-w-xl">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-xs font-bold tracking-wider">
              <span className="font-mono font-black text-white">BILLBOSS</span>
              <span className="text-slate-400">•</span>
              <span className="font-medium text-emerald-300">Smart Billing. simple Business.</span>
            </div>
            <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700 text-xs">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>Live Workspace</span>
            </div>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {businessProfile.ownerName || 'Business Leader'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            {businessProfile.name} is tracking <span className="text-emerald-400 font-semibold">{formatCurrency(analytics.totalRevenue)}</span> in lifetime billing volume with {analytics.paidInvoicesCount} paid invoices.
          </p>
        </div>

        {/* Action quick buttons */}
        <div className="relative z-10 flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            id="dashboard-new-invoice-btn"
            onClick={onOpenInvoiceEditor}
            className="flex items-center gap-2 py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs sm:text-sm shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Create Invoice</span>
          </button>
          <button
            id="dashboard-add-customer-btn"
            onClick={onOpenCustomerModal}
            className="flex items-center gap-2 py-2.5 px-3.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl text-xs sm:text-sm border border-slate-700 transition-all cursor-pointer"
          >
            <Users className="w-4 h-4 text-sky-400" />
            <span>Add Customer</span>
          </button>
          <button
            id="dashboard-add-product-btn"
            onClick={onOpenProductModal}
            className="flex items-center gap-2 py-2.5 px-3.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl text-xs sm:text-sm border border-slate-700 transition-all cursor-pointer"
          >
            <Package className="w-4 h-4 text-amber-400" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Top 4 KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatsCard
          id="kpi-total-revenue"
          title="Total Revenue"
          value={formatCurrency(analytics.totalRevenue)}
          change={{ value: '+14.8%', isPositive: true, period: 'vs last month' }}
          icon={IndianRupee}
          iconBgColor="bg-emerald-50"
          iconColor="text-emerald-600"
          accentBorder="border-l-emerald-500"
        />
        <StatsCard
          id="kpi-total-invoices"
          title="Total Invoices"
          value={analytics.totalInvoicesCount.toString()}
          subtitle={`${analytics.paidInvoicesCount} settled • ${invoices.filter(i => i.status === 'pending').length} pending`}
          icon={FileText}
          iconBgColor="bg-sky-50"
          iconColor="text-sky-600"
          accentBorder="border-l-sky-500"
          onClick={() => setActiveTab('invoices')}
        />
        <StatsCard
          id="kpi-pending-payments"
          title="Pending Payments"
          value={formatCurrency(analytics.pendingAmount)}
          subtitle={`${invoices.filter(i => i.status === 'pending').length} awaiting customer clearance`}
          icon={Clock}
          iconBgColor="bg-amber-50"
          iconColor="text-amber-600"
          accentBorder="border-l-amber-500"
          onClick={() => setActiveTab('invoices')}
        />
        <StatsCard
          id="kpi-overdue-amount"
          title="Overdue Amount"
          value={formatCurrency(analytics.overdueAmount)}
          change={{
            value: `${invoices.filter(i => i.status === 'overdue').length} Invoices`,
            isPositive: false,
            period: 'Action required'
          }}
          icon={AlertCircle}
          iconBgColor="bg-rose-50"
          iconColor="text-rose-600"
          accentBorder="border-l-rose-500"
          onClick={() => setActiveTab('invoices')}
        />
      </div>

      {/* Low Stock Alert Strip (If Any) */}
      {lowStockProducts.length > 0 && (
        <div
          id="low-stock-alert-strip"
          className="bg-amber-50/80 border border-amber-200/80 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-100 text-amber-700 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-amber-950">
                Low Inventory Alert: {lowStockProducts.length} items below safe restock threshold
              </h4>
              <p className="text-xs text-amber-800/80">
                {lowStockProducts.map(p => `${p.name} (${p.stockQuantity} ${p.unit})`).join(', ')}
              </p>
            </div>
          </div>
          <button
            id="view-inventory-from-alert"
            onClick={() => setActiveTab('products')}
            className="text-xs font-bold text-amber-900 hover:text-amber-950 bg-white border border-amber-300/80 px-3.5 py-1.5 rounded-xl hover:bg-amber-100/50 transition-colors shrink-0"
          >
            Manage Stock
          </button>
        </div>
      )}

      {/* Analytics & Performance Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Revenue vs Expenses Chart (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">Revenue & Growth Trend</h3>
              <p className="text-xs text-slate-500">6-Month billing performance vs operating expenses</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-slate-700">
                <span className="w-3 h-3 rounded-full bg-slate-900 inline-block" /> Revenue
              </span>
              <span className="flex items-center gap-1.5 text-slate-700">
                <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" /> Net Profit
              </span>
              <span className="flex items-center gap-1.5 text-slate-700">
                <span className="w-3 h-3 rounded-full bg-rose-400 inline-block" /> Expenses
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.monthlyData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0f172a" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#0f172a" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={(v) => `$${v / 1000}k`} />
                <Tooltip
                  formatter={(value: any) => [`$${Number(value).toLocaleString()}`, '']}
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#0f172a" strokeWidth={2.5} fillOpacity={1} fill="url(#revenueGrad)" name="Revenue" />
                <Area type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#profitGrad)" name="Net Profit" />
                <Area type="monotone" dataKey="expenses" stroke="#f43f5e" strokeWidth={1.5} strokeDasharray="4 4" fillOpacity={0} name="Expenses" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Products & Fast Movers */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 tracking-tight">Top Performing Offerings</h3>
                <p className="text-xs text-slate-500">Highest grossing inventory & services</p>
              </div>
              <button
                onClick={() => setActiveTab('reports')}
                className="text-xs font-semibold text-slate-900 hover:underline"
              >
                View full
              </button>
            </div>

            <div className="space-y-3.5 mt-2">
              {analytics.topProducts.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">No sales recorded yet</p>
              ) : (
                analytics.topProducts.map((tp, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="min-w-0 flex-1 pr-3">
                      <p className="text-xs font-bold text-slate-900 truncate">{tp.name}</p>
                      <p className="text-[11px] text-slate-500">{tp.quantity} units invoiced</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-bold font-mono text-emerald-600">
                        {formatCurrency(tp.revenue)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Net Operating Margin</span>
            <span className="font-bold text-emerald-600">
              {analytics.totalRevenue > 0
                ? `${Math.round((analytics.netProfit / analytics.totalRevenue) * 100)}%`
                : '68%'}
            </span>
          </div>
        </div>
      </div>

      {/* Tables Section: Recent Invoices & Recent Payments */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Invoices Table (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">Recent Invoices</h3>
              <p className="text-xs text-slate-500">Latest customer bills and payment statuses</p>
            </div>
            <button
              id="dashboard-see-all-invoices-btn"
              onClick={() => setActiveTab('invoices')}
              className="text-xs font-bold text-slate-900 hover:text-slate-700 flex items-center gap-1"
            >
              See all invoices <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/75 text-slate-500 font-semibold border-b border-slate-100">
                <tr>
                  <th className="px-6 py-3.5">Invoice #</th>
                  <th className="px-4 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Due Date</th>
                  <th className="px-4 py-3.5">Amount</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-3.5 font-mono font-semibold text-slate-900">
                      {inv.invoiceNumber}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-800">{inv.customerName}</p>
                      <p className="text-[10px] text-slate-400 truncate max-w-[140px]">{inv.customerEmail}</p>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {inv.dueDate}
                    </td>
                    <td className="px-4 py-3.5 font-mono font-bold text-slate-900">
                      {formatCurrency(inv.grandTotal)}
                    </td>
                    <td className="px-4 py-3.5">
                      <InvoiceStatusBadge status={inv.status} />
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        onClick={() => onViewInvoice(inv.id)}
                        className="text-xs font-semibold text-indigo-600 hover:text-indigo-900 hover:underline"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Payments Stream (1 col) */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 tracking-tight">Recent Receipts</h3>
                <p className="text-xs text-slate-500">Completed customer payments</p>
              </div>
              <button
                onClick={() => setActiveTab('payments')}
                className="text-xs font-bold text-slate-900 hover:underline cursor-pointer"
              >
                All receipts
              </button>
            </div>

            <div className="space-y-3">
              {recentPayments.slice(0, 4).map((p) => (
                <div key={p.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">{p.customerName}</p>
                      <p className="text-[11px] text-slate-400 uppercase font-mono">{p.paymentMode.replace('_', ' ')} • {p.paymentDate}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-mono font-bold text-emerald-600">+{formatCurrency(p.amount)}</p>
                    <p className="text-[10px] text-slate-400 font-mono">{p.receiptNumber}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100">
            <button
              id="dashboard-record-payment-quick"
              onClick={onOpenPaymentModal}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
              <span>Record New Payment</span>
            </button>
          </div>
        </div>
      </div>

      {/* Recent Expenses & Outflows Row */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4 text-rose-500" />
              <h3 className="text-base font-bold text-slate-900 tracking-tight">Recent Operating Expenses</h3>
            </div>
            <p className="text-xs text-slate-500">Live company outflows, utilities, payroll and overhead</p>
          </div>
          <button
            id="dashboard-see-all-expenses-btn"
            onClick={() => setActiveTab('expenses')}
            className="text-xs font-bold text-slate-900 hover:text-slate-700 flex items-center gap-1 cursor-pointer"
          >
            Manage all expenses <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {recentExpenses.map((exp) => (
            <div
              key={exp.id}
              onClick={() => setActiveTab('expenses')}
              className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-200/80 hover:border-slate-300 hover:bg-slate-100/50 transition-all cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 font-semibold text-[10px] border border-rose-200">
                    {exp.category}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">{exp.date}</span>
                </div>
                <p className="text-xs font-bold text-slate-800 mt-2 truncate">{exp.title}</p>
                <p className="text-[11px] text-slate-400 truncate">{exp.vendor || 'Merchant / Overhead'}</p>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-between">
                <span className="text-[10px] text-slate-400 uppercase font-mono">{exp.paymentMode.replace('_', ' ')}</span>
                <span className="text-xs font-mono font-bold text-rose-600">-{formatCurrency(exp.amount)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
