import React, { useState, useEffect } from 'react';
import {
  X,
  UserPlus,
  Shield,
  Check,
  AlertCircle,
  Mail,
  Phone,
  Building,
  Briefcase,
  Layers,
  Lock,
  Sparkles,
  Info
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserProfile, UserRole, AppPermission } from '../../types';
import { ROLE_DEFINITIONS } from '../../data/mockData';

interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingUser?: UserProfile | null;
}

const AVAILABLE_PERMISSIONS: { key: AppPermission; label: string; description: string }[] = [
  { key: 'invoices', label: 'Invoices & Billing', description: 'Create, modify, view, and send client invoices' },
  { key: 'customers', label: 'Customers', description: 'Access customer accounts, contact details, and client directory' },
  { key: 'products', label: 'Products & Inventory', description: 'Modify item catalogs, pricing, and adjust stock quantities' },
  { key: 'payments', label: 'Payments & Receipts', description: 'Record payment collections and review receipts' },
  { key: 'expenses', label: 'Operating Expenses', description: 'Track business expenses and vendor disbursements' },
  { key: 'reports', label: 'Reports & P&L Analytics', description: 'Access executive Profit & Loss, margins, and sales analytics' },
  { key: 'settings', label: 'Settings & User Administration', description: 'Company profile, banking, tax rates, and team permissions' },
];

const DEFAULT_ROLE_PERMISSIONS: Record<UserRole, AppPermission[]> = {
  admin: ['invoices', 'customers', 'products', 'payments', 'expenses', 'reports', 'settings'],
  manager: ['invoices', 'customers', 'products', 'payments', 'expenses', 'reports'],
  accountant: ['invoices', 'payments', 'expenses', 'reports'],
  sales_staff: ['invoices', 'customers', 'products'],
  staff: ['invoices', 'customers', 'products'],
};

