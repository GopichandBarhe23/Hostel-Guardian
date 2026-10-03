import React from 'react';
import {
  ShieldCheck, Wrench, CheckCircle2, RefreshCw, BarChart2,
  Sparkles, AlertTriangle, ArrowRight, Eye, Layers, Lock, Cpu
} from 'lucide-react';

export default function LandingPage({ onOpenReport, onOpenLogin, onSwitchRole }) {
  return (
    <div className="space-y-20 pb-20">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 bg-gradient-to-b from-blue-50/70 via-white to-slate-50 border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100/80 border border-blue-200 text-blue-900 text-xs font-semibold tracking-wide animate-fadeIn">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>Next-Gen Campus Maintenance & Accountability Platform</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-slate-900 tracking-tight leading-tight">
            HOSTEL <span className="text-blue-600">GUARDIAN</span>
          </h1>

          <p className="text-xl sm:text-2xl font-bold text-slate-700 tracking-tight font-mono">
            “Report it. Track it. Fix it. Verify it. Prevent it.”
          </p>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-600 leading-relaxed">
            A smart, transparent and data-driven hostel maintenance platform that closes the loop on hostel infrastructure with <b>mandatory student verification</b>, <b>photographic repair evidence</b>, and <b>recurring-issue preventive intelligence</b>.
          </p>

          {/* CTAs */}
          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={onOpenReport}
              className="px-7 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-500/25 transition-all hover:scale-105 flex items-center gap-2"
            >
              <span>+ Report a Problem</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenLogin}
              className="px-7 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm border border-slate-300 shadow-sm transition-all hover:scale-105"
            >
              Admin & Staff Login
            </button>
          </div>

          {/* Quick interactive persona tryout */}
          <div className="pt-8 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
            <span>Or explore as:</span>
            <button
              onClick={() => onSwitchRole('STUDENT')}
              className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-semibold border border-blue-200 hover:bg-blue-100"
            >
              Student (Aarav)
            </button>
            <button
              onClick={() => onSwitchRole('WARDEN')}
              className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200 hover:bg-indigo-100"
            >
              Chief Warden (Dr. Ramesh)
            </button>
            <button
              onClick={() => onSwitchRole('MAINTENANCE')}
              className="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 font-semibold border border-purple-200 hover:bg-purple-100"
            >
              Plumber (Raju M.)
            </button>
          </div>
        </div>
      </section>

      {/* Problem vs Solution */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          <div className="bg-rose-50/50 border border-rose-200 rounded-2xl p-7 space-y-4">
            <span className="text-xs font-bold text-rose-700 uppercase tracking-wider">The Status Quo Problem</span>
            <h3 className="text-xl font-bold text-slate-900">Why Conventional Hostel Maintenance Breaks Down</h3>
            <ul className="space-y-3 text-sm text-slate-700">
              <li className="flex items-start gap-2.5">
                <span className="text-rose-500 font-bold">✕</span>
                <span><b>Fake closures:</b> Staff marks tickets resolved in an app without the resident student inspecting the fix.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-rose-500 font-bold">✕</span>
                <span><b>Lost accountability:</b> WhatsApp messages and paper logbooks leave no audit timeline or response SLAs.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-rose-500 font-bold">✕</span>
                <span><b>Recurring blindspots:</b> Fixing a leaking pipe 15 times across the same wing is treated as 15 isolated issues rather than a riser failure.</span>
              </li>
            </ul>
          </div>

          <div className="bg-blue-50/50 border border-blue-200 rounded-2xl p-7 space-y-4">
            <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">The Hostel Guardian Solution</span>
            <h3 className="text-xl font-bold text-slate-900">An Unbreakable Loop of Accountability</h3>
            <ul className="space-y-3 text-sm text-slate-700">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <span><b>Student Sign-Off:</b> A complaint cannot be permanently closed merely because staff says so. Student verification is mandatory.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <span><b>Repair Evidence:</b> Mandatory before/after photo evidence and parts tracking ensures physical work was performed.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <span><b>Preventive Intelligence:</b> Historical pattern clustering recommends targeted maintenance before catastrophic failure.</span>
              </li>
            </ul>
          </div>

        </div>
      </section>

      {/* 6-Stage Core Workflow */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Workflow</span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">From Report to Verification & Prevention</h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { step: '1', title: 'Student Reports', desc: 'Smart categorization & photo evidence uploaded' },
            { step: '2', title: 'Warden Dispatches', desc: 'Auto-priority check, staff assignment & SLA set' },
            { step: '3', title: 'Staff Repairs', desc: 'On-site diagnosis & repair execution' },
            { step: '4', title: 'Evidence Upload', desc: 'Mandatory after-repair photo & parts logged' },
            { step: '5', title: 'Student Verifies', desc: 'Confirm fixed or instant 1-click reopen' },
            { step: '6', title: 'Preventive Audit', desc: 'Pattern detection flags recurring hotspots' }
          ].map((item) => (
            <div key={item.step} className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2 relative">
              <span className="w-6 h-6 rounded-lg bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                {item.step}
              </span>
              <div className="font-bold text-xs text-slate-900">{item.title}</div>
              <p className="text-[11px] text-slate-500 leading-snug">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Competitor / Existing Platforms Comparison */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Market Positioning</span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">How Hostel Guardian Differs from Traditional Systems</h2>
          <p className="text-sm text-slate-500 max-w-xl mx-auto">
            Traditional hostel ERPs provide generic ticketing. Hostel Guardian provides an immutable accountability loop and preventive infrastructure intelligence.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="p-4">Capability</th>
                  <th className="p-4">Existing Campus ERPs / Apps</th>
                  <th className="p-4 bg-blue-50/60 text-blue-900 font-bold">Hostel Guardian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="p-4 font-semibold text-slate-900">Student Verification Gate</td>
                  <td className="p-4 text-slate-500">❌ Staff marks ticket closed; closed permanently</td>
                  <td className="p-4 bg-blue-50/30 text-emerald-800 font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Mandatory student sign-off before closure
                  </td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-900">Repair Proof Requirement</td>
                  <td className="p-4 text-slate-500">❌ Optional or text only</td>
                  <td className="p-4 bg-blue-50/30 text-slate-900 font-medium">
                    ✓ Mandatory after-repair photo, notes, and parts
                  </td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-900">1-Click Reopen Workflow</td>
                  <td className="p-4 text-slate-500">❌ Must file an entirely new ticket</td>
                  <td className="p-4 bg-blue-50/30 text-slate-900 font-medium">
                    ✓ Direct 1-click reopen with instant supervisor alert
                  </td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-900">Recurring Pattern Detection</td>
                  <td className="p-4 text-slate-500">❌ None (tickets are isolated)</td>
                  <td className="p-4 bg-blue-50/30 text-slate-900 font-medium">
                    ✓ Automated 30-day clustering by hostel, block & room
                  </td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-900">Hostel Problem Heatmap</td>
                  <td className="p-4 text-slate-500">❌ Generic tabular lists</td>
                  <td className="p-4 bg-blue-50/30 text-slate-900 font-medium">
                    ✓ Visual floor-by-floor Green/Yellow/Red room health map
                  </td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-900">Smart NLP Classification</td>
                  <td className="p-4 text-slate-500">❌ Manual dropdown only</td>
                  <td className="p-4 bg-blue-50/30 text-slate-900 font-medium">
                    ✓ Real-time intent classification with SLA estimation
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center bg-slate-900 text-white rounded-3xl p-10 sm:p-14 space-y-6 shadow-xl">
        <h2 className="text-3xl font-extrabold tracking-tight">
          Ready to experience transparent hostel maintenance?
        </h2>
        <p className="text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
          Report issues in seconds, receive transparent repair evidence, and guarantee the fix before closure.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={onOpenReport}
            className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md transition-all"
          >
            File a Complaint
          </button>
          <button
            onClick={onOpenLogin}
            className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm border border-slate-700"
          >
            Staff & Warden Portal
          </button>
        </div>
      </section>

    </div>
  );
}
