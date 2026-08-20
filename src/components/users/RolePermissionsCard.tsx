import React from 'react';
import { Shield, Check, X, ShieldAlert, Sparkles, Lock, Layers } from 'lucide-react';
import { AppPermission, UserRole } from '../../types';

interface RolePermissionsCardProps {
  onSelectRoleFilter?: (role: UserRole) => void;
}

const ALL_PERMISSIONS: { key: AppPermission; label: string; description: string }[] = [
  { key: 'invoices', label: 'Invoices & Billing', description: 'Create, edit, view, and send invoices' },
  { key: 'customers', label: 'Customer Directory', description: 'Manage client directory and view balances' },
  { key: 'products', label: 'Products & Inventory', description: 'Modify catalog, price lists, and stock levels' },
  { key: 'payments', label: 'Payment Receipts', description: 'Record payments and review collection receipts' },
  { key: 'expenses', label: 'Operating Expenses', description: 'Log business costs and vendor expenditures' },
  { key: 'reports', label: 'Reports & P&L', description: 'Executive Profit & Loss, sales analytics, and margins' },
  { key: 'settings', label: 'Business & Security Settings', description: 'Company profile, banking, tax, and user access' },
];

const ROLES_INFO: {
  role: UserRole;
  title: string;
  badge: string;
  badgeBg: string;
  description: string;
  permissions: AppPermission[];
}[] = [
  {
    role: 'admin',
    title: 'Business Owner / Admin',
    badge: 'Full Access',
    badgeBg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    description: 'Complete unrestricted command over all business modules, financial data, and user management.',
    permissions: ['invoices', 'customers', 'products', 'payments', 'expenses', 'reports', 'settings'],
  },
  {
    role: 'manager',
    title: 'Operations Manager',
    badge: 'Operational Authority',
    badgeBg: 'bg-purple-50 text-purple-700 border-purple-200',
    description: 'Manages sales operations, customer relations, inventory stock, payment collections, and view reports.',
    permissions: ['invoices', 'customers', 'products', 'payments', 'expenses', 'reports'],
  },
  {
    role: 'accountant',
    title: 'Accountant',
    badge: 'Financial & Ledger',
    badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    description: 'Manages incoming payments, records business expenses, tracks tax deductibility, and audits P&L reports.',
    permissions: ['invoices', 'payments', 'expenses', 'reports'],
  },
  {
    role: 'sales_staff',
    title: 'Sales Staff',
    badge: 'Frontline Billing',
    badgeBg: 'bg-amber-50 text-amber-700 border-amber-200',
    description: 'Handles client invoice generation, client directory lookup, and product browsing without seeing company profit margins or expenses.',
    permissions: ['invoices', 'customers', 'products'],
  },
];

export const RolePermissionsCard: React.FC<RolePermissionsCardProps> = () => {
  return (
    <div id="role-permissions-matrix-container" className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Shield className="w-4 h-4 text-indigo-600" />
            Role-Based Access Control (RBAC) Policy Matrix
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Default permission scopes across all system roles. Granular overrides can also be applied per individual employee.
          </p>
        </div>
      </div>

      {/* Responsive Matrix Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[700px]">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <th className="py-3 px-4 font-semibold w-1/3">Permission Scope</th>
              {ROLES_INFO.map((r) => (
                <th key={r.role} className="py-3 px-4 text-center">
                  <div className="flex flex-col items-center gap-0.5">
                    <span className="text-slate-900 font-bold">{r.title.split('/')[0]}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border ${r.badgeBg} font-semibold`}>
                      {r.badge}
                    </span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {ALL_PERMISSIONS.map((perm) => (
              <tr key={perm.key} className="hover:bg-slate-50/60 transition-colors">
                <td className="py-3.5 px-4">
                  <p className="font-bold text-slate-900">{perm.label}</p>
                  <p className="text-[11px] text-slate-500 leading-tight">{perm.description}</p>
                </td>
                {ROLES_INFO.map((r) => {
                  const hasAccess = r.permissions.includes(perm.key);
                  return (
                    <td key={`${r.role}-${perm.key}`} className="py-3.5 px-4 text-center">
                      {hasAccess ? (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200">
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        </span>
                      ) : (
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-slate-400">
                          <X className="w-3.5 h-3.5 stroke-[2]" />
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Security note footer */}
      <div className="p-4 bg-indigo-50/50 border-t border-indigo-100/60 flex items-center gap-2.5 text-xs text-indigo-900">
        <Lock className="w-4 h-4 text-indigo-600 shrink-0" />
        <span>
          <strong>Security Isolation:</strong> Employees assigned to <em>Sales Staff</em> are strictly prohibited from viewing business profit figures, vendor expense records, and sensitive corporate banking data.
        </span>
      </div>
    </div>
  );
};
