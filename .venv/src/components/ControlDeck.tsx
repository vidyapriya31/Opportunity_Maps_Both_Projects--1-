import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Flame,
  Power,
  Radio,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Wrench,
} from 'lucide-react';
import {
  ControlMode,
  MissionDefinition,
  PumpId,
  SimulationState,
} from '../types/simulation';

export type DeckTab = 'panels' | 'mission' | 'faults';

interface ControlDeckProps {
  state: SimulationState;
  mission: MissionDefinition;
  selectedPump: PumpId;
  activeTab: DeckTab;
  onTabChange: (tab: DeckTab) => void;
  onSelectPump: (id: PumpId) => void;
  onSetPumpMode: (id: PumpId, mode: ControlMode) => void;
  onPumpStart: (id: PumpId) => void;
  onPumpStop: (id: PumpId) => void;
  onResetTrip: (id: PumpId) => void;
  onToggleMccPower: () => void;
  onSandboxDemandChange: (type: 'hydrant' | 'sprinkler', value: number) => void;
  onToggleFireOfficerClearance: () => void;
  onInjectClog: (id: PumpId) => void;
}

export const ControlDeck: React.FC<ControlDeckProps> = ({
  state,
  mission,
  selectedPump,
  activeTab,
  onTabChange,
  onSelectPump,
  onSetPumpMode,
  onPumpStart,
  onPumpStop,
  onResetTrip,
  onToggleMccPower,
  onSandboxDemandChange,
  onToggleFireOfficerClearance,
  onInjectClog,
}) => {

  // Pressure trendline SVG path
  const pts = state.pressureHistory;
  const maxP = 10.5;
  const polylinePoints = pts
    .map((val, idx) => {
      const x = (idx / Math.max(1, pts.length - 1)) * 280;
      const y = 56 - (Math.min(maxP, Math.max(0, val)) / maxP) * 50;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const criticalAlarmCount = state.alarms.filter((a) => a.severity === 'CRITICAL').length;

  const renderPumpCard = (id: PumpId) => {
    const p = state.pumps[id];
    const isDiesel = id === 'FP-3';
    const isJockey = id === 'FP-1';
    const isSelected = selectedPump === id;

    const powerDisabled = !isDiesel && !state.mccPowerOn;
    const stopBlockedWarning =
      (id === 'FP-2' || id === 'FP-3') && p.running && !state.fireOfficerClearedShutdown;

    return (
      <div
        key={id}
        onClick={() => onSelectPump(id)}
        className={`rounded-lg border p-3.5 transition-colors cursor-pointer ${
          isSelected
            ? 'bg-[#162235] border-sky-500/60'
            : 'bg-[#111A2B] border-slate-800 hover:border-slate-700'
        }`}
      >
        <div className="flex items-start justify-between gap-2 mb-2.5">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-semibold text-sm text-slate-100">
                {id} · {isDiesel ? 'Diesel Standby' : isJockey ? 'Jockey' : 'Main Electric'}
              </span>
            </div>
            <div className="text-xs font-mono text-slate-400 mt-0.5 tabular-nums">
              {p.ratedFlow} m³/hr · {p.ratedHead.toFixed(1)} BAR ·{' '}
              {id === 'FP-1'
                ? 'PS-101 (6/7B)'
                : id === 'FP-2'
                ? 'PS-102 (5B / Man Stop)'
                : 'PS-103 (4B / Man Stop)'}
            </div>
          </div>

          <span
            className={`text-[11px] font-mono font-semibold shrink-0 ${
              p.tripped || p.cavitating
                ? 'text-rose-400'
                : p.running
                ? 'text-emerald-400'
                : p.interlockLocked
                ? 'text-amber-300'
                : 'text-slate-400'
            }`}
          >
            {powerDisabled
              ? 'NO POWER'
              : p.tripped
              ? 'TRIPPED'
              : p.cavitating
              ? 'CAVITATING'
              : p.running
              ? 'RUNNING'
              : p.interlockLocked
              ? 'INTERLOCK'
              : 'STANDBY'}
          </span>
        </div>

        {/* Mode Selector (AUTO / OFF / MANUAL) */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-md bg-[#0B111A] border border-slate-800 mb-2.5">
          {(['AUTO', 'OFF', 'MANUAL'] as ControlMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSetPumpMode(id, mode);
              }}
              className={`py-1.5 text-[11px] font-mono font-semibold rounded transition-colors whitespace-nowrap ${
                p.mode === mode
                  ? mode === 'AUTO'
                    ? 'bg-sky-600 text-white'
                    : mode === 'MANUAL'
                    ? 'bg-amber-600 text-white'
                    : 'bg-slate-700 text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        {/* Start / Stop / Reset Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={powerDisabled || p.interlockLocked || p.tripped || p.mode === 'OFF'}
            onClick={(e) => {
              e.stopPropagation();
              onPumpStart(id);
            }}
            className="flex-1 py-1.5 px-3 rounded-md text-xs font-medium bg-emerald-700 hover:bg-emerald-600 disabled:bg-slate-800 disabled:text-slate-500 text-white transition-colors whitespace-nowrap"
          >
            {isDiesel ? 'Crank / Start' : 'Start'}
          </button>
          <button
            type="button"
            disabled={!p.running}
            onClick={(e) => {
              e.stopPropagation();
              onPumpStop(id);
            }}
            className={`flex-1 py-1.5 px-3 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              stopBlockedWarning
                ? 'bg-amber-900/60 hover:bg-amber-800 text-amber-200 border border-amber-600/50'
                : 'bg-rose-700 hover:bg-rose-600 disabled:bg-slate-800 disabled:text-slate-500 text-white'
            }`}
          >
            {stopBlockedWarning ? 'Stop (Hold)' : 'Manual Stop'}
          </button>
          {p.tripped && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onResetTrip(id);
              }}
              className="py-1.5 px-2.5 rounded-md text-xs font-medium bg-slate-700 hover:bg-slate-600 text-slate-100 flex items-center gap-1 whitespace-nowrap"
              title="Reset Pump Trip"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
        </div>

        {p.tripReason && (
          <p className="mt-2 text-[11px] font-mono text-rose-300">
            Trip cause: {p.tripReason}
          </p>
        )}
        {isJockey && p.interlockLocked && (
          <p className="mt-2 text-[11px] text-amber-300">
            Note 7 Interlock active: Jockey locked out while main fire pump is running.
          </p>
        )}
      </div>
    );
  };

  return (
    <aside className="flex flex-col h-full bg-[#0E1624] border border-slate-800 rounded-xl overflow-hidden">
      {/* Pressure Trend + Fire Officer Dispatch Banner */}
      <div className="p-4 border-b border-slate-800 bg-[#121C2D] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-xs text-slate-400">Delivery Header (PG104)</div>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span
                className={`text-2xl font-mono font-semibold tabular-nums ${
                  state.headerPressureBar >= 8.4
                    ? 'text-rose-400'
                    : state.headerPressureBar < 5.0
                    ? 'text-amber-300'
                    : 'text-sky-300'
                }`}
              >
                {state.headerPressureBar.toFixed(2)} BAR
              </span>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {state.totalFlowM3h.toFixed(0)} m³/h
              </span>
            </div>
          </div>

          {/* Mini SVG Pressure Trend */}
          <svg viewBox="0 0 280 60" className="w-36 h-12 rounded bg-[#0A101B] border border-slate-800 p-1">
            {/* 7.0 BAR nominal target line */}
            <line x1={0} y1={22.6} x2={280} y2={22.6} stroke="#334155" strokeDasharray="3 3" strokeWidth={1} />
            <polyline
              fill="none"
              stroke={state.headerPressureBar >= 8.4 ? '#EF4444' : '#38BDF8'}
              strokeWidth={2}
              points={polylinePoints}
            />
          </svg>
        </div>

        {/* Fire Officer Radio Status (Note 5 Compliance) */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Radio
              className={`w-4 h-4 shrink-0 ${
                state.fireOfficerClearedShutdown ? 'text-emerald-400' : 'text-amber-400'
              }`}
            />
            <span className="text-slate-300 truncate">
              Fire Officer:{' '}
              <strong
                className={
                  state.fireOfficerClearedShutdown ? 'text-emerald-400' : 'text-amber-300'
                }
              >
                {state.fireOfficerClearedShutdown
                  ? 'Shutdown Cleared'
                  : 'Hold Main Pumps ON'}
              </strong>
            </span>
          </div>
          {mission.isSandbox && (
            <button
              type="button"
              onClick={onToggleFireOfficerClearance}
              className="text-[11px] font-mono text-sky-400 hover:text-sky-300 underline shrink-0"
            >
              Toggle
            </button>
          )}
        </div>
      </div>

      {/* Segmented Control Tabs */}
      <div className="grid grid-cols-3 gap-1 p-2 border-b border-slate-800 bg-[#0B111A]">
        <button
          type="button"
          onClick={() => onTabChange('mission')}
          className={`py-2 px-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap flex items-center justify-center gap-1.5 ${
            activeTab === 'mission'
              ? 'bg-[#1A263B] text-slate-100 border border-slate-700'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Objectives</span>
          {state.alarms.length > 0 && (
            <span className={`font-mono text-[10px] ${criticalAlarmCount > 0 ? 'text-rose-400' : 'text-amber-300'}`}>
              ({state.alarms.length})
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => onTabChange('panels')}
          className={`py-2 px-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap flex items-center justify-center gap-1.5 ${
            activeTab === 'panels'
              ? 'bg-[#1A263B] text-slate-100 border border-slate-700'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Power className="w-3.5 h-3.5" />
          <span>MCC &amp; DECP</span>
        </button>
        <button
          type="button"
          onClick={() => onTabChange('faults')}
          className={`py-2 px-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap flex items-center justify-center gap-1.5 ${
            activeTab === 'faults'
              ? 'bg-[#1A263B] text-slate-100 border border-slate-700'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>{mission.isSandbox ? 'Demands' : 'Event Log'}</span>
        </button>
      </div>

      {/* Scrollable Deck Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {activeTab === 'panels' && (
          <>
            <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-800">
              <span className="text-slate-400">
                MCC Utility Supply:{' '}
                <strong className={state.mccPowerOn ? 'text-emerald-400' : 'text-rose-400'}>
                  {state.mccPowerOn ? '415V ENERGIZED' : 'BLACKOUT'}
                </strong>
              </span>
              {mission.isSandbox && (
                <button
                  type="button"
                  onClick={onToggleMccPower}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-[11px]"
                >
                  {state.mccPowerOn ? 'Cut Power' : 'Restore Power'}
                </button>
              )}
            </div>
            {renderPumpCard('FP-1')}
            {renderPumpCard('FP-2')}
            {renderPumpCard('FP-3')}
          </>
        )}

        {activeTab === 'mission' && (
          <>
            {/* Mission Briefing & Objectives */}
            <div className="space-y-2.5">
              <div>
                <div className="text-xs font-mono text-sky-400">
                  {mission.isSandbox ? 'Sandbox Operations' : `Mission ${mission.number} · ${mission.category}`}
                </div>
                <h2 className="font-display font-semibold text-base text-slate-100 mt-0.5">
                  {mission.title}
                </h2>
                <p className="text-xs text-slate-300 leading-relaxed mt-1">
                  {mission.briefing}
                </p>
              </div>

              {mission.objectives.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-slate-800">
                  <div className="text-xs font-medium text-slate-300">
                    Procedure Checklist
                  </div>
                  {mission.objectives.map((obj) => {
                    const done = obj.check(state);
                    return (
                      <div
                        key={obj.id}
                        className={`flex items-start gap-2.5 p-2.5 rounded-lg border text-xs ${
                          done
                            ? 'bg-emerald-950/30 border-emerald-800/50 text-emerald-200'
                            : 'bg-[#111A2B] border-slate-800 text-slate-300'
                        }`}
                      >
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            done ? 'text-emerald-400' : 'text-slate-600'
                          }`}
                        />
                        <span>{obj.label}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Fire Alarm Monitor Module (Note 11) */}
            <div className="space-y-2 pt-3 border-t border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-300">
                  Fire Alarm Monitor Module
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  {state.alarms.length === 0 ? 'ALL CLEAR' : `${state.alarms.length} ACTIVE`}
                </span>
              </div>

              {state.alarms.length === 0 ? (
                <div className="p-3 rounded-lg bg-[#111A2B] border border-slate-800 text-xs text-emerald-400 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Zero tamper, pressure, or pump faults detected.</span>
                </div>
              ) : (
                <div className="space-y-2">
                  {state.alarms.map((alarm) => (
                    <div
                      key={alarm.id}
                      className={`p-2.5 rounded-lg border text-xs ${
                        alarm.severity === 'CRITICAL'
                          ? 'bg-rose-950/35 border-rose-800/60 text-rose-100'
                          : 'bg-amber-950/30 border-amber-800/60 text-amber-100'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-medium">
                        <AlertTriangle
                          className={`w-3.5 h-3.5 shrink-0 ${
                            alarm.severity === 'CRITICAL' ? 'text-rose-400' : 'text-amber-400'
                          }`}
                        />
                        <span className="font-mono text-[11px]">{alarm.code}</span>
                        <span>· {alarm.title}</span>
                      </div>
                      <p className="text-[11px] text-slate-300 mt-1 pl-5">{alarm.detail}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === 'faults' && (
          <>
            {mission.isSandbox && (
              <div className="space-y-4 pb-4 border-b border-slate-800">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-200 flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5 text-rose-400" />
                      Internal Hydrant Demand
                    </span>
                    <span className="font-mono text-sky-300 tabular-nums">
                      {state.hydrantDemandM3h} m³/hr
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={200}
                    step={5}
                    value={state.hydrantDemandM3h}
                    onChange={(e) => onSandboxDemandChange('hydrant', Number(e.target.value))}
                    className="w-full accent-sky-500 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-200 flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5 text-amber-400" />
                      Sprinkler System Demand
                    </span>
                    <span className="font-mono text-sky-300 tabular-nums">
                      {state.sprinklerDemandM3h} m³/hr
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={200}
                    step={5}
                    value={state.sprinklerDemandM3h}
                    onChange={(e) => onSandboxDemandChange('sprinkler', Number(e.target.value))}
                    className="w-full accent-sky-500 cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={onToggleMccPower}
                    className="py-2 px-3 rounded-lg bg-[#111A2B] hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 flex items-center justify-center gap-1.5"
                  >
                    <Power className="w-3.5 h-3.5 text-amber-400" />
                    {state.mccPowerOn ? 'Simulate Blackout' : 'Restore Grid'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onInjectClog('FP-2')}
                    className="py-2 px-3 rounded-lg bg-[#111A2B] hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 flex items-center justify-center gap-1.5"
                  >
                    <Wrench className="w-3.5 h-3.5 text-amber-400" />
                    Clog FP-2 Strainer
                  </button>
                </div>
              </div>
            )}

            {/* Real-Time Operations Log */}
            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-300">Shift Operations Log</div>
              <div className="space-y-1.5">
                {state.logs.map((entry) => (
                  <div
                    key={entry.id}
                    className="p-2 rounded bg-[#111A2B] border border-slate-800/80 text-[11px] leading-snug"
                  >
                    <span className="font-mono text-slate-500 mr-2 tabular-nums">
                      T+{entry.simTimeSec.toFixed(0)}s
                    </span>
                    <span
                      className={
                        entry.severity === 'CRITICAL'
                          ? 'text-rose-300'
                          : entry.severity === 'WARNING'
                          ? 'text-amber-300'
                          : 'text-slate-300'
                      }
                    >
                      {entry.message}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </aside>
  );
};
