import React, { useState } from 'react';
import {
  Building2,
  FileText,
  CreditCard,
  Globe,
  Database,
  Save,
  RotateCcw,
  Download,
  Upload,
  Shield,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const SettingsView: React.FC = () => {
  const {
    businessProfile,
    updateBusinessProfile,
    userRole,
    switchUserRole,
    resetToSampleData,
    exportDataJson,
    showToast
  } = useApp();

  // Local editable state for business profile
  const [profile, setProfile] = useState({ ...businessProfile });
  const [activeTab, setActiveTab] = useState<'profile' | 'invoice' | 'banking' | 'data'>('profile');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateBusinessProfile(profile);
  };

  return (
    <div id="settings-view" className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">System Settings</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Configure business identity, default invoice terms, tax rates, bank accounts, and data backups
          </p>
        </div>
      </div>

      {/* Main Settings Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Navigation Tabs */}
        <div className="border-b border-slate-100 flex overflow-x-auto bg-slate-50/50 p-2 gap-1">
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Building2 className="w-4 h-4 text-emerald-600" />
            <span>Business Profile</span>
          </button>

          <button
            onClick={() => setActiveTab('invoice')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'invoice'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="w-4 h-4 text-sky-600" />
            <span>Invoicing & Tax Rules</span>
          </button>

          <button
            onClick={() => setActiveTab('banking')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'banking'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <CreditCard className="w-4 h-4 text-indigo-600" />
            <span>Bank & Remittance</span>
          </button>

          <button
            onClick={() => setActiveTab('data')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'data'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Database className="w-4 h-4 text-amber-600" />
            <span>Data & Backups</span>
          </button>
        </div>

        {/* Tab Contents */}
        <form onSubmit={handleSave} className="p-6 sm:p-8 space-y-6">
          {/* Tab 1: Business Profile */}
          {activeTab === 'profile' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Company / Store Legal Name</label>
                  <input
                    type="text"
                    required
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:bg-white focus:outline-none focus:border-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Business Owner / Signatory Name</label>
                  <input
                    type="text"
                    required
                    value={profile.ownerName}
                    onChange={(e) => setProfile({ ...profile, ownerName: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:border-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Official Business Email</label>
                  <input
                    type="email"
                    required
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:border-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Official Business Phone</label>
                  <input
                    type="text"
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:border-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">GSTIN / VAT / Tax ID Number</label>
                  <input
                    type="text"
                    value={profile.gstNumber}
                    onChange={(e) => setProfile({ ...profile, gstNumber: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">PAN / National Tax ID</label>
                  <input
                    type="text"
                    value={profile.panNumber || ''}
                    onChange={(e) => setProfile({ ...profile, panNumber: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Street Address</label>
                <input
                  type="text"
                  value={profile.address.street}
                  onChange={(e) => setProfile({ ...profile, address: { ...profile.address, street: e.target.value } })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    value={profile.address.city}
                    onChange={(e) => setProfile({ ...profile, address: { ...profile.address, city: e.target.value } })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">State</label>
                  <input
                    type="text"
                    value={profile.address.state}
                    onChange={(e) => setProfile({ ...profile, address: { ...profile.address, state: e.target.value } })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Postal Code</label>
                  <input
                    type="text"
                    value={profile.address.postalCode}
                    onChange={(e) => setProfile({ ...profile, address: { ...profile.address, postalCode: e.target.value } })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Country</label>
                  <input
                    type="text"
                    value={profile.address.country}
                    onChange={(e) => setProfile({ ...profile, address: { ...profile.address, country: e.target.value } })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Invoicing Rules */}
          {activeTab === 'invoice' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Invoice Prefix</label>
                  <input
                    type="text"
                    value={profile.invoicePrefix}
                    onChange={(e) => setProfile({ ...profile, invoicePrefix: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Next Sequential Number</label>
                  <input
                    type="number"
                    value={profile.nextInvoiceNumber}
                    onChange={(e) => setProfile({ ...profile, nextInvoiceNumber: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Default Tax Rate (GST %)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={profile.defaultTaxPercentage}
                    onChange={(e) => setProfile({ ...profile, defaultTaxPercentage: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Default Payment Terms</label>
                  <select
                    value={profile.defaultPaymentTerms}
                    onChange={(e) => setProfile({ ...profile, defaultPaymentTerms: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none"
                  >
                    <option value="Due on Receipt">Due on Receipt</option>
                    <option value="Net 7 Days">Net 7 Days</option>
                    <option value="Net 15 Days">Net 15 Days</option>
                    <option value="Net 30 Days">Net 30 Days</option>
                    <option value="Net 60 Days">Net 60 Days</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Base Currency</label>
                  <select
                    value={profile.currency}
                    onChange={(e) => {
                      const cur = e.target.value;
                      const symbols: Record<string, string> = { INR: '₹', USD: '$', EUR: '€', GBP: '£', CAD: 'C$', AUD: 'A$' };
                      setProfile({ ...profile, currency: cur, currencySymbol: symbols[cur] || '₹' });
                    }}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:bg-white focus:outline-none"
                  >
                    <option value="INR">INR (₹) — Indian Rupee</option>
                    <option value="USD">USD ($) — United States Dollar</option>
                    <option value="EUR">EUR (€) — Euro</option>
                    <option value="GBP">GBP (£) — British Pound</option>
                    <option value="CAD">CAD (C$) — Canadian Dollar</option>
                    <option value="AUD">AUD (A$) — Australian Dollar</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Default Client Notes</label>
                <textarea
                  rows={2}
                  value={profile.invoiceNotes}
                  onChange={(e) => setProfile({ ...profile, invoiceNotes: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Default Terms & Conditions</label>
                <textarea
                  rows={2}
                  value={profile.invoiceTerms}
                  onChange={(e) => setProfile({ ...profile, invoiceTerms: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Tab 3: Banking */}
          {activeTab === 'banking' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Bank Name</label>
                  <input
                    type="text"
                    value={profile.bankDetails.bankName}
                    onChange={(e) => setProfile({ ...profile, bankDetails: { ...profile.bankDetails, bankName: e.target.value } })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Account Number</label>
                  <input
                    type="text"
                    value={profile.bankDetails.accountNumber}
                    onChange={(e) => setProfile({ ...profile, bankDetails: { ...profile.bankDetails, accountNumber: e.target.value } })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Routing / IFSC Code</label>
                  <input
                    type="text"
                    value={profile.bankDetails.ifscOrRouting}
                    onChange={(e) => setProfile({ ...profile, bankDetails: { ...profile.bankDetails, ifscOrRouting: e.target.value } })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Account Holder Name</label>
                  <input
                    type="text"
                    value={profile.bankDetails.accountHolder}
                    onChange={(e) => setProfile({ ...profile, bankDetails: { ...profile.bankDetails, accountHolder: e.target.value } })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">UPI ID / Digital Wallet Pay Address</label>
                  <input
                    type="text"
                    value={profile.bankDetails.upiId || ''}
                    onChange={(e) => setProfile({ ...profile, bankDetails: { ...profile.bankDetails, upiId: e.target.value } })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-emerald-700 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: Data Management */}
          {activeTab === 'data' && (
            <div className="space-y-6 animate-in fade-in duration-150 text-xs">
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 space-y-3">
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <Download className="w-4 h-4 text-emerald-600" /> Export System Backup
                </h4>
                <p className="text-slate-500">
                  Export all business settings, products, invoices, customers, payments, and expenses to a local JSON archive.
                </p>
                <button
                  type="button"
                  onClick={exportDataJson}
                  className="py-2 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold cursor-pointer transition-colors"
                >
                  Download Complete Backup (.json)
                </button>
              </div>

              <div className="bg-rose-50 p-5 rounded-2xl border border-rose-100 space-y-3">
                <h4 className="font-bold text-rose-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <RotateCcw className="w-4 h-4 text-rose-600" /> Reset to Demo Mock Data
                </h4>
                <p className="text-rose-700">
                  Reset the database back to clean sample invoices, products, and customer records.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm('Are you sure you want to reset all data back to the default demo state?')) {
                      resetToSampleData();
                    }
                  }}
                  className="py-2 px-4 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold cursor-pointer transition-colors"
                >
                  Reset Demo Data
                </button>
              </div>
            </div>
          )}

          {/* Save Button for Forms */}
          {activeTab !== 'data' && (
            <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
              <button
                id="save-settings-btn"
                type="submit"
                className="flex items-center gap-2 py-2.5 px-6 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all cursor-pointer"
              >
                <Save className="w-4 h-4 text-emerald-400" />
                <span>Save Configuration</span>
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
