import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ShieldCheck, CheckCircle2, AlertOctagon, Star,
  Upload, X, Info, Image as ImageIcon
} from 'lucide-react';
import { api } from '../api/apiClient';

export default function VerificationModal({ complaint, isOpen, onClose, onVerified }) {
  const [decision, setDecision] = useState(null); // 'YES' | 'NO'
  const [rating, setRating] = useState(5);
  const [comments, setComments] = useState('');
  const [reopenImage, setReopenImage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !complaint) return null;

  const latestEvidence = complaint.repairEvidence?.[complaint.repairEvidence.length - 1] || null;

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError('');

    try {
      if (decision === 'YES') {
        await api.verifyComplaint(complaint.id, {
          isFixed: true,
          feedbackRating: rating,
          studentComments: comments || 'Fixed properly by maintenance staff.'
        });

        // Trigger celebratory confetti
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      } else {
        if (!comments.trim()) {
          setError('Please provide a brief explanation of why the problem still exists so staff can resolve it.');
          setIsSubmitting(false);
          return;
        }

        await api.verifyComplaint(complaint.id, {
          isFixed: false,
          studentComments: comments,
          reopenImageUrl: reopenImage || undefined
        });
      }

      onVerified();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to submit verification.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto border border-slate-200">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-start justify-between bg-gradient-to-r from-blue-50/50 to-indigo-50/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-mono font-semibold text-blue-600 uppercase tracking-wide">
                Accountability Gate
              </span>
              <h3 className="text-lg font-bold text-slate-900">
                Student Verification: Has this problem been fixed?
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Complaint Context */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-sm">
            <div className="font-semibold text-slate-900">{complaint.title}</div>
            <div className="text-xs text-slate-500 mt-1 flex gap-4">
              <span>Code: <b className="font-mono text-slate-700">{complaint.complaintCode}</b></span>
              <span>Room: <b className="text-slate-700">{complaint.roomNumber}</b></span>
              <span>Category: <b className="text-slate-700">{complaint.category}</b></span>
            </div>
          </div>

          {/* Repair Evidence Review */}
          {latestEvidence && (
            <div className="border border-purple-100 bg-purple-50/40 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-800">
                  Technician Repair Proof
                </span>
                <span className="text-xs text-purple-700">
                  By {latestEvidence.staff?.name || 'Assigned Staff'}
                </span>
              </div>

              {latestEvidence.repairNotes && (
                <div className="text-xs bg-white p-3 rounded-lg border border-purple-200/80 text-slate-800 leading-relaxed shadow-sm">
                  <span className="font-medium text-slate-900 block mb-1">Repair Note:</span>
                  "{latestEvidence.repairNotes}"
                </div>
              )}

              {latestEvidence.partsUsed && (
                <div className="text-xs text-slate-600 flex items-center gap-1.5">
                  <span className="font-semibold text-slate-700">Parts/Material Used:</span>
                  <span>{latestEvidence.partsUsed}</span>
                </div>
              )}

              {/* Photos comparison */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                {latestEvidence.beforeImageUrl && (
                  <div>
                    <span className="text-[11px] font-medium text-slate-500 block mb-1">Before Repair:</span>
                    <img
                      src={latestEvidence.beforeImageUrl}
                      alt="Before Repair"
                      className="w-full h-32 object-cover rounded-lg border border-slate-200"
                    />
                  </div>
                )}
                {latestEvidence.afterImageUrl && (
                  <div>
                    <span className="text-[11px] font-medium text-slate-500 block mb-1">After Repair:</span>
                    <img
                      src={latestEvidence.afterImageUrl}
                      alt="After Repair"
                      className="w-full h-32 object-cover rounded-lg border border-emerald-300 ring-2 ring-emerald-500/20 shadow-sm"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Question / Prompt */}
          <div className="text-center space-y-3 pt-2">
            <p className="text-sm font-medium text-slate-700">
              Please inspect the repair in your room. Did the staff successfully resolve this problem?
            </p>

            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setDecision('YES')}
                className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                  decision === 'YES'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-300 shadow-md scale-[1.02]'
                    : 'border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50 text-slate-700'
                }`}
              >
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mb-1" />
                <span className="font-bold text-sm">YES, PROBLEM FIXED</span>
                <span className="text-[11px] text-slate-500 mt-0.5">Permanently close complaint</span>
              </button>

              <button
                type="button"
                onClick={() => setDecision('NO')}
                className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                  decision === 'NO'
                    ? 'border-rose-500 bg-rose-50 text-rose-900 ring-2 ring-rose-300 shadow-md scale-[1.02]'
                    : 'border-slate-200 hover:border-rose-300 hover:bg-rose-50/50 text-slate-700'
                }`}
              >
                <AlertOctagon className="w-8 h-8 text-rose-600 mb-1" />
                <span className="font-bold text-sm">NO, PROBLEM STILL EXISTS</span>
                <span className="text-[11px] text-slate-500 mt-0.5">Reopen for rework</span>
              </button>
            </div>
          </div>

          {/* Sub-form for YES: Star Rating & Praise */}
          {decision === 'YES' && (
            <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-4 space-y-3 animate-fadeIn">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-emerald-900">How would you rate the repair?</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= rating ? 'fill-amber-400 text-amber-500' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-700 block mb-1">
                  Feedback comments (optional)
                </label>
                <textarea
                  rows={2}
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="e.g. Prompt service, technician was polite and tested thoroughly."
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-400 outline-none"
                />
              </div>
            </div>
          )}

          {/* Sub-form for NO: Explanation & Reopen Photo */}
          {decision === 'NO' && (
            <div className="bg-rose-50/60 border border-rose-200 rounded-xl p-4 space-y-3 animate-fadeIn">
              <div className="flex items-center gap-2 text-rose-800 text-xs font-semibold">
                <AlertOctagon className="w-4 h-4 flex-shrink-0" />
                <span>Reopening this complaint alerts the Chief Warden and assigned technician.</span>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-800 block mb-1">
                  Why is the issue still not fixed? *
                </label>
                <textarea
                  rows={3}
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="Explain exactly what problem remains (e.g. pipe is still dripping, switch trips again)."
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-rose-400 outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-700 block mb-1">
                  Attach Photo of Unresolved Issue (optional)
                </label>
                <input
                  type="text"
                  value={reopenImage}
                  onChange={(e) => setReopenImage(e.target.value)}
                  placeholder="Paste image URL (or leave empty)"
                  className="w-full text-xs p-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-rose-400 outline-none"
                />
              </div>
            </div>
          )}

          {error && (
            <div className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-lg border border-rose-200">
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-1 text-[11px] text-slate-500">
            <Info className="w-3.5 h-3.5 text-blue-500" />
            <span>Staff cannot close a ticket without student confirmation.</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!decision || isSubmitting}
              onClick={handleSubmit}
              className={`px-5 py-2 rounded-xl text-xs font-bold text-white shadow-sm transition-all disabled:opacity-50 ${
                decision === 'NO'
                  ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-200'
                  : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200'
              }`}
            >
              {isSubmitting
                ? 'Processing...'
                : decision === 'NO'
                ? 'Submit Reopen Ticket'
                : 'Confirm & Permanently Close'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
