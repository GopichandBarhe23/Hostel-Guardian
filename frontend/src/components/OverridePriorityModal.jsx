import React, { useState } from 'react';
import { X, Sliders, AlertTriangle } from 'lucide-react';
import { api } from '../api/apiClient';

export default function OverridePriorityModal({ complaint, isOpen, onClose, onUpdated }) {
  const [priority, setPriority] = useState(complaint?.priority || 'MEDIUM');
  const [severity, setSeverity] = useState(complaint?.severity || 'MEDIUM');
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !complaint) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError('Please provide an administrative reason for adjusting priority.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await api.overridePriority(complaint.id, {
        priority,
        severity,
        reason
      });
      onUpdated();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to update priority.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
        
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-sm">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Override Priority</h3>
              <p className="text-xs text-slate-500 font-mono">Ticket: {complaint.complaintCode}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="text-xs text-rose-700 bg-rose-50 p-2.5 rounded-lg border border-rose-200">
              {error}
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-slate-800 block mb-1">New Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full text-xs p-2.5 rounded-xl border border-slate-300 outline-none bg-white font-medium"
            >
              <option value="CRITICAL">CRITICAL (Immediate safety hazard)</option>
              <option value="HIGH">HIGH (Major water/electrical outage)</option>
              <option value="MEDIUM">MEDIUM (Standard maintenance)</option>
              <option value="LOW">LOW (Cosmetic / Low urgency)</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-800 block mb-1">Severity Level</label>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
              className="w-full text-xs p-2.5 rounded-xl border border-slate-300 outline-none bg-white font-medium"
            >
              <option value="CRITICAL">CRITICAL</option>
              <option value="HIGH">HIGH</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="LOW">LOW</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-800 block mb-1">
              Override Reason (Audited in Timeline) *
            </label>
            <textarea
              required
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Exam week disruption; escalated to expedite repair."
              className="w-full text-xs p-2.5 rounded-xl border border-slate-300 outline-none"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 shadow-sm disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Update Priority'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
