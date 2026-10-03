import React, { useState, useEffect } from 'react';
import { X, UserCheck, Wrench, Clock, AlertCircle } from 'lucide-react';
import { api } from '../api/apiClient';

export default function AssignStaffModal({ complaint, isOpen, onClose, onAssigned }) {
  const [staffList, setStaffList] = useState([]);
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [deadlineHours, setDeadlineHours] = useState(24);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadStaff() {
      try {
        const res = await api.getMaintenanceStaff();
        setStaffList(res.staff || []);
        if (res.staff && res.staff.length > 0) {
          // Pre-select staff matching complaint category
          const matching = res.staff.find(s =>
            complaint?.category && s.specialization.toLowerCase().includes(complaint.category.toLowerCase())
          );
          setSelectedStaffId(matching ? matching.id : res.staff[0].id);
        }
      } catch (err) {
        console.error('Failed to load maintenance staff:', err);
      }
    }
    if (isOpen) {
      loadStaff();
      if (complaint) {
        setDeadlineHours(complaint.deadlineHours || 24);
      }
    }
  }, [isOpen, complaint]);

  if (!isOpen || !complaint) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedStaffId) {
      setError('Please select a maintenance staff member.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await api.assignComplaint(complaint.id, {
        staffId: selectedStaffId,
        deadlineHours: parseInt(deadlineHours),
        notes
      });
      onAssigned();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to assign complaint.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Assign Maintenance Staff</h3>
              <p className="text-xs text-slate-500 font-mono">Ticket: {complaint.complaintCode}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="text-xs text-rose-700 bg-rose-50 p-2.5 rounded-lg border border-rose-200">
              {error}
            </div>
          )}

          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1">
            <div className="font-semibold text-slate-800">{complaint.title}</div>
            <div className="text-slate-500 flex gap-3">
              <span>Category: <b>{complaint.category}</b></span>
              <span>Room: <b>{complaint.roomNumber}</b></span>
              <span>Priority: <b>{complaint.priority}</b></span>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-800 block mb-1">
              Select Maintenance Technician *
            </label>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {staffList.map((s) => (
                <label
                  key={s.id}
                  className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                    selectedStaffId === s.id
                      ? 'border-blue-500 bg-blue-50/70 ring-1 ring-blue-400'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="staffId"
                      value={s.id}
                      checked={selectedStaffId === s.id}
                      onChange={() => setSelectedStaffId(s.id)}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <div>
                      <div className="font-semibold text-xs text-slate-900">{s.name}</div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-2">
                        <span>{s.specialization}</span>
                        <span>•</span>
                        <span>Code: {s.staffCode}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">
                      {s.activeTasksCount} active tasks
                    </span>
                    <div className="text-[10px] text-amber-600 font-semibold mt-0.5">
                      ★ {s.rating}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-800 block mb-1 flex items-center justify-between">
              <span>SLA Target Hours *</span>
              <span className="text-slate-500 font-normal">Standard: 4h (High), 12h (Med), 24h (Low)</span>
            </label>
            <select
              value={deadlineHours}
              onChange={(e) => setDeadlineHours(e.target.value)}
              className="w-full text-xs p-2.5 rounded-xl border border-slate-300 outline-none bg-white"
            >
              <option value="2">2 Hours (Critical Emergency)</option>
              <option value="4">4 Hours (High Urgency)</option>
              <option value="12">12 Hours (Standard High/Medium)</option>
              <option value="24">24 Hours (Next Day)</option>
              <option value="48">48 Hours (Standard Low)</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-800 block mb-1">
              Instructions / Notes for Staff (optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Carry 1/2 inch connector pipe; coordinate with student before entering room."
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
              className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-sm disabled:opacity-50"
            >
              {isSubmitting ? 'Assigning...' : 'Confirm Assignment'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
