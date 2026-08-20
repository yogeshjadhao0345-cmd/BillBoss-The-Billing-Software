import React, { useState, useEffect } from 'react';
import { X, Receipt, DollarSign, Calendar, Tag, Building, ShieldCheck, CreditCard, FileText } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Expense, ExpenseCategory, PaymentMode } from '../../types';

interface ExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingExpenseId?: string | null;
}

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Rent',
  'Salary',
  'Electricity',
  'Internet',
  'Transportation',
  'Marketing',
  'Office Supplies',
  'Other'
];

export const ExpenseModal: React.FC<ExpenseModalProps> = ({
  isOpen,
  onClose,
  editingExpenseId,
}) => {
  const { expenses, addExpense, updateExpense, businessProfile, showToast } = useApp();

  const editingExpense = editingExpenseId
    ? expenses.find((e) => e.id === editingExpenseId)
    : null;

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Rent');
  const [amount, setAmount] = useState<string>('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('bank_transfer');
  const [vendor, setVendor] = useState('');
  const [taxDeductible, setTaxDeductible] = useState<boolean>(true);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (editingExpense) {
      setTitle(editingExpense.title);
      setCategory(
        EXPENSE_CATEGORIES.includes(editingExpense.category as ExpenseCategory)
          ? (editingExpense.category as ExpenseCategory)
          : 'Other'
      );
      setAmount(editingExpense.amount.toString());
      setDate(editingExpense.date);
      setPaymentMode(editingExpense.paymentMode);
      setVendor(editingExpense.vendor || '');
      setTaxDeductible(editingExpense.taxDeductible ?? true);
      setNotes(editingExpense.notes || '');
    } else {
      setTitle('');
      setCategory('Rent');
      setAmount('');
      setDate(new Date().toISOString().split('T')[0]);
      setPaymentMode('bank_transfer');
      setVendor('');
      setTaxDeductible(true);
      setNotes('');
    }
  }, [editingExpense, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const numericAmount = parseFloat(amount);
    if (!title.trim() || isNaN(numericAmount) || numericAmount <= 0) {
      showToast('Validation Error', 'Please enter a valid expense title and an amount greater than 0.', 'error');
      return;
    }

    const payload = {
      title: title.trim(),
      category,
      amount: numericAmount,
      date,
      paymentMode,
      vendor: vendor.trim() || 'Vendor / Merchant',
      taxDeductible,
      notes: notes.trim(),
    };

    if (editingExpense) {
      updateExpense(editingExpense.id, payload);
    } else {
      addExpense(payload);
    }

    onClose();
  };

  const currencySymbol = businessProfile?.currencySymbol || '₹';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto no-print">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-slate-900 text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center font-bold">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight">
                {editingExpense ? 'Edit Expense' : 'Add New Expense'}
              </h2>
              <p className="text-xs text-slate-400">Track company operational expenditures, bills & overhead</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-4 text-xs">
          {/* Title */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">Expense Title / Description *</label>
            <input
              id="expense-title-input"
              type="text"
              required
              placeholder="e.g. August Commercial Office Lease"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:bg-white focus:outline-none focus:border-slate-800"
            />
          </div>

          {/* Category & Vendor */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Category *</label>
              <select
                id="expense-category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:bg-white focus:outline-none"
              >
                <option value="Rent">Rent</option>
                <option value="Salary">Salary</option>
                <option value="Electricity">Electricity</option>
                <option value="Internet">Internet</option>
                <option value="Transportation">Transportation</option>
                <option value="Marketing">Marketing</option>
                <option value="Office Supplies">Office Supplies</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Vendor / Payee</label>
              <input
                id="expense-vendor-input"
                type="text"
                placeholder="e.g. Realty Group / Utility Co."
                value={vendor}
                onChange={(e) => setVendor(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:border-slate-800"
              />
            </div>
          </div>

          {/* Amount & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Amount ({currencySymbol}) *</label>
              <div className="relative">
                <span className="absolute left-3.5 top-2.5 text-slate-400 font-bold font-mono text-sm">{currencySymbol}</span>
                <input
                  id="expense-amount-input"
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full pl-8 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Expense Date *</label>
              <input
                id="expense-date-input"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:border-slate-800"
              />
            </div>
          </div>

          {/* Payment Method & Tax Deductible */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Payment Method</label>
              <select
                id="expense-payment-method-select"
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:bg-white focus:outline-none"
              >
                <option value="bank_transfer">Bank Transfer</option>
                <option value="credit_card">Credit Card</option>
                <option value="debit_card">Debit Card</option>
                <option value="cash">Cash</option>
                <option value="upi">UPI</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="flex items-center gap-2 pt-6">
              <input
                type="checkbox"
                id="expense-tax-deductible"
                checked={taxDeductible}
                onChange={(e) => setTaxDeductible(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 cursor-pointer"
              />
              <label htmlFor="expense-tax-deductible" className="font-semibold text-slate-700 cursor-pointer select-none">
                Tax-Deductible Expense
              </label>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">Notes / Invoice Ref (Optional)</label>
            <textarea
              id="expense-notes-input"
              rows={2}
              placeholder="e.g. Receipt #99281, approval reference or notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:border-slate-800"
            />
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-4 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              id="save-expense-btn"
              type="submit"
              className="py-2.5 px-6 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold shadow-md hover:shadow-lg transition-all cursor-pointer"
            >
              {editingExpense ? 'Save Changes' : 'Record Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
