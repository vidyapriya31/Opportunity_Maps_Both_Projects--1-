import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { MISSIONS } from './data/scenarios';
import {
  appendLog,
  createBaseSimulationState,
  stepSimulation,
} from './engine/pumpSimulation';
import {
  ControlMode,
  MissionReport,
  PumpId,
  SimulationState,
  ValveId,
} from './types/simulation';
import { soundFx } from './utils/soundFx';
import { PumpRoomSchematic } from './components/PumpRoomSchematic';
import { ControlDeck, DeckTab } from './components/ControlDeck';
import { ProcedureGuideModal } from './components/ProcedureGuideModal';
import { MissionReportModal } from './components/MissionReportModal';

export default function App() {
  const [missionIndex, setMissionIndex] = useState(0);
  const currentMission = MISSIONS[missionIndex];

  const [simState, setSimState] = useState<SimulationState>(() =>
    MISSIONS[0].initialSetup(createBaseSimulationState())
  );
  const [paused, setPaused] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState<1 | 2>(1);
  const [muted, setMuted] = useState(false);
  const [selectedPump, setSelectedPump] = useState<PumpId>('FP-2');
  const [deckTab, setDeckTab] = useState<DeckTab>('mission');
  const [guideOpen, setGuideOpen] = useState(false);
  const [report, setReport] = useState<MissionReport | null>(null);
  const [completedMissionIds, setCompletedMissionIds] = useState<string[]>([]);

  const firedEventsRef = useRef<Set<number>>(new Set());
  const prevAlarmCountRef = useRef(0);

  const loadMission = useCallback((idx: number) => {
    const target = MISSIONS[idx];
    firedEventsRef.current = new Set();
    prevAlarmCountRef.current = 0;
    setMissionIndex(idx);
    setSimState(target.initialSetup(createBaseSimulationState()));
    setDeckTab(target.isSandbox ? 'panels' : 'mission');
    setPaused(false);
    setReport(null);
  }, []);

  // Main deterministic simulation loop (100ms tick)
  useEffect(() => {
    if (paused || report) return;

    const interval = window.setInterval(() => {
      setSimState((prev) => {
        let next = stepSimulation(prev, 0.1 * speedMultiplier);

        // Process timed mission events
        if (currentMission.timedEvents) {
          currentMission.timedEvents.forEach((evt, idx) => {
            if (!firedEventsRef.current.has(idx) && next.simTimeSec >= evt.triggerAtSec) {
              firedEventsRef.current.add(idx);
              next = evt.apply(next);
            }
          });
        }

        return next;
      });
    }, 100);

    return () => window.clearInterval(interval);
  }, [paused, speedMultiplier, currentMission, report]);

  // Audio chirp on new critical alarms
  useEffect(() => {
    const critCount = simState.alarms.filter((a) => a.severity === 'CRITICAL').length;
    if (critCount > prevAlarmCountRef.current) {
      soundFx.playAlarmChirp(true);
    }
    prevAlarmCountRef.current = critCount;
  }, [simState.alarms]);

  // Evaluate mission pass / fail conditions
  useEffect(() => {
    if (currentMission.isSandbox || report) return;

    // Check failure conditions first
    if (currentMission.failConditions) {
      for (const fail of currentMission.failConditions) {
        if (fail.check(simState)) {
          const stability =
            simState.metrics.totalMissionSec > 0
              ? (simState.metrics.safePressureSec / simState.metrics.totalMissionSec) * 100
              : 0;
          setReport({
            missionId: currentMission.id,
            missionTitle: `Mission ${currentMission.number} · ${currentMission.title}`,
            passed: false,
            failReason: fail.label,
            durationSec: simState.simTimeSec,
            pressureStabilityPct: stability,
            proceduralViolations: simState.metrics.prematureShutdownViolation ? 1 : 0,
            overpressureEvents: simState.metrics.overpressureSpikeCount,
            grade: 'Needs Retraining',
          });
          soundFx.playAlarmChirp(true);
          return;
        }
      }
    }

    // Check all objectives satisfied
    if (
      currentMission.objectives.length > 0 &&
      currentMission.objectives.every((obj) => obj.check(simState))
    ) {
      const stability =
        simState.metrics.totalMissionSec > 0
          ? (simState.metrics.safePressureSec / simState.metrics.totalMissionSec) * 100
          : 100;
      const grade =
        stability >= 80 && simState.metrics.overpressureSpikeCount === 0
          ? 'Pass with Distinction'
          : 'Certified';
      setReport({
        missionId: currentMission.id,
        missionTitle: `Mission ${currentMission.number} · ${currentMission.title}`,
        passed: true,
        durationSec: simState.simTimeSec,
        pressureStabilityPct: stability,
        proceduralViolations: simState.metrics.prematureShutdownViolation ? 1 : 0,
        overpressureEvents: simState.metrics.overpressureSpikeCount,
        grade,
      });
      setCompletedMissionIds((prev) =>
        prev.includes(currentMission.id) ? prev : [...prev, currentMission.id]
      );
      soundFx.playMissionSuccess();
    }
  }, [simState, currentMission, report]);

  const handleToggleValve = useCallback((valveId: ValveId) => {
    setSimState((prev) => {
      const target = prev.valves[valveId];
      const nextOpen = !target.isOpen;
      soundFx.playValveTurn(nextOpen);
      return {
        ...prev,
        valves: {
          ...prev.valves,
          [valveId]: {
            ...target,
            isOpen: nextOpen,
          },
        },
        logs: appendLog(
          prev.logs,
          prev.simTimeSec,
          `Operator ${nextOpen ? 'OPENED' : 'CLOSED'} ${target.tag} (${target.label}).`,
          target.hasTamperSwitch && nextOpen !== target.normalOpen ? 'WARNING' : 'INFO'
        ),
      };
    });
  }, []);

  const handleFlushStrainer = useCallback((pumpId: PumpId) => {
    setSimState((prev) => {
      const p = prev.pumps[pumpId];
      if (!p.strainerClogged) return prev;
      soundFx.playValveTurn(true);
      return {
        ...prev,
        pumps: {
          ...prev.pumps,
          [pumpId]: {
            ...p,
            strainerClogged: false,
            cavitating: false,
          },
        },
        logs: appendLog(
          prev.logs,
          prev.simTimeSec,
          `Operator flushed Y-Strainer on ${pumpId}. Suction path cleared.`,
          'INFO'
        ),
      };
    });
  }, []);

  const handleSetPumpMode = useCallback((pumpId: PumpId, mode: ControlMode) => {
    soundFx.playPanelClick();
    setSimState((prev) => {
      const p = prev.pumps[pumpId];
      const shouldStopOnOff = mode === 'OFF';
      let premature = prev.metrics.prematureShutdownViolation;

      if (
        shouldStopOnOff &&
        (pumpId === 'FP-2' || pumpId === 'FP-3') &&
        p.running &&
        !prev.fireOfficerClearedShutdown
      ) {
        premature = true;
      }

      return {
        ...prev,
        pumps: {
          ...prev.pumps,
          [pumpId]: {
            ...p,
            mode,
            running: shouldStopOnOff ? false : p.running,
            manualLatched: shouldStopOnOff ? false : p.manualLatched,
          },
        },
        metrics: {
          ...prev.metrics,
          prematureShutdownViolation: premature,
        },
        logs: appendLog(
          prev.logs,
          prev.simTimeSec,
          `${pumpId} selector switched to ${mode}.`,
          premature ? 'CRITICAL' : 'INFO'
        ),
      };
    });
  }, []);

  const handlePumpStart = useCallback((pumpId: PumpId) => {
    setSimState((prev) => {
      const p = prev.pumps[pumpId];
      if (p.interlockLocked || p.tripped || p.mode === 'OFF') return prev;
      if (pumpId !== 'FP-3' && !prev.mccPowerOn) return prev;

      soundFx.playPumpStart(pumpId === 'FP-3');
      return {
        ...prev,
        pumps: {
          ...prev.pumps,
          [pumpId]: {
            ...p,
            running: true,
            manualLatched: true,
          },
        },
        logs: appendLog(
          prev.logs,
          prev.simTimeSec,
          `${pumpId} manually started by operator.`,
          'INFO'
        ),
      };
    });
  }, []);

  const handlePumpStop = useCallback((pumpId: PumpId) => {
    soundFx.playPanelClick();
    setSimState((prev) => {
      const p = prev.pumps[pumpId];
      if (!p.running) return prev;

      const isMain = pumpId === 'FP-2' || pumpId === 'FP-3';
      const premature = isMain && !prev.fireOfficerClearedShutdown;

      return {
        ...prev,
        pumps: {
          ...prev.pumps,
          [pumpId]: {
            ...p,
            running: false,
            manualLatched: false,
            autoTriggered: false,
          },
        },
        metrics: {
          ...prev.metrics,
          prematureShutdownViolation: prev.metrics.prematureShutdownViolation || premature,
        },
        logs: appendLog(
          prev.logs,
          prev.simTimeSec,
          premature
            ? `VIOLATION: ${pumpId} stopped BEFORE Fire Officer clearance (Note 5)!`
            : `${pumpId} manually stopped by operator.`,
          premature ? 'CRITICAL' : 'INFO'
        ),
      };
    });
  }, []);

  const handleResetTrip = useCallback((pumpId: PumpId) => {
    soundFx.playPanelClick();
    setSimState((prev) => ({
      ...prev,
      dieselAux:
        pumpId === 'FP-3'
          ? { ...prev.dieselAux, overheated: false, coolantTempC: Math.min(prev.dieselAux.coolantTempC, 75) }
          : prev.dieselAux,
      pumps: {
        ...prev.pumps,
        [pumpId]: {
          ...prev.pumps[pumpId],
          tripped: false,
          tripReason: null,
          cavitationTimer: 0,
        },
      },
      logs: appendLog(prev.logs, prev.simTimeSec, `${pumpId} trip fault reset.`, 'INFO'),
    }));
  }, []);

  const handleToggleMccPower = useCallback(() => {
    soundFx.playPanelClick();
    setSimState((prev) => ({
      ...prev,
      mccPowerOn: !prev.mccPowerOn,
      logs: appendLog(
        prev.logs,
        prev.simTimeSec,
        !prev.mccPowerOn ? 'MCC 415V utility supply restored.' : 'MCC 415V utility supply BLACKOUT!',
        !prev.mccPowerOn ? 'INFO' : 'CRITICAL'
      ),
    }));
  }, []);

  const handleSandboxDemandChange = useCallback((type: 'hydrant' | 'sprinkler', value: number) => {
    setSimState((prev) => {
      const nextHydrant = type === 'hydrant' ? value : prev.hydrantDemandM3h;
      const nextSprinkler = type === 'sprinkler' ? value : prev.sprinklerDemandM3h;
      return {
        ...prev,
        hydrantDemandM3h: nextHydrant,
        sprinklerDemandM3h: nextSprinkler,
        fireActive: nextHydrant > 0 || nextSprinkler > 0,
      };
    });
  }, []);

  const handleToggleFireOfficerClearance = useCallback(() => {
    soundFx.playPanelClick();
    setSimState((prev) => ({
      ...prev,
      fireOfficerClearedShutdown: !prev.fireOfficerClearedShutdown,
    }));
  }, []);

  const handleInjectClog = useCallback((pumpId: PumpId) => {
    soundFx.playAlarmChirp(false);
    setSimState((prev) => ({
      ...prev,
      pumps: {
        ...prev.pumps,
        [pumpId]: {
          ...prev.pumps[pumpId],
          strainerClogged: true,
        },
      },
      logs: appendLog(
        prev.logs,
        prev.simTimeSec,
        `Fault injected: ${pumpId} Y-Strainer clogged.`,
        'WARNING'
      ),
    }));
  }, []);

  const toggleMute = () => {
    const nextMuted = !muted;
    soundFx.setMuted(nextMuted);
    setMuted(nextMuted);
  };

  const completedCount = useMemo(
    () => MISSIONS.filter((m) => !m.isSandbox && completedMissionIds.includes(m.id)).length,
    [completedMissionIds]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#0B111A] text-slate-100">
      {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
      <header className="h-14 px-6 border-b border-slate-800 bg-[#0E1624] flex items-center justify-between gap-8 shrink-0">
        {/* Zone 1: Single text wordmark */}
        <span className="font-display font-bold text-lg tracking-tight text-slate-100 whitespace-nowrap shrink-0">
          Fire Pump Room Trainer
        </span>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
          <button
            type="button"
            onClick={() => loadMission(0)}
            className={`hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 ${
              !currentMission.isSandbox ? 'text-sky-400' : ''
            }`}
          >
            Training Missions
          </button>
          <button
            type="button"
            onClick={() => loadMission(MISSIONS.length - 1)}
            className={`hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 ${
              currentMission.isSandbox ? 'text-sky-400' : ''
            }`}
          >
            Free Sandbox
          </button>
          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            Procedure Guide
          </button>
          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            P&amp;ID Reference
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => loadMission(missionIndex)}
            className="px-4 py-2 text-xs font-medium text-white bg-sky-600 hover:bg-sky-500 rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Plant
          </button>
        </div>
      </header>

      {/* Workspace Toolbar: Mission Selector + Simulation Controls */}
      <div className="px-6 py-2.5 border-b border-slate-800 bg-[#0B111A] flex flex-wrap items-center justify-between gap-4">
        {/* Mission Segmented Selector */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          {MISSIONS.map((m, idx) => {
            const active = idx === missionIndex;
            const completed = completedMissionIds.includes(m.id);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => loadMission(idx)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 border ${
                  active
                    ? 'bg-[#172438] text-slate-100 border-sky-500/60'
                    : 'bg-[#0E1624] text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <span className="font-mono text-[11px] text-sky-400">{m.number}</span>
                <span>{m.isSandbox ? 'Sandbox' : m.title.split('&')[0].trim()}</span>
                {completed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* Simulation Playback, Audio & Guide Controls */}
        <div className="flex items-center gap-3 shrink-0 text-xs">
          <span className="font-mono text-slate-400 tabular-nums hidden xl:inline">
            Certified: {completedCount}/6 · T+{simState.simTimeSec.toFixed(0)}s
          </span>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0E1624] border border-slate-800">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="px-2.5 py-1 rounded text-slate-200 hover:bg-slate-800 flex items-center gap-1 whitespace-nowrap"
            >
              {paused ? <Play className="w-3.5 h-3.5 text-emerald-400" /> : <Pause className="w-3.5 h-3.5 text-amber-300" />}
              <span>{paused ? 'Resume' : 'Pause'}</span>
            </button>
            <button
              type="button"
              onClick={() => setSpeedMultiplier((s) => (s === 1 ? 2 : 1))}
              className={`px-2.5 py-1 rounded font-mono transition-colors whitespace-nowrap ${
                speedMultiplier === 2 ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {speedMultiplier}x
            </button>
          </div>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="p-2 rounded-lg bg-[#0E1624] border border-slate-800 text-slate-300 hover:text-slate-100 hover:border-slate-700 transition-colors"
          >
            {muted ? <VolumeX className="w-4 h-4 text-slate-500" /> : <Volume2 className="w-4 h-4 text-sky-400" />}
          </button>

          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            className="px-3 py-1.5 rounded-lg bg-[#0E1624] border border-slate-800 text-slate-200 hover:border-slate-700 flex items-center gap-1.5 whitespace-nowrap md:hidden"
          >
            <BookOpen className="w-3.5 h-3.5 text-sky-400" />
            <span>SOP</span>
          </button>
        </div>
      </div>

      {/* Main 2-Zone Simulation Stage (1440px Desktop First) */}
      <main className="flex-1 p-4 lg:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 max-w-[1600px] w-full mx-auto">
        <div className="lg:col-span-8 min-h-[540px] lg:h-[calc(100vh-148px)]">
          <PumpRoomSchematic
            state={simState}
            onToggleValve={handleToggleValve}
            onFlushStrainer={handleFlushStrainer}
            onSelectPump={(pid) => {
              setSelectedPump(pid);
              setDeckTab('panels');
            }}
            selectedPump={selectedPump}
          />
        </div>

        <div className="lg:col-span-4 min-h-[540px] lg:h-[calc(100vh-148px)]">
          <ControlDeck
            state={simState}
            mission={currentMission}
            selectedPump={selectedPump}
            activeTab={deckTab}
            onTabChange={setDeckTab}
            onSelectPump={setSelectedPump}
            onSetPumpMode={handleSetPumpMode}
            onPumpStart={handlePumpStart}
            onPumpStop={handlePumpStop}
            onResetTrip={handleResetTrip}
            onToggleMccPower={handleToggleMccPower}
            onSandboxDemandChange={handleSandboxDemandChange}
            onToggleFireOfficerClearance={handleToggleFireOfficerClearance}
            onInjectClog={handleInjectClog}
          />
        </div>
      </main>

      {/* Modals */}
      <ProcedureGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
      <MissionReportModal
        report={report}
        hasNextMission={missionIndex < MISSIONS.length - 2}
        onRetry={() => loadMission(missionIndex)}
        onNextMission={() => loadMission(Math.min(MISSIONS.length - 1, missionIndex + 1))}
        onClose={() => setReport(null)}
      />
    </div>
  );
}
