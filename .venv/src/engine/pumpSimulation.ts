import {
  AlarmItem,
  LogEntry,
  PumpId,
  PumpState,
  SimulationState,
  ValveConfig,
  ValveId,
} from '../types/simulation';

export function createInitialValves(): Record<ValveId, ValveConfig> {
  return {
    INLET_MUNI: {
      id: 'INLET_MUNI',
      tag: 'SV-INLET',
      label: 'Municipal Inlet Valve',
      description: 'Inlet from Municipal Water & Tanker into Compartment-1',
      hasTamperSwitch: false,
      normalOpen: true,
      isOpen: true,
    },
    SUCT_C1: {
      id: 'SUCT_C1',
      tag: 'TS SV-C1',
      label: 'Compartment-1 Suction',
      description: '50 Cu.m Fire Water Sump Compartment-1 isolation (Lock-Open)',
      hasTamperSwitch: true,
      normalOpen: true,
      isOpen: true,
    },
    SUCT_C2: {
      id: 'SUCT_C2',
      tag: 'TS SV-C2',
      label: 'Compartment-2 Suction',
      description: '50 Cu.m Fire Water Sump Compartment-2 isolation (Lock-Open)',
      hasTamperSwitch: true,
      normalOpen: true,
      isOpen: true,
    },
    SUCT_FP1: {
      id: 'SUCT_FP1',
      tag: 'TS SV-1S',
      label: 'FP-1 Suction Valve',
      description: 'Ø50 Jockey Pump suction sluice valve with tamper switch',
      hasTamperSwitch: true,
      normalOpen: true,
      isOpen: true,
    },
    SUCT_FP2: {
      id: 'SUCT_FP2',
      tag: 'TS SV-2S',
      label: 'FP-2 Suction Valve',
      description: 'Ø150 Main Electric Pump suction sluice valve with tamper switch',
      hasTamperSwitch: true,
      normalOpen: true,
      isOpen: true,
    },
    SUCT_FP3: {
      id: 'SUCT_FP3',
      tag: 'TS SV-3S',
      label: 'FP-3 Suction Valve',
      description: 'Ø150 Diesel Standby Pump suction sluice valve with tamper switch',
      hasTamperSwitch: true,
      normalOpen: true,
      isOpen: true,
    },
    DISC_FP1: {
      id: 'DISC_FP1',
      tag: 'SV-1D',
      label: 'FP-1 Discharge Valve',
      description: 'Ø50 Jockey Pump discharge sluice valve to Ø150 Delivery Header',
      hasTamperSwitch: false,
      normalOpen: true,
      isOpen: true,
    },
    DISC_FP2: {
      id: 'DISC_FP2',
      tag: 'SV-2D',
      label: 'FP-2 Discharge Valve',
      description: 'Ø150 Main Electric Pump discharge sluice valve',
      hasTamperSwitch: false,
      normalOpen: true,
      isOpen: true,
    },
    DISC_FP3: {
      id: 'DISC_FP3',
      tag: 'SV-3D',
      label: 'FP-3 Discharge Valve',
      description: 'Ø150 Diesel Standby Pump discharge sluice valve',
      hasTamperSwitch: false,
      normalOpen: true,
      isOpen: true,
    },
    TEST_LINE_NC: {
      id: 'TEST_LINE_NC',
      tag: 'NC TS SV',
      label: 'Test Line Valve (NC)',
      description: 'Ø150 Test Line to Sump (Normally Closed with Tamper Switch)',
      hasTamperSwitch: true,
      normalOpen: false,
      isOpen: false,
    },
    AV_ISOL: {
      id: 'AV_ISOL',
      tag: 'BV-AV',
      label: 'Air Vessel Isolation',
      description: 'Ball valve isolating Air Vessel & Pressure Switch manifold',
      hasTamperSwitch: false,
      normalOpen: true,
      isOpen: true,
    },
    DRAIN_BV: {
      id: 'DRAIN_BV',
      tag: 'Ø25 BV',
      label: 'Manifold Drain Valve',
      description: 'Ø25 Ball Valve to Drain for pressure bleed & PS testing (Normally Closed)',
      hasTamperSwitch: false,
      normalOpen: false,
      isOpen: false,
    },
    OUT_HYDRANT: {
      id: 'OUT_HYDRANT',
      tag: 'TS SV-HYD',
      label: 'Internal Hydrant Header',
      description: 'Ø150 Main outlet valve to Internal Hydrant System (Lock-Open)',
      hasTamperSwitch: true,
      normalOpen: true,
      isOpen: true,
    },
    OUT_SPRINKLER: {
      id: 'OUT_SPRINKLER',
      tag: 'TS SV-SPR',
      label: 'Sprinkler System Header',
      description: 'Ø150 Main outlet valve to Sprinkler System (Lock-Open)',
      hasTamperSwitch: true,
      normalOpen: true,
      isOpen: true,
    },
    DIESEL_FUEL_SV: {
      id: 'DIESEL_FUEL_SV',
      tag: 'DN25 HSD',
      label: 'Diesel Fuel Supply Valve',
      description: 'DN25 Diesel Day Tank supply valve (Keep Lock-Open)',
      hasTamperSwitch: false,
      normalOpen: true,
      isOpen: true,
    },
    DIESEL_COOLING_BV: {
      id: 'DIESEL_COOLING_BV',
      tag: 'DN25 COOL',
      label: 'Cooling Return Valve',
      description: 'DN25 Diesel cooling water return to suction header',
      hasTamperSwitch: false,
      normalOpen: true,
      isOpen: true,
    },
  };
}

