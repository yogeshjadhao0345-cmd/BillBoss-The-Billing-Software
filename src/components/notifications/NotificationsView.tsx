import React, { useState, useMemo } from 'react';
import {
  Bell,
  CheckCircle2,
  AlertTriangle,
  FileText,
  CreditCard,
  Package,
  Info,
  Trash2,
  CheckCheck,
  Search,
  Filter,
  ArrowRight,
  Sparkles,
  Clock,
  ExternalLink
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NotificationItem } from '../../types';

export const NotificationsView: React.FC = () => {
  const {
    notifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
    setActiveTab,
    showToast
  } = useApp();

  const [filterType, setFilterType] = useState<string>('all');
  const [filterRead, setFilterRead] = useState<'all' | 'unread' | 'read'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Filtered notifications
  const filteredNotifications = useMemo(() => {
    return notifications.filter((notif) => {
      // Type filter
      if (filterType !== 'all' && notif.type !== filterType) {
        return false;
      }

      // Read status filter
      if (filterRead === 'unread' && notif.read) return false;
      if (filterRead === 'read' && !notif.read) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesTitle = notif.title.toLowerCase().includes(q);
        const matchesMsg = notif.message.toLowerCase().includes(q);
        if (!matchesTitle && !matchesMsg) return false;
      }

      return true;
    });
  }, [notifications, filterType, filterRead, searchQuery]);

  const handleNotificationClick = (notif: NotificationItem) => {
    markNotificationRead(notif.id);
    if (notif.linkTab) {
      setActiveTab(notif.linkTab);
      showToast('Navigated', `Switched to ${notif.linkTab.toUpperCase()} module.`, 'info');
    }
  };

  const getNotificationIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'inventory':
        return <Package className="w-5 h-5 text-amber-500" />;
      case 'invoice':
        return <FileText className="w-5 h-5 text-emerald-500" />;
      case 'payment':
        return <CreditCard className="w-5 h-5 text-sky-500" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-rose-500" />;
      case 'system':
      default:
        return <Info className="w-5 h-5 text-indigo-500" />;
    }
  };

  const getNotificationBg = (type: NotificationItem['type']) => {
    switch (type) {
      case 'inventory':
        return 'bg-amber-500/10 border-amber-500/20';
      case 'invoice':
        return 'bg-emerald-500/10 border-emerald-500/20';
      case 'payment':
        return 'bg-sky-500/10 border-sky-500/20';
      case 'warning':
        return 'bg-rose-500/10 border-rose-500/20';
      case 'system':
      default:
        return 'bg-indigo-500/10 border-indigo-500/20';
    }
  };

  const formatTimestamp = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return timestamp;
    }
  };

  return (
    <div id="notifications-view" className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 flex items-center justify-center relative">
            <Bell className="w-6 h-6" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white font-bold text-[10px] rounded-full flex items-center justify-center ring-2 ring-white animate-pulse">
                {unreadNotificationsCount}
              </span>
            )}
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              Notifications & Activity Center
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Real-time stock alerts, invoice tracking, payment confirmations, and system notices
            </p>
          </div>
        </div>

        {/* Global actions */}
        <div className="flex items-center gap-2">
          {unreadNotificationsCount > 0 && (
            <button
              id="mark-all-read-btn"
              onClick={markAllNotificationsRead}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-xs transition-all shadow-xs cursor-pointer"
            >
              <CheckCheck className="w-4 h-4 text-emerald-400" />
              <span>Mark All as Read</span>
            </button>
          )}
          {notifications.length > 0 && (
            <button
              id="clear-all-notifs-btn"
              onClick={() => {
                if (confirm('Clear all notifications? This action cannot be undone.')) {
                  clearNotifications();
                  showToast('Notifications Cleared', 'All notices have been cleared.', 'info');
                }
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-600 font-semibold rounded-xl text-xs border border-slate-200 hover:border-rose-200 transition-all cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear History</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="notifications-search-input"
            type="text"
            placeholder="Search notifications by keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-slate-800 transition-all"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Type Filter */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
            {['all', 'inventory', 'invoice', 'payment', 'system'].map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                  filterType === type
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {type === 'all' ? 'All Types' : type}
              </button>
            ))}
          </div>

          {/* Read/Unread Filter */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
            {(['all', 'unread', 'read'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilterRead(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                  filterRead === status
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {filteredNotifications.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center shadow-xs">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
              <Bell className="w-8 h-8" />
            </div>
            <h3 className="text-base font-bold text-slate-800">No notifications found</h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto mt-1">
              {searchQuery || filterType !== 'all' || filterRead !== 'all'
                ? 'Try clearing your search query or filters to see more activity.'
                : "You're completely caught up! New invoice updates, payments, and stock alerts will appear here."}
            </p>
            {(searchQuery || filterType !== 'all' || filterRead !== 'all') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setFilterType('all');
                  setFilterRead('all');
                }}
                className="mt-4 px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-slate-800 transition-all cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          filteredNotifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => handleNotificationClick(notif)}
              className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer flex items-start gap-4 ${
                notif.read
                  ? 'bg-white border-slate-200/80 hover:border-slate-300 hover:bg-slate-50/50'
                  : 'bg-slate-50 border-emerald-300/60 shadow-xs hover:border-emerald-400 hover:bg-emerald-50/20'
              }`}
            >
              {/* Icon */}
              <div
                className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${getNotificationBg(
                  notif.type
                )}`}
              >
                {getNotificationIcon(notif.type)}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div className="flex items-center gap-2">
                    <h4
                      className={`text-sm font-bold truncate ${
                        notif.read ? 'text-slate-800' : 'text-slate-950 font-extrabold'
                      }`}
                    >
                      {notif.title}
                    </h4>
                    {!notif.read && (
                      <span className="w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-emerald-200 shrink-0" />
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-400 text-xs shrink-0 font-medium">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{formatTimestamp(notif.timestamp)}</span>
                  </div>
                </div>

                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{notif.message}</p>

                {/* Link Action */}
                {notif.linkTab && (
                  <div className="mt-2.5 flex items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-700">
                    <span>Open {notif.linkTab.toUpperCase()}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>

              {/* Read toggle */}
              <div className="shrink-0 flex items-center gap-1">
                {!notif.read ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      markNotificationRead(notif.id);
                    }}
                    title="Mark as read"
                    className="p-1.5 text-slate-400 hover:text-emerald-600 rounded-lg hover:bg-slate-200/60 transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                ) : (
                  <span className="text-[10px] text-slate-400 font-semibold px-2 py-0.5 rounded-md bg-slate-100">
                    Read
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
