import React, { useState, useEffect } from 'react';
import {
  X,
  CreditCard,
  DollarSign,
  Calendar,
  FileText,
  CheckCircle2,
  User,
  AlertCircle,
  Hash,
  MessageSquare,
  Building2,
  ArrowRight
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PaymentMode } from '../../types';

interface RecordPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  prefillInvoiceId?: string | null;
  prefillCustomerId?: string | null;
}

export const RecordPaymentModal: React.FC<RecordPaymentModalProps> = ({
  isOpen,
  onClose,
  prefillInvoiceId,
  prefillCustomerId,
}) => {
  const { invoices, customers, addPayment, formatCurrency, showToast, businessProfile } = useApp();

  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState('');
  const [amount, setAmount] = useState<number | string>('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('bank_transfer');
  const [transactionReference, setTransactionReference] = useState('');
  const [notes, setNotes] = useState('');

  // When prefilled or opened
  useEffect(() => {
    if (!isOpen) return;

    if (prefillInvoiceId) {
      const inv = invoices.find((i) => i.id === prefillInvoiceId);
      if (inv) {
        setSelectedInvoiceId(inv.id);
        setSelectedCustomerId(inv.customerId);
        setAmount(inv.balanceDue > 0 ? inv.balanceDue : inv.grandTotal);
        setNotes(`Payment for invoice ${inv.invoiceNumber}`);
        setTransactionReference(`TXN-${Math.floor(100000 + Math.random() * 900000)}`);
      }
    } else if (prefillCustomerId) {
      setSelectedCustomerId(prefillCustomerId);
      const custInvoices = invoices.filter((i) => i.customerId === prefillCustomerId && i.status !== 'paid');
      if (custInvoices.length > 0) {
        const primaryInv = custInvoices[0];
        setSelectedInvoiceId(primaryInv.id);
        setAmount(primaryInv.balanceDue > 0 ? primaryInv.balanceDue : primaryInv.grandTotal);
        setNotes(`Payment for invoice ${primaryInv.invoiceNumber}`);
        setTransactionReference(`TXN-${Math.floor(100000 + Math.random() * 900000)}`);
      } else {
        setSelectedInvoiceId('');
        const cust = customers.find((c) => c.id === prefillCustomerId);
        if (cust && cust.outstandingBalance > 0) {
          setAmount(cust.outstandingBalance);
          setNotes(`Account balance settlement for ${cust.name}`);
        } else {
          setAmount('');
          setNotes('');
        }
        setTransactionReference(`TXN-${Math.floor(100000 + Math.random() * 900000)}`);
      }
    } else {
      setSelectedCustomerId('');
      setSelectedInvoiceId('');
      setAmount('');
      setPaymentDate(new Date().toISOString().split('T')[0]);
      setPaymentMode('bank_transfer');
      setTransactionReference(`TXN-${Math.floor(100000 + Math.random() * 900000)}`);
      setNotes('');
    }
  }, [prefillInvoiceId, prefillCustomerId, isOpen, invoices, customers]);

  if (!isOpen) return null;

  // Invoices filtered for selected customer
  const availableInvoices = selectedCustomerId
    ? invoices.filter((i) => i.customerId === selectedCustomerId && i.status !== 'paid')
    : invoices.filter((i) => i.status !== 'paid');

  const selectedInvoice = invoices.find((i) => i.id === selectedInvoiceId);
  const selectedCustomer = customers.find(
    (c) => c.id === (selectedInvoice ? selectedInvoice.customerId : selectedCustomerId)
  );

  const numAmount = typeof amount === 'number' ? amount : parseFloat(amount) || 0;

  const handleCustomerChange = (cId: string) => {
    setSelectedCustomerId(cId);
    setSelectedInvoiceId('');
    const cust = customers.find((c) => c.id === cId);
    const custInvoices = invoices.filter((i) => i.customerId === cId && i.status !== 'paid');

    if (custInvoices.length > 0) {
      const first = custInvoices[0];
      setSelectedInvoiceId(first.id);
      setAmount(first.balanceDue > 0 ? first.balanceDue : first.grandTotal);
      setNotes(`Payment for invoice ${first.invoiceNumber}`);
    } else if (cust && cust.outstandingBalance > 0) {
      setAmount(cust.outstandingBalance);
      setNotes(`Account settlement for ${cust.name}`);
    } else {
      setAmount('');
      setNotes('');
    }
  };

  const handleInvoiceChange = (invId: string) => {
    setSelectedInvoiceId(invId);
    if (!invId) return;

    const inv = invoices.find((i) => i.id === invId);
    if (inv) {
      setSelectedCustomerId(inv.customerId);
      setAmount(inv.balanceDue > 0 ? inv.balanceDue : inv.grandTotal);
      setNotes(`Payment for invoice ${inv.invoiceNumber}`);
    }
  };

  const setPresetAmount = (percentage: number) => {
    if (selectedInvoice) {
      const target = selectedInvoice.balanceDue > 0 ? selectedInvoice.balanceDue : selectedInvoice.grandTotal;
      setAmount(Number((target * percentage).toFixed(2)));
    } else if (selectedCustomer && selectedCustomer.outstandingBalance > 0) {
      setAmount(Number((selectedCustomer.outstandingBalance * percentage).toFixed(2)));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (numAmount <= 0) {
      showToast('Validation Error', 'Payment amount must be greater than 0.', 'error');
      return;
    }

    if (!selectedCustomerId && !selectedInvoice) {
      showToast('Validation Error', 'Please select a customer or link an invoice.', 'error');
      return;
    }

    const receiptNumber = `RCP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    addPayment({
      receiptNumber,
      invoiceId: selectedInvoice ? selectedInvoice.id : '',
      invoiceNumber: selectedInvoice ? selectedInvoice.invoiceNumber : 'DIRECT-PAYMENT',
      customerId: selectedCustomer ? selectedCustomer.id : 'cust_direct',
      customerName: selectedCustomer ? selectedCustomer.name : 'Direct Customer',
      amount: numAmount,
      paymentDate,
      paymentMode,
      transactionReference: transactionReference.trim() || `TXN-${Date.now()}`,
      notes: notes.trim(),
      status: 'completed',
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto no-print">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-slate-900 text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight">Record Customer Payment</h2>
              <p className="text-xs text-slate-400">Log incoming funds, issue receipt & adjust client balance</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-4 text-xs">
          {/* Customer Selection */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Customer Account *
            </label>
            <select
              id="payment-customer-select"
              required
              value={selectedCustomerId}
              onChange={(e) => handleCustomerChange(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-800"
            >
              <option value="">-- Choose Customer --</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} {c.companyName ? `(${c.companyName})` : ''} — Due: {formatCurrency(c.outstandingBalance)}
                </option>
              ))}
            </select>
          </div>

          {/* Invoice Selection */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-bold text-slate-700">Link to Invoice (Optional)</label>
              {selectedInvoice && (
                <span className="text-[11px] font-mono text-emerald-700 font-bold">
                  Balance Due: {formatCurrency(selectedInvoice.balanceDue)}
                </span>
              )}
            </div>
            <select
              id="payment-invoice-select"
              value={selectedInvoiceId}
              onChange={(e) => handleInvoiceChange(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-800"
            >
              <option value="">-- Direct Account Payment / No Specific Invoice --</option>
              {availableInvoices.map((inv) => (
                <option key={inv.id} value={inv.id}>
                  {inv.invoiceNumber} — {inv.customerName} (Total: {formatCurrency(inv.grandTotal)}, Due: {formatCurrency(inv.balanceDue)})
                </option>
              ))}
            </select>
          </div>

          {/* Amount & Quick Fill */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-bold text-slate-700">Amount Received *</label>
              {(selectedInvoice || (selectedCustomer && selectedCustomer.outstandingBalance > 0)) && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPresetAmount(1)}
                    className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md hover:bg-emerald-100 transition-colors"
                  >
                    Full Balance
                  </button>
                  <button
                    type="button"
                    onClick={() => setPresetAmount(0.5)}
                    className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md hover:bg-slate-200 transition-colors"
                  >
                    50%
                  </button>
                </div>
              )}
            </div>

            <div className="relative">
              <span className="absolute left-3.5 top-2.5 font-mono font-bold text-slate-400 text-sm">
                {businessProfile.currencySymbol}
              </span>
              <input
                id="payment-amount-input"
                type="number"
                step="0.01"
                min="0.01"
                required
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-8 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-800"
              />
            </div>
          </div>

          {/* Date & Payment Method */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Payment Date *</label>
              <input
                id="payment-date-input"
                type="date"
                required
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:bg-white focus:outline-none focus:border-slate-800"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Payment Method *</label>
              <select
                id="payment-mode-select"
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-800"
              >
                <option value="cash">Cash</option>
                <option value="upi">UPI (GPay / PhonePe / QR)</option>
                <option value="bank_transfer">Bank Transfer (Wire / NEFT / IMPS)</option>
                <option value="credit_card">Credit Card</option>
                <option value="debit_card">Debit Card</option>
                <option value="cheque">Bank Cheque</option>
                <option value="stripe">Stripe Online</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          {/* Reference Number */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Reference Number / UTR / Cheque / Auth Code
            </label>
            <input
              id="payment-ref-input"
              type="text"
              placeholder="e.g. UPI/1234567890 or CHEQUE#9841"
              value={transactionReference}
              onChange={(e) => setTransactionReference(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:bg-white focus:outline-none focus:border-slate-800"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block font-bold text-slate-700 mb-1">Payment Notes / Memo</label>
            <textarea
              id="payment-notes-input"
              rows={2}
              placeholder="e.g. Received via customer online portal, balance settled in full."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:border-slate-800"
            />
          </div>

          {/* Live Impact Preview */}
          {numAmount > 0 && selectedCustomer && (
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1.5 text-[11px]">
              <div className="flex items-center justify-between text-slate-500">
                <span>Customer Current Balance:</span>
                <span className="font-mono font-bold text-slate-700">
                  {formatCurrency(selectedCustomer.outstandingBalance)}
                </span>
              </div>
              <div className="flex items-center justify-between text-emerald-700 font-semibold">
                <span>New Balance After Payment:</span>
                <span className="font-mono font-bold">
                  {formatCurrency(Math.max(0, selectedCustomer.outstandingBalance - numAmount))}
                </span>
              </div>
              {selectedInvoice && (
                <div className="flex items-center justify-between text-indigo-700 font-semibold pt-1 border-t border-slate-200">
                  <span>Invoice {selectedInvoice.invoiceNumber} Remaining Due:</span>
                  <span className="font-mono font-bold">
                    {formatCurrency(Math.max(0, selectedInvoice.balanceDue - numAmount))}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-4 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="confirm-payment-btn"
              type="submit"
              className="py-2.5 px-6 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-md hover:shadow-lg transition-all cursor-pointer"
            >
              Record Payment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
