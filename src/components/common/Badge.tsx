import React from 'react';
import { InvoiceStatus, UserRole, PaymentMode } from '../../types';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'purple';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  dot?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'md',
  className = '',
  dot = false,
}) => {
  const variantStyles = {
    default: 'bg-slate-100 text-slate-700 border-slate-200',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    warning: 'bg-amber-50 text-amber-700 border-amber-200/70',
    danger: 'bg-rose-50 text-rose-700 border-rose-200/70',
    info: 'bg-sky-50 text-sky-700 border-sky-200/70',
    neutral: 'bg-slate-100 text-slate-600 border-slate-200',
    purple: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
  };

  const dotColors = {
    default: 'bg-slate-500',
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-rose-500',
    info: 'bg-sky-500',
    neutral: 'bg-slate-400',
    purple: 'bg-indigo-500',
  };

  const sizeStyles = {
    sm: 'px-2 py-0.5 text-xs font-medium',
    md: 'px-2.5 py-1 text-xs font-semibold',
    lg: 'px-3 py-1.5 text-sm font-semibold',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border whitespace-nowrap ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotColors[variant]}`} />}
      {children}
    </span>
  );
};

export const InvoiceStatusBadge: React.FC<{ status: InvoiceStatus }> = ({ status }) => {
  switch (status) {
    case 'paid':
      return <Badge variant="success" dot>Paid</Badge>;
    case 'sent':
      return <Badge variant="info" dot>Sent</Badge>;
    case 'pending':
      return <Badge variant="warning" dot>Pending</Badge>;
    case 'overdue':
      return <Badge variant="danger" dot>Overdue</Badge>;
    case 'draft':
      return <Badge variant="neutral" dot>Draft</Badge>;
    case 'cancelled':
      return <Badge variant="danger" dot>Cancelled</Badge>;
    default:
      return <Badge variant="default">{status}</Badge>;
  }
};

export const PaymentModeBadge: React.FC<{ mode: PaymentMode }> = ({ mode }) => {
  switch (mode) {
    case 'cash':
      return <Badge variant="warning" size="sm">Cash</Badge>;
    case 'upi':
      return <Badge variant="success" size="sm">UPI</Badge>;
    case 'bank_transfer':
      return <Badge variant="info" size="sm">Bank Transfer</Badge>;
    case 'credit_card':
      return <Badge variant="purple" size="sm">Credit Card</Badge>;
    case 'debit_card':
      return <Badge variant="info" size="sm">Debit Card</Badge>;
    case 'stripe':
      return <Badge variant="purple" size="sm">Stripe</Badge>;
    case 'cheque':
      return <Badge variant="neutral" size="sm">Cheque</Badge>;
    case 'other':
      return <Badge variant="neutral" size="sm">Other</Badge>;
    default:
      return <Badge variant="neutral" size="sm">{mode}</Badge>;
  }
};

export const RoleBadge: React.FC<{ role: UserRole }> = ({ role }) => {
  switch (role) {
    case 'admin':
      return <Badge variant="purple" size="sm" dot>Admin</Badge>;
    case 'manager':
      return <Badge variant="info" size="sm" dot>Manager</Badge>;
    case 'accountant':
      return <Badge variant="success" size="sm" dot>Accountant</Badge>;
    case 'sales_staff':
    case 'staff':
      return <Badge variant="warning" size="sm" dot>Sales Staff</Badge>;
    default:
      return <Badge variant="neutral" size="sm">{role}</Badge>;
  }
};
