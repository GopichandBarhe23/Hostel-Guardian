import React, { useState } from 'react';
import {
  X, Calendar, Clock, MapPin, User, ShieldCheck,
  Wrench, CheckCircle, AlertTriangle, AlertOctagon,
  Image as ImageIcon, Sparkles, ExternalLink, Star
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';
import TimelineView from './TimelineView';

export default function ComplaintDetailModal({
  complaint,
  isOpen,
  onClose,
  currentUser,
  onOpenVerify,
  onOpenAssign,
  onOpenComplete,
  onOpenOverride,
  onStartWork,
  onEscalate
}) {
  if (!isOpen || !complaint) return null;

  const role = currentUser?.role;
  const isStudent = role === 'STUDENT';
  const isWarden = role === 'WARDEN';
  const isStaff = role === 'MAINTENANCE';

  const canVerify = isStudent && complaint.status === 'WAITING_FOR_STUDENT_VERIFICATION';
  const canStartWork = (isStaff || isWarden) && (complaint.status === 'ASSIGNED' || complaint.status === 'REOPENED');
  const canCompleteWork = (isStaff || isWarden) && complaint.status === 'IN_PROGRESS';
  const canAssign = isWarden && complaint.status !== 'CLOSED';
  const canOverridePriority = isWarden && complaint.status !== 'CLOSED';
  const canEscalate = (isWarden || isStudent) && complaint.status !== 'CLOSED' && complaint.status !== 'ESCALATED';

  const latestEvidence = complaint.repairEvidence?.[complaint.repairEvidence.length - 1];
  const latestVerification = complaint.verifications?.[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-start justify-between bg-slate-50/80">
          <div className="space-y-1.5 max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                {complaint.complaintCode}
              </span>
              <StatusBadge status={complaint.status} />
              <PriorityBadge priority={complaint.priority} />
              {complaint.reopenedCount > 0 && (
                <span className="text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                  Reopened {complaint.reopenedCount}x
                </span>
              )}
            </div>
            <h2 className="text-xl font-bold text-slate-900 leading-snug">
              {complaint.title}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* Quick Info Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
            <div>
              <span className="text-slate-400 block mb-0.5">Location</span>
              <span className="font-semibold text-slate-800">
                {complaint.hostel?.name || 'Hostel'}, Room {complaint.roomNumber}
              </span>
              <span className="text-slate-500 block text-[11px]">{complaint.building}, Fl {complaint.floor}</span>
            </div>

            <div>
              <span className="text-slate-400 block mb-0.5">Reported By</span>
              <span className="font-semibold text-slate-800">
                {complaint.student?.name || 'Resident Student'}
              </span>
              <span className="text-slate-500 block text-[11px]">{complaint.preferredContact || complaint.student?.phone || 'No phone'}</span>
            </div>

            <div>
              <span className="text-slate-400 block mb-0.5">Assigned Technician</span>
              <span className="font-semibold text-slate-800">
                {complaint.assignedStaff ? complaint.assignedStaff.name : 'Unassigned'}
              </span>
              <span className="text-slate-500 block text-[11px]">{complaint.assignedStaff?.phone || 'Awaiting dispatch'}</span>
            </div>

            <div>
              <span className="text-slate-400 block mb-0.5">SLA Target</span>
              <span className="font-semibold text-slate-800">
                {complaint.deadlineHours ? `${complaint.deadlineHours} Hours` : 'Standard SLA'}
              </span>
              <span className="text-slate-500 block text-[11px]">
                {complaint.slaDeadline ? new Date(complaint.slaDeadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Pending'}
              </span>
            </div>
          </div>

          {/* Description & Initial Photos */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Problem Description
            </h4>
            <p className="text-sm text-slate-700 bg-white p-4 rounded-xl border border-slate-200 leading-relaxed">
              {complaint.description}
            </p>

            {/* Smart Classification pill */}
            {complaint.aiConfidence && (
              <div className="flex items-center gap-2 text-xs text-slate-500 bg-blue-50/50 px-3 py-2 rounded-lg border border-blue-100">
                <Sparkles className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                <span>Smart Categorization: <b>{complaint.aiSuggestedCategory || complaint.category}</b> ({Math.round(complaint.aiConfidence * 100)}% match)</span>
              </div>
            )}

            {/* Initial Photos */}
            {complaint.images && complaint.images.length > 0 && (
              <div className="pt-2">
                <span className="text-xs font-semibold text-slate-700 block mb-2">Student Photo Evidence:</span>
                <div className="flex flex-wrap gap-3">
                  {complaint.images.map((img) => (
                    <div key={img.id} className="relative group">
                      <img
                        src={img.imageUrl}
                        alt="Evidence"
                        className="w-28 h-24 object-cover rounded-xl border border-slate-200 shadow-sm group-hover:scale-105 transition-transform cursor-pointer"
                        onClick={() => window.open(img.imageUrl, '_blank')}
                      />
                      <span className="text-[10px] text-slate-500 block mt-1 truncate max-w-[112px]">{img.caption || 'Initial photo'}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Repair Evidence Section (If Staff Uploaded) */}
          {latestEvidence && (
            <div className="bg-purple-50/50 border border-purple-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-purple-700" />
                  <span className="text-xs font-bold text-purple-900 uppercase tracking-wider">
                    Official Technician Repair Proof
                  </span>
                </div>
                <span className="text-xs text-purple-700">
                  Fixed by {latestEvidence.staff?.name || 'Maintenance Staff'}
                </span>
              </div>

              <div className="text-xs text-slate-800 bg-white p-3 rounded-lg border border-purple-100 leading-relaxed shadow-sm">
                <span className="font-semibold text-slate-900 block mb-1">Technician Notes:</span>
                "{latestEvidence.repairNotes}"
              </div>

              {latestEvidence.partsUsed && (
                <div className="text-xs text-slate-600">
                  <span className="font-semibold text-slate-800">Parts/Material Used: </span>
                  {latestEvidence.partsUsed}
                </div>
              )}

              {/* Photos Comparison */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                {latestEvidence.beforeImageUrl && (
                  <div>
                    <span className="text-[11px] font-medium text-slate-500 block mb-1">Before:</span>
                    <img
                      src={latestEvidence.beforeImageUrl}
                      alt="Before"
                      className="w-full h-32 object-cover rounded-lg border border-slate-200"
                    />
                  </div>
                )}
                {latestEvidence.afterImageUrl && (
                  <div>
                    <span className="text-[11px] font-medium text-purple-700 font-semibold block mb-1">After Repair Proof:</span>
                    <img
                      src={latestEvidence.afterImageUrl}
                      alt="After Repair Proof"
                      className="w-full h-32 object-cover rounded-lg border border-emerald-300 ring-2 ring-emerald-500/20"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Student Verification Outcome Banner (if verified or reopened) */}
          {latestVerification && (
            <div className={`p-4 rounded-xl border ${
              latestVerification.isFixed
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold flex items-center gap-1.5">
                  {latestVerification.isFixed ? (
                    <><CheckCircle className="w-4 h-4 text-emerald-600" /> Confirmed Fixed by Student</>
                  ) : (
                    <><AlertOctagon className="w-4 h-4 text-rose-600" /> Repair Rejected by Student (Reopened)</>
                  )}
                </span>
                {latestVerification.feedbackRating && (
                  <span className="text-xs font-bold text-amber-600">
                    ★ {latestVerification.feedbackRating}/5
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-700 bg-white/70 p-2.5 rounded-lg border border-current/20 mt-1">
                "{latestVerification.studentComments}"
              </p>
            </div>
          )}

          {/* Chronological Complaint Timeline */}
          <div className="space-y-3 pt-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Audit Timeline & Accountability History
            </h4>
            <TimelineView timeline={complaint.timeline} currentStatus={complaint.status} />
          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {canAssign && (
              <button
                type="button"
                onClick={() => onOpenAssign(complaint)}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100"
              >
                Assign / Reassign
              </button>
            )}

            {canOverridePriority && (
              <button
                type="button"
                onClick={() => onOpenOverride(complaint)}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100"
              >
                Change Priority
              </button>
            )}

            {canEscalate && (
              <button
                type="button"
                onClick={() => onEscalate(complaint.id)}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
              >
                Escalate Ticket
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {canStartWork && (
              <button
                type="button"
                onClick={() => onStartWork(complaint.id)}
                className="px-4 py-2 text-xs font-bold rounded-xl text-white bg-amber-600 hover:bg-amber-700 shadow-sm"
              >
                Start Work
              </button>
            )}

            {canCompleteWork && (
              <button
                type="button"
                onClick={() => onOpenComplete(complaint)}
                className="px-4 py-2 text-xs font-bold rounded-xl text-white bg-purple-600 hover:bg-purple-700 shadow-sm"
              >
                Upload Proof & Finish
              </button>
            )}

            {canVerify && (
              <button
                type="button"
                onClick={() => onOpenVerify(complaint)}
                className="px-5 py-2 text-xs font-bold rounded-xl text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-200 animate-bounce"
              >
                Has Problem Been Fixed? Verify Now
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
