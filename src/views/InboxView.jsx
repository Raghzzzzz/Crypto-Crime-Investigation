import React, { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import useAuth from '../hooks/useAuth';
import inboxService from '../services/inboxService';
import Loader from '../components/common/Loader';
import {
  Inbox,
  Mail,
  CheckCircle2,
  XCircle,
  Clock,
  Briefcase,
  AlertTriangle,
  RefreshCw,
  Search,
  Filter,
  Check,
  FolderLock,
  UserCheck,
  Bell,
  ShieldAlert,
  ArrowRight,
  ExternalLink,
  Tag,
  Eye
} from 'lucide-react';

export default function InboxView({ onNavigate }) {
  const { user, userRole } = useAuth();
  const [inboxItems, setInboxItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filterType, setFilterType] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState(null);
  const [statusMessage, setStatusMessage] = useState(null);

  const fetchInboxData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await inboxService.getInbox();
      const payload = res?.data || res || {};
      const items = Array.isArray(payload.items) ? payload.items : (Array.isArray(payload) ? payload : []);
      setInboxItems(items);
      setUnreadCount(typeof payload.unreadCount === 'number' ? payload.unreadCount : items.filter(i => !i.read).length);
    } catch (err) {
      console.error('Failed to fetch inbox notifications:', err);
      setError('Unable to load investigation inbox. Please retry.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInboxData();
  }, [fetchInboxData]);

  // Real-time synchronization event listener
  useEffect(() => {
    const handleInboxSync = () => {
      fetchInboxData();
    };
    window.addEventListener('sentinel-inbox-sync', handleInboxSync);
    return () => {
      window.removeEventListener('sentinel-inbox-sync', handleInboxSync);
    };
  }, [fetchInboxData]);

  const handleAccept = async (item) => {
    setActionLoading(item.id);
    setStatusMessage(null);
    try {
      await inboxService.acceptInvitation(item.id);
      
      // Update local state immediately
      setInboxItems(prev => prev.map(i => i.id === item.id ? { ...i, status: 'ACCEPTED', read: true } : i));
      setUnreadCount(prev => Math.max(0, prev - 1));

      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });

      setStatusMessage({
        type: 'success',
        text: `Invitation accepted! You now have full clearance to collaborate on ${item.caseName || item.caseNumber || 'the case docket'}.`
      });

      // Dispatch global sync event so cases view updates immediately
      window.dispatchEvent(new CustomEvent('sentinel-case-sync'));
    } catch (err) {
      console.error('Accept invitation error:', err);
      setStatusMessage({
        type: 'error',
        text: err.message || 'Failed to accept case invitation.'
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleDecline = async (item) => {
    setActionLoading(item.id);
    setStatusMessage(null);
    try {
      await inboxService.declineInvitation(item.id);
      setInboxItems(prev => prev.map(i => i.id === item.id ? { ...i, status: 'DECLINED', read: true } : i));
      setUnreadCount(prev => Math.max(0, prev - 1));

      setStatusMessage({
        type: 'info',
        text: `Invitation declined. The Lead Investigator has been notified.`
      });
    } catch (err) {
      console.error('Decline invitation error:', err);
      setStatusMessage({
        type: 'error',
        text: err.message || 'Failed to decline case invitation.'
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleMarkAsRead = async (item) => {
    try {
      await inboxService.markAsRead(item.id);
      setInboxItems(prev => prev.map(i => i.id === item.id ? { ...i, read: true } : i));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.warn('Mark read error:', err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await inboxService.markAllAsRead();
      setInboxItems(prev => prev.map(i => ({ ...i, read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.warn('Mark all read error:', err);
    }
  };

  // Filter items
  const filteredItems = inboxItems.filter((item) => {
    const matchesFilter = (() => {
      if (filterType === 'ALL') return true;
      if (filterType === 'UNREAD') return !item.read;
      if (filterType === 'INVITATIONS') return item.type === 'CASE_INVITATION' || item.type === 'CASE_COLLABORATION_REQUEST';
      if (filterType === 'ASSIGNMENTS') return item.type === 'ASSIGNMENT_UPDATE';
      if (filterType === 'REVIEWS') return item.type === 'EVIDENCE_REVIEW_REQUEST';
      if (filterType === 'SYSTEM') return item.type === 'SYSTEM_NOTIFICATION';
      return true;
    })();

    const q = searchQuery.toLowerCase();
    const matchesSearch = !q ||
      (item.senderName && item.senderName.toLowerCase().includes(q)) ||
      (item.caseName && item.caseName.toLowerCase().includes(q)) ||
      (item.caseNumber && item.caseNumber.toLowerCase().includes(q)) ||
      (item.message && item.message.toLowerCase().includes(q)) ||
      (item.type && item.type.toLowerCase().includes(q));

    return matchesFilter && matchesSearch;
  });

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'CRITICAL':
        return 'bg-red-950/80 text-red-400 border-red-800';
      case 'HIGH':
        return 'bg-amber-950/80 text-amber-400 border-amber-800';
      case 'MEDIUM':
        return 'bg-blue-950/80 text-blue-400 border-blue-800';
      default:
        return 'bg-slate-900 text-slate-400 border-slate-800';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'CASE_INVITATION':
      case 'CASE_COLLABORATION_REQUEST':
        return <Briefcase className="w-4 h-4 text-cyan-400" />;
      case 'EVIDENCE_REVIEW_REQUEST':
        return <FolderLock className="w-4 h-4 text-amber-400" />;
      case 'ASSIGNMENT_UPDATE':
        return <UserCheck className="w-4 h-4 text-emerald-400" />;
      default:
        return <Bell className="w-4 h-4 text-blue-400" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center p-12">
        <Loader text="Synchronizing Encrypted Taskforce Inbox & Invitations..." />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header Toolbar */}
      <div className="glass-panel p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white font-['Space_Grotesk'] mb-1 flex items-center gap-2.5">
            <Inbox className="w-5 h-5 text-cyan-400" />
            Investigation Taskforce Inbox
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-cyan-950 text-cyan-300 border border-cyan-700 animate-pulse">
                {unreadCount} Unread
              </span>
            )}
          </h1>
          <p className="text-xs text-slate-400">
            Real-time case collaboration invitations, taskforce assignments, forensic review requests, and official intelligence briefings.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchInboxData}
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition"
            title="Refresh Inbox"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-mono text-cyan-400 hover:text-cyan-300 transition flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" /> Mark All as Read
            </button>
          )}
        </div>
      </div>

      {/* Status / Alert Banner */}
      {statusMessage && (
        <div className={`p-4 rounded-xl border text-xs flex items-center justify-between animate-in fade-in duration-200 ${
          statusMessage.type === 'success'
            ? 'bg-emerald-950/60 border-emerald-800 text-emerald-300'
            : statusMessage.type === 'error'
            ? 'bg-red-950/60 border-red-800 text-red-300'
            : 'bg-blue-950/60 border-blue-800 text-blue-300'
        }`}>
          <div className="flex items-center gap-2">
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : statusMessage.type === 'error' ? (
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            ) : (
              <Bell className="w-4 h-4 text-blue-400 shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-slate-400 hover:text-white text-xs">
            Dismiss
          </button>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="glass-panel p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search sender, case docket, or message..."
            className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {[
            { id: 'ALL', label: 'All Items' },
            { id: 'UNREAD', label: `Unread (${unreadCount})` },
            { id: 'INVITATIONS', label: 'Invitations' },
            { id: 'REVIEWS', label: 'Evidence Reviews' },
            { id: 'ASSIGNMENTS', label: 'Assignments' },
            { id: 'SYSTEM', label: 'System' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition ${
                filterType === tab.id
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-900/40'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Inbox Items Feed */}
      {filteredItems.length === 0 ? (
        <div className="glass-panel p-12 text-center text-slate-400 text-xs font-mono space-y-2">
          <Inbox className="w-8 h-8 text-slate-600 mx-auto" />
          <div>No notifications or invitations match the selected criteria.</div>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => {
            const isUnread = !item.read;
            const isPendingInvitation = (item.type === 'CASE_INVITATION' || item.type === 'CASE_COLLABORATION_REQUEST') && item.status === 'PENDING';

            return (
              <div
                key={item.id}
                onClick={() => {
                  if (isUnread) handleMarkAsRead(item);
                }}
                className={`glass-panel p-5 transition-all duration-200 relative overflow-hidden ${
                  isUnread
                    ? 'border-cyan-500/50 bg-slate-900/90 shadow-lg shadow-cyan-950/20'
                    : 'border-slate-800/80 bg-slate-950/60 opacity-90 hover:opacity-100 hover:border-slate-700'
                }`}
              >
                {/* Left accent border for unread items */}
                {isUnread && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-cyan-400 to-blue-600 animate-pulse" />
                )}

                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  {/* Sender & Item Core Metadata */}
                  <div className="flex items-start gap-3.5 min-w-0">
                    <img
                      src={item.senderAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
                      alt={item.senderName}
                      className="w-10 h-10 rounded-xl object-cover border border-slate-700 shrink-0 mt-0.5"
                    />

                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-white leading-tight">
                          {item.senderName || 'Senior Investigator'}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 text-cyan-400 border border-slate-800">
                          {item.senderRole || 'SENIOR_INVESTIGATOR'}
                        </span>

                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${getPriorityBadge(item.priority)}`}>
                          {item.priority || 'MEDIUM'}
                        </span>

                        {isUnread && (
                          <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                            NEW
                          </span>
                        )}
                      </div>

                      {/* Case Information Tag */}
                      <div className="flex items-center gap-1.5 text-xs text-slate-300 font-medium">
                        {getTypeIcon(item.type)}
                        <span className="text-cyan-300 font-mono font-bold">
                          {item.caseNumber || 'CASE-DOCKET'}:
                        </span>
                        <span className="text-slate-200 truncate">{item.caseName || 'Investigation Docket'}</span>
                      </div>

                      {/* Message Content */}
                      <p className="text-xs text-slate-300 leading-relaxed pt-1">
                        {item.message}
                      </p>

                      <div className="flex items-center gap-3 pt-1 text-[10px] text-slate-500 font-mono">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {item.createdAt ? new Date(item.createdAt).toLocaleString() : 'Recent'}
                        </span>
                        <span>•</span>
                        <span>Type: {item.type?.replace(/_/g, ' ')}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions & Status Buttons */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0 self-end md:self-start pt-2 md:pt-0">
                    {/* If Pending Invitation: Render Accept / Decline */}
                    {isPendingInvitation ? (
                      <>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAccept(item);
                          }}
                          disabled={actionLoading === item.id}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-emerald-950"
                        >
                          {actionLoading === item.id ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          )}
                          Accept Invitation
                        </button>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDecline(item);
                          }}
                          disabled={actionLoading === item.id}
                          className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-red-950 text-slate-300 hover:text-red-300 border border-slate-800 hover:border-red-800 text-xs font-medium transition flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Decline
                        </button>
                      </>
                    ) : (
                      /* Resolved or notification status badge */
                      <div className="flex items-center gap-2">
                        {item.status === 'ACCEPTED' ? (
                          <span className="px-3 py-1.5 rounded-xl bg-emerald-950/80 border border-emerald-800 text-emerald-400 text-xs font-mono font-bold flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5" /> ACCEPTED
                          </span>
                        ) : item.status === 'DECLINED' ? (
                          <span className="px-3 py-1.5 rounded-xl bg-red-950/80 border border-red-800 text-red-400 text-xs font-mono font-bold flex items-center gap-1.5">
                            <XCircle className="w-3.5 h-3.5" /> DECLINED
                          </span>
                        ) : null}

                        {item.caseId && onNavigate && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onNavigate('cases');
                            }}
                            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 hover:text-white transition flex items-center gap-1 font-mono"
                          >
                            <ExternalLink className="w-3.5 h-3.5 text-cyan-400" /> Open Case
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
