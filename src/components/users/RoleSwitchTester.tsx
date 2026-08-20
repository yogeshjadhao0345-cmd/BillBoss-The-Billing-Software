import React from 'react';
import { ShieldCheck, ShieldAlert, Sparkles, UserCheck, KeyRound, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';

export const RoleSwitchTester: React.FC = () => {
  const { currentUser, userRole, switchUserRole, teamMembers, switchUser } = useApp();

  const roleButtons: { role: UserRole; label: string; desc: string; color: string }[] = [
    {
      role: 'admin',
      label: 'Admin / Owner',
      desc: 'Full Access (All 7 modules)',
      color: 'bg-indigo-600 text-white shadow-indigo-500/20',
    },
    {
      role: 'manager',
      label: 'Manager',
      desc: 'Operations (No settings)',
      color: 'bg-purple-600 text-white shadow-purple-500/20',
    },
    {
      role: 'accountant',
      label: 'Accountant',
      desc: 'Financials & P&L (No products catalog)',
      color: 'bg-emerald-600 text-white shadow-emerald-500/20',
    },
    {
      role: 'sales_staff',
      label: 'Sales Staff',
      desc: 'Sales & Billing (No expenses, profit, reports)',
      color: 'bg-amber-600 text-white shadow-amber-500/20',
    },
  ];

  const activeRole = userRole === 'staff' ? 'sales_staff' : userRole;

  return (
    <div
      id="role-switch-tester-panel"
      className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white p-4 sm:p-5 rounded-3xl border border-slate-700 shadow-md relative overflow-hidden"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Left explanation */}
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <h3 className="text-sm font-extrabold tracking-tight text-white">
              Live Role-Based Access Control (RBAC) Tester
            </h3>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-indigo-500/30 text-indigo-300 border border-indigo-500/40 px-2 py-0.5 rounded-full">
              Simulator
            </span>
          </div>
          <p className="text-xs text-slate-300 max-w-xl">
            Currently acting as: <strong className="text-emerald-400 capitalize">{currentUser?.name} ({activeRole.replace('_', ' ')})</strong>.
            Click below to instantly preview what each role sees and verify security boundaries.
          </p>
        </div>

        {/* Role switch pill buttons */}
        <div className="flex items-center flex-wrap gap-2">
          {roleButtons.map((btn) => {
            const isSelected = activeRole === btn.role;
            return (
              <button
                key={btn.role}
                id={`tester-role-btn-${btn.role}`}
                onClick={() => switchUserRole(btn.role)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-xs ${
                  isSelected
                    ? `${btn.color} ring-2 ring-white/60 scale-[1.02]`
                    : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700'
                }`}
              >
                <span>{btn.label}</span>
                {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
