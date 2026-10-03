import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import DemoBar from './components/DemoBar';
import PitchGuideModal from './components/PitchGuideModal';
import CreateComplaintModal from './components/CreateComplaintModal';
import VerificationModal from './components/VerificationModal';
import AssignStaffModal from './components/AssignStaffModal';
import CompleteRepairModal from './components/CompleteRepairModal';
import OverridePriorityModal from './components/OverridePriorityModal';
import ComplaintDetailModal from './components/ComplaintDetailModal';
import AuthModal from './views/AuthModal';

import LandingPage from './views/LandingPage';
import StudentDashboard from './views/StudentDashboard';
import WardenDashboard from './views/WardenDashboard';
import MaintenanceDashboard from './views/MaintenanceDashboard';
import HostelHeatmapView from './views/HostelHeatmapView';
import { api } from './api/apiClient';

function AppContent() {
  const { user, quickLogin, refreshUser } = useAuth();

  const [currentTab, setCurrentTab] = useState('dashboard');
  const [dataVersion, setDataVersion] = useState(0);

  // Modals state
  const [isPitchGuideOpen, setIsPitchGuideOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('LOGIN');

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [activeComplaintForDetail, setActiveComplaintForDetail] = useState(null);
  const [activeComplaintForVerify, setActiveComplaintForVerify] = useState(null);
  const [activeComplaintForAssign, setActiveComplaintForAssign] = useState(null);
  const [activeComplaintForComplete, setActiveComplaintForComplete] = useState(null);
  const [activeComplaintForOverride, setActiveComplaintForOverride] = useState(null);

  const triggerDataRefresh = () => {
    setDataVersion(prev => prev + 1);
    refreshUser();
  };

  const handleOpenAuthModal = (mode = 'LOGIN') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const handleOpenSelectComplaint = async (complaintId) => {
    try {
      const res = await api.getComplaintById(complaintId);
      if (res.complaint) {
        setActiveComplaintForDetail(res.complaint);
      }
    } catch (err) {
      console.error('Failed to open complaint from notification:', err);
    }
  };

  const handleStartWork = async (complaintId) => {
    try {
      await api.startWork(complaintId);
      triggerDataRefresh();
      // Update detail modal if open
      if (activeComplaintForDetail && activeComplaintForDetail.id === complaintId) {
        const res = await api.getComplaintById(complaintId);
        setActiveComplaintForDetail(res.complaint);
      }
    } catch (err) {
      alert(err.message || 'Failed to start work');
    }
  };

  const handleEscalate = async (complaintId) => {
    try {
      await api.escalateComplaint(complaintId, { reason: 'SLA threshold exceeded or emergency flag' });
      triggerDataRefresh();
      if (activeComplaintForDetail && activeComplaintForDetail.id === complaintId) {
        const res = await api.getComplaintById(complaintId);
        setActiveComplaintForDetail(res.complaint);
      }
    } catch (err) {
      alert(err.message || 'Failed to escalate ticket');
    }
  };

  const handleRoleQuickSwitch = async (role) => {
    await quickLogin({ role });
    setCurrentTab('dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-blue-100 selection:text-blue-900">
      
      {/* 1-Click Demo Bar Simulator */}
      <DemoBar onOpenPitchGuide={() => setIsPitchGuideOpen(true)} />

      {/* Top Navbar */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        onOpenPitchGuide={() => setIsPitchGuideOpen(true)}
        onOpenAuthModal={handleOpenAuthModal}
        onSelectComplaint={handleOpenSelectComplaint}
      />

      {/* Main View Controller */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-6">
        
        {/* If user clicks "Product Vision" or is not logged in */}
        {(!user || currentTab === 'landing') && (
          <LandingPage
            onOpenReport={() => {
              if (user) setIsCreateOpen(true);
              else handleOpenAuthModal('LOGIN');
            }}
            onOpenLogin={() => handleOpenAuthModal('LOGIN')}
            onSwitchRole={handleRoleQuickSwitch}
          />
        )}

        {/* Authenticated Role Dashboards */}
        {user && currentTab === 'dashboard' && (
          <>
            {user.role === 'STUDENT' && (
              <StudentDashboard
                key={dataVersion}
                currentUser={user}
                onOpenReport={() => setIsCreateOpen(true)}
                onOpenDetail={(c) => setActiveComplaintForDetail(c)}
                onOpenVerify={(c) => setActiveComplaintForVerify(c)}
              />
            )}

            {user.role === 'WARDEN' && (
              <WardenDashboard
                key={dataVersion}
                currentUser={user}
                onOpenDetail={(c) => setActiveComplaintForDetail(c)}
                onOpenAssign={(c) => setActiveComplaintForAssign(c)}
                onOpenOverride={(c) => setActiveComplaintForOverride(c)}
              />
            )}

            {user.role === 'MAINTENANCE' && (
              <MaintenanceDashboard
                key={dataVersion}
                currentUser={user}
                onOpenDetail={(c) => setActiveComplaintForDetail(c)}
                onOpenComplete={(c) => setActiveComplaintForComplete(c)}
                onStartWork={handleStartWork}
              />
            )}
          </>
        )}

        {/* Heatmap dedicated tab for Warden */}
        {user && user.role === 'WARDEN' && currentTab === 'heatmap' && (
          <HostelHeatmapView onOpenDetail={(c) => setActiveComplaintForDetail(c)} />
        )}

        {/* Analytics dedicated tab for Warden */}
        {user && user.role === 'WARDEN' && currentTab === 'analytics' && (
          <WardenDashboard
            key={`analytics-${dataVersion}`}
            currentUser={user}
            onOpenDetail={(c) => setActiveComplaintForDetail(c)}
            onOpenAssign={(c) => setActiveComplaintForAssign(c)}
            onOpenOverride={(c) => setActiveComplaintForOverride(c)}
          />
        )}

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="font-semibold text-slate-700">
            Hostel Guardian &copy; {new Date().getFullYear()} — Smart Campus Infrastructure Platform
          </div>
          <div className="text-[11px] text-slate-400">
            Accountability Loop: Student Verification • Photo Proof • Recurring Pattern Intelligence
          </div>
        </div>
      </footer>

      {/* All System Modals */}
      <CreateComplaintModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={triggerDataRefresh}
        user={user}
      />

      <VerificationModal
        complaint={activeComplaintForVerify}
        isOpen={!!activeComplaintForVerify}
        onClose={() => setActiveComplaintForVerify(null)}
        onVerified={triggerDataRefresh}
      />

      <AssignStaffModal
        complaint={activeComplaintForAssign}
        isOpen={!!activeComplaintForAssign}
        onClose={() => setActiveComplaintForAssign(null)}
        onAssigned={triggerDataRefresh}
      />

      <CompleteRepairModal
        complaint={activeComplaintForComplete}
        isOpen={!!activeComplaintForComplete}
        onClose={() => setActiveComplaintForComplete(null)}
        onCompleted={triggerDataRefresh}
      />

      <OverridePriorityModal
        complaint={activeComplaintForOverride}
        isOpen={!!activeComplaintForOverride}
        onClose={() => setActiveComplaintForOverride(null)}
        onUpdated={triggerDataRefresh}
      />

      <ComplaintDetailModal
        complaint={activeComplaintForDetail}
        isOpen={!!activeComplaintForDetail}
        onClose={() => setActiveComplaintForDetail(null)}
        currentUser={user}
        onOpenVerify={(c) => {
          setActiveComplaintForDetail(null);
          setActiveComplaintForVerify(c);
        }}
        onOpenAssign={(c) => {
          setActiveComplaintForDetail(null);
          setActiveComplaintForAssign(c);
        }}
        onOpenComplete={(c) => {
          setActiveComplaintForDetail(null);
          setActiveComplaintForComplete(c);
        }}
        onOpenOverride={(c) => {
          setActiveComplaintForDetail(null);
          setActiveComplaintForOverride(c);
        }}
        onStartWork={handleStartWork}
        onEscalate={handleEscalate}
      />

      <PitchGuideModal
        isOpen={isPitchGuideOpen}
        onClose={() => setIsPitchGuideOpen(false)}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
      />

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
