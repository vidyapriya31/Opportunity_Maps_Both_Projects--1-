import React from 'react';
import { Award, CheckCircle2, RotateCcw, ArrowRight, XCircle } from 'lucide-react';
import { MissionReport } from '../types/simulation';

interface MissionReportModalProps {
  report: MissionReport | null;
  hasNextMission: boolean;
  onRetry: () => void;
  onNextMission: () => void;
  onClose: () => void;
}

export const MissionReportModal: React.FC<MissionReportModalProps> = ({
  report,
  hasNextMission,
  onRetry,
  onNextMission,
  onClose,
}) => {
  if (!report) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Operator Shift Evaluation"
    >
      <div className="w-full max-w-lg bg-[#0E1624] border border-slate-700 rounded-xl overflow-hidden shadow-2xl">
        <div className="px-6 py-5 border-b border-slate-800 bg-[#121C2D] flex items-center justify-between">
          <div className="flex items-center gap-3">
            {report.passed ? (
              <Award className="w-6 h-6 text-emerald-400" />
            ) : (
              <XCircle className="w-6 h-6 text-rose-400" />
            )}
            <div>
              <h2 className="font-display font-semibold text-lg text-slate-100">
                {report.passed ? 'Training Shift Completed' : 'Safety Incident Triggered'}
              </h2>
              <p className="text-xs text-slate-400">{report.missionTitle}</p>
            </div>
          </div>
          <span
            className={`text-xs font-mono font-semibold ${
              report.passed ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {report.grade}
          </span>
        </div>

        <div className="p-6 space-y-5">
          {!report.passed && report.failReason && (
            <div className="p-3.5 rounded-lg bg-rose-950/40 border border-rose-800/60 text-xs text-rose-200">
              <strong>Root Cause:</strong> {report.failReason}
            </div>
          )}

          {report.passed && (
            <div className="p-3.5 rounded-lg bg-emerald-950/30 border border-emerald-800/50 text-xs text-emerald-200 flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                All pressure management, valve lineup, and emergency shutdown procedures satisfied.
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-lg bg-[#111A2B] border border-slate-800">
              <div className="text-slate-400">Pressure Stability (5.5–8.2 BAR)</div>
              <div className="text-xl font-mono font-semibold text-sky-300 mt-1 tabular-nums">
                {report.pressureStabilityPct.toFixed(0)}%
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-[#111A2B] border border-slate-800">
              <div className="text-slate-400">Shift Completion Time</div>
              <div className="text-xl font-mono font-semibold text-slate-100 mt-1 tabular-nums">
                {report.durationSec.toFixed(0)}s
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-[#111A2B] border border-slate-800">
              <div className="text-slate-400">Overpressure Spikes (&gt;8.6 BAR)</div>
              <div
                className={`text-xl font-mono font-semibold mt-1 tabular-nums ${
                  report.overpressureEvents > 0 ? 'text-amber-300' : 'text-emerald-400'
                }`}
              >
                {report.overpressureEvents}
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-[#111A2B] border border-slate-800">
              <div className="text-slate-400">Premature Shutdowns</div>
              <div
                className={`text-xl font-mono font-semibold mt-1 tabular-nums ${
                  report.proceduralViolations > 0 ? 'text-rose-400' : 'text-emerald-400'
                }`}
              >
                {report.proceduralViolations}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-slate-100 hover:bg-slate-800 transition-colors"
            >
              Inspect Plant
            </button>
            <button
              type="button"
              onClick={onRetry}
              className="px-4 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Replay Mission
            </button>
            {report.passed && hasNextMission && (
              <button
                type="button"
                onClick={onNextMission}
                className="px-4 py-2 rounded-lg text-xs font-medium bg-sky-600 hover:bg-sky-500 text-white flex items-center gap-1.5 transition-colors"
              >
                Next Mission
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
