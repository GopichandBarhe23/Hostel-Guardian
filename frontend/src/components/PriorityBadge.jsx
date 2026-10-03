import React from 'react';
import { AlertCircle, AlertTriangle, ArrowUp, Minus } from 'lucide-react';

const PRIORITY_CONFIG = {
  CRITICAL: {
    label: 'Critical',
    bg: 'bg-red-50 text-red-700 border-red-200 font-semibold',
    icon: AlertCircle
  },
  HIGH: {
    label: 'High',
    bg: 'bg-orange-50 text-orange-700 border-orange-200',
    icon: AlertTriangle
  },
  MEDIUM: {
    label: 'Medium',
    bg: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: ArrowUp
  },
  LOW: {
    label: 'Low',
    bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: Minus
  }
};

export default function PriorityBadge({ priority, className = '' }) {
  const config = PRIORITY_CONFIG[priority] || {
    label: priority || 'Medium',
    bg: 'bg-gray-50 text-gray-700 border-gray-200',
    icon: Minus
  };

  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs border font-medium ${config.bg} ${className}`}>
      <Icon className="w-3 h-3 flex-shrink-0" />
      <span>{config.label}</span>
    </span>
  );
}
