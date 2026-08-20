import React, { useState } from 'react';
import {
  LayoutDashboard,
  FileText,
  Package,
  Users2,
  CreditCard,
  Receipt,
  BarChart3,
  Shield,
  Bell,
  Settings,
  LogOut,
  Sparkles,
  Building2,
  ChevronRight,
  ChevronDown,
  UserCheck,
  Lock
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { RoleBadge } from '../common/Badge';
import { UserRole } from '../../types';

interface SidebarProps {
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isMobileOpen, onCloseMobile }) => {
  const {
    activeTab,
    setActiveTab,
    unreadNotificationsCount,
    currentUser,
    userRole,
    switchUserRole,
    hasPermission,
    canAccessTab,
    logout,
    businessProfile,
    openOnboarding
  } = useApp();

  const [isRoleMenuOpen, setIsRoleMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, perm: null },
    { id: 'invoices', label: 'Invoices', icon: FileText, perm: 'invoices' as const },
    { id: 'products', label: 'Products & Stock', icon: Package, perm: 'products' as const },
    { id: 'customers', label: 'Customers', icon: Users2, perm: 'customers' as const },
    { id: 'payments', label: 'Payments', icon: CreditCard, perm: 'payments' as const },
    { id: 'expenses', label: 'Expenses', icon: Receipt, perm: 'expenses' as const },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3, perm: 'reports' as const },
    { id: 'users', label: 'Users & Permissions', icon: Shield, perm: 'settings' as const },
    { 
      id: 'notifications', 
      label: 'Notifications', 
      icon: Bell, 
      perm: null,
      badge: unreadNotificationsCount > 0 ? unreadNotificationsCount : undefined 
    },
    { id: 'settings', label: 'Settings', icon: Settings, perm: 'settings' as const },
  ];

  const handleNavClick = (tabId: string) => {
    setActiveTab(tabId);
    onCloseMobile();
  };

  const currentRoleNormalized: UserRole = userRole === 'staff' ? 'sales_staff' : userRole;

  const rolesList: { role: UserRole; label: string }[] = [
    { role: 'admin', label: 'Admin / Owner' },
    { role: 'manager', label: 'Manager' },
    { role: 'accountant', label: 'Accountant' },
    { role: 'sales_staff', label: 'Sales Staff' },
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        id="main-sidebar"
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-72 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800 shrink-0 transition-transform duration-300 ease-in-out ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } no-print`}
      >
        {/* Brand Header */}
        <div className="p-6 pb-5 border-b border-slate-800/80">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 via-teal-500 to-emerald-600 text-slate-950 flex items-center justify-center font-black text-2xl shadow-lg shadow-emerald-500/25 shrink-0 ring-2 ring-emerald-400/30">
              BB
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="font-black text-2xl text-white tracking-wider">
                  BILLBOSS
                </span>
                <span className="text-[9px] uppercase font-extrabold tracking-wider px-1.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  PRO
                </span>
              </div>
              <p className="text-[11px] font-semibold text-emerald-400 tracking-tight mt-0.5">
                Smart Billing. simple Business.
              </p>
              <p className="text-xs text-slate-400 truncate mt-1">
                {businessProfile.name || 'Apex Digital'}
              </p>
            </div>
          </div>
        </div>

        {/* Role Quick Selector */}
        <div className="px-4 pt-3 pb-1 relative">
          <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="text-left min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Active Role</p>
                <p className="text-xs font-bold text-white truncate capitalize">{currentRoleNormalized.replace('_', ' ')}</p>
              </div>
            </div>

            <button
              id="switch-role-sidebar-btn"
              onClick={() => setIsRoleMenuOpen(!isRoleMenuOpen)}
              title="Change active simulation role"
              className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 bg-slate-900/80 hover:bg-slate-900 border border-slate-700 px-2 py-1 rounded-lg transition-colors cursor-pointer"
            >
              <span>Switch</span>
              <ChevronDown className="w-3 h-3" />
            </button>
          </div>

          {/* Role Dropdown Menu */}
          {isRoleMenuOpen && (
            <div
              id="sidebar-role-dropdown"
              className="absolute left-4 right-4 mt-1 bg-slate-800 border border-slate-700 rounded-2xl p-1.5 shadow-xl z-50 space-y-1"
            >
              <p className="px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Simulate Persona
              </p>
              {rolesList.map((r) => (
                <button
                  key={r.role}
                  id={`sidebar-select-role-${r.role}`}
                  onClick={() => {
                    switchUserRole(r.role);
                    setIsRoleMenuOpen(false);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center justify-between transition-colors cursor-pointer ${
                    currentRoleNormalized === r.role
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'text-slate-300 hover:bg-slate-700/80 hover:text-white'
                  }`}
                >
                  <span>{r.label}</span>
                  {currentRoleNormalized === r.role && <UserCheck className="w-3.5 h-3.5 text-emerald-400" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Main Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-4 py-3 space-y-1">
          <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Main Menu
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const hasAccess = canAccessTab(item.id);

            return (
              <button
                key={item.id}
                id={`sidebar-nav-${item.id}`}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all group cursor-pointer ${
                  isActive
                    ? 'bg-slate-800 text-white font-semibold shadow-xs border border-slate-700'
                    : hasAccess
                    ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                    : 'text-slate-500 hover:text-slate-400 hover:bg-slate-800/30 opacity-70'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 transition-colors ${
                      isActive
                        ? 'text-emerald-400'
                        : hasAccess
                        ? 'text-slate-400 group-hover:text-slate-300'
                        : 'text-slate-600'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  {!hasAccess && (
                    <span title="Access restricted for your current role" className="p-1 rounded-md bg-slate-800 text-slate-500">
                      <Lock className="w-3 h-3" />
                    </span>
                  )}
                  {item.badge !== undefined && (
                    <span className="px-2 py-0.5 text-xs font-bold bg-rose-500 text-white rounded-full">
                      {item.badge}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </nav>

        {/* Quick onboarding link card */}
        <div className="p-4 pt-1">
          <button
            id="relaunch-wizard-btn"
            onClick={openOnboarding}
            className="w-full bg-gradient-to-r from-emerald-900/40 to-slate-800 border border-emerald-500/20 hover:border-emerald-500/40 rounded-xl p-3 text-left flex items-center justify-between transition-all group cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-white">Setup Wizard</p>
                <p className="text-[11px] text-slate-400">Revisit 5-step onboarding</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-white transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>

        {/* User profile footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-sm text-slate-300 shrink-0">
                {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  {currentUser?.name || 'Guest User'}
                </p>
                <p className="text-[11px] text-slate-400 truncate">
                  {currentUser?.email || 'guest@billboss.io'}
                </p>
              </div>
            </div>

            <button
              id="sidebar-logout-btn"
              onClick={logout}
              title="Sign Out"
              className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors shrink-0 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
