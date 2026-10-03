import React, { useState, useEffect } from 'react';
import {
  Wrench, CheckCircle, Clock, AlertTriangle, RefreshCw,
  Search, Filter, ChevronRight, ShieldAlert, Upload, Sparkles
} from 'lucide-react';
import { api } from '../api/apiClient';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';

export default function MaintenanceDashboard({
  currentUser,
  onOpenDetail,
  onOpenComplete,
  onStartWork
}) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ASSIGNED'); // ASSIGNED, IN_PROGRESS, REOPENED, COMPLETED, ALL
  const [searchTerm, setSearchTerm] = useState('');

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await api.getComplaints();
      setTasks(res.complaints || []);
    } catch (err) {
      console.error('Failed to load technician tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Compute metrics
  const myAssigned = tasks.filter(t => t.status === 'ASSIGNED').length;
  const inProgress = tasks.filter(t => t.status === 'IN_PROGRESS').length;
  const reopenedTasks = tasks.filter(t => t.status === 'REOPENED');
  const completed = tasks.filter(t => t.status === 'CLOSED' || t.status === 'VERIFIED').length;
  const waitingVerification = tasks.filter(t => t.status === 'WAITING_FOR_STUDENT_VERIFICATION').length;

  const filtered = tasks.filter(t => {
    if (activeTab === 'ASSIGNED') return t.status === 'ASSIGNED';
    if (activeTab === 'IN_PROGRESS') return t.status === 'IN_PROGRESS';
    if (activeTab === 'REOPENED') return t.status === 'REOPENED';
    if (activeTab === 'WAITING') return t.status === 'WAITING_FOR_STUDENT_VERIFICATION';
    if (activeTab === 'COMPLETED') return t.status === 'CLOSED' || t.status === 'VERIFIED';
    return true;
  }).filter(t => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      t.complaintCode.toLowerCase().includes(term) ||
      t.title.toLowerCase().includes(term) ||
      t.roomNumber.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-8 pb-16">
      
      {/* Header Profile Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-purple-600 uppercase tracking-wider">
            Technician Service Workbench
          </span>
          <h1 className="text-2xl font-black text-slate-900 mt-0.5">
            {currentUser?.name}
          </h1>
          <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-3">
            <span>Specialization: <b>{currentUser?.maintenanceProfile?.specialization || 'Plumbing'}</b></span>
            <span>•</span>
            <span>Code: <b className="font-mono">{currentUser?.maintenanceProfile?.staffCode || 'STF-PLM-01'}</b></span>
            <span>•</span>
            <span>Lifetime Repairs: <b>{currentUser?.maintenanceProfile?.totalRepairs || 48}</b></span>
            <span>•</span>
            <span>Rating: <b className="text-amber-600">★ {currentUser?.maintenanceProfile?.rating || 4.8}</b></span>
          </p>
        </div>

        <button
          onClick={fetchTasks}
          className="px-4 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors flex items-center gap-1.5 self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Tasks</span>
        </button>
      </div>

      {/* Urgent Reopened Tasks Alert */}
      {reopenedTasks.length > 0 && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 space-y-3 animate-fadeIn">
          <div className="flex items-center gap-2 text-rose-800 font-bold text-xs uppercase tracking-wider">
            <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>High Priority: {reopenedTasks.length} Task(s) Reopened by Student</span>
          </div>
          <p className="text-xs text-slate-600">
            The resident student reported that the previous repair attempt did not resolve the problem. Immediate re-visit required.
          </p>

          <div className="space-y-2">
            {reopenedTasks.map((t) => (
              <div
                key={t.id}
                className="bg-white p-3.5 rounded-xl border border-rose-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono">
                    <span className="font-bold text-rose-700">{t.complaintCode}</span>
                    <span>•</span>
                    <span className="text-slate-600">Room <b>{t.roomNumber}</b> ({t.hostel?.name})</span>
                  </div>
                  <div className="font-semibold text-xs text-slate-900 mt-1">{t.title}</div>
                  {t.verifications?.[0]?.studentComments && (
                    <p className="text-xs text-rose-700 italic bg-rose-50/70 p-1.5 rounded mt-1.5">
                      Student Reason: "{t.verifications[0].studentComments}"
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onStartWork(t.id)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-700"
                  >
                    Resume Work
                  </button>
                  <button
                    onClick={() => onOpenComplete(t)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-700"
                  >
                    Upload New Proof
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
          <span className="text-xs text-slate-500 block">Assigned / New</span>
          <span className="text-2xl font-black text-blue-700 mt-1 block">{myAssigned}</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-amber-600 font-semibold block">In Progress</span>
          <span className="text-2xl font-black text-amber-700 mt-1 block">{inProgress}</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-fuchsia-600 font-semibold block">Awaiting Student Sign-off</span>
          <span className="text-2xl font-black text-fuchsia-700 mt-1 block">{waitingVerification}</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-rose-600 font-semibold block">Reopened Tasks</span>
          <span className="text-2xl font-black text-rose-700 mt-1 block">{reopenedTasks.length}</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-emerald-600 font-semibold block">Verified & Closed</span>
          <span className="text-2xl font-black text-emerald-700 mt-1 block">{completed}</span>
        </div>
      </div>

      {/* Tasks Controls & Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs space-y-4">
        
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
            {[
              { id: 'ASSIGNED', label: 'Assigned to Me' },
              { id: 'IN_PROGRESS', label: 'In Progress' },
              { id: 'REOPENED', label: 'Reopened' },
              { id: 'WAITING', label: 'Under Verification' },
              { id: 'COMPLETED', label: 'Completed History' },
              { id: 'ALL', label: 'All Tasks' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeTab === tab.id
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search room or code..."
              className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-200 outline-none"
            />
          </div>
        </div>

        {/* Task Cards Grid */}
        <div className="p-5">
          {loading ? (
            <div className="py-12 text-center text-slate-400 text-xs italic">
              Loading technician dispatch schedule...
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs italic">
              No tasks currently in this queue.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filtered.map((task) => {
                const isReopened = task.status === 'REOPENED';
                const canStart = task.status === 'ASSIGNED' || task.status === 'REOPENED';
                const canComplete = task.status === 'IN_PROGRESS';

                return (
                  <div
                    key={task.id}
                    className={`p-5 rounded-2xl border transition-all hover:shadow-md flex flex-col justify-between ${
                      isReopened
                        ? 'border-rose-300 bg-rose-50/30'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="space-y-3">
                      {/* Top Badges */}
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-xs text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-md border border-purple-200">
                          {task.complaintCode}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <PriorityBadge priority={task.priority} />
                          <StatusBadge status={task.status} />
                        </div>
                      </div>

                      {/* Location & Title */}
                      <div>
                        <div className="text-xs text-slate-500 font-semibold mb-0.5">
                          {task.hostel?.name || 'Hostel'} • <span className="text-slate-900 font-bold">Room {task.roomNumber}</span>
                        </div>
                        <h3 className="font-bold text-sm text-slate-900 leading-snug">
                          {task.title}
                        </h3>
                      </div>

                      <p className="text-xs text-slate-600 line-clamp-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                        {task.description}
                      </p>

                      {/* SLA remaining */}
                      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                        <span>Target SLA: <b>{task.deadlineHours}h</b></span>
                        <span className="font-mono">
                          {task.slaDeadline ? `Due: ${new Date(task.slaDeadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}
                        </span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        onClick={() => onOpenDetail(task)}
                        className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline underline-offset-2"
                      >
                        Details
                      </button>

                      <div className="flex items-center gap-2">
                        {canStart && (
                          <button
                            onClick={() => onStartWork(task.id)}
                            className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 shadow-sm"
                          >
                            [ START WORK ]
                          </button>
                        )}

                        {canComplete && (
                          <button
                            onClick={() => onOpenComplete(task)}
                            className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 shadow-sm flex items-center gap-1.5"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>[ UPLOAD PROOF ]</span>
                          </button>
                        )}
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
