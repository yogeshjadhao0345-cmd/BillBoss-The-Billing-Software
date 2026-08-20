import React from 'react';
import {
  Users2,
  Package,
  Trophy,
  ArrowUpRight,
  TrendingUp,
  DollarSign,
  Star,
  CheckCircle2,
  Percent
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell
} from 'recharts';
import { Customer, Product, Invoice, BusinessProfile } from '../../types';

interface CustomersProductsReportProps {
  invoices: Invoice[];
  customers: Customer[];
  products: Product[];
  formatCurrency: (val: number) => string;
  businessProfile: BusinessProfile;
}

export const CustomersProductsReport: React.FC<CustomersProductsReportProps> = ({
  invoices,
  customers,
  products,
  formatCurrency,
  businessProfile,
}) => {
  // Aggregate customer revenue & metrics
  const customerStatsMap: Record<
    string,
    { id: string; name: string; email: string; invoiced: number; paid: number; balance: number; count: number }
  > = {};

  // First seed from customers
  customers.forEach((c) => {
    customerStatsMap[c.id] = {
      id: c.id,
      name: c.name,
      email: c.email,
      invoiced: 0,
      paid: 0,
      balance: 0,
      count: 0,
    };
  });

  // Tally from invoices
  invoices.forEach((inv) => {
    const cid = inv.customerId;
    if (!customerStatsMap[cid]) {
      customerStatsMap[cid] = {
        id: cid,
        name: inv.customerName,
        email: inv.customerEmail,
        invoiced: 0,
        paid: 0,
        balance: 0,
        count: 0,
      };
    }
    customerStatsMap[cid].invoiced += inv.grandTotal;
    customerStatsMap[cid].paid += inv.amountPaid;
    customerStatsMap[cid].balance += inv.balanceDue;
    customerStatsMap[cid].count += 1;
  });

  const topCustomers = Object.values(customerStatsMap)
    .filter((c) => c.invoiced > 0 || c.paid > 0)
    .sort((a, b) => b.paid - a.paid);

  // Aggregate product performance
  const productStatsMap: Record<
    string,
    { id: string; name: string; quantity: number; revenue: number; cogs: number; profit: number; stock: number; unit: string }
  > = {};

  invoices.forEach((inv) => {
    inv.items.forEach((item) => {
      const pid = item.productId || item.description;
      const matchedProd = products.find((p) => p.id === item.productId || p.name === item.description);
      const unitCost = matchedProd ? matchedProd.costPrice : item.unitPrice * 0.4;
      const itemCogs = unitCost * item.quantity;
      const itemRevenue = item.total;
      const itemProfit = itemRevenue - itemCogs;

      if (!productStatsMap[pid]) {
        productStatsMap[pid] = {
          id: pid,
          name: item.description,
          quantity: 0,
          revenue: 0,
          cogs: 0,
          profit: 0,
          stock: matchedProd ? matchedProd.stockQuantity : 0,
          unit: matchedProd ? matchedProd.unit : 'pcs',
        };
      }
      productStatsMap[pid].quantity += item.quantity;
      productStatsMap[pid].revenue += itemRevenue;
      productStatsMap[pid].cogs += itemCogs;
      productStatsMap[pid].profit += itemProfit;
    });
  });

  const topProducts = Object.values(productStatsMap)
    .filter((p) => p.quantity > 0)
    .sort((a, b) => b.revenue - a.revenue);

  return (
    <div className="space-y-8 animate-in fade-in duration-150">
      {/* Top Customers Section */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <Users2 className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">Top Customers Leaderboard</h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">Ranked by realized payments and lifetime customer value</p>
          </div>
          <span className="text-xs font-semibold px-3 py-1 bg-indigo-50 text-indigo-700 rounded-xl border border-indigo-100">
            {topCustomers.length} Active Accounts
          </span>
        </div>

        {/* Customer Highlights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topCustomers.slice(0, 3).map((cust, idx) => (
            <div
              key={cust.id}
              className={`p-4 rounded-2xl border ${
                idx === 0
                  ? 'bg-amber-50/50 border-amber-200/80 text-amber-950 shadow-xs'
                  : 'bg-slate-50/70 border-slate-200/80 text-slate-900'
              } flex flex-col justify-between`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                    idx === 0 ? 'bg-amber-200 text-amber-900' : 'bg-slate-200 text-slate-700'
                  }`}>
                    #{idx + 1} Contributor
                  </span>
                  <span className="text-[11px] font-mono font-bold text-slate-500">{cust.count} invoices</span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 mt-2 truncate">{cust.name}</h4>
                <p className="text-[11px] text-slate-400 truncate">{cust.email}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Realized Paid</p>
                  <p className="text-base font-bold font-mono text-emerald-700">{formatCurrency(cust.paid)}</p>
                </div>
                {cust.balance > 0 && (
                  <div className="text-right">
                    <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Due</p>
                    <p className="text-xs font-bold font-mono text-amber-600">{formatCurrency(cust.balance)}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Top Customers Table */}
        <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="p-3.5 px-4">Rank & Client Name</th>
                <th className="p-3.5 text-center">Invoices</th>
                <th className="p-3.5 text-right font-mono">Billed Total</th>
                <th className="p-3.5 text-right font-mono">Realized Paid</th>
                <th className="p-3.5 text-right font-mono">Balance Due</th>
                <th className="p-3.5 text-right">Payment Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {topCustomers.map((cust, i) => {
                const payRate = cust.invoiced > 0 ? Math.round((cust.paid / cust.invoiced) * 100) : 0;
                return (
                  <tr key={cust.id} className="hover:bg-slate-50/50">
                    <td className="p-3.5 px-4 font-semibold text-slate-900 flex items-center gap-2.5">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        i < 3 ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {i + 1}
                      </span>
                      <div>
                        <span>{cust.name}</span>
                        <p className="text-[10px] text-slate-400 font-normal">{cust.email}</p>
                      </div>
                    </td>
                    <td className="p-3.5 text-center font-medium text-slate-600">{cust.count}</td>
                    <td className="p-3.5 text-right font-mono font-medium text-slate-700">{formatCurrency(cust.invoiced)}</td>
                    <td className="p-3.5 text-right font-mono font-bold text-emerald-700">{formatCurrency(cust.paid)}</td>
                    <td className="p-3.5 text-right font-mono text-slate-600">
                      {cust.balance > 0 ? (
                        <span className="text-amber-700 font-bold">{formatCurrency(cust.balance)}</span>
                      ) : (
                        <span className="text-slate-400">$0.00</span>
                      )}
                    </td>
                    <td className="p-3.5 text-right">
                      <span className={`px-2 py-0.5 rounded-md font-bold text-[11px] ${
                        payRate >= 90 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                      }`}>
                        {payRate}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top Selling Products Section */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text-emerald-600" />
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">Top Selling Products & SKUs</h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">Ranked by volume sold, gross sales, and unit profit contributions</p>
          </div>
          <span className="text-xs font-semibold px-3 py-1 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100">
            {topProducts.length} Revenue Generating Items
          </span>
        </div>

        {/* Product Revenue Bar Chart */}
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topProducts.slice(0, 6)} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${businessProfile.currencySymbol || '$'}${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`}
              />
              <Tooltip
                formatter={(val: any) => [formatCurrency(Number(val)), 'Gross Sales']}
                contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '12px', border: 'none' }}
              />
              <Bar dataKey="revenue" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={48} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Products Table */}
        <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="p-3.5 px-4">Rank & Product Name</th>
                <th className="p-3.5 text-center">Units Sold</th>
                <th className="p-3.5 text-right font-mono">Gross Sales</th>
                <th className="p-3.5 text-right font-mono">Est. COGS</th>
                <th className="p-3.5 text-right font-mono">Gross Margin</th>
                <th className="p-3.5 text-right">Margin %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {topProducts.map((p, i) => {
                const marginPct = p.revenue > 0 ? Math.round((p.profit / p.revenue) * 100) : 0;
                return (
                  <tr key={p.id} className="hover:bg-slate-50/50">
                    <td className="p-3.5 px-4 font-semibold text-slate-900 flex items-center gap-2.5">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        i < 3 ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {i + 1}
                      </span>
                      <span>{p.name}</span>
                    </td>
                    <td className="p-3.5 text-center font-mono font-bold text-slate-800">
                      {p.quantity} {p.unit}
                    </td>
                    <td className="p-3.5 text-right font-mono font-bold text-slate-900">{formatCurrency(p.revenue)}</td>
                    <td className="p-3.5 text-right font-mono text-slate-500">-{formatCurrency(p.cogs)}</td>
                    <td className="p-3.5 text-right font-mono font-bold text-emerald-700">{formatCurrency(p.profit)}</td>
                    <td className="p-3.5 text-right">
                      <span className={`px-2 py-0.5 rounded-md font-bold text-[11px] ${
                        marginPct >= 50 ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {marginPct}%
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
