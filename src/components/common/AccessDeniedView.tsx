import React from 'react';
import { ShieldAlert, ArrowLeft, Lock, UserCheck, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppPermission, UserRole } from '../../types';

interface AccessDeniedViewProps {
  requiredPermission?: AppPermission;
  resourceName?: string;
}

const PERMISSION_LABELS: Record<AppPermission, { title: string; desc: string }> = {
  invoices: {
    title: 'Invoices & Billing',
    desc: 'Viewing, drafting, editing, and issuing corporate client invoices.',
  },
  customers: {
    title: 'Customer Directory',
    desc: 'Viewing customer accounts, balances, and client contact information.',
  },
  products: {
    title: 'Products & Inventory',
    desc: 'Modifying product catalog items, prices, and stock inventory levels.',
  },
  payments: {
    title: 'Payment Transactions',
    desc: 'Recording receipts, viewing collections, and managing transaction logs.',
  },
  expenses: {
    title: 'Operating Expenses',
    desc: 'Viewing business expenditures, vendor payouts, and operating cash outflows.',
  },
  reports: {
    title: 'Reports & Financial Analytics',
    desc: 'Accessing executive Profit & Loss statements, gross margins, and business performance metrics.',
  },
  settings: {
    title: 'Business & Security Settings',
    desc: 'Configuring company profiles, tax rules, banking details, and employee user permissions.',
  },
};

export const AccessDeniedView: React.FC<AccessDeniedViewProps> = ({
  requiredPermission,
  resourceName,
}) => {
  const { currentUser, userRole, switchUserRole, setActiveTab } = useApp();

  const permissionInfo = requiredPermission ? PERMISSION_LABELS[requiredPermission] : null;

  return (
    <div id="access-denied-container" className="py-12 px-4 max-w-2xl mx-auto text-center animate-in fade-in zoom-in-95 duration-200">
      <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/80 shadow-sm relative overflow-hidden">
        {/* Top accent badge */}
        <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-5 border border-rose-100 shadow-xs">
          <Lock className="w-8 h-8 stroke-[2.2]" />
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100/70 text-rose-700 mb-3 border border-rose-200">
          <ShieldAlert className="w-3.5 h-3.5" />
          Access Restricted by Policy
        </span>

        <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Unauthorized Access Area
        </h2>

        <p className="text-sm text-slate-600 mt-2.5 max-w-md mx-auto leading-relaxed">
          Your current account role (
          <span className="font-bold text-slate-900 capitalize">
            {currentUser?.jobTitle || userRole.replace('_', ' ')}
          </span>
          ) does not have authorization to view{' '}
          <strong className="text-slate-900">{resourceName || permissionInfo?.title || 'this business module'}</strong>.
        </p>

        {/* Detailed permission card */}
        {permissionInfo && (
          <div className="mt-6 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left text-xs text-slate-600 flex items-start gap-3">
            <ShieldCheck className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-slate-900">Required Permission: <span className="font-mono text-indigo-600">{requiredPermission}</span></p>
              <p className="mt-0.5 text-slate-500">{permissionInfo.desc}</p>
            </div>
          </div>
        )}

        {/* Demo Helper Box for Testing */}
        <div className="mt-6 p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 text-left">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
                Role-Based Access Control Demo
              </p>
              <p className="text-[11px] text-indigo-700/80 mt-0.5">
                Switch to Admin or Manager role to unlock this section:
              </p>
            </div>
            <button
              id="switch-to-admin-override-btn"
              onClick={() => switchUserRole('admin')}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-xs whitespace-nowrap"
            >
              Switch to Admin
            </button>
          </div>
        </div>

        {/* Back navigation */}
        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            id="access-denied-back-btn"
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Dashboard</span>
          </button>
        </div>
      </div>
    </div>
  );
};
