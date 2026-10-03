import React, { useState, useEffect } from 'react';
import {
  Plus, CheckCircle2, Clock, Wrench, RefreshCw,
  Search, Filter, ChevronRight, ShieldCheck, AlertCircle,
  Eye, Calendar, FileText
} from 'lucide-react';
import { api } from '../api/apiClient';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';

export default function StudentDashboard({
  currentUser,
  onOpenReport,
  onOpenDetail,
  onOpenVerify
}) {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const res = await api.getComplaints();
      setComplaints(res.complaints || []);
    } catch (err) {
      console.error('Failed to load student complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  // Compute metrics
  const total = complaints.length;
  const pending = complaints.filter(c => c.status === 'SUBMITTED' || c.status === 'UNDER_REVIEW').length;
  const inProgress = complaints.filter(c => c.status === 'ASSIGNED' || c.status === 'IN_PROGRESS').length;
  const waitingVerification = complaints.filter(c => c.status === 'WAITING_FOR_STUDENT_VERIFICATION');
  const closed = complaints.filter(c => c.status === 'CLOSED' || c.status === 'VERIFIED').length;
  const reopened = complaints.filter(c => c.status === 'REOPENED').length;

  // Filter complaints
  const filtered = complaints.filter(c => {
    if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      return (
        c.complaintCode.toLowerCase().includes(term) ||
        c.title.toLowerCase().includes(term) ||
        c.category.toLowerCase().includes(term)
      );
    }
    return true;
  });

  return (
    <div className="space-y-8 pb-16">
      
      {/* Top Banner / Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
            Student Residency Dashboard
          </span>
          <h1 className="text-2xl font-black text-slate-900 mt-0.5">
            Welcome, {currentUser?.name}
          </h1>
          <p className="text-xs text-slate-500 mt-1 flex items-center gap-2">
            <span>Room: <b>{currentUser?.studentProfile?.roomNo || 'A103'}</b></span>
            <span>•</span>
            <span>Hostel: <b>{currentUser?.studentProfile?.hostel?.name || 'Aryabhatta Hostel'}</b></span>
            <span>•</span>
            <span>Roll No: <b>{currentUser?.studentProfile?.rollNo || '22CS0101'}</b></span>
          </p>
        </div>

        <button
          onClick={onOpenReport}
          className="px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all hover:scale-105 flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>+ REPORT A PROBLEM</span>
        </button>
      </div>

      {/* High-Visibility Verification Alert Banner */}
      {waitingVerification.length > 0 && (
        <div className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-700 text-white p-6 rounded-2xl shadow-xl space-y-4 animate-fadeIn">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
                Action Required: Student Verification Gate
              </span>
              <h3 className="text-lg font-bold">
                {waitingVerification.length} Repair(s) Completed & Awaiting Your Confirmation
              </h3>
            </div>
          </div>

          <div className="space-y-3">
            {waitingVerification.map((c) => (
              <div
                key={c.id}
                className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-blue-200">
                    <span>{c.complaintCode}</span>
                    <span>•</span>
                    <span>Room {c.roomNumber}</span>
                  </div>
                  <div className="font-semibold text-sm text-white mt-0.5">{c.title}</div>
                  <p className="text-xs text-blue-100 mt-1">
                    Staff marked repair completed. The ticket cannot permanently close without your inspection.
                  </p>
                </div>

                <div className="flex items-center gap-2.5 w-full md:w-auto">
                  <button
                    onClick={() => onOpenVerify(c)}
                    className="flex-1 md:flex-none px-5 py-2.5 rounded-xl bg-white text-indigo-950 font-bold text-xs shadow-md hover:bg-amber-300 hover:text-slate-900 transition-all"
                  >
                    Verify Repair Now
                  </button>
                  <button
                    onClick={() => onOpenDetail(c)}
                    className="px-3.5 py-2.5 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-semibold"
                  >
                    View Proof
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 block">Total Filed</span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">{total}</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-blue-600 font-semibold block">Under Review</span>
          <span className="text-2xl font-black text-blue-700 mt-1 block">{pending}</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-amber-600 font-semibold block">In Progress</span>
          <span className="text-2xl font-black text-amber-700 mt-1 block">{inProgress}</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-emerald-600 font-semibold block">Resolved</span>
          <span className="text-2xl font-black text-emerald-700 mt-1 block">{closed}</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-rose-600 font-semibold block">Reopened</span>
          <span className="text-2xl font-black text-rose-700 mt-1 block">{reopened}</span>
        </div>
      </div>

      {/* Complaints List Section */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs space-y-4">
        
        {/* Table Controls */}
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search complaints or code..."
              className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
            {['ALL', 'WAITING_FOR_STUDENT_VERIFICATION', 'IN_PROGRESS', 'CLOSED', 'REOPENED'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  statusFilter === status
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {status === 'ALL' ? 'All' :
                 status === 'WAITING_FOR_STUDENT_VERIFICATION' ? 'Needs Verification' :
                 status === 'IN_PROGRESS' ? 'In Progress' :
                 status === 'CLOSED' ? 'Closed' : 'Reopened'}
              </button>
            ))}
          </div>
        </div>

        {/* Complaints Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
              <tr>
                <th className="p-4">Ticket ID</th>
                <th className="p-4">Complaint Title</th>
                <th className="p-4">Category</th>
                <th className="p-4">Priority</th>
                <th className="p-4">Status</th>
                <th className="p-4">Submitted</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400 italic">
                    Loading your complaints...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400 italic">
                    No complaints found matching this filter.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => onOpenDetail(c)}
                    className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                  >
                    <td className="p-4 font-mono font-bold text-blue-700">
                      {c.complaintCode}
                    </td>
                    <td className="p-4 font-semibold text-slate-900 max-w-xs truncate">
                      {c.title}
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                        {c.category}
                      </span>
                    </td>
                    <td className="p-4">
                      <PriorityBadge priority={c.priority} />
                    </td>
                    <td className="p-4">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="p-4 text-slate-500 font-mono text-[11px]">
                      {new Date(c.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </td>
                    <td className="p-4 text-right">
                      {c.status === 'WAITING_FOR_STUDENT_VERIFICATION' ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenVerify(c);
                          }}
                          className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs"
                        >
                          Verify Fix
                        </button>
                      ) : (
                        <span className="text-slate-400 group-hover:text-blue-600 text-xs font-semibold inline-flex items-center gap-1">
                          View Details <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
