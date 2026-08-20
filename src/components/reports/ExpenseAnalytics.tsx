import React from 'react';
import {
  Receipt,
  PieChart as PieIcon,
  BarChart3,
  ShieldCheck,
  Building,
  Tag,
  CreditCard
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';
import { Expense, BusinessProfile } from '../../types';

interface ExpenseAnalyticsProps {
  expenses: Expense[];
  categoryExpenses: { category: string; amount: number; count: number }[];
  totalExpenses: number;
  taxDeductibleTotal: number;
  formatCurrency: (val: number) => string;
  businessProfile: BusinessProfile;
}

const CATEGORY_COLORS: Record<string, string> = {
  Rent: '#6366f1',
  Salary: '#10b981',
  Electricity: '#f59e0b',
  Internet: '#06b6d4',
  Transportation: '#f97316',
  Marketing: '#f43f5e',
  'Office Supplies': '#14b8a6',
  Other: '#64748b',
  'Software & Subscriptions': '#8b5cf6',
  'Rent & Facilities': '#6366f1',
  'Salaries & Payroll': '#10b981',
  'Utilities & Internet': '#06b6d4',
  'Marketing & Ads': '#f43f5e',
  'Inventory & Raw Materials': '#eab308',
  'Logistics & Shipping': '#f97316',
  'Taxes & Compliance': '#ec4899',
  'Travel & Meals': '#84cc16',
  Miscellaneous: '#64748b',
};

export const ExpenseAnalytics: React.FC<ExpenseAnalyticsProps> = ({
  expenses,
  categoryExpenses,
  totalExpenses,
  taxDeductibleTotal,
  formatCurrency,
  businessProfile,
}) => {
  // Top vendors
  const vendorMap: Record<string, { vendor: string; amount: number; count: number }> = {};
  expenses.forEach((e) => {
    const v = e.vendor || 'Unspecified Vendor';
    if (!vendorMap[v]) {
      vendorMap[v] = { vendor: v, amount: 0, count: 0 };
    }
    vendorMap[v].amount += e.amount;
    vendorMap[v].count += 1;
  });

  const topVendors = Object.values(vendorMap).sort((a, b) => b.amount - a.amount).slice(0, 6);

  // Pie chart data
  const pieData = categoryExpenses
    .filter((c) => c.amount > 0)
    .map((c) => ({
      name: c.category,
      value: c.amount,
      color: CATEGORY_COLORS[c.category] || '#64748b',
    }));

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Outflows</span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold font-mono text-rose-600 mt-2">{formatCurrency(totalExpenses)}</p>
          <p className="text-[11px] text-slate-400 mt-1">{expenses.length} recorded expense transactions</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Tax-Deductible Spend</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold font-mono text-emerald-700 mt-2">{formatCurrency(taxDeductibleTotal)}</p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">
            {totalExpenses > 0 ? Math.round((taxDeductibleTotal / totalExpenses) * 100) : 0}% of all recorded spending
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Top Spending Category</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Tag className="w-4 h-4" />
            </div>
          </div>
          <p className="text-lg font-bold text-slate-900 mt-2 truncate">
            {categoryExpenses[0]?.amount > 0 ? categoryExpenses[0].category : 'None'}
          </p>
          <p className="text-xs font-mono font-bold text-slate-600 mt-0.5">
            {categoryExpenses[0]?.amount > 0 ? formatCurrency(categoryExpenses[0].amount) : '$0.00'}
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown Donut */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-2xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2">
              <PieIcon className="w-5 h-5 text-rose-500" />
              <h2 className="text-base font-bold text-slate-900 tracking-tight">Expense Distribution by Category</h2>
            </div>
            <p className="text-xs text-slate-400">Share of corporate expenditures across categories</p>
          </div>

          {pieData.length === 0 ? (
            <div className="h-60 flex items-center justify-center text-xs text-slate-400">No expense records found</div>
          ) : (
            <div className="h-56 w-full my-auto">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: any) => [formatCurrency(Number(val)), 'Amount']}
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '12px', border: 'none' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="space-y-1.5 pt-3 border-t border-slate-100 max-h-40 overflow-y-auto">
            {categoryExpenses.filter(c => c.amount > 0).map((c) => {
              const color = CATEGORY_COLORS[c.category] || '#64748b';
              const pct = totalExpenses > 0 ? ((c.amount / totalExpenses) * 100).toFixed(1) : '0';
              return (
                <div key={c.category} className="flex items-center justify-between text-xs py-0.5">
                  <div className="flex items-center gap-2 truncate">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
                    <span className="text-slate-700 font-medium truncate">{c.category} ({c.count})</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono font-bold text-slate-900">{formatCurrency(c.amount)}</span>
                    <span className="text-slate-400 text-[10px] w-8 text-right">({pct}%)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Expense Category Bar Chart */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-2xs space-y-4">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-900 tracking-tight">Category Outflow Ranking</h2>
            </div>
            <p className="text-xs text-slate-400">Total expenditure volume per spending bucket</p>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryExpenses.filter(c => c.amount > 0)}
                layout="vertical"
                margin={{ top: 10, right: 20, left: 30, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${businessProfile.currencySymbol || '$'}${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`}
                />
                <YAxis
                  type="category"
                  dataKey="category"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  width={110}
                />
                <Tooltip
                  formatter={(val: any) => [formatCurrency(Number(val)), 'Total Spent']}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '12px', border: 'none' }}
                />
                <Bar dataKey="amount" fill="#f43f5e" radius={[0, 6, 6, 0]} maxBarSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Vendors Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight">Top Payees & Vendors</h3>
            <p className="text-xs text-slate-400">Merchants and service providers receiving highest disbursements</p>
          </div>
        </div>

        <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="p-3 px-4">Vendor / Payee Name</th>
                <th className="p-3 text-center">Transactions</th>
                <th className="p-3 text-right font-mono">Total Paid ({businessProfile.currencySymbol || '$'})</th>
                <th className="p-3 text-right">% of Total Outflows</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {topVendors.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-6 text-center text-slate-400">No vendor records found</td>
                </tr>
              ) : (
                topVendors.map((v, i) => {
                  const pct = totalExpenses > 0 ? ((v.amount / totalExpenses) * 100).toFixed(1) : '0';
                  return (
                    <tr key={v.vendor} className="hover:bg-slate-50/50">
                      <td className="p-3 px-4 font-semibold text-slate-900 flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center text-[10px] font-bold">
                          {i + 1}
                        </span>
                        <span>{v.vendor}</span>
                      </td>
                      <td className="p-3 text-center text-slate-600">{v.count} bills</td>
                      <td className="p-3 text-right font-mono font-bold text-rose-600">{formatCurrency(v.amount)}</td>
                      <td className="p-3 text-right font-mono text-slate-500">{pct}%</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
