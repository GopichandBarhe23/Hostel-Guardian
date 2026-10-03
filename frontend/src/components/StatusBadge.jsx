import React from 'react';
import {
  Clock, CheckCircle, AlertTriangle, ArrowUpRight,
  ShieldCheck, RefreshCw, Wrench, Eye, ShieldAlert
} from 'lucide-react';

const STATUS_CONFIG = {
  SUBMITTED: {
    label: 'Submitted',
    bg: 'bg-blue-50 text-blue-700 border-blue-200',
    icon: Clock
  },
  UNDER_REVIEW: {
    label: 'Under Review',
    bg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    icon: Eye
  },
  ASSIGNED: {
    label: 'Assigned',
    bg: 'bg-sky-50 text-sky-700 border-sky-200',
    icon: ArrowUpRight
  },
  IN_PROGRESS: {
    label: 'In Progress',
    bg: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: Wrench
  },
  REPAIR_COMPLETED: {
    label: 'Repair Completed',
    bg: 'bg-purple-50 text-purple-700 border-purple-200',
    icon: CheckCircle
  },
  WAITING_FOR_STUDENT_VERIFICATION: {
    label: 'Waiting for Student Verification',
    bg: 'bg-fuchsia-50 text-fuchsia-800 border-fuchsia-300 font-semibold ring-1 ring-fuchsia-400/30 animate-pulse',
    icon: ShieldCheck
  },
  VERIFIED: {
    label: 'Student Verified',
    bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: CheckCircle
  },
  CLOSED: {
    label: 'Closed',
    bg: 'bg-slate-100 text-slate-700 border-slate-200',
    icon: CheckCircle
  },
  REOPENED: {
    label: 'Reopened',
    bg: 'bg-rose-50 text-rose-700 border-rose-300 font-semibold ring-1 ring-rose-400/20',
    icon: RefreshCw
  },
  ESCALATED: {
    label: 'Escalated',
    bg: 'bg-red-100 text-red-800 border-red-300 font-bold',
    icon: ShieldAlert
  }
};

export default function StatusBadge({ status, className = '' }) {
  const config = STATUS_CONFIG[status] || {
    label: status || 'Unknown',
    bg: 'bg-gray-50 text-gray-700 border-gray-200',
    icon: Clock
  };

  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs border ${config.bg} ${className}`}>
      <Icon className="w-3.5 h-3.5 flex-shrink-0" />
      <span>{config.label}</span>
    </span>
  );
}
