import React from 'react';
import {
  CheckCircle2, Clock, Wrench, ArrowUpRight,
  ShieldCheck, RefreshCw, AlertTriangle, User, ShieldAlert
} from 'lucide-react';

export default function TimelineView({ timeline = [], currentStatus = '' }) {
  if (!timeline || timeline.length === 0) {
    return <div className="text-slate-400 text-sm py-4 italic">No timeline events recorded yet.</div>;
  }

  const getActionIcon = (action, status) => {
    if (status === 'CLOSED' || action.includes('Closed') || action.includes('Verified')) {
      return <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
    }
    if (status === 'REOPENED' || action.includes('Rejected') || action.includes('Reopened')) {
      return <RefreshCw className="w-4 h-4 text-rose-600" />;
    }
    if (status === 'ESCALATED') {
      return <ShieldAlert className="w-4 h-4 text-red-600" />;
    }
    if (status === 'WAITING_FOR_STUDENT_VERIFICATION') {
      return <ShieldCheck className="w-4 h-4 text-fuchsia-600" />;
    }
    if (status === 'IN_PROGRESS' || action.includes('Started')) {
      return <Wrench className="w-4 h-4 text-amber-600" />;
    }
    if (status === 'ASSIGNED') {
      return <ArrowUpRight className="w-4 h-4 text-sky-600" />;
    }
    return <Clock className="w-4 h-4 text-blue-600" />;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
      {timeline.map((item, idx) => {
        let meta = {};
        if (item.metadataJson) {
          try { meta = JSON.parse(item.metadataJson); } catch (e) {}
        }

        const isLatest = idx === timeline.length - 1;

        return (
          <div key={item.id || idx} className="relative group">
            {/* Dot / Icon */}
            <div className={`absolute -left-6 top-0.5 w-6 h-6 rounded-full flex items-center justify-center bg-white border-2 ${
              isLatest ? 'border-blue-500 shadow-md ring-2 ring-blue-100' : 'border-slate-300'
            }`}>
              {getActionIcon(item.action, item.status)}
            </div>

            {/* Event Content Card */}
            <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3.5 hover:border-slate-300 transition-colors">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                <span className="font-semibold text-slate-900 text-sm">
                  {item.action}
                </span>
                <span className="text-xs text-slate-500 font-mono">
                  {formatDate(item.createdAt)}
                </span>
              </div>

              {/* Actor */}
              <div className="flex items-center gap-1.5 text-xs text-slate-600 mb-1.5">
                <User className="w-3.5 h-3.5 text-slate-400" />
                <span className="font-medium text-slate-800">{item.actorName || 'System'}</span>
                <span className="px-1.5 py-0.2 rounded bg-slate-200/70 text-[10px] uppercase font-semibold text-slate-600">
                  {item.actorRole || 'SYSTEM'}
                </span>
              </div>

              {/* Notes */}
              {item.notes && (
                <p className="text-xs text-slate-700 bg-white p-2 rounded border border-slate-100 mt-2 leading-relaxed">
                  {item.notes}
                </p>
              )}

              {/* Optional evidence attached to metadata */}
              {meta.afterImageUrl && (
                <div className="mt-2.5 pt-2 border-t border-slate-200">
                  <div className="text-[11px] font-medium text-slate-500 mb-1">Attached Repair Proof:</div>
                  <img
                    src={meta.afterImageUrl}
                    alt="Repair Evidence"
                    className="w-32 h-24 object-cover rounded border border-slate-200 shadow-sm hover:scale-105 transition-transform cursor-pointer"
                    onClick={() => window.open(meta.afterImageUrl, '_blank')}
                  />
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
