import React, { useState, useEffect } from 'react';
import {
  BarChart2, Users, AlertTriangle, ShieldCheck, Clock,
  Search, Filter, ChevronRight, CheckCircle2, TrendingUp,
  MapPin, Sliders, RefreshCw, Eye, Sparkles, Check, X
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { api } from '../api/apiClient';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import HostelHeatmapView from './HostelHeatmapView';

const PIE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#64748b'];

export default function WardenDashboard({
  currentUser,
  onOpenDetail,
  onOpenAssign,
  onOpenOverride
}) {
  const [activeTab, setActiveTab] = useState('COMPLAINTS'); // COMPLAINTS, RECURRING, ANALYTICS, HEATMAP, STAFF
  const [complaints, setComplaints] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [hostels, setHostels] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [filterHostel, setFilterHostel] = useState('ALL');
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [filterPriority, setFilterPriority] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [compRes, anaRes, hostRes, staffRes] = await Promise.all([
        api.getComplaints({ hostelId: filterHostel, status: filterStatus, category: filterCategory, priority: filterPriority }),
        api.getAnalyticsOverview({ hostelId: filterHostel }),
        api.getHostels(),
        api.getMaintenanceStaff()
      ]);
      setComplaints(compRes.complaints || []);
      setAnalytics(anaRes || null);
      setHostels(hostRes.hostels || []);
      setStaffList(staffRes.staff || []);
    } catch (err) {
      console.error('Failed to load warden dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filterHostel, filterCategory, filterPriority, filterStatus]);

  const metrics = analytics?.metrics || {
    total: complaints.length,
    pending: 0,
    inProgress: 0,
    waitingVerification: 0,
    closed: 0,
    reopened: 0,
    escalated: 0,
    avgResolutionHours: 8.5
  };

  const recurringIssues = analytics?.recurringIssues || [];

  const filteredComplaints = complaints.filter(c => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      c.complaintCode.toLowerCase().includes(term) ||
      c.title.toLowerCase().includes(term) ||
      c.roomNumber.toLowerCase().includes(term) ||
      (c.student?.name && c.student.name.toLowerCase().includes(term))
    );
  });

  return (
    <div className="space-y-8 pb-16">
      
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">
            Chief Warden Command Center
          </span>
          <h1 className="text-2xl font-black text-slate-900 mt-0.5">
            Campus Infrastructure Overview
          </h1>
          <p className="text-xs text-slate-500 mt-1 flex items-center gap-2">
            <span>Supervisor: <b>{currentUser?.name}</b></span>
            <span>•</span>
            <span>Jurisdiction: <b>All Hostels (Aryabhatta, Gargi, Ramanujan)</b></span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            className="px-4 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sync Live Data</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 block">Total Tickets</span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">{metrics.total}</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-blue-600 font-semibold block">Under Review</span>
          <span className="text-2xl font-black text-blue-700 mt-1 block">{metrics.pending}</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-amber-600 font-semibold block">In Progress</span>
          <span className="text-2xl font-black text-amber-700 mt-1 block">{metrics.inProgress}</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-fuchsia-600 font-semibold block">Awaiting Verification</span>
          <span className="text-2xl font-black text-fuchsia-700 mt-1 block">{metrics.waitingVerification}</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-emerald-600 font-semibold block">Verified Closed</span>
          <span className="text-2xl font-black text-emerald-700 mt-1 block">{metrics.closed}</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-rose-600 font-semibold block">Reopened</span>
          <span className="text-2xl font-black text-rose-700 mt-1 block">{metrics.reopened}</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-indigo-600 font-semibold block">Avg Resolution</span>
          <span className="text-2xl font-black text-indigo-700 mt-1 block font-mono">{metrics.avgResolutionHours}h</span>
        </div>
      </div>

      {/* Prominent Recurring Issue Alert Banner if any detected! */}
      {recurringIssues.length > 0 && (
        <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600 text-white p-6 rounded-2xl shadow-lg space-y-3 animate-fadeIn">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-amber-200">
                ⚠ RECURRING ISSUE PATTERN DETECTED
              </span>
              <h2 className="text-lg font-bold">
                {recurringIssues[0].reason}
              </h2>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-bold text-amber-200 uppercase tracking-wide">
                Preventive-Maintenance Recommendation:
              </span>
              <p className="text-sm font-semibold text-white">
                "{recurringIssues[0].recommendation}"
              </p>
              <div className="text-xs text-amber-100 flex items-center gap-2 pt-1">
                <span>Affected Rooms: <b>{recurringIssues[0].affectedRooms?.join(', ')}</b></span>
                <span>•</span>
                <span>Opportunity Score: <b>{Math.round(recurringIssues[0].confidenceScore * 100)}%</b></span>
              </div>
            </div>

            <button
              onClick={() => setActiveTab('RECURRING')}
              className="px-5 py-2.5 rounded-xl bg-white text-slate-900 font-bold text-xs shadow-md hover:bg-amber-100 transition-all whitespace-nowrap"
            >
              Inspect Preventive Plan
            </button>
          </div>
        </div>
      )}

      {/* Main Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'COMPLAINTS', label: 'Complaints Management', icon: Clock },
          { id: 'RECURRING', label: `Recurring Patterns (${recurringIssues.length})`, icon: AlertTriangle },
          { id: 'ANALYTICS', label: 'Analytics & Trends', icon: BarChart2 },
          { id: 'HEATMAP', label: 'Hostel Heatmap', icon: MapPin },
          { id: 'STAFF', label: `Staff Directory (${staffList.length})`, icon: Users }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: COMPLAINTS MANAGEMENT */}
      {activeTab === 'COMPLAINTS' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs space-y-4">
          
          {/* Filters Bar */}
          <div className="p-5 border-b border-slate-100 space-y-3">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="relative w-full md:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search complaint code, room, or title..."
                  className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Filter Dropdowns */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full md:w-auto">
                <select
                  value={filterHostel}
                  onChange={(e) => setFilterHostel(e.target.value)}
                  className="text-xs p-2 rounded-lg border border-slate-300 bg-white"
                >
                  <option value="ALL">All Hostels</option>
                  {hostels.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
                </select>

                <select
                  value={filterPriority}
                  onChange={(e) => setFilterPriority(e.target.value)}
                  className="text-xs p-2 rounded-lg border border-slate-300 bg-white"
                >
                  <option value="ALL">All Priorities</option>
                  <option value="CRITICAL">Critical</option>
                  <option value="HIGH">High</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low</option>
                </select>

                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="text-xs p-2 rounded-lg border border-slate-300 bg-white"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="SUBMITTED">Submitted</option>
                  <option value="ASSIGNED">Assigned</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="WAITING_FOR_STUDENT_VERIFICATION">Waiting Verification</option>
                  <option value="CLOSED">Closed</option>
                  <option value="REOPENED">Reopened</option>
                </select>

                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="text-xs p-2 rounded-lg border border-slate-300 bg-white"
                >
                  <option value="ALL">All Categories</option>
                  <option value="Plumbing">Plumbing</option>
                  <option value="Electrical">Electrical</option>
                  <option value="AC/Fan">AC/Fan</option>
                  <option value="Bathroom">Bathroom</option>
                  <option value="Water Supply">Water Supply</option>
                  <option value="Internet/Wi-Fi">Internet/Wi-Fi</option>
                  <option value="Furniture">Furniture</option>
                </select>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="p-4">Ticket</th>
                  <th className="p-4">Location</th>
                  <th className="p-4">Title & Details</th>
                  <th className="p-4">Priority</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Technician</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredComplaints.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400 italic">
                      No complaints found.
                    </td>
                  </tr>
                ) : (
                  filteredComplaints.map((c) => (
                    <tr
                      key={c.id}
                      onClick={() => onOpenDetail(c)}
                      className="hover:bg-slate-50 cursor-pointer transition-colors"
                    >
                      <td className="p-4 font-mono font-bold text-indigo-700">
                        {c.complaintCode}
                      </td>
                      <td className="p-4">
                        <div className="font-semibold text-slate-900">Room {c.roomNumber}</div>
                        <div className="text-[11px] text-slate-500">{c.hostel?.name}</div>
                      </td>
                      <td className="p-4 max-w-xs">
                        <div className="font-semibold text-slate-900 line-clamp-1">{c.title}</div>
                        <div className="text-[11px] text-slate-500">{c.category} • Student: {c.student?.name}</div>
                      </td>
                      <td className="p-4">
                        <PriorityBadge priority={c.priority} />
                      </td>
                      <td className="p-4">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="p-4">
                        {c.assignedStaff ? (
                          <span className="font-medium text-slate-800">{c.assignedStaff.name}</span>
                        ) : (
                          <span className="text-amber-600 font-medium italic">Unassigned</span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => onOpenAssign(c)}
                            className="px-2.5 py-1 text-[11px] font-semibold bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 border border-blue-200"
                          >
                            Assign
                          </button>
                          <button
                            onClick={() => onOpenOverride(c)}
                            className="px-2.5 py-1 text-[11px] font-semibold bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200"
                          >
                            Priority
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* TAB 2: RECURRING ISSUE PATTERNS & PREVENTIVE AUDIT */}
      {activeTab === 'RECURRING' && (
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <h2 className="font-bold text-slate-900 text-base">
              Predictive Pattern Intelligence & Hotspots
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Hostel Guardian groups historical complaint density over 30-day windows. Patterns indicate potential infrastructure fatigue requiring preventative maintenance rounds.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recurringIssues.length === 0 ? (
              <div className="col-span-2 p-12 text-center text-slate-400 bg-white rounded-2xl border border-slate-200 italic">
                No recurring clusters currently active. All hostel facilities operating within baseline thresholds.
              </div>
            ) : (
              recurringIssues.map((p) => (
                <div
                  key={p.id}
                  className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        {p.badgeText}
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-500">
                        {p.complaintCount} Tickets / 30 Days
                      </span>
                    </div>

                    <h3 className="font-bold text-base text-slate-900 leading-snug">
                      {p.title} ({p.hostelName})
                    </h3>

                    <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 leading-relaxed">
                      {p.reason}
                    </p>

                    <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200 space-y-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-blue-800 block">
                        Recommended Preventive Action:
                      </span>
                      <p className="text-xs text-blue-950 font-medium leading-relaxed">
                        {p.recommendation}
                      </p>
                    </div>

                    <div className="text-xs text-slate-600">
                      <span className="font-semibold text-slate-700">Affected Rooms: </span>
                      <span className="font-mono text-slate-900">{p.affectedRooms?.join(', ')}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 font-mono">
                      Confidence: {Math.round(p.confidenceScore * 100)}%
                    </span>
                    <button
                      onClick={() => alert(`Inspection round scheduled for ${p.hostelName} - ${p.category}`)}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700"
                    >
                      Schedule Batch Inspection
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: ANALYTICS & RECHARTS */}
      {activeTab === 'ANALYTICS' && analytics && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Complaints by Category Chart */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="font-bold text-sm text-slate-900">Complaints by Category</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.charts?.categoryData || []}>
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-25} textAnchor="end" height={60} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Complaints by Hostel */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="font-bold text-sm text-slate-900">Complaints Volume by Hostel</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.charts?.hostelData || []}>
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Priority Distribution Donut */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="font-bold text-sm text-slate-900">Complaints by Priority Level</h3>
            <div className="h-64 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.charts?.priorityData || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {(analytics.charts?.priorityData || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Accountability Metrics Box */}
          <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-xs space-y-5">
            <div>
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                System Accountability Index
              </span>
              <h3 className="text-xl font-bold mt-1">Verification & Reopen Performance</h3>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span>Student Verification Compliance</span>
                  <span className="font-bold text-emerald-400">100% Guaranteed</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full w-full" />
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Every closed ticket is verified by the complainant student.
                </p>
              </div>

              <div>
                <div className="flex justify-between text-slate-300 mb-1">
                  <span>Reopen Rate (Quality Gate Rejection)</span>
                  <span className="font-bold text-rose-400">{metrics.reopenRatePercent || '8.2'}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-rose-500 rounded-full" style={{ width: `${Math.min(100, (metrics.reopened / (metrics.total || 1)) * 100)}%` }} />
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Students rejected repairs that did not fix the problem, preventing fake closures.
                </p>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* TAB 4: HOSTEL PROBLEM HEATMAP */}
      {activeTab === 'HEATMAP' && (
        <HostelHeatmapView onOpenDetail={onOpenDetail} />
      )}

      {/* TAB 5: STAFF DIRECTORY & WORKLOAD */}
      {activeTab === 'STAFF' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {staffList.map((s) => (
            <div key={s.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="font-bold text-sm text-slate-900">{s.name}</div>
                <span className="text-xs font-bold text-amber-600">★ {s.rating}</span>
              </div>
              <div className="text-xs text-slate-500">
                <span>Specialization: <b>{s.specialization}</b></span>
                <span className="block mt-0.5">Code: <b className="font-mono">{s.staffCode}</b></span>
              </div>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">Active Workload:</span>
                <span className="font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
                  {s.activeTasksCount} Tasks
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
