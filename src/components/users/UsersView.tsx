import React, { useState, useMemo } from 'react';
import {
  Users,
  UserPlus,
  Shield,
  Search,
  Filter,
  SlidersHorizontal,
  Lock,
  Layers,
  CheckCircle2,
  Clock,
  Ban,
  LayoutGrid,
  List,
  AlertTriangle,
  Building,
  KeyRound,
  ShieldCheck,
  ShieldAlert,
  ArrowRight,
  Sparkles,
  Info
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserProfile, UserRole } from '../../types';
import { UserModal } from './UserModal';
import { UserCard } from './UserCard';
import { RolePermissionsCard } from './RolePermissionsCard';
import { RoleSwitchTester } from './RoleSwitchTester';
import { RoleBadge } from '../common/Badge';

export const UsersView: React.FC = () => {
  const { teamMembers, deleteTeamMember, currentUser, userRole, hasPermission } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'users' | 'matrix' | 'security'>('users');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [userToDelete, setUserToDelete] = useState<UserProfile | null>(null);

  // Departments list for filtering
  const allDepartments = useMemo(() => {
    const set = new Set<string>();
    teamMembers.forEach((u) => {
      if (u.department) set.add(u.department);
    });
    return Array.from(set);
  }, [teamMembers]);

  // Statistics
  const stats = useMemo(() => {
    const total = teamMembers.length;
    const active = teamMembers.filter((u) => u.status === 'active').length;
    const invited = teamMembers.filter((u) => u.status === 'invited').length;
    const admins = teamMembers.filter((u) => u.role === 'admin').length;
    const managers = teamMembers.filter((u) => u.role === 'manager').length;
    const accountants = teamMembers.filter((u) => u.role === 'accountant').length;
    const sales = teamMembers.filter((u) => u.role === 'sales_staff' || u.role === 'staff').length;

    return { total, active, invited, admins, managers, accountants, sales };
  }, [teamMembers]);

  // Filtered Users
  const filteredUsers = useMemo(() => {
    return teamMembers.filter((u) => {
      const matchesSearch =
        u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (u.department && u.department.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (u.jobTitle && u.jobTitle.toLowerCase().includes(searchQuery.toLowerCase()));

      const userRoleNormalized = u.role === 'staff' ? 'sales_staff' : u.role;
      const matchesRole = roleFilter === 'all' || userRoleNormalized === roleFilter;
      const matchesDept = departmentFilter === 'all' || u.department === departmentFilter;
      const matchesStatus = statusFilter === 'all' || u.status === statusFilter;

      return matchesSearch && matchesRole && matchesDept && matchesStatus;
    });
  }, [teamMembers, searchQuery, roleFilter, departmentFilter, statusFilter]);

  const handleOpenAddModal = () => {
    setEditingUser(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (user: UserProfile) => {
    setEditingUser(user);
    setIsModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (userToDelete) {
      deleteTeamMember(userToDelete.id);
      setUserToDelete(null);
    }
  };

  return (
    <div id="users-module-container" className="space-y-6 animate-in fade-in duration-200">
      {/* Role Switcher Sandbox / Tester */}
      <RoleSwitchTester />

      {/* Main Header & Overview */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <Users className="w-7 h-7 text-indigo-600" />
            Users & Permissions Management
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Empower the business owner to add employees, assign secure roles, and enforce strict module-level permissions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="add-employee-main-btn"
            onClick={handleOpenAddModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Employee</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-2xs">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Staff</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{stats.total}</p>
          <div className="flex items-center gap-1 text-[11px] text-emerald-600 font-semibold mt-1">
            <span>{stats.active} Active</span>
            {stats.invited > 0 && <span className="text-amber-600">({stats.invited} Invited)</span>}
          </div>
        </div>

        <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-2xs">
          <p className="text-[11px] font-bold text-indigo-600 uppercase tracking-wider">Admins / Owners</p>
          <p className="text-2xl font-black text-indigo-950 mt-1">{stats.admins}</p>
          <p className="text-[11px] text-slate-500 mt-1 font-medium">Unrestricted Master Control</p>
        </div>

        <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-2xs">
          <p className="text-[11px] font-bold text-purple-600 uppercase tracking-wider">Managers & Accountants</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{stats.managers + stats.accountants}</p>
          <p className="text-[11px] text-slate-500 mt-1 font-medium">{stats.managers} Ops / {stats.accountants} Finance</p>
        </div>

        <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-2xs">
          <p className="text-[11px] font-bold text-amber-600 uppercase tracking-wider">Sales Staff</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{stats.sales}</p>
          <p className="text-[11px] text-slate-500 mt-1 font-medium">Billing restricted from P&L</p>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center justify-between border-b border-slate-200 gap-4 flex-wrap pb-1">
        <div className="flex items-center gap-2">
          <button
            id="tab-btn-users-list"
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'users'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Employees ({teamMembers.length})</span>
          </button>

          <button
            id="tab-btn-rbac-matrix"
            onClick={() => setActiveTab('matrix')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'matrix'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Role Permissions Matrix</span>
          </button>

          <button
            id="tab-btn-security-policy"
            onClick={() => setActiveTab('security')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'security'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Security & Information Isolation</span>
          </button>
        </div>

        {activeTab === 'users' && (
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              id="view-grid-btn"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'grid' ? 'bg-white shadow-2xs text-indigo-600 font-bold' : 'text-slate-500'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              id="view-table-btn"
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'table' ? 'bg-white shadow-2xs text-indigo-600 font-bold' : 'text-slate-500'
              }`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Main Tab Content */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          {/* Filter and Search Bar */}
          <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-3">
            {/* Search */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                id="search-users-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search staff by name, email, role..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 bg-slate-50/50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-600 transition-all"
              />
            </div>

            {/* Quick Filters */}
            <div className="flex items-center gap-2 w-full md:w-auto flex-wrap">
              {/* Role Filter */}
              <select
                id="role-filter-select"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-slate-50/50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-600 transition-all cursor-pointer"
              >
                <option value="all">All Roles</option>
                <option value="admin">Admin / Owner</option>
                <option value="manager">Manager</option>
                <option value="accountant">Accountant</option>
                <option value="sales_staff">Sales Staff</option>
              </select>

              {/* Department Filter */}
              {allDepartments.length > 0 && (
                <select
                  id="department-filter-select"
                  value={departmentFilter}
                  onChange={(e) => setDepartmentFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-slate-50/50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-600 transition-all cursor-pointer"
                >
                  <option value="all">All Departments</option>
                  {allDepartments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              )}

              {/* Status Filter */}
              <select
                id="status-filter-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-slate-50/50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-600 transition-all cursor-pointer"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="invited">Pending Invite</option>
                <option value="disabled">Disabled</option>
              </select>
            </div>
          </div>

          {/* Users Output */}
          {filteredUsers.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-2xs">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">No staff members match the current filter</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Try clearing your search query or adjusting role and department filter criteria.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setRoleFilter('all');
                  setDepartmentFilter('all');
                  setStatusFilter('all');
                }}
                className="mt-4 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredUsers.map((user) => (
                <UserCard
                  key={user.id}
                  user={user}
                  onEdit={handleOpenEditModal}
                  onDelete={(u) => setUserToDelete(u)}
                />
              ))}
            </div>
          ) : (
            /* Table View */
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[760px]">
                  <thead>
                    <tr className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      <th className="py-3.5 px-4">Employee</th>
                      <th className="py-3.5 px-4">Contact</th>
                      <th className="py-3.5 px-4">Department</th>
                      <th className="py-3.5 px-4">Role</th>
                      <th className="py-3.5 px-4">Permissions</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredUsers.map((user) => {
                      const userRole = user.role === 'staff' ? 'sales_staff' : user.role;
                      return (
                        <tr key={user.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                                {user.name[0]}
                              </div>
                              <div>
                                <p className="font-bold text-slate-900">{user.name}</p>
                                <p className="text-[11px] text-slate-500">{user.jobTitle || 'Team Member'}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-slate-600">
                            <p>{user.email}</p>
                            {user.phone && <p className="text-[11px] text-slate-400">{user.phone}</p>}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600">
                            {user.department || 'General'}
                          </td>
                          <td className="py-3.5 px-4">
                            <RoleBadge role={userRole} />
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex flex-wrap gap-1 max-w-[200px]">
                              {user.permissions?.map((p) => (
                                <span
                                  key={p}
                                  className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-medium capitalize"
                                >
                                  {p}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            {user.status === 'active' && (
                              <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold text-[11px]">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Active
                              </span>
                            )}
                            {user.status === 'invited' && (
                              <span className="inline-flex items-center gap-1 text-amber-700 font-semibold text-[11px]">
                                <Clock className="w-3 h-3" /> Invited
                              </span>
                            )}
                            {user.status === 'disabled' && (
                              <span className="inline-flex items-center gap-1 text-rose-700 font-semibold text-[11px]">
                                <Ban className="w-3 h-3" /> Disabled
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleOpenEditModal(user)}
                                className="px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                              >
                                Edit
                              </button>
                              {!user.isOwner && (
                                <button
                                  onClick={() => setUserToDelete(user)}
                                  className="px-2 py-1 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                >
                                  Remove
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Permissions Matrix Tab */}
      {activeTab === 'matrix' && <RolePermissionsCard />}

      {/* Security & Information Isolation Tab */}
      {activeTab === 'security' && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-2xs">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Business Data Isolation & Protection Policies
                </h3>
                <p className="text-xs text-slate-500">
                  How BillBoss guarantees that sensitive business financials are securely protected from unauthorized staff.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100 font-bold">
                  1
                </div>
                <h4 className="text-xs font-bold text-slate-900">Sales Staff Financial Blindness</h4>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Frontline sales staff are restricted to issuing client invoices and managing product catalogs. They cannot access corporate operating expenses, vendor payouts, or master profit margins.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100 font-bold">
                  2
                </div>
                <h4 className="text-xs font-bold text-slate-900">Accounting Ledger Separation</h4>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Accountants have focused visibility into payment receipts, operating expense records, and tax-ready P&L statements without administrative access to modify business ownership profiles or alter team logins.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100 font-bold">
                  3
                </div>
                <h4 className="text-xs font-bold text-slate-900">Admin Master Authority</h4>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Only verified Administrators and the Primary Business Owner can add new staff, elevate user privileges, view complete audit logs, or configure sensitive corporate banking configurations.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit User Modal */}
      <UserModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingUser={editingUser}
      />

      {/* Delete User Confirmation Modal */}
      {userToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 p-6 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-100">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="text-center">
              <h3 className="text-base font-bold text-slate-900">Remove Staff Member?</h3>
              <p className="text-xs text-slate-600 mt-1">
                Are you sure you want to remove <strong className="text-slate-900">{userToDelete.name}</strong> ({userToDelete.email}) from the workspace? They will immediately lose access to all business modules.
              </p>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                id="cancel-delete-user-btn"
                onClick={() => setUserToDelete(null)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                id="confirm-delete-user-btn"
                onClick={handleConfirmDelete}
                className="w-full px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
              >
                Remove User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
