import React, { useState, useEffect } from 'react';
import { Map, AlertTriangle, CheckCircle, Info, Building, Filter, X } from 'lucide-react';
import { api } from '../api/apiClient';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';

export default function HostelHeatmapView({ onOpenDetail }) {
  const [heatmapData, setHeatmapData] = useState([]);
  const [selectedHostelId, setSelectedHostelId] = useState('');
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHeatmap() {
      setLoading(true);
      try {
        const res = await api.getHostelHeatmap();
        setHeatmapData(res.heatmap || []);
        if (res.heatmap && res.heatmap.length > 0 && !selectedHostelId) {
          setSelectedHostelId(res.heatmap[0].hostelId);
        }
      } catch (err) {
        console.error('Heatmap load error:', err);
      } finally {
        setLoading(false);
      }
    }
    loadHeatmap();
  }, []);

  const activeHostel = heatmapData.find(h => h.hostelId === selectedHostelId) || heatmapData[0];

  const getHealthBadge = (health) => {
    if (health === 'RED') {
      return {
        bg: 'bg-rose-500 text-white border-rose-600',
        ring: 'ring-rose-400/40',
        dot: 'bg-rose-600',
        label: 'High Concentration (4+)'
      };
    }
    if (health === 'YELLOW') {
      return {
        bg: 'bg-amber-400 text-slate-900 border-amber-500',
        ring: 'ring-amber-300/40',
        dot: 'bg-amber-500',
        label: 'Moderate (2-3)'
      };
    }
    return {
      bg: 'bg-emerald-500 text-white border-emerald-600',
      ring: 'ring-emerald-300/40',
      dot: 'bg-emerald-600',
      label: 'Normal (0-1)'
    };
  };

  // Group rooms by floor
  const roomsByFloor = {};
  if (activeHostel?.rooms) {
    activeHostel.rooms.forEach(room => {
      const fl = room.floor || 1;
      if (!roomsByFloor[fl]) roomsByFloor[fl] = [];
      roomsByFloor[fl].push(room);
    });
  }

  return (
    <div className="space-y-6 pb-16">
      
      {/* Header & Hostel Tabs */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Map className="w-5 h-5 text-blue-600" />
            <h1 className="text-xl font-bold text-slate-900">Hostel Infrastructure Heatmap</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Visual room health concentration. Click any room block to inspect reported issues and diagnostic history.
          </p>
        </div>

        {/* Hostel Selector Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1.5 rounded-xl border border-slate-200">
          {heatmapData.map((h) => (
            <button
              key={h.hostelId}
              onClick={() => {
                setSelectedHostelId(h.hostelId);
                setSelectedRoom(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedHostelId === h.hostelId
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {h.hostelName} ({h.totalComplaints})
            </button>
          ))}
        </div>
      </div>

      {/* Legend & Stats Banner */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-4">
          <span className="font-semibold text-slate-700">Health Legend:</span>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-emerald-500" />
            <span className="text-slate-600">Green: 0-1 Issue</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-amber-400" />
            <span className="text-slate-600">Yellow: 2-3 Issues</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-rose-500" />
            <span className="text-slate-600">Red: 4+ Repeated Issues</span>
          </div>
        </div>

        <div className="text-slate-500 font-mono text-[11px]">
          Total Active Rooms Audited: <b>{activeHostel?.rooms?.length || 0}</b>
        </div>
      </div>

      {/* Main Floor Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Floors Column (2 cols on large) */}
        <div className="lg:col-span-2 space-y-6">
          {Object.keys(roomsByFloor).map((floor) => (
            <div key={floor} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="font-bold text-xs uppercase tracking-wider text-slate-700">
                  Floor {floor} ({activeHostel.code} Wing)
                </span>
                <span className="text-[11px] text-slate-400">
                  {roomsByFloor[floor].length} Rooms
                </span>
              </div>

              {/* Room Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {roomsByFloor[floor].map((room) => {
                  const badge = getHealthBadge(room.health);
                  const isSelected = selectedRoom?.id === room.id;

                  return (
                    <div
                      key={room.id}
                      onClick={() => setSelectedRoom(room)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all hover:scale-105 flex flex-col justify-between h-24 ${
                        isSelected
                          ? 'border-blue-600 ring-2 ring-blue-500 shadow-md bg-blue-50/40'
                          : 'border-slate-200 bg-slate-50/50 hover:bg-white hover:border-slate-300 shadow-xs'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-black text-sm text-slate-900 font-mono">
                          {room.roomNumber}
                        </span>
                        <span className={`w-3 h-3 rounded-full shadow-xs ${badge.dot}`} />
                      </div>

                      <div className="mt-2 flex items-baseline justify-between text-xs">
                        <span className="text-slate-500 text-[11px]">Issues:</span>
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          room.complaintCount >= 4 ? 'bg-rose-100 text-rose-800' :
                          room.complaintCount >= 2 ? 'bg-amber-100 text-amber-800' :
                          'bg-emerald-100 text-emerald-800'
                        }`}>
                          {room.complaintCount}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Room Inspection Side Panel */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4 h-fit sticky top-20">
          {selectedRoom ? (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">
                    Room Diagnostics
                  </span>
                  <h3 className="font-bold text-lg text-slate-900 font-mono">
                    Room {selectedRoom.roomNumber}
                  </h3>
                  <span className="text-xs text-slate-500">
                    {activeHostel.hostelName} • {selectedRoom.block}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedRoom(null)}
                  className="p-1 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <span>Concentration Status:</span>
                <span className={`font-bold px-2 py-0.5 rounded text-[10px] uppercase ${
                  selectedRoom.health === 'RED' ? 'bg-rose-100 text-rose-800' :
                  selectedRoom.health === 'YELLOW' ? 'bg-amber-100 text-amber-800' :
                  'bg-emerald-100 text-emerald-800'
                }`}>
                  {selectedRoom.health} ({selectedRoom.complaintCount} Tickets)
                </span>
              </div>

              {/* Complaints list in this room */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                  Complaint History ({selectedRoom.complaints?.length || 0})
                </span>

                {selectedRoom.complaints?.length === 0 ? (
                  <p className="text-xs text-slate-400 italic p-4 text-center">
                    Zero maintenance issues recorded in this room.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                    {selectedRoom.complaints.map((c) => (
                      <div
                        key={c.id}
                        onClick={() => onOpenDetail && onOpenDetail(c)}
                        className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-100 cursor-pointer transition-colors space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono font-bold text-blue-700">{c.complaintCode}</span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(c.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                          </span>
                        </div>
                        <div className="font-semibold text-xs text-slate-900 line-clamp-1">{c.title}</div>
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[10px] font-medium text-slate-600">{c.category}</span>
                          <StatusBadge status={c.status} className="scale-90 origin-right" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-8 text-center space-y-2 text-slate-400">
              <Info className="w-8 h-8 mx-auto text-slate-300" />
              <div className="text-xs font-medium text-slate-600">No room selected</div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Click on any room card in the floor grid to inspect its recurring complaint records.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
