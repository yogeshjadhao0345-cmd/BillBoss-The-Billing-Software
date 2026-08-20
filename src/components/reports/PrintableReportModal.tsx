import React from 'react';
import {
  Printer,
  X,
  Building2,
  FileText,
  Calendar,
  DollarSign,
  TrendingUp,
  Download,
  Scale
} from 'lucide-react';
import { BusinessProfile, Invoice, Expense, Customer, Product } from '../../types';

interface PrintableReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  businessProfile: BusinessProfile;
  dateFilterLabel: string;
  startDate?: string;
  endDate?: string;
  revenue: number;
  cogs: number;
  grossProfit: number;
  expenses: number;
  netProfit: number;
  taxCollected: number;
  taxDeductibleExpenses: number;
  categoryExpenses: { category: string; amount: number }[];
  invoicesCount: number;
  paidInvoicesCount: number;
  topCustomers: { name: string; paid: number; count: number }[];
  topProducts: { name: string; quantity: number; revenue: number; unit: string }[];
  formatCurrency: (val: number) => string;
}

export const PrintableReportModal: React.FC<PrintableReportModalProps> = ({
  isOpen,
  onClose,
  businessProfile,
  dateFilterLabel,
  revenue,
  cogs,
  grossProfit,
  expenses,
  netProfit,
  taxCollected,
  taxDeductibleExpenses,
  categoryExpenses,
  invoicesCount,
  paidInvoicesCount,
  topCustomers,
  topProducts,
  formatCurrency,
}) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const grossMargin = revenue > 0 ? ((grossProfit / revenue) * 100).toFixed(1) : '0';
  const netMargin = revenue > 0 ? ((netProfit / revenue) * 100).toFixed(1) : '0';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8 flex flex-col max-h-[90vh]">
        {/* Modal Controls Header (Hidden in Print) */}
        <div className="p-4 px-6 bg-slate-900 text-white flex items-center justify-between no-print shrink-0">
          <div className="flex items-center gap-2">
            <Printer className="w-4 h-4 text-emerald-400" />
            <span className="text-sm font-bold tracking-tight">Executive Business Performance & P&L Report (PDF)</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              id="print-report-modal-btn"
              onClick={handlePrint}
              className="flex items-center gap-1.5 py-1.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save as PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Content Area */}
        <div id="printable-report-body" className="p-8 sm:p-12 overflow-y-auto space-y-8 bg-white text-slate-900">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-6 border-b-2 border-slate-900">
            <div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-black text-lg">
                  BB
                </div>
                <div>
                  <h1 className="text-2xl font-black text-slate-900 tracking-tight">{businessProfile.name || 'Apex Digital'}</h1>
                  <p className="text-xs text-slate-500">{businessProfile.email} | {businessProfile.phone}</p>
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-2">
                {businessProfile.address.street}, {businessProfile.address.city}, {businessProfile.address.state} - {businessProfile.address.postalCode}
              </p>
              {businessProfile.gstNumber && (
                <p className="text-xs font-mono font-bold text-slate-700 mt-0.5">GST/Tax ID: {businessProfile.gstNumber}</p>
              )}
            </div>

            <div className="text-left sm:text-right space-y-1">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 bg-slate-900 text-white rounded-lg">
                Financial Statement
              </span>
              <p className="text-sm font-bold text-slate-900 mt-2">Statement Period: {dateFilterLabel}</p>
              <p className="text-xs text-slate-500">Generated: {new Date().toLocaleDateString('en-US', { dateStyle: 'medium' })}</p>
              <p className="text-[11px] text-slate-400 font-mono">Cash-Accounting Basis</p>
            </div>
          </div>

          {/* Key Executive KPI Scorecard */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Executive Summary</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-[10px] uppercase font-bold text-slate-400">Total Revenue</p>
                <p className="text-lg font-bold font-mono text-slate-900 mt-0.5">{formatCurrency(revenue)}</p>
                <p className="text-[10px] text-emerald-600 font-semibold">{paidInvoicesCount} paid bills</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-[10px] uppercase font-bold text-slate-400">Total Expenses</p>
                <p className="text-lg font-bold font-mono text-rose-600 mt-0.5">{formatCurrency(expenses)}</p>
                <p className="text-[10px] text-slate-400">Operating Outflows</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-[10px] uppercase font-bold text-slate-400">Net Profit</p>
                <p className={`text-lg font-bold font-mono mt-0.5 ${netProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {formatCurrency(netProfit)}
                </p>
                <p className="text-[10px] font-bold text-slate-600">{netMargin}% Net Margin</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-[10px] uppercase font-bold text-slate-400">Gross Margin</p>
                <p className="text-lg font-bold font-mono text-slate-900 mt-0.5">{formatCurrency(grossProfit)}</p>
                <p className="text-[10px] font-bold text-indigo-600">{grossMargin}% (Rev - COGS)</p>
              </div>
            </div>
          </div>

          {/* Statement of Profit & Loss Table */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Statement of Profit and Loss</h3>
            <div className="border border-slate-300 rounded-xl overflow-hidden text-xs">
              <table className="w-full text-left">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300">
                  <tr>
                    <th className="p-2.5 px-4">Line Item Account</th>
                    <th className="p-2.5 text-right font-mono">Amount ({businessProfile.currencySymbol || '$'})</th>
                    <th className="p-2.5 text-right">% of Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr className="font-bold bg-slate-50">
                    <td className="p-2.5 px-4">1. Total Realized Revenue (Paid Invoices)</td>
                    <td className="p-2.5 text-right font-mono text-emerald-700">{formatCurrency(revenue)}</td>
                    <td className="p-2.5 text-right font-mono">100.0%</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 px-8 text-slate-600">Less: Cost of Goods Sold (COGS)</td>
                    <td className="p-2.5 text-right font-mono text-rose-600">-{formatCurrency(cogs)}</td>
                    <td className="p-2.5 text-right font-mono">{revenue > 0 ? ((cogs / revenue) * 100).toFixed(1) : 0}%</td>
                  </tr>
                  <tr className="font-bold bg-indigo-50/50">
                    <td className="p-2.5 px-4">Gross Operating Margin</td>
                    <td className="p-2.5 text-right font-mono">{formatCurrency(grossProfit)}</td>
                    <td className="p-2.5 text-right font-mono">{grossMargin}%</td>
                  </tr>
                  <tr className="font-bold bg-slate-50">
                    <td className="p-2.5 px-4">2. Total Operating Expenses</td>
                    <td className="p-2.5 text-right font-mono text-rose-600">-{formatCurrency(expenses)}</td>
                    <td className="p-2.5 text-right font-mono">{revenue > 0 ? ((expenses / revenue) * 100).toFixed(1) : 0}%</td>
                  </tr>
                  {categoryExpenses.map((c) => (
                    <tr key={c.category} className="text-slate-600">
                      <td className="p-2 px-8 text-slate-500">• {c.category}</td>
                      <td className="p-2 text-right font-mono">-{formatCurrency(c.amount)}</td>
                      <td className="p-2 text-right font-mono">{revenue > 0 ? ((c.amount / revenue) * 100).toFixed(1) : 0}%</td>
                    </tr>
                  ))}
                  <tr className="font-black bg-slate-900 text-white text-sm">
                    <td className="p-3 px-4">NET OPERATING PROFIT (Revenue - Expenses)</td>
                    <td className="p-3 text-right font-mono text-emerald-400">{formatCurrency(netProfit)}</td>
                    <td className="p-3 text-right font-mono text-slate-300">{netMargin}%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Top Customers & Top Products Columns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Top Customers */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Top Revenue Clients</h4>
              <div className="border border-slate-200 rounded-xl overflow-hidden text-[11px]">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                    <tr>
                      <th className="p-2 px-3">Client</th>
                      <th className="p-2 text-center">Orders</th>
                      <th className="p-2 text-right font-mono">Paid</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {topCustomers.slice(0, 5).map((c, idx) => (
                      <tr key={c.name}>
                        <td className="p-2 px-3 font-semibold text-slate-800">{idx + 1}. {c.name}</td>
                        <td className="p-2 text-center text-slate-500">{c.count}</td>
                        <td className="p-2 text-right font-mono font-bold text-emerald-700">{formatCurrency(c.paid)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Top Products */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Top Selling Products</h4>
              <div className="border border-slate-200 rounded-xl overflow-hidden text-[11px]">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                    <tr>
                      <th className="p-2 px-3">Product</th>
                      <th className="p-2 text-center">Qty</th>
                      <th className="p-2 text-right font-mono">Sales</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {topProducts.slice(0, 5).map((p, idx) => (
                      <tr key={p.name}>
                        <td className="p-2 px-3 font-semibold text-slate-800 truncate max-w-[120px]">{idx + 1}. {p.name}</td>
                        <td className="p-2 text-center text-slate-500">{p.quantity} {p.unit}</td>
                        <td className="p-2 text-right font-mono font-bold text-slate-900">{formatCurrency(p.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Verification & Sign-off footer */}
          <div className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-slate-400">
            <div>
              <p className="font-semibold text-slate-600">BillBoss Financial Intelligence Engine</p>
              <p className="text-[10px]">Cloud Firestore Real-Time Synchronized Record</p>
            </div>
            <div className="text-right border-t border-slate-300 pt-2 sm:border-0 sm:pt-0">
              <div className="w-44 border-b border-slate-400 mb-1" />
              <p className="text-[11px] font-semibold text-slate-600">Authorized Officer Signature</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
