import React, { useState } from 'react';
import {
  MoreVertical,
  Edit2,
  Trash2,
  Shield,
  CheckCircle2,
  Clock,
  Ban,
  Mail,
  Phone,
  Building,
  KeyRound,
  UserCheck,
  ChevronDown,
  Lock,
  Layers
} from 'lucide-react';
import { UserProfile, UserRole, AppPermission } from '../../types';
import { useApp } from '../../context/AppContext';
import { RoleBadge } from '../common/Badge';

interface UserCardProps {
  user: UserProfile;
  onEdit: (user: UserProfile) => void;
  onDelete: (user: UserProfile) => void;
}

const ALL_ROLES: { id: UserRole; label: string }[] = [
  { id: 'admin', label: 'Admin' },
  { id: 'manager', label: 'Manager' },
  { id: 'accountant', label: 'Accountant' },
  { id: 'sales_staff', label: 'Sales Staff' },
];

export const UserCard: React.FC<UserCardProps> = ({ user, onEdit, onDelete }) => {
  const { currentUser, updateTeamMember, switchUser, showToast } = useApp();
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);

  const isCurrentSessionUser = currentUser?.id === user.id;

  const handleRoleSelect = (newRole: UserRole) => {
    updateTeamMember(user.id, { role: newRole });
    setIsRoleDropdownOpen(false);
    showToast('Role updated', `${user.name}'s role changed to ${newRole.toUpperCase().replace('_', ' ')}.`, 'success');
  };

  const handleToggleStatus = () => {
    if (user.isOwner) {
      showToast('Action Blocked', 'Cannot disable the primary workspace owner.', 'error');
      return;
    }
    const nextStatus = user.status === 'active' ? 'disabled' : 'active';
    updateTeamMember(user.id, { status: nextStatus });
    showToast('Status changed', `${user.name} is now ${nextStatus}.`, 'info');
  };

  // Extract avatar initials
  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  const userRole = user.role === 'staff' ? 'sales_staff' : user.role;

  return (
    <div
      id={`user-card-${user.id}`}
      className={`bg-white rounded-3xl border transition-all p-5 sm:p-6 shadow-2xs hover:shadow-sm relative flex flex-col justify-between ${
        isCurrentSessionUser
          ? 'border-indigo-300 ring-2 ring-indigo-500/10'
          : user.status === 'disabled'
          ? 'border-slate-200 opacity-60 bg-slate-50/50'
          : 'border-slate-200/80'
      }`}
    >
      <div>
        {/* Top Header Row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            {/* Avatar */}
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm text-white shadow-xs ${
                user.role === 'admin'
                  ? 'bg-gradient-to-br from-indigo-600 to-indigo-800'
                  : user.role === 'manager'
                  ? 'bg-gradient-to-br from-purple-600 to-purple-800'
                  : user.role === 'accountant'
                  ? 'bg-gradient-to-br from-emerald-600 to-emerald-800'
                  : 'bg-gradient-to-br from-amber-500 to-amber-700'
              }`}
            >
              {initials}
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm font-bold text-slate-900 leading-snug">{user.name}</h3>
                {user.isOwner && (
                  <span className="text-[10px] uppercase font-extrabold tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                    Owner
                  </span>
                )}
                {isCurrentSessionUser && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                    <UserCheck className="w-2.5 h-2.5" /> (You)
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 font-medium">{user.jobTitle || 'Team Member'}</p>
            </div>
          </div>

          {/* Quick Actions Dropdown / Status */}
          <div className="flex items-center gap-1.5">
            {user.status === 'active' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Active
              </span>
            )}
            {user.status === 'invited' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                <Clock className="w-3 h-3" /> Invited
              </span>
            )}
            {user.status === 'disabled' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                <Ban className="w-3 h-3" /> Disabled
              </span>
            )}
          </div>
        </div>

        {/* Contact & Department info */}
        <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-1 gap-1.5 text-xs text-slate-600">
          <div className="flex items-center gap-2 truncate">
            <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{user.email}</span>
          </div>
          {user.phone && (
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{user.phone}</span>
            </div>
          )}
          {user.department && (
            <div className="flex items-center gap-2">
              <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="text-slate-500">{user.department}</span>
            </div>
          )}
        </div>

        {/* Role & Permissions Details */}
        <div className="mt-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-indigo-600" /> Role Assignment
            </span>

            {/* Quick Role Switch Dropdown */}
            <div className="relative">
              <button
                id={`user-role-dropdown-btn-${user.id}`}
                onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
                className="flex items-center gap-1.5 text-xs font-bold text-slate-800 bg-white hover:bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-xl shadow-2xs transition-colors cursor-pointer"
              >
                <RoleBadge role={userRole} />
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {isRoleDropdownOpen && (
                <div
                  id={`user-role-menu-${user.id}`}
                  className="absolute right-0 mt-1 w-36 bg-white rounded-xl shadow-lg border border-slate-200 py-1 z-20 animate-in fade-in zoom-in-95 duration-100"
                >
                  <p className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Change Role
                  </p>
                  {ALL_ROLES.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => handleRoleSelect(r.id)}
                      className={`w-full text-left px-3 py-1.5 text-xs font-semibold flex items-center justify-between hover:bg-slate-50 cursor-pointer ${
                        userRole === r.id ? 'text-indigo-600 bg-indigo-50/50' : 'text-slate-700'
                      }`}
                    >
                      <span>{r.label}</span>
                      {userRole === r.id && <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Granular Permissions Badges */}
          <div>
            <p className="text-[11px] font-semibold text-slate-500 mb-1.5">Allowed Modules:</p>
            <div className="flex flex-wrap gap-1">
              {(user.permissions || []).length === 0 ? (
                <span className="text-[11px] text-slate-400 italic">No module permissions assigned</span>
              ) : (
                user.permissions?.map((p) => (
                  <span
                    key={p}
                    className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 shadow-2xs capitalize"
                  >
                    {p}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Card Action Buttons */}
      <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        {/* Switch Persona Test Button */}
        <button
          id={`switch-persona-btn-${user.id}`}
          onClick={() => switchUser(user.id)}
          title="Test app as this employee"
          className="flex items-center gap-1.5 text-xs font-bold text-indigo-700 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100/80 px-3 py-1.5 rounded-xl transition-colors cursor-pointer border border-indigo-100"
        >
          <KeyRound className="w-3.5 h-3.5" />
          <span>Login As</span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            id={`edit-user-btn-${user.id}`}
            onClick={() => onEdit(user)}
            title="Edit User & Permissions"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
          >
            <Edit2 className="w-4 h-4" />
          </button>

          {!user.isOwner && (
            <button
              id={`delete-user-btn-${user.id}`}
              onClick={() => onDelete(user)}
              title="Remove User"
              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
