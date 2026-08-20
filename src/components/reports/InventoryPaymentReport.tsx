import React from 'react';
import {
  CreditCard,
  Package,
  Layers,
  AlertTriangle,
  CheckCircle2,
  DollarSign,
  TrendingUp,
  Boxes,
  PieChart as PieIcon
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
import { PaymentRecord, Product, BusinessProfile } from '../../types';

interface InventoryPaymentReportProps {
  payments: PaymentRecord[];
  products: Product[];
  formatCurrency: (val: number) => string;
  businessProfile: BusinessProfile;
}

const PAYMENT_MODE_COLORS: Record<string, string> = {
  bank_transfer: '#0f172a',
  upi: '#10b981',
  credit_card: '#6366f1',
  debit_card: '#06b6d4',
  cash: '#f59e0b',
  stripe: '#8b5cf6',
  cheque: '#ec4899',
  other: '#64748b',
};

export const InventoryPaymentReport: React.FC<InventoryPaymentReportProps> = ({
  payments,
  products,
  formatCurrency,
  businessProfile,
}) => {
  // Payment analytics
  const totalCollections = payments.reduce((sum, p) => sum + p.amount, 0);

  const paymentModeMap: Record<string, { mode: string; amount: number; count: number }> = {};
  payments.forEach((p) => {
    const m = p.paymentMode || 'other';
    if (!paymentModeMap[m]) {
      paymentModeMap[m] = { mode: m, amount: 0, count: 0 };
    }
    paymentModeMap[m].amount += p.amount;
    paymentModeMap[m].count += 1;
  });

  const paymentModeData = Object.values(paymentModeMap).map((item) => ({
    name: item.mode.replace('_', ' ').toUpperCase(),
    value: item.amount,
    count: item.count,
    color: PAYMENT_MODE_COLORS[item.mode] || '#64748b',
  }));

  // Inventory analytics
  const totalItemsCount = products.reduce((acc, p) => acc + p.stockQuantity, 0);
  const totalInventoryCost = products.reduce((acc, p) => acc + p.stockQuantity * p.costPrice, 0);
  const totalInventoryRetail = products.reduce((acc, p) => acc + p.stockQuantity * p.sellingPrice, 0);
  const potentialGrossProfit = totalInventoryRetail - totalInventoryCost;

  const inStockCount = products.filter((p) => p.stockQuantity > p.minStockAlert).length;
  const lowStockCount = products.filter((p) => p.stockQuantity <= p.minStockAlert && p.stockQuantity > 0).length;
  const outOfStockCount = products.filter((p) => p.stockQuantity === 0).length;

  const stockStatusData = [
    { name: 'Optimal Stock', value: inStockCount, color: '#10b981' },
    { name: 'Low Stock Alert', value: lowStockCount, color: '#f59e0b' },
    { name: 'Out of Stock', value: outOfStockCount, color: '#ef4444' },
  ].filter((item) => item.value > 0);

  const topValueProducts = [...products]
    .map((p) => ({
      ...p,
      assetValue: p.stockQuantity * p.costPrice,
      retailValue: p.stockQuantity * p.sellingPrice,
    }))
    .sort((a, b) => b.assetValue - a.assetValue)
    .slice(0, 5);

  return (
    <div className="space-y-8 animate-in fade-in duration-150">
      {/* Payment Collections Section */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">Payment Collections & Channels</h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">Realized payment receipts grouped by settlement channel</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold font-mono text-emerald-700 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-100">
              Total: {formatCurrency(totalCollections)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Payment Method Donut */}
          <div className="bg-slate-50/70 p-5 rounded-2xl border border-slate-200/80 flex flex-col justify-between">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Settlement Method Breakdown</h3>
            <div className="h-52 w-full my-auto">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={paymentModeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {paymentModeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: any) => [formatCurrency(Number(val)), 'Collected']}
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '12px', border: 'none' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-1 pt-2 border-t border-slate-200">
              {paymentModeData.map((item) => {
                const pct = totalCollections > 0 ? ((item.value / totalCollections) * 100).toFixed(1) : '0';
                return (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-slate-700 font-medium">{item.name} ({item.count})</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono">
                      <span className="font-bold text-slate-900">{formatCurrency(item.value)}</span>
                      <span className="text-slate-400 text-[10px] w-8 text-right">({pct}%)</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Payment Method Channel List */}
          <div className="space-y-3 flex flex-col justify-between">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Channel Velocity & Transactions</h3>
            <div className="space-y-2.5 flex-1 overflow-y-auto">
              {paymentModeData.map((item) => (
                <div key={item.name} className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs" style={{ backgroundColor: `${item.color}15`, color: item.color }}>
                      {item.name.slice(0, 3)}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">{item.name}</p>
                      <p className="text-[11px] text-slate-400">{item.count} payment transactions</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold font-mono text-emerald-700">{formatCurrency(item.value)}</p>
                    <p className="text-[10px] text-slate-400">
                      Avg: {formatCurrency(item.count > 0 ? item.value / item.count : 0)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Inventory Valuation & Health Section */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <Boxes className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">Inventory Valuation & Stock Health</h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">Asset capitalization, retail potential, and stock safety margins</p>
          </div>
          <span className="text-xs font-semibold px-3 py-1 bg-slate-100 text-slate-700 rounded-xl">
            {products.length} Catalog SKUs ({totalItemsCount} units in stock)
          </span>
        </div>

        {/* Inventory KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200/80">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Asset Valuation (At Cost)</span>
            <p className="text-xl font-bold font-mono text-slate-900 mt-1">{formatCurrency(totalInventoryCost)}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Capital tied in inventory</p>
          </div>

          <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200/80">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Retail Valuation</span>
            <p className="text-xl font-bold font-mono text-indigo-900 mt-1">{formatCurrency(totalInventoryRetail)}</p>
            <p className="text-[11px] text-indigo-600 font-semibold mt-0.5">Estimated gross potential</p>
          </div>

          <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200/80">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Unrealized Gross Margin</span>
            <p className="text-xl font-bold font-mono text-emerald-700 mt-1">{formatCurrency(potentialGrossProfit)}</p>
            <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">
              {totalInventoryRetail > 0 ? Math.round((potentialGrossProfit / totalInventoryRetail) * 100) : 0}% potential margin
            </p>
          </div>
        </div>

        {/* Top Asset Value SKUs */}
        <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="p-3.5 px-4">SKU / Product</th>
                <th className="p-3.5 text-center">In Stock</th>
                <th className="p-3.5 text-right font-mono">Unit Cost</th>
                <th className="p-3.5 text-right font-mono">Total Asset Cost</th>
                <th className="p-3.5 text-right font-mono">Retail Value</th>
                <th className="p-3.5 text-right">Stock Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {topValueProducts.map((p) => {
                const isLow = p.stockQuantity <= p.minStockAlert && p.stockQuantity > 0;
                const isOut = p.stockQuantity === 0;
                return (
                  <tr key={p.id} className="hover:bg-slate-50/50">
                    <td className="p-3.5 px-4 font-semibold text-slate-900">
                      <div>
                        <span>{p.name}</span>
                        <p className="text-[10px] text-slate-400 font-mono font-normal">SKU: {p.sku}</p>
                      </div>
                    </td>
                    <td className="p-3.5 text-center font-mono font-bold text-slate-800">
                      {p.stockQuantity} {p.unit}
                    </td>
                    <td className="p-3.5 text-right font-mono text-slate-600">{formatCurrency(p.costPrice)}</td>
                    <td className="p-3.5 text-right font-mono font-bold text-slate-900">{formatCurrency(p.assetValue)}</td>
                    <td className="p-3.5 text-right font-mono text-indigo-700">{formatCurrency(p.retailValue)}</td>
                    <td className="p-3.5 text-right">
                      <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                        isOut
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : isLow
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}>
                        {isOut ? 'Out of Stock' : isLow ? 'Low Stock' : 'Optimal'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
