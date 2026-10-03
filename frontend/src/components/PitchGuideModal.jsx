import React from 'react';
import { X, CheckCircle2, Shield, Lightbulb, TrendingUp, Layers, Cpu, ArrowRight } from 'lucide-react';

export default function PitchGuideModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  const demoSteps = [
    { num: 1, role: 'STUDENT', title: 'Submit Complaint with Smart Classification', desc: 'Click "+ Report a Problem" as Student (Aarav). Type "Water is continuously leaking from bathroom ceiling". Watch AI/Rule classifier instantly suggest Category: Plumbing, Severity: High (4h SLA). Submit ticket.' },
    { num: 2, role: 'WARDEN', title: 'Review & Dispatch Maintenance Technician', desc: 'Switch to Warden (Dr. Ramesh). View new complaint in the queue. Click "Assign / Reassign" and assign Raju M. (Senior Plumber) with 4-hour SLA.' },
    { num: 3, role: 'STAFF', title: 'Start Work & Upload Repair Proof', desc: 'Switch to Staff (Raju Plumber). Click "Start Work" (status becomes IN_PROGRESS). Next, click "Upload Proof & Finish", enter repair notes and after-repair photo. Submit for student verification.' },
    { num: 4, role: 'STUDENT', title: 'Student Accountability Gate: Test Reopen Flow', desc: 'Switch to Student (Aarav). View prominent purple card: "Has this problem been fixed?". Click "NO, PROBLEM STILL EXISTS", enter reason (e.g. "Dripping from joint"). Complaint transitions to REOPENED with instant supervisor alert.' },
    { num: 5, role: 'STUDENT', title: 'Final Verification & Permanent Closure', desc: 'Technician re-tightens fitting. Student clicks "YES, PROBLEM FIXED" with 5-star rating! System triggers celebration confetti and permanently closes complaint.' },
    { num: 6, role: 'WARDEN', title: 'Recurring Issue Intelligence & Hostel Heatmap', desc: 'Open Warden Dashboard -> Recurring Issues tab. Highlight the real pattern: "⚠ RECURRING ISSUE DETECTED: 4 Plumbing complaints in Gargi Girls Hostel Block B". Show inspection recommendation. Switch to Hostel Heatmap tab to view room health.' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-start justify-between bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 text-white">
          <div>
            <span className="text-[11px] font-bold text-amber-300 uppercase tracking-widest bg-amber-400/20 px-2 py-0.5 rounded border border-amber-300/30 inline-block mb-1.5">
              Ideathon & Startup Pitch Deck Companion
            </span>
            <h2 className="text-xl font-bold">Hostel Guardian Presentation Script</h2>
            <p className="text-xs text-blue-100 mt-0.5 italic">
              “Report it. Track it. Fix it. Verify it. Prevent it.”
            </p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-slate-800 text-sm">

          {/* Core Pitch Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-200 space-y-1">
              <div className="flex items-center gap-1.5 text-blue-900 font-bold text-xs uppercase">
                <Lightbulb className="w-4 h-4 text-blue-600" />
                Problem
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Informal WhatsApp groups and paper registers cause lost complaints, fake staff closures, and zero preventive tracking.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-200 space-y-1">
              <div className="flex items-center gap-1.5 text-indigo-900 font-bold text-xs uppercase">
                <Shield className="w-4 h-4 text-indigo-600" />
                Core Differentiator
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Staff <b>cannot</b> permanently close tickets. Resolution requires photographic evidence and mandatory student sign-off.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-purple-50/60 border border-purple-200 space-y-1">
              <div className="flex items-center gap-1.5 text-purple-900 font-bold text-xs uppercase">
                <TrendingUp className="w-4 h-4 text-purple-600" />
                Preventive Intelligence
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Clustering complaint history detects recurring infrastructure decay before major pipe bursts or electrical hazards occur.
              </p>
            </div>
          </div>

          {/* 6-Step Live Demo Scenario Walkthrough */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-600" />
                Step-by-Step Jury Live Demonstration Flow
              </h3>
              <span className="text-[11px] text-slate-400">100% Real-Time (No DB edits)</span>
            </div>

            <div className="space-y-2.5">
              {demoSteps.map((step) => (
                <div key={step.num} className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-5 h-5 rounded-full bg-slate-800 text-white font-bold text-xs flex items-center justify-center">
                      {step.num}
                    </span>
                    <span className="font-bold text-xs text-slate-900">{step.title}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.2 rounded-full uppercase ml-auto ${
                      step.role === 'STUDENT' ? 'bg-blue-100 text-blue-800' :
                      step.role === 'WARDEN' ? 'bg-indigo-100 text-indigo-800' : 'bg-purple-100 text-purple-800'
                    }`}>
                      {step.role}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 pl-7 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Future Scope */}
          <div className="p-4 rounded-xl bg-slate-900 text-white space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
              <Cpu className="w-4 h-4" />
              Future Roadmap & Scalability
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Multi-college campus mesh, automated IoT ultrasonic water leak & vibration sensors, automated technician parts inventory requisition, and college-wide predictive capex budgeting.
            </p>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <span className="text-xs text-slate-500 font-medium">Use the Demo Bar at the top to toggle personas anytime.</span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-sm"
          >
            Start Demonstration
          </button>
        </div>

      </div>
    </div>
  );
}
