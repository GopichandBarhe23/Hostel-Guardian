import React, { useState } from 'react';
import { X, CheckCircle, Upload, Wrench, ShieldAlert } from 'lucide-react';
import { api } from '../api/apiClient';

export default function CompleteRepairModal({ complaint, isOpen, onClose, onCompleted }) {
  const [afterImageUrl, setAfterImageUrl] = useState('');
  const [beforeImageUrl, setBeforeImageUrl] = useState('');
  const [repairNotes, setRepairNotes] = useState('');
  const [partsUsed, setPartsUsed] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !complaint) return null;

  const handleFileUpload = async (e, isBefore = false) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const res = await api.uploadFile(file);
      if (isBefore) setBeforeImageUrl(res.url);
      else setAfterImageUrl(res.url);
    } catch (err) {
      setError('Failed to upload image. You can also paste an image URL directly.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!afterImageUrl || !repairNotes.trim()) {
      setError('After-repair photo and repair notes are strictly required as completion proof.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await api.completeRepair(complaint.id, {
        beforeImageUrl: beforeImageUrl || undefined,
        afterImageUrl,
        repairNotes,
        partsUsed: partsUsed || undefined
      });
      onCompleted();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to submit repair completion.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[92vh] overflow-y-auto border border-slate-200">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-purple-50 to-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-600 text-white flex items-center justify-center shadow-sm">
              <CheckCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Submit Repair Proof</h3>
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

          <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
            <div>
              <b>Student Verification Required:</b> Once submitted, this complaint will transition to 
              <span className="font-mono font-semibold ml-1">WAITING_FOR_STUDENT_VERIFICATION</span>. 
              The resident student must inspect the work and confirm resolution before the ticket is closed.
            </div>
          </div>

          {/* After repair photo (mandatory) */}
          <div>
            <label className="text-xs font-bold text-slate-900 block mb-1">
              After-Repair Photo (Mandatory Evidence) *
            </label>
            <div className="flex gap-2 items-center">
              <label className="cursor-pointer px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl border border-slate-300 transition-colors">
                <Upload className="w-3.5 h-3.5 inline mr-1 text-slate-500" />
                Upload
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, false)}
                  className="hidden"
                />
              </label>
              <input
                type="text"
                required
                value={afterImageUrl}
                onChange={(e) => setAfterImageUrl(e.target.value)}
                placeholder="Or paste image URL (e.g. https://...)"
                className="flex-1 text-xs p-2 rounded-xl border border-slate-300 outline-none"
              />
            </div>

            {afterImageUrl && (
              <div className="mt-2 relative inline-block">
                <img
                  src={afterImageUrl}
                  alt="After repair proof"
                  className="w-28 h-20 object-cover rounded-lg border border-emerald-300 ring-2 ring-emerald-500/20"
                />
                <button
                  type="button"
                  onClick={() => setAfterImageUrl('')}
                  className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white rounded-full p-0.5 shadow-sm"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>

          {/* Before repair photo (optional) */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Before-Repair Photo (Optional)
            </label>
            <input
              type="text"
              value={beforeImageUrl}
              onChange={(e) => setBeforeImageUrl(e.target.value)}
              placeholder="Paste Before Photo URL if available"
              className="w-full text-xs p-2 rounded-xl border border-slate-300 outline-none"
            />
          </div>

          {/* Repair Notes */}
          <div>
            <label className="text-xs font-bold text-slate-900 block mb-1">
              Repair Description / Notes *
            </label>
            <textarea
              required
              rows={3}
              value={repairNotes}
              onChange={(e) => setRepairNotes(e.target.value)}
              placeholder="e.g. Bathroom pipe replaced and tested under full water pressure for 10 minutes. Zero leaks."
              className="w-full text-xs p-2.5 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-purple-400"
            />
          </div>

          {/* Parts / Materials used */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Parts / Materials Replaced or Used (optional)
            </label>
            <input
              type="text"
              value={partsUsed}
              onChange={(e) => setPartsUsed(e.target.value)}
              placeholder="e.g. 1x Flexible inlet pipe, Teflon tape, 15A socket"
              className="w-full text-xs p-2 rounded-xl border border-slate-300 outline-none"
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
              disabled={isSubmitting || isUploading}
              className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 shadow-sm disabled:opacity-50"
            >
              {isSubmitting ? 'Submitting...' : 'Submit for Student Sign-off'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
