import React, { useState } from 'react';
import {
  X,
  Printer,
  Download,
  CheckCircle2,
  Copy,
  Edit,
  Trash2,
  CreditCard,
  Building2,
  Phone,
  Mail,
  MapPin,
  FileText,
  Clock,
  Sparkles,
  Send,
  QrCode,
  Layers,
  Palette
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { InvoiceStatusBadge } from '../common/Badge';
import { InvoiceStatus, PaymentMode } from '../../types';

interface InvoiceViewModalProps {
  invoiceId: string | null;
  onClose: () => void;
  onEdit: (invoiceId: string) => void;
  onRecordPayment?: (invoiceId: string) => void;
}

export const InvoiceViewModal: React.FC<InvoiceViewModalProps> = ({
  invoiceId,
  onClose,
  onEdit,
  onRecordPayment
}) => {
  const {
    invoices,
    businessProfile,
    formatCurrency,
    markInvoiceAsPaid,
    updateInvoice,
    duplicateInvoice,
    deleteInvoice,
    showToast,
    userRole
  } = useApp();

  const [template, setTemplate] = useState<'modern-navy' | 'classic' | 'emerald' | 'minimalist'>('modern-navy');
  const [showQR, setShowQR] = useState(true);

  const invoice = invoices.find((inv) => inv.id === invoiceId);
  if (!invoice) return null;

  const handlePrint = () => {
    // Set document title temporarily to invoice number for clean PDF saving name
    const originalTitle = document.title;
    document.title = `Invoice_${invoice.invoiceNumber}_${invoice.customerName.replace(/\s+/g, '_')}`;
    window.print();
    setTimeout(() => {
      document.title = originalTitle;
    }, 1000);
  };

  const handleDuplicate = () => {
    const dup = duplicateInvoice(invoice.id);
    if (dup) onClose();
  };

  const handleDelete = () => {
    if (confirm(`Are you sure you want to delete invoice ${invoice.invoiceNumber}? This action cannot be undone.`)) {
      deleteInvoice(invoice.id);
      onClose();
    }
  };

  const handleMarkPaid = () => {
    if (onRecordPayment) {
      onRecordPayment(invoice.id);
      onClose();
    } else {
      markInvoiceAsPaid(invoice.id, 'bank_transfer');
    }
  };

  const handleMarkSent = () => {
    updateInvoice(invoice.id, { status: 'sent' });
    showToast('Invoice Sent', `Invoice ${invoice.invoiceNumber} status updated to Sent.`, 'success');
  };

  // Convert number to words helper for professional invoice
  const numberToWords = (num: number): string => {
    const a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
    const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    
    const n = Math.floor(num);
    const curr = businessProfile.currency || 'INR';
    const isINR = curr === 'INR' || businessProfile.currencySymbol === '₹';
    const mainUnit = isINR ? 'Rupees' : curr === 'USD' ? 'Dollars' : curr === 'EUR' ? 'Euros' : curr === 'GBP' ? 'Pounds' : 'Rupees';
    const subUnit = isINR ? 'Paise' : curr === 'USD' ? 'Cents' : curr === 'EUR' ? 'Cents' : curr === 'GBP' ? 'Pence' : 'Paise';

    if (n === 0) return `Zero ${mainUnit} Only`;
    
    function inWordsIndian(val: number): string {
      if (val < 20) return a[val];
      if (val < 100) return b[Math.floor(val / 10)] + (val % 10 !== 0 ? ' ' + a[val % 10] : ' ');
      if (val < 1000) return inWordsIndian(Math.floor(val / 100)) + 'Hundred ' + (val % 100 !== 0 ? 'and ' + inWordsIndian(val % 100) : '');
      if (val < 100000) return inWordsIndian(Math.floor(val / 1000)) + 'Thousand ' + (val % 1000 !== 0 ? inWordsIndian(val % 1000) : '');
      if (val < 10000000) return inWordsIndian(Math.floor(val / 100000)) + 'Lakh ' + (val % 100000 !== 0 ? inWordsIndian(val % 100000) : '');
      return inWordsIndian(Math.floor(val / 10000000)) + 'Crore ' + (val % 10000000 !== 0 ? inWordsIndian(val % 10000000) : '');
    }

    function inWordsWestern(val: number): string {
      if (val < 20) return a[val];
      if (val < 100) return b[Math.floor(val / 10)] + (val % 10 !== 0 ? ' ' + a[val % 10] : ' ');
      if (val < 1000) return inWordsWestern(Math.floor(val / 100)) + 'Hundred ' + (val % 100 !== 0 ? 'and ' + inWordsWestern(val % 100) : '');
      if (val < 1000000) return inWordsWestern(Math.floor(val / 1000)) + 'Thousand ' + (val % 1000 !== 0 ? inWordsWestern(val % 1000) : '');
      return inWordsWestern(Math.floor(val / 1000000)) + 'Million ' + (val % 1000000 !== 0 ? inWordsWestern(val % 1000000) : '');
    }

    const words = (isINR ? inWordsIndian(n) : inWordsWestern(n)).trim();
    const subVal = Math.round((num - n) * 100);
    return `${words} ${mainUnit}${subVal > 0 ? ` and ${subVal} ${subUnit}` : ''} Only`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/75 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl border border-slate-100 overflow-hidden my-4 sm:my-6 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Modal Action & Tool Bar (Hidden on Print) */}
        <div className="bg-slate-900 text-white p-4 px-6 flex flex-wrap items-center justify-between gap-3 no-print border-b border-slate-800">
          {/* Invoice Info & Status */}
          <div className="flex items-center gap-3">
            <span className="font-mono font-bold text-base text-emerald-400">{invoice.invoiceNumber}</span>
            <InvoiceStatusBadge status={invoice.status} />
          </div>

          {/* Template Style Selector */}
          <div className="flex items-center gap-2 bg-slate-800/80 px-2.5 py-1 rounded-xl border border-slate-700">
            <Palette className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[11px] text-slate-300 font-medium hidden sm:inline">Theme:</span>
            <select
              value={template}
              onChange={(e) => setTemplate(e.target.value as any)}
              className="bg-transparent text-xs text-white font-semibold focus:outline-none cursor-pointer"
            >
              <option value="modern-navy" className="bg-slate-900 text-white">Modern Navy</option>
              <option value="emerald" className="bg-slate-900 text-white">Emerald Pro</option>
              <option value="classic" className="bg-slate-900 text-white">Classic Clean</option>
              <option value="minimalist" className="bg-slate-900 text-white">Minimalist</option>
            </select>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {invoice.status === 'draft' && (
              <button
                id="modal-mark-sent-btn"
                onClick={handleMarkSent}
                className="flex items-center gap-1.5 py-1.5 px-3 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-lg text-xs transition-colors cursor-pointer"
                title="Mark Invoice as Sent"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Mark Sent</span>
              </button>
            )}

            {invoice.status !== 'paid' && (
              <button
                id="modal-mark-paid-btn"
                onClick={handleMarkPaid}
                className="flex items-center gap-1.5 py-1.5 px-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-xs transition-colors cursor-pointer shadow-xs"
                title="Record Payment"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Record Payment</span>
              </button>
            )}

            <button
              id="modal-print-invoice-btn"
              onClick={handlePrint}
              className="flex items-center gap-1.5 py-1.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
              title="Print or Save as PDF"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-400" />
              <span>Print / PDF</span>
            </button>

            <button
              id="modal-duplicate-invoice-btn"
              onClick={handleDuplicate}
              className="flex items-center gap-1.5 py-1.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold border border-slate-700 transition-colors"
              title="Duplicate Invoice"
            >
              <Copy className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Duplicate</span>
            </button>

            <button
              id="modal-edit-invoice-btn"
              onClick={() => { onEdit(invoice.id); onClose(); }}
              className="p-1.5 sm:p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              title="Edit Invoice"
            >
              <Edit className="w-4 h-4" />
            </button>

            {userRole === 'admin' && (
              <button
                id="modal-delete-invoice-btn"
                onClick={handleDelete}
                className="p-1.5 sm:p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                title="Delete Invoice"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}

            <button
              id="close-invoice-view-btn"
              onClick={onClose}
              className="p-1.5 sm:p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div 
          id="printable-invoice" 
          className={`p-6 sm:p-12 bg-white max-h-[85vh] overflow-y-auto text-slate-800 font-sans ${
            template === 'classic' ? 'font-serif' : ''
          }`}
        >
          {/* Header Banner - Styling adjusts based on template */}
          <div className={`flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-6 border-b ${
            template === 'modern-navy' 
              ? 'border-slate-900/20 bg-gradient-to-r from-slate-900 to-slate-800 text-white -mx-6 sm:-mx-12 -mt-6 sm:-mt-12 p-6 sm:p-10 mb-8 rounded-b-2xl'
              : template === 'emerald'
              ? 'border-emerald-600/20 bg-gradient-to-r from-emerald-950 to-emerald-900 text-white -mx-6 sm:-mx-12 -mt-6 sm:-mt-12 p-6 sm:p-10 mb-8 rounded-b-2xl'
              : 'border-slate-200'
          }`}>
            {/* Business Details & Logo */}
            <div className="space-y-2 max-w-md">
              <div className="flex items-center gap-3.5">
                {businessProfile.logoUrl ? (
                  <img
                    src={businessProfile.logoUrl}
                    alt={businessProfile.name}
                    className="w-14 h-14 object-contain rounded-2xl bg-white p-1 border border-slate-200 shadow-xs"
                  />
                ) : (
                  <div className={`w-13 h-13 rounded-2xl flex items-center justify-center font-black text-xl tracking-wider shadow-md ${
                    template === 'modern-navy' || template === 'emerald'
                      ? 'bg-white text-slate-900'
                      : 'bg-slate-900 text-white'
                  }`}>
                    {businessProfile.name.substring(0, 2).toUpperCase() || 'BB'}
                  </div>
                )}
                <div>
                  <h1 className={`text-xl sm:text-2xl font-extrabold tracking-tight ${
                    template === 'modern-navy' || template === 'emerald' ? 'text-white' : 'text-slate-900'
                  }`}>
                    {businessProfile.name}
                  </h1>
                  <p className={`text-xs font-medium ${
                    template === 'modern-navy' || template === 'emerald' ? 'text-slate-300' : 'text-slate-500'
                  }`}>
                    {businessProfile.ownerName}
                  </p>
                </div>
              </div>

              <div className={`text-xs space-y-0.5 pt-1.5 leading-relaxed ${
                template === 'modern-navy' || template === 'emerald' ? 'text-slate-300' : 'text-slate-600'
              }`}>
                <p>{businessProfile.address.street}</p>
                <p>{businessProfile.address.city}, {businessProfile.address.state} {businessProfile.address.postalCode}, {businessProfile.address.country}</p>
                <p className="flex items-center gap-3 pt-0.5">
                  <span>✉ {businessProfile.email}</span>
                  <span>☎ {businessProfile.phone}</span>
                </p>
                {businessProfile.gstNumber && (
                  <p className="font-mono font-semibold pt-0.5">
                    <span className="opacity-80">GSTIN/Tax ID:</span> {businessProfile.gstNumber}
                    {businessProfile.panNumber ? ` • PAN: ${businessProfile.panNumber}` : ''}
                  </p>
                )}
              </div>
            </div>

            {/* Invoice Meta details */}
            <div className={`text-left sm:text-right space-y-2 sm:self-center ${
              template === 'modern-navy' || template === 'emerald' ? 'text-white' : ''
            }`}>
              <div className={`inline-block px-3 py-1 rounded-lg text-xs font-mono font-bold uppercase tracking-widest ${
                template === 'modern-navy'
                  ? 'bg-emerald-500 text-slate-950'
                  : template === 'emerald'
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-slate-900 text-white'
              }`}>
                TAX INVOICE
              </div>

              <h2 className="text-2xl sm:text-3xl font-mono font-black tracking-tight mt-1">
                {invoice.invoiceNumber}
              </h2>

              <div className={`text-xs space-y-1 ${
                template === 'modern-navy' || template === 'emerald' ? 'text-slate-300' : 'text-slate-600'
              }`}>
                <p><span className="font-semibold opacity-80">Invoice Date:</span> {invoice.issueDate}</p>
                <p><span className="font-semibold opacity-80">Payment Due:</span> {invoice.dueDate}</p>
                {invoice.paymentDate && (
                  <p className="font-bold text-emerald-400">
                    Paid on {invoice.paymentDate} via {invoice.paymentMethod || 'Online'}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Client Details / Billed To Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-b border-slate-200">
            {/* Customer Billed To */}
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Billed To (Client Details):
              </p>
              <h3 className="text-lg font-extrabold text-slate-900">{invoice.customerName}</h3>
              <div className="text-xs text-slate-600 mt-1 space-y-0.5 leading-relaxed">
                <p className="font-medium text-slate-800">{invoice.customerEmail}</p>
                {invoice.customerPhone && <p>{invoice.customerPhone}</p>}
                {invoice.customerAddress && <p>{invoice.customerAddress}</p>}
                {invoice.customerGst && (
                  <p className="font-mono font-semibold text-slate-800 pt-1">
                    Client Tax ID / GST: {invoice.customerGst}
                  </p>
                )}
              </div>
            </div>

            {/* Quick Status / Terms Summary Box */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Payment Status:</span>
                <InvoiceStatusBadge status={invoice.status} />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Payment Terms:</span>
                <span className="font-semibold text-slate-800">{businessProfile.defaultPaymentTerms || 'Net 15 Days'}</span>
              </div>
              {invoice.amountPaid > 0 && (
                <div className="flex justify-between items-center text-emerald-700">
                  <span className="font-medium">Total Paid:</span>
                  <span className="font-mono font-bold">{formatCurrency(invoice.amountPaid)}</span>
                </div>
              )}
              <div className="flex justify-between items-center border-t border-slate-200 pt-2 font-bold text-slate-900">
                <span>Net Balance Due:</span>
                <span className={`text-base font-mono ${invoice.balanceDue > 0 ? 'text-rose-600 font-black' : 'text-emerald-600'}`}>
                  {formatCurrency(invoice.balanceDue)}
                </span>
              </div>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="py-6">
            <div className="border border-slate-200 rounded-2xl overflow-hidden">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-white font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-3 text-center w-10">#</th>
                    <th className="py-3 px-3">Item / Service Description</th>
                    <th className="py-3 px-2 text-center w-20">HSN/SAC</th>
                    <th className="py-3 px-2 text-center w-16">Qty</th>
                    <th className="py-3 px-3 text-right w-24">Unit Price</th>
                    <th className="py-3 px-2 text-center w-16">Disc %</th>
                    <th className="py-3 px-2 text-center w-16">Tax %</th>
                    <th className="py-3 px-3 text-right w-28">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {invoice.items.map((item, idx) => (
                    <tr key={item.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}>
                      <td className="py-3 px-3 text-center font-mono text-slate-400 font-medium">{idx + 1}</td>
                      <td className="py-3 px-3">
                        <p className="font-bold text-slate-900">{item.description}</p>
                      </td>
                      <td className="py-3 px-2 text-center font-mono text-slate-500">{item.hsnCode || '—'}</td>
                      <td className="py-3 px-2 text-center font-semibold text-slate-800">
                        {item.quantity} {item.unit || 'units'}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-medium text-slate-700">
                        {formatCurrency(item.unitPrice)}
                      </td>
                      <td className="py-3 px-2 text-center text-slate-500 font-mono">
                        {item.discountPercentage > 0 ? `${item.discountPercentage}%` : '—'}
                      </td>
                      <td className="py-3 px-2 text-center text-slate-500 font-mono">
                        {item.taxPercentage > 0 ? `${item.taxPercentage}%` : '0%'}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                        {formatCurrency(item.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Bottom Totals & Remittance */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-200">
            {/* Payment Remittance / Bank Details & Notes */}
            <div className="space-y-4 text-xs">
              {businessProfile.bankDetails?.bankName && (
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2 text-slate-700">
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-slate-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-emerald-600" /> Bank Wire / Remittance Details
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                    <div>
                      <span className="text-slate-500 block text-[10px]">Bank Name</span>
                      <span className="font-bold text-slate-800">{businessProfile.bankDetails.bankName}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Account Holder</span>
                      <span className="font-semibold text-slate-800">{businessProfile.bankDetails.accountHolder}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Account Number</span>
                      <span className="font-mono font-bold text-slate-900">{businessProfile.bankDetails.accountNumber}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">IFSC / Routing / SWIFT</span>
                      <span className="font-mono font-bold text-slate-900">{businessProfile.bankDetails.ifscOrRouting}</span>
                    </div>
                  </div>

                  {businessProfile.bankDetails.upiId && (
                    <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-slate-500 block">UPI / Instant Pay ID:</span>
                        <span className="font-mono font-bold text-emerald-700">{businessProfile.bankDetails.upiId}</span>
                      </div>
                      <div className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">
                        Scan & Pay
                      </div>
                    </div>
                  )}
                </div>
              )}

              {invoice.notes && (
                <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-100">
                  <p className="font-bold text-slate-900 text-[11px] mb-1">Customer Memo / Notes:</p>
                  <p className="text-slate-600 leading-relaxed whitespace-pre-line text-xs">{invoice.notes}</p>
                </div>
              )}

              {invoice.terms && (
                <div>
                  <p className="font-bold text-slate-900 text-[11px] mb-1">Terms & Conditions:</p>
                  <p className="text-slate-500 leading-relaxed whitespace-pre-line text-[11px]">{invoice.terms}</p>
                </div>
              )}
            </div>

            {/* Calculations Breakdown Card */}
            <div className="bg-slate-50/90 p-5 rounded-2xl border border-slate-200/90 space-y-2.5 text-xs self-start">
              <div className="flex justify-between text-slate-600 font-medium">
                <span>Subtotal (Taxable Value)</span>
                <span className="font-mono font-semibold text-slate-900">{formatCurrency(invoice.subtotal)}</span>
              </div>

              {invoice.discountTotal > 0 && (
                <div className="flex justify-between text-rose-600 font-medium">
                  <span>Total Discount</span>
                  <span className="font-mono font-semibold">-{formatCurrency(invoice.discountTotal)}</span>
                </div>
              )}

              <div className="flex justify-between text-slate-600 font-medium">
                <span>Estimated Tax (GST/VAT)</span>
                <span className="font-mono font-semibold text-slate-900">+{formatCurrency(invoice.taxTotal)}</span>
              </div>

              {invoice.shippingFee > 0 && (
                <div className="flex justify-between text-slate-600 font-medium">
                  <span>Shipping & Logistics Fee</span>
                  <span className="font-mono font-semibold text-slate-900">+{formatCurrency(invoice.shippingFee)}</span>
                </div>
              )}

              <div className="border-t-2 border-slate-900 pt-3 flex justify-between items-center text-sm font-bold text-slate-900">
                <span className="text-base">Grand Total</span>
                <span className="text-2xl font-mono font-black text-slate-900">
                  {formatCurrency(invoice.grandTotal)}
                </span>
              </div>

              <p className="text-[11px] text-slate-500 italic text-right border-b border-slate-200 pb-2">
                {numberToWords(invoice.grandTotal)}
              </p>

              {invoice.amountPaid > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold pt-1">
                  <span>Amount Paid / Settled</span>
                  <span className="font-mono">-{formatCurrency(invoice.amountPaid)}</span>
                </div>
              )}

              <div className="border-t border-dashed border-slate-300 pt-2 flex justify-between items-center font-bold">
                <span className="text-slate-800">Total Balance Due</span>
                <span className={`text-lg font-mono font-black ${invoice.balanceDue > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                  {formatCurrency(invoice.balanceDue)}
                </span>
              </div>
            </div>
          </div>

          {/* Footer & Signature Block */}
          <div className="mt-12 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-slate-400">
            <div className="text-center sm:text-left">
              <p className="font-bold text-slate-700">Thank you for your business!</p>
              <p className="text-[11px] text-slate-400">Computer generated invoice via BillBoss Invoicing System.</p>
            </div>

            <div className="text-center sm:text-right space-y-1">
              <div className="w-44 border-b border-slate-800 pb-8 text-center text-slate-400 italic">
                {businessProfile.name}
              </div>
              <p className="font-bold text-slate-800 text-[11px]">Authorized Signatory</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
