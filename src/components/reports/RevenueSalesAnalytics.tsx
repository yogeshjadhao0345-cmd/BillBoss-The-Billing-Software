import React from 'react';
import {
  TrendingUp,
  BarChart3,
  LineChart as LineChartIcon,
  IndianRupee,
  ArrowUpRight,
  Receipt,
  Clock,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';
import { BusinessProfile } from '../../types';

interface RevenueSalesAnalyticsProps {
  totalInvoiced: number;
  totalRevenue: number;
  pendingAmount: number;
  overdueAmount: number;
  paidCount: number;
  totalCount: number;
  timeSeriesData: {
    label: string;
    invoiced: number;
    collected: number;
    expenses: number;
    profit: number;
  }[];
  formatCurrency: (val: number) => string;
  businessProfile: BusinessProfile;
}

export const RevenueSalesAnalytics: React.FC<RevenueSalesAnalyticsProps> = ({
  totalInvoiced,
  totalRevenue,
  pendingAmount,
  overdueAmount,
  paidCount,
  totalCount,
  timeSeriesData,
  formatCurrency,
  businessProfile,
}) => {
  const collectionRate = totalInvoiced > 0 ? Math.round((totalRevenue / totalInvoiced) * 100) : 0;
  const avgOrderValue = totalCount > 0 ? totalInvoiced / totalCount : 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Invoiced */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Invoiced</span>
            <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <BarChart3 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold font-mono text-slate-900 mt-2">{formatCurrency(totalInvoiced)}</p>
          <p className="text-[11px] text-slate-400 mt-1">{totalCount} total invoice issuances</p>
        </div>

        {/* Total Paid Revenue */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Realized Revenue</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold font-mono text-emerald-700 mt-2">{formatCurrency(totalRevenue)}</p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> {paidCount} fully paid invoices
          </p>
        </div>

        {/* Outstanding Receivables */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Pending Receivables</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold font-mono text-amber-700 mt-2">{formatCurrency(pendingAmount + overdueAmount)}</p>
          <p className="text-[11px] text-rose-500 font-medium mt-1">
            {overdueAmount > 0 ? `(${formatCurrency(overdueAmount)} overdue)` : 'No overdue accounts'}
          </p>
        </div>

        {/* Collection Efficiency */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Collection Efficiency</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold font-mono text-indigo-900 mt-2">{collectionRate}%</p>
          <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
            <div className="bg-indigo-600 h-1.5 rounded-full" style={{ width: `${Math.min(100, collectionRate)}%` }} />
          </div>
        </div>
      </div>

      {/* Sales Trends Chart: Invoiced vs Realized Revenue */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <LineChartIcon className="w-5 h-5 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-900 tracking-tight">Sales & Revenue Trajectory</h2>
            </div>
            <p className="text-xs text-slate-400">Comparing total invoiced billings against realized cash collections</p>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-slate-900" />
              <span className="text-slate-700">Invoiced Billings</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-emerald-500" />
              <span className="text-slate-700">Realized Revenue</span>
            </div>
          </div>
        </div>

        <div className="h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timeSeriesData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id="colorInvoiced" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0f172a" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#0f172a" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorCollected" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${businessProfile.currencySymbol || '$'}${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl text-xs space-y-1.5">
                        <p className="font-bold text-slate-300 border-b border-slate-700 pb-1">{label}</p>
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-slate-400">Invoiced:</span>
                          <span className="font-mono font-bold">{formatCurrency(Number(payload[0]?.value || 0))}</span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-emerald-400 font-semibold">Realized:</span>
                          <span className="font-mono font-bold text-emerald-400">{formatCurrency(Number(payload[1]?.value || 0))}</span>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area type="monotone" dataKey="invoiced" stroke="#0f172a" strokeWidth={2.5} fillOpacity={1} fill="url(#colorInvoiced)" />
              <Area type="monotone" dataKey="collected" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCollected)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Revenue vs Expenses Bar Chart */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-slate-900" />
              <h2 className="text-base font-bold text-slate-900 tracking-tight">Revenue vs Outflows Comparison</h2>
            </div>
            <p className="text-xs text-slate-400">Cashflow delta & net profit generation over time</p>
          </div>
        </div>

        <div className="h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={timeSeriesData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${businessProfile.currencySymbol || '$'}${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const rev = Number(payload[0]?.value || 0);
                    const exp = Number(payload[1]?.value || 0);
                    const prof = rev - exp;
                    return (
                      <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl text-xs space-y-1.5">
                        <p className="font-bold text-slate-300 border-b border-slate-700 pb-1">{label}</p>
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-emerald-400">Revenue:</span>
                          <span className="font-mono font-bold text-emerald-400">{formatCurrency(rev)}</span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-rose-400">Expenses:</span>
                          <span className="font-mono font-bold text-rose-400">{formatCurrency(exp)}</span>
                        </div>
                        <div className="flex items-center justify-between gap-4 pt-1 border-t border-slate-700 font-bold">
                          <span className={prof >= 0 ? 'text-emerald-300' : 'text-rose-300'}>Net Profit:</span>
                          <span className="font-mono">{formatCurrency(prof)}</span>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              <Bar dataKey="collected" name="Revenue Inflow" fill="#0f172a" radius={[6, 6, 0, 0]} maxBarSize={40} />
              <Bar dataKey="expenses" name="Operating Outflow" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
