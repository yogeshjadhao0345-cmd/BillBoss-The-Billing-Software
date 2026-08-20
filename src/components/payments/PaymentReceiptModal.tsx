import React, { useRef } from 'react';
import {
  X,
  Printer,
  Download,
  Copy,
  CheckCircle2,
  Receipt,
  Building2,
  Calendar,
  CreditCard,
  User,
  FileText,
  DollarSign,
  ArrowDownLeft,
  Share2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PaymentRecord } from '../../types';
import { PaymentModeBadge } from '../common/Badge';

interface PaymentReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  payment: PaymentRecord | null;
  onViewInvoice?: (invoiceId: string) => void;
}

export const PaymentReceiptModal: React.FC<PaymentReceiptModalProps> = ({
  isOpen,
  onClose,
  payment,
  onViewInvoice,
}) => {
  const { businessProfile, formatCurrency, showToast, invoices } = useApp();
  const receiptRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !payment) return null;

  const linkedInvoice = invoices.find((i) => i.id === payment.invoiceId || i.invoiceNumber === payment.invoiceNumber);

  const handlePrint = () => {
    window.print();
  };

  const handleCopy = () => {
    const text = `PAYMENT RECEIPT: ${payment.receiptNumber}\nDate: ${payment.paymentDate}\nCustomer: ${payment.customerName}\nAmount: ${formatCurrency(payment.amount)}\nMethod: ${payment.paymentMode.toUpperCase()}\nRef: ${payment.transactionReference || 'N/A'}\nInvoice: ${payment.invoiceNumber}`;
    navigator.clipboard.writeText(text);
    showToast('Receipt Copied', 'Receipt details copied to clipboard.', 'info');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs overflow-y-auto print:p-0 print:bg-white">
      <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-100 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150 print:shadow-none print:border-none print:m-0 print:max-w-none">
        {/* Modal Top Bar (hidden during browser print) */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between no-print">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">Official Payment Receipt</h2>
              <p className="text-xs text-slate-400 font-mono">{payment.receiptNumber}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              title="Copy receipt details"
            >
              <Copy className="w-4 h-4" />
            </button>
            <button
              onClick={handlePrint}
              className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              title="Print Receipt Voucher"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Receipt Voucher Body */}
        <div ref={receiptRef} className="p-6 sm:p-8 space-y-6">
          {/* Header with Business & Receipt Meta */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-6 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-black text-sm">
                  {businessProfile.name.charAt(0)}
                </div>
                <h3 className="font-extrabold text-slate-900 text-lg tracking-tight">
                  {businessProfile.name}
                </h3>
              </div>
              <p className="text-xs text-slate-500">
                {typeof businessProfile.address === 'string'
                  ? businessProfile.address
                  : `${businessProfile.address?.street || ''}, ${businessProfile.address?.city || ''}, ${businessProfile.address?.state || ''} ${businessProfile.address?.postalCode || ''}`}
              </p>
              <p className="text-xs text-slate-500">
                {businessProfile.email} {businessProfile.phone ? `• ${businessProfile.phone}` : ''}
              </p>
              {businessProfile.gstNumber && (
                <p className="text-[11px] font-mono text-slate-400 mt-0.5">Tax/GST: {businessProfile.gstNumber}</p>
              )}
            </div>

            <div className="text-left sm:text-right">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 mb-2">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Payment Received
              </span>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Receipt Number</p>
              <p className="text-base font-mono font-extrabold text-slate-900">{payment.receiptNumber}</p>
              <p className="text-xs text-slate-500 mt-0.5">Date: {payment.paymentDate}</p>
            </div>
          </div>

          {/* Amount Callout Banner */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-slate-300 uppercase tracking-wider">Total Amount Received</p>
              <p className="text-3xl sm:text-4xl font-mono font-black text-emerald-400 tracking-tight mt-1">
                {formatCurrency(payment.amount)}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">Paid via {payment.paymentMode.replace('_', ' ').toUpperCase()}</p>
            </div>
            <div className="bg-white/10 px-3.5 py-2 rounded-xl text-right backdrop-blur-xs">
              <span className="text-[11px] text-slate-300 block">Status</span>
              <span className="text-xs font-bold text-emerald-300 capitalize">Settlement Completed</span>
            </div>
          </div>

          {/* Key Payment Meta Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-slate-400" />
                Received From (Customer)
              </span>
              <p className="font-bold text-slate-900 text-sm">{payment.customerName}</p>
              <p className="text-slate-500 font-mono text-[11px]">Client ID: {payment.customerId}</p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-slate-400" />
                Invoice Reference
              </span>
              <div className="flex items-center justify-between">
                <p className="font-mono font-bold text-indigo-600 text-sm">{payment.invoiceNumber || 'Direct Payment'}</p>
                {linkedInvoice && onViewInvoice && (
                  <button
                    onClick={() => {
                      onClose();
                      onViewInvoice(linkedInvoice.id);
                    }}
                    className="text-[11px] font-semibold text-indigo-600 hover:underline no-print"
                  >
                    View Invoice →
                  </button>
                )}
              </div>
              {linkedInvoice && (
                <p className="text-slate-500 text-[11px]">
                  Invoice Total: {formatCurrency(linkedInvoice.grandTotal)} • Remaining Due: {formatCurrency(linkedInvoice.balanceDue)}
                </p>
              )}
            </div>
          </div>

          {/* Payment Method & Transaction Breakdown */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs">
            <div className="bg-slate-50 px-4 py-2.5 font-bold text-slate-700 border-b border-slate-200 flex items-center justify-between">
              <span>Transaction Specifics</span>
              <PaymentModeBadge mode={payment.paymentMode} />
            </div>

            <div className="p-4 space-y-2.5 divide-y divide-slate-100">
              <div className="flex items-center justify-between pt-1">
                <span className="text-slate-500 font-medium">Payment Mode</span>
                <span className="font-bold text-slate-800 capitalize">{payment.paymentMode.replace('_', ' ')}</span>
              </div>

              <div className="flex items-center justify-between pt-2.5">
                <span className="text-slate-500 font-medium">Transaction / Reference ID</span>
                <span className="font-mono font-bold text-slate-800">{payment.transactionReference || 'N/A'}</span>
              </div>

              <div className="flex items-center justify-between pt-2.5">
                <span className="text-slate-500 font-medium">Payment Timestamp</span>
                <span className="font-medium text-slate-700">{payment.paymentDate}</span>
              </div>

              {payment.notes && (
                <div className="pt-2.5">
                  <span className="text-slate-500 font-medium block mb-1">Notes & Memo</span>
                  <p className="text-slate-700 font-medium bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    {payment.notes}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Footer Voucher Stamp */}
          <div className="pt-4 border-t border-slate-200 text-center space-y-1">
            <p className="text-[11px] text-slate-400">
              This is a computer-generated electronic receipt issued by {businessProfile.name}.
            </p>
            <p className="text-[10px] text-slate-400 font-mono">
              Generated on {new Date().toLocaleString()}
            </p>
          </div>
        </div>

        {/* Modal Action Buttons Footer */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex items-center justify-between no-print">
          <button
            onClick={onClose}
            className="py-2 px-4 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-100 cursor-pointer"
          >
            Close
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 py-2 px-3.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold shadow-2xs transition-all cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-slate-500" />
              <span>Copy Text</span>
            </button>

            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 py-2 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-400" />
              <span>Print Receipt</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