export function createInitialPumps(): Record<PumpId, PumpState> {
  return {
    'FP-1': {
      id: 'FP-1',
      name: 'Jockey Electrical Pump',
      service: 'Hydrant / Sprinkler',
      type: 'Vertical Inline Pump',
      ratedFlow: 10.8,
      ratedHead: 7.0,
      mode: 'AUTO',
      running: false,
      manualLatched: false,
      autoTriggered: false,
      interlockLocked: false,
      cavitating: false,
      cavitationTimer: 0,
      tripped: false,
      tripReason: null,
      strainerClogged: false,
      dischargeGaugeBar: 7.0,
      currentFlowM3h: 0,
      rpmRatio: 0,
    },
    'FP-2': {
      id: 'FP-2',
      name: 'Main Electrical Pump',
      service: 'Hydrant / Sprinkler',
      type: 'Horizontal Centrifugal End Suction',
      ratedFlow: 137,
      ratedHead: 7.0,
      mode: 'AUTO',
      running: false,
      manualLatched: false,
      autoTriggered: false,
      interlockLocked: false,
      cavitating: false,
      cavitationTimer: 0,
      tripped: false,
      tripReason: null,
      strainerClogged: false,
      dischargeGaugeBar: 7.0,
      currentFlowM3h: 0,
      rpmRatio: 0,
    },
    'FP-3': {
      id: 'FP-3',
      name: 'Standby Diesel Pump',
      service: 'Hydrant / Sprinkler',
      type: 'Horizontal Centrifugal End Suction',
      ratedFlow: 137,
      ratedHead: 7.0,
      mode: 'AUTO',
      running: false,
      manualLatched: false,
      autoTriggered: false,
      interlockLocked: false,
      cavitating: false,
      cavitationTimer: 0,
      tripped: false,
      tripReason: null,
      strainerClogged: false,
      dischargeGaugeBar: 7.0,
      currentFlowM3h: 0,
      rpmRatio: 0,
    },
  };
}

export function createBaseSimulationState(): SimulationState {
  return {
    simTimeSec: 0,
    headerPressureBar: 7.0,
    pressureHistory: Array(40).fill(7.0),
    airVesselCushionBar: 7.0,
    totalFlowM3h: 0,
    testLineFlowM3h: 0,
    hydrantDemandM3h: 0,
    sprinklerDemandM3h: 0,
    leakageM3h: 1.2, // minor system seepage
    mccPowerOn: true,
    fireOfficerClearedShutdown: true,
    fireActive: false,
    ps101Active: false,
    ps102Active: false,
    ps103Active: false,
    pipeRuptured: false,
    pumps: createInitialPumps(),
    valves: createInitialValves(),
    dieselAux: {
      batteryVoltage: 25.2,
      fuelLevelPct: 92,
      coolantTempC: 32,
      overheated: false,
    },
    sump: {
      compartment1M3: 48.0,
      compartment2M3: 48.0,
      municipalRefillM3h: 110,
    },
    alarms: [],
    logs: [
      {
        id: 'init-0',
        simTimeSec: 0,
        message: 'Pump House telemetry online. Header standing at 7.0 BAR.',
        severity: 'INFO',
      },
    ],
    metrics: {
      safePressureSec: 0,
      totalMissionSec: 0,
      prematureShutdownViolation: false,
      overpressureSpikeCount: 0,
      cavitationSec: 0,
      tamperWarningSec: 0,
    },
  };
}

