import React, { useState, useEffect } from 'react';
import {
  X,
  UserPlus,
  Mail,
  Phone,
  MapPin,
  Building2,
  FileText,
  DollarSign,
  Calendar,
  AlertTriangle,
  Trash2,
  CheckCircle2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Customer } from '../../types';

interface CustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingCustomerId?: string | null;
}

export const CustomerModal: React.FC<CustomerModalProps> = ({
  isOpen,
  onClose,
  editingCustomerId,
}) => {
  const { customers, addCustomer, updateCustomer, showToast, businessProfile } = useApp();

  const editingCustomer = editingCustomerId
    ? customers.find((c) => c.id === editingCustomerId)
    : null;

  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [country, setCountry] = useState(businessProfile.address?.country || 'India');
  const [postalCode, setPostalCode] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [hasDifferentShipping, setHasDifferentShipping] = useState(false);
  const [gstNumber, setGstNumber] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (editingCustomer) {
      setName(editingCustomer.name);
      setCompanyName(editingCustomer.companyName || '');
      setEmail(editingCustomer.email);
      setPhone(editingCustomer.phone);
      setBillingAddress(editingCustomer.billingAddress);
      setCity(editingCustomer.city);
      setState(editingCustomer.state);
      setCountry(editingCustomer.country);
      setPostalCode(editingCustomer.postalCode);
      setShippingAddress(editingCustomer.shippingAddress || '');
      setHasDifferentShipping(Boolean(editingCustomer.shippingAddress && editingCustomer.shippingAddress !== editingCustomer.billingAddress));
      setGstNumber(editingCustomer.gstNumber || '');
      setNotes(editingCustomer.notes || '');
    } else {
      setName('');
      setCompanyName('');
      setEmail('');
      setPhone('');
      setBillingAddress('');
      setCity('');
      setState('');
      setCountry(businessProfile.address?.country || 'India');
      setPostalCode('');
      setShippingAddress('');
      setHasDifferentShipping(false);
      setGstNumber('');
      setNotes('');
    }
  }, [editingCustomer, businessProfile, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !email.trim()) {
      showToast('Validation Error', 'Customer Name and Email are required fields.', 'error');
      return;
    }

    const payload = {
      name: name.trim(),
      companyName: companyName.trim() || undefined,
      email: email.trim(),
      phone: phone.trim(),
      billingAddress: billingAddress.trim(),
      city: city.trim(),
      state: state.trim(),
      country: country.trim(),
      postalCode: postalCode.trim(),
      shippingAddress: hasDifferentShipping ? shippingAddress.trim() : undefined,
      gstNumber: gstNumber.trim() || undefined,
      notes: notes.trim() || undefined,
    };

    if (editingCustomer) {
      updateCustomer(editingCustomer.id, payload);
    } else {
      addCustomer(payload);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto no-print">
      <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-100 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-slate-900 text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-400 border border-sky-500/30 flex items-center justify-center font-bold">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight">
                {editingCustomer ? 'Edit Customer Profile' : 'Add New Customer'}
              </h2>
              <p className="text-xs text-slate-400">Client billing contact & automated invoicing directory</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-4 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Full Name / Contact Person *
              </label>
              <input
                id="customer-name-input"
                type="text"
                required
                placeholder="e.g. Sarah Jenkins"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:border-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Business / Company Name
              </label>
              <input
                id="customer-company-input"
                type="text"
                placeholder="e.g. Apex Global Tech LLC"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Email Address *
              </label>
              <input
                id="customer-email-input"
                type="email"
                required
                placeholder="sarah@apextech.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Phone Number
              </label>
              <input
                id="customer-phone-input"
                type="text"
                placeholder="+1 (555) 234-5678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Billing Street Address
            </label>
            <input
              id="customer-address-input"
              type="text"
              placeholder="e.g. 742 Evergreen Terrace, Suite 400"
              value={billingAddress}
              onChange={(e) => setBillingAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-slate-800"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
              <input
                type="text"
                placeholder="e.g. San Francisco"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">State / Province</label>
              <input
                type="text"
                placeholder="e.g. California"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Postal / ZIP</label>
              <input
                type="text"
                placeholder="e.g. 94107"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                GST / VAT / Tax ID Number
              </label>
              <input
                id="customer-gst-input"
                type="text"
                placeholder="e.g. 27AABCU9603R1ZM"
                value={gstNumber}
                onChange={(e) => setGstNumber(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:bg-white focus:outline-none focus:border-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Country</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-slate-800"
              />
            </div>
          </div>

          {/* Shipping Address Toggle */}
          <div className="pt-2">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700 select-none">
              <input
                type="checkbox"
                checked={hasDifferentShipping}
                onChange={(e) => setHasDifferentShipping(e.target.checked)}
                className="rounded text-slate-900 focus:ring-0 w-4 h-4 cursor-pointer"
              />
              <span>Different shipping delivery address</span>
            </label>

            {hasDifferentShipping && (
              <div className="mt-2 animate-in fade-in duration-150">
                <input
                  type="text"
                  placeholder="Shipping destination address / warehouse dock"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Client Notes & Invoicing Terms
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Requires PO number on invoices, preferred payment terms: Net-30..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-4 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="save-customer-btn"
              type="submit"
              className="py-2.5 px-6 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer transition-all"
            >
              {editingCustomer ? 'Save Changes' : 'Add Customer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const DeleteCustomerModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  customerId: string | null;
  onDeleted?: () => void;
}> = ({ isOpen, onClose, customerId, onDeleted }) => {
  const { customers, invoices, deleteCustomer, formatCurrency } = useApp();

  if (!isOpen || !customerId) return null;

  const customer = customers.find((c) => c.id === customerId);
  if (!customer) return null;

  const linkedInvoices = invoices.filter((i) => i.customerId === customer.id);
  const unpaidCount = linkedInvoices.filter((i) => i.status !== 'paid').length;

  const handleDelete = () => {
    deleteCustomer(customer.id);
    onClose();
    if (onDeleted) onDeleted();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto no-print">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150 p-6 space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>

        <div className="text-center space-y-1.5">
          <h3 className="text-lg font-bold text-slate-900">Delete Customer Record?</h3>
          <p className="text-xs text-slate-500">
            Are you sure you want to remove <span className="font-bold text-slate-800">{customer.name}</span> from your customer directory?
          </p>
        </div>

        {linkedInvoices.length > 0 && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-xs space-y-1">
            <p className="font-bold text-amber-800">
              Notice: {linkedInvoices.length} linked invoice(s) exist
            </p>
            {unpaidCount > 0 && (
              <p className="text-amber-700">
                This customer has {unpaidCount} unpaid invoice(s) with an outstanding balance of {formatCurrency(customer.outstandingBalance)}.
              </p>
            )}
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 px-4 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            id="confirm-delete-customer-btn"
            type="button"
            onClick={handleDelete}
            className="flex-1 py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer transition-all"
          >
            Delete Customer
          </button>
        </div>
      </div>
    </div>
  );
};
