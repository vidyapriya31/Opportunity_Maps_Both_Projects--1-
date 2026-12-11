import React, { useState } from 'react';
import { BookOpen, FileText, X } from 'lucide-react';

interface ProcedureGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export const ProcedureGuideModal: React.FC<ProcedureGuideModalProps> = ({ open, onClose }) => {
  const [view, setView] = useState<'sop' | 'drawing'>('sop');

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pump Room Engineering Reference and SOP"
    >
      <div className="w-full max-w-5xl max-h-[88vh] flex flex-col bg-[#0E1624] border border-slate-700 rounded-xl overflow-hidden shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-800 bg-[#121C2D]">
          <div className="flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-sky-400" />
            <div>
              <h2 className="font-display font-semibold text-lg text-slate-100">
                Fire Water Pump House · Operating Manual &amp; P&amp;ID Reference
              </h2>
              <p className="text-xs font-mono text-slate-400">
                Amaravati Quantum Computing Centre · DWG O25163-F-SP-00-PI-0008
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-[#0B111A] border border-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setView('sop')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  view === 'sop' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                Schedules &amp; SOP
              </button>
              <button
                type="button"
                onClick={() => setView('drawing')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                  view === 'drawing' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                Original P&amp;ID PDF
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close reference manual"
              className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        {view === 'sop' ? (
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Pumps Schedule */}
            <section className="space-y-2.5">
              <h3 className="font-display font-semibold text-sm text-sky-300">
                01. Pumps Schedule (Total Sump Storage: 50 + 50 = 100 Cu.m)
              </h3>
              <div className="overflow-x-auto border border-slate-800 rounded-lg">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#121C2D] text-slate-300 font-mono">
                    <tr>
                      <th className="px-4 py-2.5">Pump</th>
                      <th className="px-4 py-2.5">Description</th>
                      <th className="px-4 py-2.5">Capacity</th>
                      <th className="px-4 py-2.5">Head</th>
                      <th className="px-4 py-2.5">Type &amp; Drive</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 font-mono text-slate-300 tabular-nums">
                    <tr>
                      <td className="px-4 py-2.5 font-semibold text-slate-100">FP-1</td>
                      <td className="px-4 py-2.5 font-sans">Jockey Electrical Driven Pump</td>
                      <td className="px-4 py-2.5">10.8 m³/hr</td>
                      <td className="px-4 py-2.5">7.0 BAR</td>
                      <td className="px-4 py-2.5 font-sans">Vertical Inline · Motor</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-semibold text-slate-100">FP-2</td>
                      <td className="px-4 py-2.5 font-sans">Main Electrical Driven Pump</td>
                      <td className="px-4 py-2.5">137 m³/hr</td>
                      <td className="px-4 py-2.5">7.0 BAR</td>
                      <td className="px-4 py-2.5 font-sans">Horizontal Centrifugal · Motor</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-semibold text-slate-100">FP-3</td>
                      <td className="px-4 py-2.5 font-sans">Standby Diesel Engine Pump</td>
                      <td className="px-4 py-2.5">137 m³/hr</td>
                      <td className="px-4 py-2.5">7.0 BAR</td>
                      <td className="px-4 py-2.5 font-sans">Horizontal Centrifugal · Diesel</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            {/* Sequence of Operation */}
            <section className="space-y-2.5">
              <h3 className="font-display font-semibold text-sm text-sky-300">
                02. Sequence of Operation for Fire Pumps
              </h3>
              <div className="overflow-x-auto border border-slate-800 rounded-lg">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#121C2D] text-slate-300 font-mono">
                    <tr>
                      <th className="px-4 py-2.5">Pump</th>
                      <th className="px-4 py-2.5">Switch Tag</th>
                      <th className="px-4 py-2.5">Start Pressure</th>
                      <th className="px-4 py-2.5">Stop Pressure</th>
                      <th className="px-4 py-2.5">Mode of Start</th>
                      <th className="px-4 py-2.5">Mode of Stop</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 font-mono text-slate-300 tabular-nums">
                    <tr>
                      <td className="px-4 py-2.5 font-semibold text-slate-100">FP-1</td>
                      <td className="px-4 py-2.5">PS-101</td>
                      <td className="px-4 py-2.5 text-amber-300">6.0 BAR</td>
                      <td className="px-4 py-2.5 text-emerald-400">7.0 BAR</td>
                      <td className="px-4 py-2.5">AUTOMATIC</td>
                      <td className="px-4 py-2.5">AUTOMATIC</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-semibold text-slate-100">FP-2</td>
                      <td className="px-4 py-2.5">PS-102</td>
                      <td className="px-4 py-2.5 text-rose-400">5.0 BAR</td>
                      <td className="px-4 py-2.5">—</td>
                      <td className="px-4 py-2.5">AUTOMATIC</td>
                      <td className="px-4 py-2.5 text-amber-300 font-semibold">MANUAL ONLY</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-semibold text-slate-100">FP-3</td>
                      <td className="px-4 py-2.5">PS-103</td>
                      <td className="px-4 py-2.5 text-rose-400">4.0 BAR</td>
                      <td className="px-4 py-2.5">—</td>
                      <td className="px-4 py-2.5">AUTOMATIC</td>
                      <td className="px-4 py-2.5 text-amber-300 font-semibold">MANUAL ONLY</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            {/* Key Design Notes & Emergency Shutdown Rules */}
            <section className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2 p-4 rounded-lg bg-[#111A2B] border border-slate-800">
                <h3 className="font-display font-semibold text-sm text-slate-100">
                  03. Critical Interlocks &amp; Valve Discipline
                </h3>
                <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-disc pl-4">
                  <li>
                    <strong>Jockey Interlock (Note 7):</strong> As soon as any main fire water pump (FP-2 or FP-3) starts, FP-1 Jockey switches off automatically via the MCC interlock.
                  </li>
                  <li>
                    <strong>Valve Lineup (Note 8 &amp; 11):</strong> All suction, discharge, and system header sluice valves (TS SV) must remain <em>Lock-Open</em> except the Ø25 Drain Valve and Ø150 Test Line (NC TS SV). Tamper switches report directly to the Fire Alarm Monitor Module.
                  </li>
                  <li>
                    <strong>Diesel Auxiliaries:</strong> Keep the DN25 HSD Fuel Supply valve Lock-Open and verify DN25 Cooling Water Return is open whenever FP-3 runs to prevent engine overheat.
                  </li>
                </ul>
              </div>

              <div className="space-y-2 p-4 rounded-lg bg-[#111A2B] border border-slate-800">
                <h3 className="font-display font-semibold text-sm text-slate-100">
                  04. Emergency Shutdown &amp; Surge Relief
                </h3>
                <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-disc pl-4">
                  <li>
                    <strong>Manual Main Pump Stop (Note 5):</strong> FP-2 and FP-3 never auto-stop. Hold them online during fire demand and stop manually at MCC / DECP <em>only after</em> receiving clearance from the Fire Officer.
                  </li>
                  <li>
                    <strong>Overpressure / Dead-Head Relief:</strong> If a main pump runs against closed outlets (&gt;8.4 BAR), immediately stop the latched pump and crack the Ø150 Test Line (NC TS SV) or Ø25 Drain to bleed pressure safely back to 7.0 BAR.
                  </li>
                  <li>
                    <strong>Cavitation Protection:</strong> If suction TS SV is closed or Y-strainer clogs, isolate/stop the affected pump and flush the strainer before restarting.
                  </li>
                </ul>
              </div>
            </section>
          </div>
        ) : (
          <div className="flex-1 bg-slate-950 p-3">
            <iframe
              src="/assets/aistudio/8.O25163-F-SP-00-PI-0008_-_Pump_Room_14f36262.pdf"
              title="Fire Pump Room P&I Diagram Drawing O25163-F-SP-00-PI-0008"
              className="w-full h-[70vh] rounded-lg border border-slate-800 bg-white"
            />
          </div>
        )}
      </div>
    </div>
  );
};
