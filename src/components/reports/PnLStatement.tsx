import React from 'react';
import {
  TrendingUp,
  TrendingDown,
  IndianRupee,
  FileSpreadsheet,
  Building2,
  Calendar,
  Percent,
  Receipt,
  Scale
} from 'lucide-react';
import { BusinessProfile } from '../../types';

interface PnLStatementProps {
  revenue: number;
  cogs: number;
  grossProfit: number;
  expenses: number;
  netProfit: number;
  taxCollected: number;
  taxDeductibleExpenses: number;
  categoryExpenses: { category: string; amount: number }[];
  formatCurrency: (val: number) => string;
  dateFilterLabel: string;
  businessProfile: BusinessProfile;
}

export const PnLStatement: React.FC<PnLStatementProps> = ({
  revenue,
  cogs,
  grossProfit,
  expenses,
  netProfit,
  taxCollected,
  taxDeductibleExpenses,
  categoryExpenses,
  formatCurrency,
  dateFilterLabel,
  businessProfile,
}) => {
  const grossMargin = revenue > 0 ? ((grossProfit / revenue) * 100).toFixed(1) : '0';
  const netMargin = revenue > 0 ? ((netProfit / revenue) * 100).toFixed(1) : '0';
  const expenseRatio = revenue > 0 ? ((expenses / revenue) * 100).toFixed(1) : '0';

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* KPI Cards for P&L */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Revenue */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Revenue</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold font-mono text-slate-900 mt-2">{formatCurrency(revenue)}</p>
          <p className="text-[11px] text-emerald-700 font-semibold mt-1">Paid invoice receipts collected</p>
        </div>

        {/* Operating Expenses */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Expenses</span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold font-mono text-rose-600 mt-2">{formatCurrency(expenses)}</p>
          <p className="text-[11px] text-slate-400 mt-1">{expenseRatio}% of operating revenue</p>
        </div>

        {/* Net Profit */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Net Profit</span>
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${netProfit >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
              {netProfit >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            </div>
          </div>
          <p className={`text-2xl font-bold font-mono mt-2 ${netProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
            {formatCurrency(netProfit)}
          </p>
          <p className="text-[11px] font-bold text-slate-600 mt-1">{netMargin}% Net Profit Margin</p>
        </div>

        {/* Gross Margin */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Gross Business Margin</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold font-mono text-slate-900 mt-2">{formatCurrency(grossProfit)}</p>
          <p className="text-[11px] text-indigo-600 font-semibold mt-1">{grossMargin}% Gross Margin (Rev - COGS)</p>
        </div>
      </div>

      {/* Official P&L Statement Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <Scale className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">Statement of Profit and Loss</h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Cash-accounting income statement for <span className="font-semibold text-slate-700">{dateFilterLabel}</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-bold text-slate-600 bg-slate-100 border border-slate-200 px-3 py-1 rounded-xl">
              Formula: Profit = Revenue - Expenses
            </span>
          </div>
        </div>

        <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="p-3.5 px-5">Financial Account / Ledger Item</th>
                <th className="p-3.5 text-right font-mono">Amount ({businessProfile.currencySymbol || '$'})</th>
                <th className="p-3.5 text-right">% of Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {/* Revenue */}
              <tr className="bg-slate-50/60 font-bold text-slate-900">
                <td className="p-3.5 px-5 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>1. Operating Revenue (Paid Invoices)</span>
                </td>
                <td className="p-3.5 text-right font-mono text-emerald-700">{formatCurrency(revenue)}</td>
                <td className="p-3.5 text-right font-mono">100.0%</td>
              </tr>

              {/* COGS */}
              <tr className="text-slate-600">
                <td className="p-3 px-8 text-slate-500">Less: Direct Cost of Goods Sold (COGS)</td>
                <td className="p-3 text-right font-mono text-rose-600">-{formatCurrency(cogs)}</td>
                <td className="p-3 text-right font-mono">{revenue > 0 ? ((cogs / revenue) * 100).toFixed(1) : '0'}%</td>
              </tr>

              {/* Gross Margin */}
              <tr className="bg-indigo-50/40 font-bold text-indigo-950 border-t border-b border-indigo-100">
                <td className="p-3.5 px-5">2. Gross Profit</td>
                <td className="p-3.5 text-right font-mono">{formatCurrency(grossProfit)}</td>
                <td className="p-3.5 text-right font-mono">{grossMargin}%</td>
              </tr>

              {/* Operating Expenses */}
              <tr className="bg-slate-50/30 font-bold text-slate-800">
                <td className="p-3.5 px-5 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  <span>3. Total Operating Expenses</span>
                </td>
                <td className="p-3.5 text-right font-mono text-rose-600">-{formatCurrency(expenses)}</td>
                <td className="p-3.5 text-right font-mono">{expenseRatio}%</td>
              </tr>

              {/* Expense Category Line Items */}
              {categoryExpenses.map((cat) => {
                const catPct = revenue > 0 ? ((cat.amount / revenue) * 100).toFixed(1) : '0';
                return (
                  <tr key={cat.category} className="text-slate-600 hover:bg-slate-50/50">
                    <td className="p-2.5 px-10 text-slate-500 flex items-center gap-2">
                      <span className="text-slate-300">•</span>
                      <span>{cat.category}</span>
                    </td>
                    <td className="p-2.5 text-right font-mono text-slate-700">-{formatCurrency(cat.amount)}</td>
                    <td className="p-2.5 text-right font-mono text-slate-400">{catPct}%</td>
                  </tr>
                );
              })}

              {/* Tax Reference Notes */}
              <tr className="bg-slate-50/20 text-slate-500 italic">
                <td className="p-2.5 px-10">Tax Summary: Collected ({formatCurrency(taxCollected)}) | Deductible Expenses Pool</td>
                <td className="p-2.5 text-right font-mono">{formatCurrency(taxDeductibleExpenses)}</td>
                <td className="p-2.5 text-right font-mono">—</td>
              </tr>

              {/* Net Profit Row */}
              <tr className="bg-slate-900 text-white font-bold text-sm">
                <td className="p-4 px-5 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  <span>NET OPERATING PROFIT (Revenue - Expenses)</span>
                </td>
                <td className={`p-4 text-right font-mono text-base ${netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {formatCurrency(netProfit)}
                </td>
                <td className="p-4 text-right font-mono text-slate-300 text-sm">{netMargin}%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
