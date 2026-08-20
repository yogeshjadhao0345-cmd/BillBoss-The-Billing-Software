import React, { useState, useEffect } from 'react';
import { 
  Check, 
  Building2, 
  Mail, 
  Phone, 
  MapPin, 
  Receipt, 
  Coins, 
  FileText, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  Sparkles,
  ShieldCheck,
  Percent,
  Landmark,
  X
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';

export const OnboardingModal: React.FC = () => {
  const { isOnboardingOpen, closeOnboarding, completeOnboarding, businessProfile, currentUser } = useApp();
  const [step, setStep] = useState<number>(1);

  // Form states initialized from business profile
  const [verificationCode, setVerificationCode] = useState('892041');
  const [isCodeVerified, setIsCodeVerified] = useState(true);

  const [businessName, setBusinessName] = useState(businessProfile.name || '');
  const [ownerName, setOwnerName] = useState(businessProfile.ownerName || currentUser?.name || '');
  const [industry, setIndustry] = useState('Technology & SaaS');

  const [email, setEmail] = useState(businessProfile.email || currentUser?.email || '');
  const [phone, setPhone] = useState(businessProfile.phone || '');
  const [street, setStreet] = useState(businessProfile.address.street || '');
  const [city, setCity] = useState(businessProfile.address.city || '');
  const [state, setState] = useState(businessProfile.address.state || '');
  const [country, setCountry] = useState(businessProfile.address.country || 'United States');
  const [postalCode, setPostalCode] = useState(businessProfile.address.postalCode || '');
  const [gstNumber, setGstNumber] = useState(businessProfile.gstNumber || '');

  const [currency, setCurrency] = useState(businessProfile.currency || 'USD');
  const [currencySymbol, setCurrencySymbol] = useState(businessProfile.currencySymbol || '$');
  const [invoicePrefix, setInvoicePrefix] = useState(businessProfile.invoicePrefix || 'INV-2026-');
  const [defaultTaxPercentage, setDefaultTaxPercentage] = useState(businessProfile.defaultTaxPercentage || 8.5);
  const [defaultPaymentTerms, setDefaultPaymentTerms] = useState(businessProfile.defaultPaymentTerms || 'Net 15');
  const [bankName, setBankName] = useState(businessProfile.bankDetails?.bankName || '');
  const [accountNumber, setAccountNumber] = useState(businessProfile.bankDetails?.accountNumber || '');
  const [ifscOrRouting, setIfscOrRouting] = useState(businessProfile.bankDetails?.ifscOrRouting || '');

  useEffect(() => {
    if (step === 5) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [step]);

  if (!isOnboardingOpen) return null;

  const handleCurrencyChange = (curr: string) => {
    setCurrency(curr);
    if (curr === 'USD' || curr === 'CAD' || curr === 'AUD') setCurrencySymbol('$');
    else if (curr === 'EUR') setCurrencySymbol('€');
    else if (curr === 'GBP') setCurrencySymbol('£');
    else if (curr === 'INR') setCurrencySymbol('₹');
    else if (curr === 'JPY') setCurrencySymbol('¥');
    else if (curr === 'AED') setCurrencySymbol('AED ');
    else setCurrencySymbol('$');
  };

  const handleFinalSubmit = () => {
    completeOnboarding({
      name: businessName,
      ownerName: ownerName,
      email: email,
      phone: phone,
      address: {
        street,
        city,
        state,
        country,
        postalCode,
      },
      gstNumber,
      currency,
      currencySymbol,
      invoicePrefix,
      defaultTaxPercentage: Number(defaultTaxPercentage),
      defaultPaymentTerms,
      bankDetails: {
        bankName,
        accountNumber,
        ifscOrRouting,
        accountHolder: businessName,
      },
      onboardingCompleted: true,
    });
  };

  const stepsList = [
    { num: 1, label: 'Verify Account' },
    { num: 2, label: 'Business Setup' },
    { num: 3, label: 'Business Details' },
    { num: 4, label: 'Billing Preferences' },
    { num: 5, label: 'Setup Complete' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      <div 
        id="onboarding-modal"
        className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-100 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header with progress steps */}
        <div className="bg-slate-900 text-white p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950 flex items-center justify-center font-black text-lg shadow-sm shrink-0">
                BB
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-black text-xl tracking-wider text-white">BILLBOSS</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">SETUP</span>
                </div>
                <p className="text-[11px] font-semibold text-emerald-400">Smart Billing. simple Business.</p>
              </div>
            </div>
            <button
              id="dismiss-onboarding-btn"
              onClick={closeOnboarding}
              className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Stepper tracker */}
          <div className="grid grid-cols-5 gap-2 pt-2">
            {stepsList.map((s) => {
              const isDone = s.num < step;
              const isCurrent = s.num === step;

              return (
                <div key={s.num} className="flex flex-col items-center text-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all mb-2 ${
                      isDone
                        ? 'bg-emerald-500 text-slate-950'
                        : isCurrent
                        ? 'bg-white text-slate-900 ring-4 ring-emerald-500/30'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {isDone ? <Check className="w-4 h-4" /> : s.num}
                  </div>
                  <span
                    className={`text-[11px] font-medium hidden sm:block ${
                      isCurrent ? 'text-white font-semibold' : 'text-slate-400'
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal content by step */}
        <div className="p-6 sm:p-8">
          {/* STEP 1: Verify Account */}
          {step === 1 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="text-center max-w-md mx-auto">
                <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Step 1: Verify Your Account</h3>
                <p className="text-xs text-slate-500 mt-1">
                  We've initialized account security for <span className="font-semibold text-slate-700">{email || 'your email'}</span>.
                </p>
              </div>

              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 max-w-md mx-auto space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    6-Digit Verification Token
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="onboarding-otp-input"
                      type="text"
                      maxLength={6}
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value)}
                      className="w-full text-center text-xl tracking-widest font-mono font-bold py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50/80 p-2.5 rounded-xl border border-emerald-100">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>Security verified. Ready to configure your company profile.</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Business Setup */}
          {step === 2 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="mb-4">
                <h3 className="text-lg font-bold text-slate-900">Step 2: Business Setup</h3>
                <p className="text-xs text-slate-500">Provide your core organization identity</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Business / Legal Entity Name *</label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      id="onboarding-business-name"
                      type="text"
                      required
                      placeholder="e.g. Apex Technologies Inc."
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Owner / Managing Director Name *</label>
                  <input
                    id="onboarding-owner-name"
                    type="text"
                    required
                    placeholder="e.g. Alex Morgan"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Industry / Domain</label>
                  <select
                    id="onboarding-industry-select"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800"
                  >
                    <option value="Technology & SaaS">Technology & SaaS</option>
                    <option value="Retail & E-commerce">Retail & E-commerce</option>
                    <option value="Hardware & Electronics">Hardware & Electronics</option>
                    <option value="Professional Consulting">Professional Consulting</option>
                    <option value="Healthcare & Pharmacy">Healthcare & Medical</option>
                    <option value="Manufacturing & Logistics">Manufacturing & Logistics</option>
                    <option value="Freelancer & Agency">Freelancer & Creative Agency</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Business Details */}
          {step === 3 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="mb-4">
                <h3 className="text-lg font-bold text-slate-900">Step 3: Contact & Tax Details</h3>
                <p className="text-xs text-slate-500">These details appear directly on all printed client invoices</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Official Billing Email *</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      id="onboarding-email"
                      type="email"
                      required
                      placeholder="billing@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Business Phone *</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      id="onboarding-phone"
                      type="text"
                      placeholder="+1 (555) 000-0000"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Street Address</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      id="onboarding-street"
                      type="text"
                      placeholder="e.g. 100 Main Street, Suite 4B"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">City</label>
                  <input
                    id="onboarding-city"
                    type="text"
                    placeholder="e.g. San Francisco"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">State / Province</label>
                  <input
                    id="onboarding-state"
                    type="text"
                    placeholder="e.g. California"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">GST / VAT / Tax ID Number</label>
                  <input
                    id="onboarding-gst"
                    type="text"
                    placeholder="e.g. 27AAAAA0000A1Z5 or US-TAX-99"
                    value={gstNumber}
                    onChange={(e) => setGstNumber(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Postal / ZIP Code</label>
                  <input
                    id="onboarding-postal"
                    type="text"
                    placeholder="e.g. 94105"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Billing Preferences */}
          {step === 4 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="mb-4">
                <h3 className="text-lg font-bold text-slate-900">Step 4: Billing Preferences</h3>
                <p className="text-xs text-slate-500">Default invoice numbering, currency, taxes and remittance</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Operating Currency</label>
                  <select
                    id="onboarding-currency-select"
                    value={currency}
                    onChange={(e) => handleCurrencyChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800"
                  >
                    <option value="USD">USD ($) - US Dollar</option>
                    <option value="INR">INR (₹) - Indian Rupee</option>
                    <option value="EUR">EUR (€) - Euro</option>
                    <option value="GBP">GBP (£) - British Pound</option>
                    <option value="CAD">CAD ($) - Canadian Dollar</option>
                    <option value="AUD">AUD ($) - Australian Dollar</option>
                    <option value="AED">AED (AED) - UAE Dirham</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Invoice Number Prefix</label>
                  <div className="relative">
                    <FileText className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      id="onboarding-invoice-prefix"
                      type="text"
                      value={invoicePrefix}
                      onChange={(e) => setInvoicePrefix(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Default Tax / GST %</label>
                  <div className="relative">
                    <Percent className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      id="onboarding-tax-rate"
                      type="number"
                      step="0.1"
                      value={defaultTaxPercentage}
                      onChange={(e) => setDefaultTaxPercentage(Number(e.target.value))}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Payment Terms</label>
                  <select
                    id="onboarding-payment-terms"
                    value={defaultPaymentTerms}
                    onChange={(e) => setDefaultPaymentTerms(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-800"
                  >
                    <option value="Due on Receipt">Due on Receipt</option>
                    <option value="Net 7">Net 7 Days</option>
                    <option value="Net 15">Net 15 Days</option>
                    <option value="Net 30">Net 30 Days</option>
                    <option value="Net 60">Net 60 Days</option>
                  </select>
                </div>

                <div className="sm:col-span-2 pt-2">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5 mb-2">
                    <Landmark className="w-4 h-4 text-slate-600" /> Bank Remittance Information (Optional)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      id="onboarding-bank-name"
                      type="text"
                      placeholder="Bank Name (e.g. JPMorgan Chase)"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none"
                    />
                    <input
                      id="onboarding-account-number"
                      type="text"
                      placeholder="Account Number / IBAN"
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Setup Complete */}
          {step === 5 && (
            <div className="text-center py-4 space-y-5 animate-in fade-in duration-150">
              <div className="w-16 h-16 bg-emerald-500 text-white rounded-3xl flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20 animate-bounce">
                <Sparkles className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">You're All Set!</h3>
                <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                  <span className="font-semibold text-slate-800">{businessName || 'Your Business'}</span> is ready for billing, automated invoices, customer tracking, and real-time inventory alerts.
                </p>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 max-w-md mx-auto text-left space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-500">Business Name</span>
                  <span className="font-semibold text-slate-800">{businessName || 'BillBoss Enterprise'}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-500">Currency & Tax</span>
                  <span className="font-semibold text-slate-800">{currency} ({currencySymbol}) • {defaultTaxPercentage}%</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/60">
                  <span className="text-slate-500">Invoice Format</span>
                  <span className="font-semibold text-slate-800 font-mono">{invoicePrefix}1001</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Payment Terms</span>
                  <span className="font-semibold text-slate-800">{defaultPaymentTerms}</span>
                </div>
              </div>
            </div>
          )}

          {/* Action buttons footer */}
          <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between">
            {step > 1 && step < 5 ? (
              <button
                id="onboarding-prev-btn"
                type="button"
                onClick={() => setStep(step - 1)}
                className="py-2.5 px-4 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
            ) : (
              <div />
            )}

            {step < 5 ? (
              <button
                id="onboarding-next-btn"
                type="button"
                onClick={() => {
                  if (step === 2 && !businessName) {
                    setBusinessName('Apex Digital Solutions');
                  }
                  setStep(step + 1);
                }}
                className="py-2.5 px-5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
              >
                Next Step <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                id="onboarding-finish-btn"
                type="button"
                onClick={handleFinalSubmit}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all cursor-pointer"
              >
                Go to BillBoss Dashboard <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