export function appendLog(
  logs: LogEntry[],
  simTimeSec: number,
  message: string,
  severity: LogEntry['severity'] = 'INFO'
): LogEntry[] {
  const entry: LogEntry = {
    id: `${simTimeSec.toFixed(1)}-${Math.random().toString(36).slice(2, 7)}`,
    simTimeSec,
    message,
    severity,
  };
  return [entry, ...logs].slice(0, 40);
}

/**
 * Deterministic hydraulic, electrical, and thermal physics tick.
 * Models pump head-flow characteristics, positive suction sump levels,
 * PS-101/102/103 sequence of operation, Note 7 Jockey interlock,
 * Note 5 Manual-only main pump stop latching, cavitation, and water hammer.
 */
export function stepSimulation(prev: SimulationState, dtSec: number): SimulationState {
  const dt = Math.min(Math.max(dtSec, 0.05), 0.5);
  const next: SimulationState = {
    ...prev,
    simTimeSec: prev.simTimeSec + dt,
    pumps: {
      'FP-1': { ...prev.pumps['FP-1'] },
      'FP-2': { ...prev.pumps['FP-2'] },
      'FP-3': { ...prev.pumps['FP-3'] },
    },
    valves: { ...prev.valves },
    dieselAux: { ...prev.dieselAux },
    sump: { ...prev.sump },
    metrics: { ...prev.metrics },
    logs: [...prev.logs],
  };

  const v = next.valves;
  const sumpHasWater =
    (v.SUCT_C1.isOpen && next.sump.compartment1M3 > 0.6) ||
    (v.SUCT_C2.isOpen && next.sump.compartment2M3 > 0.6);

  // Sensed pressure at PS-101/102/103 manifold (affected if Air Vessel isolation BV is closed -> noisy/erratic!)
  const avOpen = v.AV_ISOL.isOpen;
  const sensedPressure = avOpen
    ? next.headerPressureBar
    : Math.max(0, next.headerPressureBar + Math.sin(next.simTimeSec * 14) * 0.45);

  // Pressure Switches (Exact P&ID Sequence of Operation)
  // PS-101: Start <= 6.0 BAR, Stop >= 7.0 BAR
  const ps101Trigger = sensedPressure <= 6.0;
  const ps101Reset = sensedPressure >= 7.0;
  next.ps101Active = ps101Trigger ? true : ps101Reset ? false : prev.ps101Active;

  // PS-102: Start <= 5.0 BAR (Manual stop only!)
  next.ps102Active = sensedPressure <= 5.0;

  // PS-103: Start <= 4.0 BAR (Manual stop only!)
  next.ps103Active = sensedPressure <= 4.0;

  // Evaluate FP-2 (Main Electric) first
  const fp2 = next.pumps['FP-2'];
  if (!next.mccPowerOn) {
    if (fp2.running) {
      fp2.running = false;
      fp2.tripped = true;
      fp2.tripReason = 'MCC Utility Power Lost';
      next.logs = appendLog(next.logs, next.simTimeSec, 'FP-2 stopped: MCC utility power loss.', 'CRITICAL');
    }
  } else if (!fp2.tripped) {
    if (fp2.mode === 'OFF') {
      fp2.running = false;
      fp2.autoTriggered = false;
      fp2.manualLatched = false;
    } else if (fp2.mode === 'AUTO') {
      if (next.ps102Active && !fp2.running) {
        fp2.running = true;
        fp2.autoTriggered = true;
        next.logs = appendLog(
          next.logs,
          next.simTimeSec,
          'PS-102 triggered (≤5.0 BAR): FP-2 Main Electric Pump AUTO-STARTED.',
          'WARNING'
        );
      }
      // Note 5: Main pump does NOT auto-stop when pressure recovers! Must be manually stopped.
    } else if (fp2.mode === 'MANUAL') {
      fp2.running = fp2.manualLatched;
    }
  }

  // Evaluate FP-3 (Standby Diesel Engine)
  const fp3 = next.pumps['FP-3'];
  const dieselCanRun =
    v.DIESEL_FUEL_SV.isOpen &&
    next.dieselAux.fuelLevelPct > 0.2 &&
    next.dieselAux.batteryVoltage >= 20 &&
    !next.dieselAux.overheated;

  if (!dieselCanRun && fp3.running) {
    fp3.running = false;
    fp3.tripped = true;
    fp3.tripReason = !v.DIESEL_FUEL_SV.isOpen
      ? 'Fuel Supply Valve Closed'
      : next.dieselAux.overheated
      ? 'Diesel Engine Overheat (>108°C)'
      : 'Fuel Exhausted';
    next.logs = appendLog(
      next.logs,
      next.simTimeSec,
      `FP-3 Diesel tripped: ${fp3.tripReason}.`,
      'CRITICAL'
    );
  } else if (!fp3.tripped) {
    if (fp3.mode === 'OFF') {
      fp3.running = false;
      fp3.autoTriggered = false;
      fp3.manualLatched = false;
    } else if (fp3.mode === 'AUTO') {
      if (next.ps103Active && !fp3.running && dieselCanRun) {
        fp3.running = true;
        fp3.autoTriggered = true;
        next.logs = appendLog(
          next.logs,
          next.simTimeSec,
          'PS-103 triggered (≤4.0 BAR): FP-3 Standby Diesel Engine CRANKED & RUNNING.',
          'WARNING'
        );
      }
      // Note 5: Diesel main pump also requires manual stop after Fire Officer clearance!
    } else if (fp3.mode === 'MANUAL') {
      fp3.running = fp3.manualLatched && dieselCanRun;
    }
  }

  // Evaluate FP-1 (Jockey Pump) + Note 7 Interlock!
  const fp1 = next.pumps['FP-1'];
  const mainPumpRunning = fp2.running || fp3.running;
  fp1.interlockLocked = mainPumpRunning;

  if (!next.mccPowerOn) {
    fp1.running = false;
  } else if (fp1.interlockLocked) {
    if (fp1.running) {
      fp1.running = false;
      fp1.autoTriggered = false;
      fp1.manualLatched = false;
      next.logs = appendLog(
        next.logs,
        next.simTimeSec,
        'Note 7 Interlock: FP-1 Jockey switched OFF automatically as main fire pump started.',
        'INFO'
      );
    }
  } else if (!fp1.tripped) {
    if (fp1.mode === 'OFF') {
      fp1.running = false;
      fp1.autoTriggered = false;
      fp1.manualLatched = false;
    } else if (fp1.mode === 'AUTO') {
      if (next.ps101Active && !fp1.running) {
        fp1.running = true;
        fp1.autoTriggered = true;
        next.logs = appendLog(
          next.logs,
          next.simTimeSec,
          'PS-101 triggered (≤6.0 BAR): FP-1 Jockey Pump AUTO-STARTED.',
          'INFO'
        );
      } else if (!next.ps101Active && fp1.running) {
        fp1.running = false;
        fp1.autoTriggered = false;
        next.logs = appendLog(
          next.logs,
          next.simTimeSec,
          'PS-101 cut-out (≥7.0 BAR): FP-1 Jockey Pump AUTO-STOPPED.',
          'INFO'
        );
      }
    } else if (fp1.mode === 'MANUAL') {
      fp1.running = fp1.manualLatched;
    }
  }

  // Update Diesel Auxiliaries (Coolant & Fuel)
  if (fp3.running) {
    next.dieselAux.fuelLevelPct = Math.max(0, next.dieselAux.fuelLevelPct - 0.12 * dt);
    if (v.DIESEL_COOLING_BV.isOpen && sumpHasWater) {
      // Cools steadily around 78°C
      next.dieselAux.coolantTempC += (78 - next.dieselAux.coolantTempC) * 0.25 * dt;
    } else {
      // Rapid overheat if DN25 cooling return is shut!
      next.dieselAux.coolantTempC += 4.2 * dt;
      if (next.dieselAux.coolantTempC >= 108) {
        next.dieselAux.overheated = true;
      }
    }
  } else {
    next.dieselAux.coolantTempC += (32 - next.dieselAux.coolantTempC) * 0.12 * dt;
  }

  // Compute System Outflow Demand (m3/hr)
  const effectiveHydrantFlow = v.OUT_HYDRANT.isOpen
    ? next.hydrantDemandM3h * Math.min(1.15, Math.max(0.1, next.headerPressureBar / 6.5))
    : 0;
  const effectiveSprinklerFlow = v.OUT_SPRINKLER.isOpen
    ? next.sprinklerDemandM3h * Math.min(1.15, Math.max(0.1, next.headerPressureBar / 6.5))
    : 0;
  const effectiveTestLineFlow = v.TEST_LINE_NC.isOpen
    ? Math.max(0, (next.headerPressureBar / 7.0) * 137)
    : 0;
  const drainFlow = v.DRAIN_BV.isOpen
    ? Math.max(0, (next.headerPressureBar / 7.0) * 18)
    : 0;

  next.testLineFlowM3h = Number(effectiveTestLineFlow.toFixed(1));
  const totalOutflowM3h =
    effectiveHydrantFlow + effectiveSprinklerFlow + effectiveTestLineFlow + drainFlow + next.leakageM3h;

  // Compute Individual Pump Delivery & Cavitation
  const pumpKeys: PumpId[] = ['FP-1', 'FP-2', 'FP-3'];
  let totalSupplyM3h = 0;
  let anyCavitation = false;

  pumpKeys.forEach((pid) => {
    const p = next.pumps[pid];
    const suctValve =
      pid === 'FP-1' ? v.SUCT_FP1 : pid === 'FP-2' ? v.SUCT_FP2 : v.SUCT_FP3;
    const discValve =
      pid === 'FP-1' ? v.DISC_FP1 : pid === 'FP-2' ? v.DISC_FP2 : v.DISC_FP3;

    // Spin-up / Spin-down RPM ratio
    const targetRpm = p.running ? 1 : 0;
    p.rpmRatio += (targetRpm - p.rpmRatio) * Math.min(1, dt * 3.5);

    const suctionBlocked = !suctValve.isOpen || !sumpHasWater || p.strainerClogged;
    if (p.running && suctionBlocked) {
      p.cavitating = true;
      p.cavitationTimer += dt;
      anyCavitation = true;
      p.currentFlowM3h = 0;
      p.dischargeGaugeBar = Math.max(0.2, p.dischargeGaugeBar - 1.8 * dt);
      if (p.cavitationTimer > 16) {
        p.running = false;
        p.tripped = true;
        p.tripReason = 'Dry-Run / Cavitation Trip';
        next.logs = appendLog(
          next.logs,
          next.simTimeSec,
          `${pid} tripped due to sustained suction cavitation!`,
          'CRITICAL'
        );
      }
    } else if (p.running) {
      p.cavitating = false;
      p.cavitationTimer = Math.max(0, p.cavitationTimer - dt * 0.5);

      if (!discValve.isOpen) {
        // Churning against closed discharge valve -> high shutoff head on local gauge, zero flow to header!
        p.currentFlowM3h = 0;
        const shutoffHead = 8.4 * p.rpmRatio;
        p.dischargeGaugeBar += (shutoffHead - p.dischargeGaugeBar) * dt * 2.8;
      } else {
        // Pump H-Q curve: Shutoff head ~7.9 BAR, Rated 7.0 BAR at ratedFlow, drops above ratedFlow
        const headCap = 7.9 * p.rpmRatio;
        const pressureHeadDiff = Math.max(0, headCap - next.headerPressureBar);
        // Available flow share proportional to pump capacity
        const maxPumpOutput = p.ratedFlow * 1.25 * p.rpmRatio;
        const delivered =
          next.headerPressureBar > headCap
            ? 0
            : Math.min(maxPumpOutput, Math.max(2, (pressureHeadDiff / 0.9) * p.ratedFlow * 0.95));
        p.currentFlowM3h = Number(delivered.toFixed(1));
        totalSupplyM3h += delivered;
        p.dischargeGaugeBar +=
          (Math.max(next.headerPressureBar, headCap - (delivered / p.ratedFlow) * 0.9) -
            p.dischargeGaugeBar) *
          dt *
          3.5;
      }
    } else {
      p.cavitating = false;
      p.cavitationTimer = Math.max(0, p.cavitationTimer - dt);
      p.currentFlowM3h = 0;
      // NRV holds header pressure upstream or bleeds to static sump head if discharge valve is open/closed
      const staticVal = discValve.isOpen ? next.headerPressureBar : 0.4;
      p.dischargeGaugeBar += (staticVal - p.dischargeGaugeBar) * dt * 1.8;
    }
  });

  next.totalFlowM3h = Number(totalSupplyM3h.toFixed(1));

  // Header Pressure Integration (Hydraulic balance + Air Vessel cushion)
  // If dead-headed (pump pushing into header with NO outflow anywhere), pressure climbs sharply!
  const compliance = avOpen ? 18.0 : 4.5; // Air vessel cushions transients
  const netFlowM3h = totalSupplyM3h - totalOutflowM3h;
  let dP = (netFlowM3h / compliance) * dt;

  // Natural ceiling from running pump shutoff head (~7.95 BAR) UNLESS dead-headed overpressure surge
  const anyMainDischargeOpen =
    (fp2.running && v.DISC_FP2.isOpen && !fp2.cavitating) ||
    (fp3.running && v.DISC_FP3.isOpen && !fp3.cavitating);

  const noOutletPath =
    totalOutflowM3h < 2.5 &&
    !v.TEST_LINE_NC.isOpen &&
    !v.DRAIN_BV.isOpen &&
    (!v.OUT_HYDRANT.isOpen || next.hydrantDemandM3h === 0) &&
    (!v.OUT_SPRINKLER.isOpen || next.sprinklerDemandM3h === 0);

  if (anyMainDischargeOpen && noOutletPath && next.headerPressureBar >= 7.7) {
    // Thermal/churning overpressure rise when main pump is dead-headed with zero outflow
    dP += 0.11 * dt;
  }

  if (next.pipeRuptured) {
    next.headerPressureBar = Math.max(0, next.headerPressureBar - 2.5 * dt);
  } else {
    next.headerPressureBar = Math.max(0, Math.min(10.5, next.headerPressureBar + dP));
  }

  if (next.headerPressureBar >= 9.8 && !next.pipeRuptured) {
    next.pipeRuptured = true;
    next.logs = appendLog(
      next.logs,
      next.simTimeSec,
      'CRITICAL: Header pressure exceeded 9.8 BAR — flange/header rupture!',
      'CRITICAL'
    );
  }

  next.airVesselCushionBar = avOpen
    ? next.headerPressureBar
    : prev.airVesselCushionBar;

  // Record pressure trend every ~0.5s equivalent
  if (Math.floor(next.simTimeSec * 2) > Math.floor(prev.simTimeSec * 2)) {
    next.pressureHistory = [
      ...prev.pressureHistory.slice(-39),
      Number(next.headerPressureBar.toFixed(2)),
    ];
  }

  // Update Sump Compartment 1 & 2 Water Volumes (50 Cu.m each, Overflow equalizes)
  const netConsumptionM3s = (totalSupplyM3h - effectiveTestLineFlow) / 3600;
  // Scale sump consumption slightly (4x) so operators see realistic level movement during 2-3 min training shifts
  const scaledConsumptionM3 = netConsumptionM3s * dt * 6;
  const refillM3 = v.INLET_MUNI.isOpen ? (next.sump.municipalRefillM3h / 3600) * dt * 6 : 0;

  // Draw proportionally from open compartments
  const c1Open = v.SUCT_C1.isOpen && next.sump.compartment1M3 > 0;
  const c2Open = v.SUCT_C2.isOpen && next.sump.compartment2M3 > 0;
  const openCount = (c1Open ? 1 : 0) + (c2Open ? 1 : 0);

  next.sump.compartment1M3 = Math.min(50, next.sump.compartment1M3 + refillM3);
  if (openCount > 0) {
    if (c1Open) next.sump.compartment1M3 = Math.max(0, next.sump.compartment1M3 - scaledConsumptionM3 / openCount);
    if (c2Open) next.sump.compartment2M3 = Math.max(0, next.sump.compartment2M3 - scaledConsumptionM3 / openCount);
  }

  // Overflow between C1 and C2 when C1 > 48 m3
  if (next.sump.compartment1M3 > 48.0 && next.sump.compartment2M3 < 50.0) {
    const transfer = Math.min(next.sump.compartment1M3 - 48.0, 50.0 - next.sump.compartment2M3);
    next.sump.compartment1M3 -= transfer;
    next.sump.compartment2M3 += transfer;
  }

  // Build Active Alarms (Fire Alarm Monitor Module - Note 11)
  const alarms: AlarmItem[] = [];

  (Object.values(v) as ValveConfig[]).forEach((valve) => {
    if (valve.hasTamperSwitch && valve.isOpen !== valve.normalOpen) {
      alarms.push({
        id: `tamper-${valve.id}`,
        code: `TS-${valve.tag}`,
        title: `Tamper Switch: ${valve.tag}`,
        detail: valve.normalOpen
          ? `${valve.label} is CLOSED (Must be Lock-Open)`
          : `${valve.label} is OPEN (Normally Closed Test Line)`,
        severity: 'WARNING',
      });
    }
  });

  if (!next.mccPowerOn) {
    alarms.push({
      id: 'mcc-power-loss',
      code: 'MCC-FAIL',
      title: 'MCC Utility Power Failure',
      detail: 'Electrical pumps FP-1 & FP-2 offline. Verify FP-3 Diesel Standby.',
      severity: 'CRITICAL',
    });
  }

  if (next.headerPressureBar >= 8.4) {
    alarms.push({
      id: 'overpressure',
      code: 'HI-BAR',
      title: `Overpressure Warning (${next.headerPressureBar.toFixed(1)} BAR)`,
      detail: 'Open Test Line (NC TS SV) or stop latched main pumps to prevent rupture.',
      severity: 'CRITICAL',
    });
  } else if (next.headerPressureBar <= 4.2 && (next.hydrantDemandM3h > 0 || next.sprinklerDemandM3h > 0)) {
    alarms.push({
      id: 'low-pressure',
      code: 'LO-BAR',
      title: `Low Header Pressure (${next.headerPressureBar.toFixed(1)} BAR)`,
      detail: 'Fire demand exceeding active pump supply.',
      severity: 'CRITICAL',
    });
  }

  if (anyCavitation) {
    alarms.push({
      id: 'cavitation',
      code: 'CAV-TRIP',
      title: 'Pump Suction Cavitation',
      detail: 'Check suction TS SV valves, Y-strainer blockage, or sump water level.',
      severity: 'CRITICAL',
    });
  }

  if (next.dieselAux.coolantTempC > 95) {
    alarms.push({
      id: 'diesel-temp',
      code: 'DE-TEMP',
      title: `Diesel Coolant High (${Math.round(next.dieselAux.coolantTempC)}°C)`,
      detail: 'Ensure DN25 Cooling Return valve is open.',
      severity: 'WARNING',
    });
  }

  if (next.sump.compartment1M3 + next.sump.compartment2M3 < 25) {
    alarms.push({
      id: 'low-sump',
      code: 'SUMP-LO',
      title: 'Fire Water Sump Low Level',
      detail: 'Verify Municipal Inlet Valve is OPEN to replenish 100 Cu.m reserve.',
      severity: 'WARNING',
    });
  }

  if (fp2.tripped || fp3.tripped || fp1.tripped) {
    alarms.push({
      id: 'pump-tripped',
      code: 'PUMP-TRIP',
      title: 'Pump Fault / Lockout',
      detail: 'Reset tripped pump from MCC/DECP after clearing root cause.',
      severity: 'CRITICAL',
    });
  }

  next.alarms = alarms;

  // Update Mission Performance Metrics
  next.metrics.totalMissionSec += dt;
  if (next.headerPressureBar >= 5.5 && next.headerPressureBar <= 8.2) {
    next.metrics.safePressureSec += dt;
  }
  if (next.headerPressureBar >= 8.6 && prev.headerPressureBar < 8.6) {
    next.metrics.overpressureSpikeCount += 1;
  }
  if (anyCavitation) {
    next.metrics.cavitationSec += dt;
  }
  if (alarms.some((a) => a.id.startsWith('tamper-'))) {
    next.metrics.tamperWarningSec += dt;
  }

  return next;
}
