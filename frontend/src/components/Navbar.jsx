import React from 'react';
import { useAuth } from '../context/AuthContext';
import {
  ShieldCheck, LogOut, User, Bell, LayoutDashboard,
  FileText, BarChart3, Map, HelpCircle, LogIn, Sparkles
} from 'lucide-react';
import NotificationDropdown from './NotificationDropdown';

export default function Navbar({
  currentTab,
  setCurrentTab,
  onOpenPitchGuide,
  onOpenAuthModal,
  onSelectComplaint
}) {
  const { user, logout } = useAuth();

  const role = user?.role;

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand */}
        <div className="flex items-center gap-6">
          <div
            onClick={() => setCurrentTab('landing')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-700 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-slate-900 tracking-tight text-base sm:text-lg">
                  HOSTEL <span className="text-blue-600">GUARDIAN</span>
                </span>
                <span className="hidden sm:inline text-[10px] font-bold px-1.5 py-0.2 rounded bg-blue-100 text-blue-800 uppercase">
                  v1.0
                </span>
              </div>
              <p className="text-[10px] text-slate-500 hidden sm:block tracking-wide">
                Accountability & Maintenance System
              </p>
            </div>
          </div>

          {/* Navigation Links for Authenticated Users */}
          {user && (
            <nav className="hidden md:flex items-center gap-1 pl-4 border-l border-slate-200">
              <button
                onClick={() => setCurrentTab('dashboard')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                  currentTab === 'dashboard'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </button>

              {role === 'WARDEN' && (
                <>
                  <button
                    onClick={() => setCurrentTab('heatmap')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                      currentTab === 'heatmap'
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <Map className="w-3.5 h-3.5" />
                    <span>Hostel Heatmap</span>
                  </button>

                  <button
                    onClick={() => setCurrentTab('analytics')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                      currentTab === 'analytics'
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <BarChart3 className="w-3.5 h-3.5" />
                    <span>Analytics & Recurring</span>
                  </button>
                </>
              )}

              <button
                onClick={() => setCurrentTab('landing')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  currentTab === 'landing'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                Product Vision
              </button>
            </nav>
          )}
        </div>

        {/* Right Tools */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              {/* Notification Center */}
              <NotificationDropdown onSelectComplaint={onSelectComplaint} />

              {/* User Persona Chip */}
              <div className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-slate-200">
                <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center font-bold text-xs text-slate-700">
                  {user.name.charAt(0)}
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold text-slate-900 leading-tight">
                    {user.name}
                  </div>
                  <div className="text-[10px] text-slate-500 flex items-center gap-1">
                    <span className={`inline-block w-1.5 h-1.5 rounded-full ${
                      user.role === 'WARDEN' ? 'bg-indigo-500' :
                      user.role === 'MAINTENANCE' ? 'bg-purple-500' : 'bg-blue-500'
                    }`} />
                    <span>{user.role}</span>
                    {user.studentProfile?.roomNo && (
                      <span>({user.studentProfile.roomNo})</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Logout */}
              <button
                onClick={logout}
                title="Log out"
                className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-slate-100 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenAuthModal('LOGIN')}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              >
                Sign In
              </button>
              <button
                onClick={() => onOpenAuthModal('REGISTER')}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition-all"
              >
                Student Register
              </button>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}