export const UserModal: React.FC<UserModalProps> = ({
  isOpen,
  onClose,
  editingUser,
}) => {
  const { addTeamMember, updateTeamMember, showToast } = useApp();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('Sales & Client Services');
  const [jobTitle, setJobTitle] = useState('');
  const [role, setRole] = useState<UserRole>('sales_staff');
  const [status, setStatus] = useState<'active' | 'invited' | 'disabled'>('active');
  const [permissions, setPermissions] = useState<AppPermission[]>(DEFAULT_ROLE_PERMISSIONS.sales_staff);
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  useEffect(() => {
    if (editingUser) {
      setName(editingUser.name);
      setEmail(editingUser.email);
      setPhone(editingUser.phone || '');
      setDepartment(editingUser.department || 'Operations');
      setJobTitle(editingUser.jobTitle || '');
      const userRole = editingUser.role === 'staff' ? 'sales_staff' : editingUser.role;
      setRole(userRole);
      setStatus(editingUser.status);
      setPermissions(
        editingUser.permissions && editingUser.permissions.length > 0
          ? editingUser.permissions
          : DEFAULT_ROLE_PERMISSIONS[userRole] || ['invoices', 'customers', 'products']
      );
    } else {
      setName('');
      setEmail('');
      setPhone('');
      setDepartment('Sales & Client Services');
      setJobTitle('Sales Executive');
      setRole('sales_staff');
      setStatus('active');
      setPermissions(DEFAULT_ROLE_PERMISSIONS.sales_staff);
    }
    setErrors({});
  }, [editingUser, isOpen]);

  if (!isOpen) return null;

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole);
    // Automatically update permissions to match the chosen role default
    setPermissions(DEFAULT_ROLE_PERMISSIONS[newRole] || ['invoices', 'customers', 'products']);
  };

  const togglePermission = (perm: AppPermission) => {
    if (permissions.includes(perm)) {
      setPermissions(permissions.filter((p) => p !== perm));
    } else {
      setPermissions([...permissions, perm]);
    }
  };

  const handleResetToRoleDefaults = () => {
    setPermissions(DEFAULT_ROLE_PERMISSIONS[role] || []);
    showToast('Reset Applied', `Permissions reset to ${role.toUpperCase()} defaults.`, 'info');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { name?: string; email?: string } = {};

    if (!name.trim()) newErrors.name = 'Full name is required';
    if (!email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    if (editingUser) {
      updateTeamMember(editingUser.id, {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        department: department.trim(),
        jobTitle: jobTitle.trim() || undefined,
        role,
        status,
        permissions,
      });
    } else {
      addTeamMember({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        department: department.trim(),
        jobTitle: jobTitle.trim() || undefined,
        role,
        status,
        permissions,
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150">
      <div
        id="user-employee-modal"
        className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8"
      >
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {editingUser ? 'Edit Employee & Permissions' : 'Add New Team Member'}
              </h2>
              <p className="text-xs text-slate-500">
                {editingUser
                  ? `Update ${editingUser.name}'s role and custom access permissions`
                  : 'Assign roles and grant role-based access permissions'}
              </p>
            </div>
          </div>
          <button
            id="close-user-modal-btn"
            onClick={onClose}
            className="w-8 h-8 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Section 1: Basic Information */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5" /> General Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="user-input-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sarah Jenkins"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-medium text-slate-900 bg-slate-50/50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-600 transition-all ${
                    errors.name ? 'border-rose-400 bg-rose-50/30' : 'border-slate-200'
                  }`}
                />
                {errors.name && <p className="text-[11px] text-rose-600 mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Work Email <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    id="user-input-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="sarah.jenkins@company.com"
                    className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-xs font-medium text-slate-900 bg-slate-50/50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-600 transition-all ${
                      errors.email ? 'border-rose-400 bg-rose-50/30' : 'border-slate-200'
                    }`}
                  />
                </div>
                {errors.email && <p className="text-[11px] text-rose-600 mt-1">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    id="user-input-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 019-2834"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 bg-slate-50/50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-600 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Department</label>
                <select
                  id="user-input-department"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 bg-slate-50/50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-600 transition-all"
                >
                  <option value="Executive Leadership">Executive Leadership</option>
                  <option value="Sales & Client Services">Sales & Client Services</option>
                  <option value="Operations">Operations</option>
                  <option value="Finance & Compliance">Finance & Compliance</option>
                  <option value="Inventory & Logistics">Inventory & Logistics</option>
                  <option value="Customer Support">Customer Support</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Job Title</label>
                <input
                  id="user-input-jobtitle"
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Senior Billing Specialist"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 bg-slate-50/50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-600 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Account Status</label>
                <select
                  id="user-input-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 bg-slate-50/50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-600 transition-all"
                >
                  <option value="active">Active (Full access)</option>
                  <option value="invited">Invited (Invitation pending)</option>
                  <option value="disabled">Disabled (Suspended)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Role Assignment */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-indigo-600" /> Assign System Role
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  id: 'admin',
                  label: 'Admin / Owner',
                  badge: 'Full Access',
                  desc: 'All business modules, P&L reports, and security settings.',
                  color: 'border-indigo-500 bg-indigo-50/30 text-indigo-900',
                },
                {
                  id: 'manager',
                  label: 'Manager',
                  badge: 'Operations',
                  desc: 'Invoices, customers, inventory, payments, expenses, reports.',
                  color: 'border-purple-500 bg-purple-50/30 text-purple-900',
                },
                {
                  id: 'accountant',
                  label: 'Accountant',
                  badge: 'Financials',
                  desc: 'Invoices, payments, expense audits, and tax P&L reporting.',
                  color: 'border-emerald-500 bg-emerald-50/30 text-emerald-900',
                },
                {
                  id: 'sales_staff',
                  label: 'Sales Staff',
                  badge: 'Billing Only',
                  desc: 'Client invoices, customer directory, and product lookup.',
                  color: 'border-amber-500 bg-amber-50/30 text-amber-900',
                },
              ].map((item) => {
                const isSelected = role === item.id;
                return (
                  <div
                    key={item.id}
                    id={`role-option-${item.id}`}
                    onClick={() => handleRoleChange(item.id as UserRole)}
                    className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                      isSelected
                        ? `${item.color} shadow-xs`
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-slate-900">{item.label}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                        {item.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-tight">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 3: Granular Permissions Control */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-indigo-600" /> Control Module Permissions
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Fine-grained permissions granted to this user.
                </p>
              </div>
              <button
                type="button"
                id="reset-permissions-btn"
                onClick={handleResetToRoleDefaults}
                className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/60 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
              >
                Reset to Role Defaults
              </button>
            </div>

            <div className="space-y-2">
              {AVAILABLE_PERMISSIONS.map((perm) => {
                const isChecked = permissions.includes(perm.key);
                return (
                  <label
                    key={perm.key}
                    id={`perm-toggle-${perm.key}`}
                    className={`flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer select-none ${
                      isChecked
                        ? 'bg-slate-50/90 border-indigo-200'
                        : 'bg-white border-slate-200 hover:bg-slate-50/50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => togglePermission(perm.key)}
                      className="mt-0.5 h-4 w-4 rounded-md border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">{perm.label}</span>
                        <span className="text-[10px] font-mono text-slate-400 font-medium">/{perm.key}</span>
                      </div>
                      <p className="text-[11px] text-slate-500">{perm.description}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Modal Actions */}
          <div className="pt-5 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              id="cancel-user-modal-btn"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="save-user-modal-btn"
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              {editingUser ? 'Save Changes' : 'Add Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
