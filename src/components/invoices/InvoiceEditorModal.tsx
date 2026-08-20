import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Trash2,
  Calendar,
  FileText,
  User,
  Percent,
  DollarSign,
  Building2,
  Sparkles,
  Package,
  AlertCircle,
  Copy,
  UserPlus
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Invoice, InvoiceItem, InvoiceStatus } from '../../types';

interface InvoiceEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingInvoiceId?: string | null;
  prefillCustomerId?: string | null;
}

export const InvoiceEditorModal: React.FC<InvoiceEditorModalProps> = ({
  isOpen,
  onClose,
  editingInvoiceId,
  prefillCustomerId,
}) => {
  const {
    invoices,
    customers,
    products,
    businessProfile,
    addInvoice,
    updateInvoice,
    addCustomer,
    formatCurrency,
    showToast
  } = useApp();

  const editingInvoice = editingInvoiceId
    ? invoices.find((inv) => inv.id === editingInvoiceId)
    : null;

  // Form State
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerGst, setCustomerGst] = useState('');
  
  const [issueDate, setIssueDate] = useState('');
  const [paymentTerms, setPaymentTerms] = useState<string>('net15');
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState<InvoiceStatus>('pending');
  const [shippingFee, setShippingFee] = useState<number>(0);
  const [notes, setNotes] = useState('');
  const [terms, setTerms] = useState('');

  // Line items
  const [items, setItems] = useState<InvoiceItem[]>([]);

  // Quick new customer modal state
  const [showQuickCustomer, setShowQuickCustomer] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustEmail, setNewCustEmail] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustAddress, setNewCustAddress] = useState('');
  const [newCustGst, setNewCustGst] = useState('');

  // Handle payment terms change to calculate due date automatically
  const handlePaymentTermsChange = (termKey: string, baseDate = issueDate) => {
    setPaymentTerms(termKey);
    const start = baseDate ? new Date(baseDate) : new Date();
    let daysToAdd = 15;
    if (termKey === 'due_on_receipt') daysToAdd = 0;
    else if (termKey === 'net7') daysToAdd = 7;
    else if (termKey === 'net15') daysToAdd = 15;
    else if (termKey === 'net30') daysToAdd = 30;
    else if (termKey === 'net45') daysToAdd = 45;
    else if (termKey === 'net60') daysToAdd = 60;
    else if (termKey === 'custom') return; // keep current due date

    const targetDate = new Date(start.getTime() + daysToAdd * 86400000);
    setDueDate(targetDate.toISOString().split('T')[0]);
  };

  // Initialize or reset form
  useEffect(() => {
    if (editingInvoice) {
      setInvoiceNumber(editingInvoice.invoiceNumber);
      setSelectedCustomerId(editingInvoice.customerId);
      setCustomerName(editingInvoice.customerName);
      setCustomerEmail(editingInvoice.customerEmail);
      setCustomerPhone(editingInvoice.customerPhone || '');
      setCustomerAddress(editingInvoice.customerAddress || '');
      setCustomerGst(editingInvoice.customerGst || '');
      setIssueDate(editingInvoice.issueDate);
      setDueDate(editingInvoice.dueDate);
      setStatus(editingInvoice.status);
      setShippingFee(editingInvoice.shippingFee || 0);
      setNotes(editingInvoice.notes || businessProfile.invoiceNotes);
      setTerms(editingInvoice.terms || businessProfile.invoiceTerms);
      setItems(editingInvoice.items);
      setPaymentTerms('custom');
    } else {
      const nextNum = businessProfile.nextInvoiceNumber;
      setInvoiceNumber(`${businessProfile.invoicePrefix}${nextNum}`);
      if (prefillCustomerId) {
        const found = customers.find(c => c.id === prefillCustomerId);
        if (found) {
          setSelectedCustomerId(found.id);
          setCustomerName(found.name);
          setCustomerEmail(found.email);
          setCustomerPhone(found.phone || '');
          setCustomerAddress(`${found.billingAddress}, ${found.city} ${found.state} ${found.postalCode}`);
          setCustomerGst(found.gstNumber || '');
        } else {
          setSelectedCustomerId('');
          setCustomerName('');
          setCustomerEmail('');
          setCustomerPhone('');
          setCustomerAddress('');
          setCustomerGst('');
        }
      } else {
        setSelectedCustomerId('');
        setCustomerName('');
        setCustomerEmail('');
        setCustomerPhone('');
        setCustomerAddress('');
        setCustomerGst('');
      }
      const today = new Date().toISOString().split('T')[0];
      setIssueDate(today);
      const due = new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0];
      setDueDate(due);
      setPaymentTerms('net15');
      setStatus('pending');
      setShippingFee(0);
      setNotes(businessProfile.invoiceNotes);
      setTerms(businessProfile.invoiceTerms);
      setItems([
        {
          id: 'item_' + Date.now(),
          description: '',
          hsnCode: '',
          quantity: 1,
          unit: 'pcs',
          unitPrice: 0,
          discountPercentage: 0,
          taxPercentage: businessProfile.defaultTaxPercentage || 18,
          total: 0,
        },
      ]);
    }
  }, [editingInvoice, businessProfile, isOpen]);

  if (!isOpen) return null;

  // Handle customer selection
  const handleCustomerSelect = (custId: string) => {
    setSelectedCustomerId(custId);
    const found = customers.find((c) => c.id === custId);
    if (found) {
      setCustomerName(found.name);
      setCustomerEmail(found.email);
      setCustomerPhone(found.phone);
      setCustomerAddress(
        `${found.billingAddress}${found.city ? `, ${found.city}` : ''}${found.state ? `, ${found.state}` : ''} ${found.postalCode || ''}`
      );
      setCustomerGst(found.gstNumber || '');
    }
  };

  // Quick Customer Creation
  const handleCreateQuickCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName || !newCustEmail) {
      showToast('Validation Error', 'Customer Name and Email are required.', 'error');
      return;
    }
    const created = addCustomer({
      name: newCustName,
      email: newCustEmail,
      phone: newCustPhone,
      billingAddress: newCustAddress || 'Business Address',
      city: '',
      state: '',
      country: 'United States',
      postalCode: '',
      gstNumber: newCustGst,
      notes: 'Added via invoice creation'
    });

    handleCustomerSelect(created.id);
    setShowQuickCustomer(false);
    setNewCustName('');
    setNewCustEmail('');
    setNewCustPhone('');
    setNewCustAddress('');
    setNewCustGst('');
  };

  // Line item handlers
  const handleAddItem = () => {
    setItems([
      ...items,
      {
        id: 'item_' + Date.now(),
        description: '',
        hsnCode: '',
        quantity: 1,
        unit: 'pcs',
        unitPrice: 0,
        discountPercentage: 0,
        taxPercentage: businessProfile.defaultTaxPercentage || 18,
        total: 0,
      },
    ]);
  };

  const handleDuplicateItem = (index: number) => {
    const target = items[index];
    setItems([
      ...items.slice(0, index + 1),
      { ...target, id: 'item_' + Date.now() + Math.random() },
      ...items.slice(index + 1)
    ]);
  };

  const handleProductAutofill = (index: number, productId: string) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;

    setItems((prev) => {
      const updated = [...prev];
      const qty = updated[index].quantity || 1;
      const disc = updated[index].discountPercentage || 0;
      const sub = prod.sellingPrice * qty;
      const discountAmount = (sub * disc) / 100;
      const taxable = sub - discountAmount;
      const tax = (taxable * (prod.taxPercentage || 0)) / 100;

      updated[index] = {
        ...updated[index],
        productId: prod.id,
        description: prod.name,
        hsnCode: prod.hsnCode || '',
        unit: prod.unit || 'pcs',
        unitPrice: prod.sellingPrice,
        taxPercentage: prod.taxPercentage || 0,
        total: Number((taxable + tax).toFixed(2)),
      };
      return updated;
    });
  };

  const handleItemChange = (index: number, field: keyof InvoiceItem, value: any) => {
    setItems((prev) => {
      const updated = [...prev];
      const item = { ...updated[index], [field]: value };

      const qty = Number(item.quantity || 0);
      const price = Number(item.unitPrice || 0);
      const disc = Number(item.discountPercentage || 0);
      const tax = Number(item.taxPercentage || 0);

      const sub = qty * price;
      const discountAmount = (sub * disc) / 100;
      const taxable = sub - discountAmount;
      const taxAmount = (taxable * tax) / 100;
      const grand = taxable + taxAmount;

      item.total = Number(grand.toFixed(2));
      updated[index] = item;
      return updated;
    });
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) {
      showToast('Cannot remove', 'An invoice requires at least one line item.', 'warning');
      return;
    }
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  // Calculations
  const calculatedSubtotal = items.reduce((acc, it) => acc + (it.quantity * it.unitPrice), 0);
  const calculatedDiscount = items.reduce((acc, it) => acc + ((it.quantity * it.unitPrice * it.discountPercentage) / 100), 0);
  const calculatedTax = items.reduce((acc, it) => {
    const lineSub = it.quantity * it.unitPrice;
    const lineDisc = (lineSub * it.discountPercentage) / 100;
    return acc + (((lineSub - lineDisc) * it.taxPercentage) / 100);
  }, 0);
  const calculatedGrandTotal = Number((calculatedSubtotal - calculatedDiscount + calculatedTax + Number(shippingFee || 0)).toFixed(2));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!customerName.trim() || !customerEmail.trim()) {
      showToast('Missing details', 'Please enter customer name and email.', 'error');
      return;
    }

    if (items.length === 0 || items.some((it) => !it.description.trim() || it.unitPrice < 0 || it.quantity <= 0)) {
      showToast('Invalid items', 'Please ensure all line items have descriptions, valid quantity > 0 and price.', 'error');
      return;
    }

    const payload = {
      invoiceNumber: invoiceNumber.trim(),
      customerId: selectedCustomerId || 'cust_guest',
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim(),
      customerAddress: customerAddress.trim(),
      customerGst: customerGst.trim(),
      issueDate,
      dueDate,
      status,
      items,
      subtotal: Number(calculatedSubtotal.toFixed(2)),
      discountTotal: Number(calculatedDiscount.toFixed(2)),
      taxTotal: Number(calculatedTax.toFixed(2)),
      shippingFee: Number(shippingFee || 0),
      grandTotal: calculatedGrandTotal,
      amountPaid: editingInvoice ? editingInvoice.amountPaid : (status === 'paid' ? calculatedGrandTotal : 0),
      balanceDue: editingInvoice
        ? Math.max(0, calculatedGrandTotal - editingInvoice.amountPaid)
        : (status === 'paid' ? 0 : calculatedGrandTotal),
      notes,
      terms,
    };

    if (editingInvoice) {
      updateInvoice(editingInvoice.id, payload);
    } else {
      addInvoice(payload);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/75 backdrop-blur-xs overflow-y-auto no-print">
      <div
        id="invoice-editor-modal"
        className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl border border-slate-100 overflow-hidden my-4 sm:my-8 animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="bg-slate-900 text-white p-5 sm:p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight">
                {editingInvoice ? `Edit Invoice (${editingInvoice.invoiceNumber})` : 'Create New Invoice'}
              </h2>
              <p className="text-xs text-slate-400">
                Itemized billing with automatic GST/Tax calculations and client synchronization
              </p>
            </div>
          </div>
          <button
            id="close-invoice-editor-btn"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Add Customer Modal Overlay */}
        {showQuickCustomer && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-emerald-600" /> Add New Customer
                </h3>
                <button
                  type="button"
                  onClick={() => setShowQuickCustomer(false)}
                  className="text-slate-400 hover:text-slate-700 p-1 rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateQuickCustomer} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Customer / Company Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Acme Innovations Corp"
                    value={newCustName}
                    onChange={(e) => setNewCustName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="billing@acme.com"
                    value={newCustEmail}
                    onChange={(e) => setNewCustEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-slate-800"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Phone Number</label>
                    <input
                      type="text"
                      placeholder="+1 (555) 000-0000"
                      value={newCustPhone}
                      onChange={(e) => setNewCustPhone(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">GSTIN / Tax ID</label>
                    <input
                      type="text"
                      placeholder="GSTIN29AAACA0000"
                      value={newCustGst}
                      onChange={(e) => setNewCustGst(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Billing Address</label>
                  <input
                    type="text"
                    placeholder="123 Tech Blvd, Suite 400"
                    value={newCustAddress}
                    onChange={(e) => setNewCustAddress(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="pt-3 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowQuickCustomer(false)}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800"
                  >
                    Save & Select
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-8 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Top Row: Invoice Number, Dates, Status, Terms */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Invoice Number *</label>
              <input
                id="invoice-num-input"
                type="text"
                required
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Invoice Date (Issue) *</label>
              <input
                id="invoice-issue-date-input"
                type="date"
                required
                value={issueDate}
                onChange={(e) => {
                  setIssueDate(e.target.value);
                  handlePaymentTermsChange(paymentTerms, e.target.value);
                }}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Payment Terms</label>
              <select
                id="invoice-payment-terms-select"
                value={paymentTerms}
                onChange={(e) => handlePaymentTermsChange(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800"
              >
                <option value="due_on_receipt">Due on Receipt (Today)</option>
                <option value="net7">Net 7 Days</option>
                <option value="net15">Net 15 Days</option>
                <option value="net30">Net 30 Days</option>
                <option value="net45">Net 45 Days</option>
                <option value="net60">Net 60 Days</option>
                <option value="custom">Custom Due Date</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Due Date *</label>
              <input
                id="invoice-due-date-input"
                type="date"
                required
                value={dueDate}
                onChange={(e) => {
                  setDueDate(e.target.value);
                  setPaymentTerms('custom');
                }}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800"
              />
            </div>

            <div className="sm:col-span-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-200/60">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700">Initial Payment Status:</span>
                <select
                  id="invoice-status-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as InvoiceStatus)}
                  className="px-3 py-1 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none capitalize"
                >
                  <option value="pending">Pending</option>
                  <option value="draft">Draft</option>
                  <option value="sent">Sent</option>
                  <option value="paid">Paid</option>
                  <option value="overdue">Overdue</option>
                </select>
              </div>
              <span className="text-[11px] text-slate-500">
                Payment status will automatically advance to <strong>Paid</strong> when payments are recorded.
              </span>
            </div>
          </div>

          {/* Customer Selection / Details */}
          <div className="space-y-3 bg-white p-4 rounded-2xl border border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <User className="w-4 h-4 text-emerald-600" /> Customer Information
              </h3>
              <div className="flex items-center gap-2">
                {customers.length > 0 && (
                  <select
                    id="invoice-customer-picker"
                    value={selectedCustomerId}
                    onChange={(e) => handleCustomerSelect(e.target.value)}
                    className="text-xs font-semibold py-1.5 px-3 bg-slate-100 border border-slate-200 rounded-xl focus:outline-none"
                  >
                    <option value="">-- Choose Existing Client --</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} {c.companyName ? `(${c.companyName})` : ''}
                      </option>
                    ))}
                  </select>
                )}
                <button
                  type="button"
                  onClick={() => setShowQuickCustomer(true)}
                  className="text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer flex items-center gap-1"
                >
                  <UserPlus className="w-3.5 h-3.5" /> + New Client
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Customer / Company Name *</label>
                <input
                  id="invoice-customer-name"
                  type="text"
                  required
                  placeholder="e.g. Acme Corp"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:border-slate-800"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Customer Email *</label>
                <input
                  id="invoice-customer-email"
                  type="email"
                  required
                  placeholder="billing@customer.com"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:border-slate-800"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Phone Number</label>
                <input
                  id="invoice-customer-phone"
                  type="text"
                  placeholder="+1 (555) 123-4567"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:border-slate-800"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Full Billing & Shipping Address</label>
                <input
                  id="invoice-customer-address"
                  type="text"
                  placeholder="Street Address, City, State, ZIP Code"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:border-slate-800"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Client Tax / GSTIN ID</label>
                <input
                  id="invoice-customer-gst"
                  type="text"
                  placeholder="e.g. 29ABCDE1234F1Z5"
                  value={customerGst}
                  onChange={(e) => setCustomerGst(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:bg-white focus:outline-none focus:border-slate-800"
                />
              </div>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Package className="w-4 h-4 text-sky-600" /> Line Items, Quantity & Tax
                </h3>
              </div>
              <button
                type="button"
                id="add-invoice-item-btn"
                onClick={handleAddItem}
                className="flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 px-3 py-1.5 rounded-xl transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Line Item
              </button>
            </div>

            <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                    <tr>
                      <th className="px-3 py-2.5 min-w-[220px]">Item Description</th>
                      <th className="px-2 py-2.5 w-20">HSN/SAC</th>
                      <th className="px-2 py-2.5 w-20 text-center">Qty</th>
                      <th className="px-2 py-2.5 w-20 text-center">Unit</th>
                      <th className="px-2 py-2.5 w-24 text-right">Unit Price</th>
                      <th className="px-2 py-2.5 w-16 text-center">Disc %</th>
                      <th className="px-2 py-2.5 w-20 text-center">GST/Tax %</th>
                      <th className="px-3 py-2.5 w-28 text-right">Total</th>
                      <th className="px-2 py-2.5 w-16 text-center"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {items.map((item, index) => (
                      <tr key={item.id} className="hover:bg-slate-50/50">
                        {/* Description & Product Quick Autofill */}
                        <td className="p-2 space-y-1">
                          <input
                            type="text"
                            required
                            placeholder="Item description or service"
                            value={item.description}
                            onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                            className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:border-slate-800"
                          />
                          {products.length > 0 && (
                            <select
                              onChange={(e) => {
                                if (e.target.value) handleProductAutofill(index, e.target.value);
                              }}
                              className="w-full text-[10px] text-slate-600 bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5"
                            >
                              <option value="">-- Or pick from inventory catalog --</option>
                              {products.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.name} ({formatCurrency(p.sellingPrice)} - {p.stockQuantity} in stock)
                                </option>
                              ))}
                            </select>
                          )}
                        </td>

                        {/* HSN/SAC */}
                        <td className="p-2">
                          <input
                            type="text"
                            placeholder="9983"
                            value={item.hsnCode || ''}
                            onChange={(e) => handleItemChange(index, 'hsnCode', e.target.value)}
                            className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs font-mono text-center focus:outline-none"
                          />
                        </td>

                        {/* Quantity */}
                        <td className="p-2">
                          <input
                            type="number"
                            min="0.01"
                            step="any"
                            required
                            value={item.quantity}
                            onChange={(e) => handleItemChange(index, 'quantity', Number(e.target.value))}
                            className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-center focus:outline-none"
                          />
                        </td>

                        {/* Unit */}
                        <td className="p-2">
                          <select
                            value={item.unit || 'pcs'}
                            onChange={(e) => handleItemChange(index, 'unit', e.target.value)}
                            className="w-full px-1.5 py-1.5 border border-slate-200 rounded-lg text-xs font-medium text-center focus:outline-none"
                          >
                            <option value="pcs">pcs</option>
                            <option value="units">units</option>
                            <option value="hrs">hrs</option>
                            <option value="days">days</option>
                            <option value="box">box</option>
                            <option value="kg">kg</option>
                            <option value="m">m</option>
                            <option value="sets">sets</option>
                          </select>
                        </td>

                        {/* Unit Price */}
                        <td className="p-2">
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            required
                            value={item.unitPrice}
                            onChange={(e) => handleItemChange(index, 'unitPrice', Number(e.target.value))}
                            className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs font-mono font-semibold text-right focus:outline-none"
                          />
                        </td>

                        {/* Discount */}
                        <td className="p-2">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            step="0.5"
                            value={item.discountPercentage}
                            onChange={(e) => handleItemChange(index, 'discountPercentage', Number(e.target.value))}
                            className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs font-mono text-center focus:outline-none"
                          />
                        </td>

                        {/* Tax / GST */}
                        <td className="p-2">
                          <select
                            value={item.taxPercentage}
                            onChange={(e) => handleItemChange(index, 'taxPercentage', Number(e.target.value))}
                            className="w-full px-1.5 py-1.5 border border-slate-200 rounded-lg text-xs font-mono text-center focus:outline-none"
                          >
                            <option value="0">0%</option>
                            <option value="5">5%</option>
                            <option value="12">12%</option>
                            <option value="18">18%</option>
                            <option value="28">28%</option>
                          </select>
                        </td>

                        {/* Line Total */}
                        <td className="p-2 text-right font-mono font-bold text-slate-900">
                          {formatCurrency(item.total)}
                        </td>

                        {/* Actions */}
                        <td className="p-2 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDuplicateItem(index)}
                              title="Duplicate row"
                              className="text-slate-400 hover:text-slate-700 p-1 rounded"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(index)}
                              title="Delete row"
                              className="text-slate-400 hover:text-rose-600 p-1 rounded"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Bottom Summary & Notes Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {/* Notes & Terms */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Customer Memo / Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Thank you for your business..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Terms & Conditions</label>
                <textarea
                  rows={2}
                  value={terms}
                  onChange={(e) => setTerms(e.target.value)}
                  placeholder="Payment due in 15 days..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Calculations Card */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 space-y-2.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal (Sum of items)</span>
                <span className="font-mono font-semibold text-slate-900">{formatCurrency(calculatedSubtotal)}</span>
              </div>

              {calculatedDiscount > 0 && (
                <div className="flex justify-between text-rose-600">
                  <span>Total Discount</span>
                  <span className="font-mono font-semibold">-{formatCurrency(calculatedDiscount)}</span>
                </div>
              )}

              <div className="flex justify-between text-slate-600">
                <span>Estimated Tax (GST/VAT)</span>
                <span className="font-mono font-semibold text-slate-900">+{formatCurrency(calculatedTax)}</span>
              </div>

              <div className="flex justify-between items-center text-slate-600 pt-1">
                <span>Shipping & Delivery Fee</span>
                <div className="flex items-center gap-1">
                  <span className="text-slate-400">{businessProfile.currencySymbol || '₹'}</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={shippingFee}
                    onChange={(e) => setShippingFee(Number(e.target.value))}
                    className="w-24 px-2 py-1 bg-white border border-slate-200 rounded-lg text-right font-mono font-semibold text-xs"
                  />
                </div>
              </div>

              <div className="pt-3 mt-2 border-t-2 border-slate-900 flex justify-between items-center text-sm font-bold text-slate-900">
                <span className="text-base">Grand Total</span>
                <span className="text-xl font-mono text-emerald-600 font-extrabold">
                  {formatCurrency(calculatedGrandTotal)}
                </span>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-5 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              id="save-invoice-btn"
              type="submit"
              className="py-2.5 px-6 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all cursor-pointer"
            >
              {editingInvoice ? 'Save Invoice Changes' : 'Generate & Issue Invoice'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
