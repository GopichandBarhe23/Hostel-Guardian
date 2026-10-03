import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Sparkles, User, Shield, Wrench, RefreshCw, Presentation } from 'lucide-react';

export default function DemoBar({ onOpenPitchGuide }) {
  const { user, quickLogin, demoAccounts } = useAuth();

  const handleQuickSwitch = async (roleOrEmail) => {
    try {
      if (roleOrEmail.includes('@')) {
        await quickLogin({ email: roleOrEmail });
      } else {
        await quickLogin({ role: roleOrEmail });
      }
    } catch (err) {
      console.error('Failed to switch persona:', err);
    }
  };

  return (
    <div className="bg-slate-900 text-white text-xs px-4 py-2 border-b border-slate-800 shadow-inner flex flex-wrap items-center justify-between gap-3 sticky top-0 z-40">
      <div className="flex items-center gap-2">
        <span className="flex items-center gap-1.5 font-bold tracking-wide text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/20">
          <Sparkles className="w-3.5 h-3.5" />
          DEMO SWITCHER
        </span>
        <span className="text-slate-400 hidden sm:inline text-[11px]">
          1-Click Persona Simulator for Ideathon Jury:
        </span>
      </div>

      {/* Switcher Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => handleQuickSwitch('STUDENT')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-medium transition-all ${
            user?.role === 'STUDENT'
              ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-400'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
          }`}
        >
          <User className="w-3.5 h-3.5 text-blue-300" />
          <span>Student (Aarav)</span>
        </button>

        <button
          type="button"
          onClick={() => handleQuickSwitch('WARDEN')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-medium transition-all ${
            user?.role === 'WARDEN'
              ? 'bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-400'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
          }`}
        >
          <Shield className="w-3.5 h-3.5 text-indigo-300" />
          <span>Warden (Dr. Ramesh)</span>
        </button>

        <button
          type="button"
          onClick={() => handleQuickSwitch('MAINTENANCE')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-medium transition-all ${
            user?.role === 'MAINTENANCE'
              ? 'bg-purple-600 text-white shadow-sm ring-2 ring-purple-400'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
          }`}
        >
          <Wrench className="w-3.5 h-3.5 text-purple-300" />
          <span>Staff (Raju Plumber)</span>
        </button>

        {/* Pitch Guide Trigger */}
        {onOpenPitchGuide && (
          <button
            type="button"
            onClick={onOpenPitchGuide}
            className="flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-700/80 hover:bg-emerald-600 text-white font-semibold shadow-sm transition-all ml-1"
          >
            <Presentation className="w-3.5 h-3.5" />
            <span>Pitch Guide & Demo Script</span>
          </button>
        )}
      </div>
    </div>
  );
}
