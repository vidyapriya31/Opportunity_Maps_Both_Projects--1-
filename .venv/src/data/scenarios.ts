import { MissionDefinition } from '../types/simulation';
import { appendLog } from '../engine/pumpSimulation';

export const MISSIONS: MissionDefinition[] = [
  {
    id: 'mission-01',
    number: '01',
    title: 'Pre-Start Valve Lineup & Jockey Cut-In',
    category: 'Commissioning',
    difficulty: 'Standard',
    briefing:
      'Post-maintenance inspection left two Lock-Open valves shut and header pressure sagging at 5.6 BAR. Clear all Tamper Switch alarms and restore automatic Jockey stabilization at 7.0 BAR.',
    fireOfficerNote: 'No fire demand active. Verify all Lock-Open valves per Note 8.',
    initialSetup: (base) => {
      const s = structuredClone(base);
      s.headerPressureBar = 5.6;
      s.pressureHistory = Array(40).fill(5.6);
      s.valves.SUCT_FP2.isOpen = false;
      s.valves.INLET_MUNI.isOpen = false;
      s.valves.OUT_HYDRANT.isOpen = false;
      s.pumps['FP-1'].mode = 'OFF';
      s.logs = appendLog(
        s.logs,
        0,
        'Maintenance shift handover: Tamper alarms active on Fire Alarm Monitor. Header at 5.6 BAR.',
        'WARNING'
      );
      return s;
    },
    objectives: [
      {
        id: 'm1-open-suct',
        label: 'Open FP-2 Suction Valve (TS SV-2S) & Hydrant Header (TS SV-HYD)',
        check: (s) => s.valves.SUCT_FP2.isOpen && s.valves.OUT_HYDRANT.isOpen,
      },
      {
        id: 'm1-open-inlet',
        label: 'Open Municipal Inlet Valve to maintain sump reserve',
        check: (s) => s.valves.INLET_MUNI.isOpen,
      },
      {
        id: 'm1-jockey-auto',
        label: 'Switch FP-1 Jockey Pump to AUTO on MCC',
        check: (s) => s.pumps['FP-1'].mode === 'AUTO',
      },
      {
        id: 'm1-stabilized',
        label: 'Stabilize header pressure ≥ 6.8 BAR with zero tamper alarms',
        check: (s) =>
          s.headerPressureBar >= 6.8 &&
          !s.alarms.some((a) => a.id.startsWith('tamper-')),
      },
    ],
  },
  {
    id: 'mission-02',
    number: '02',
    title: 'Weekly Churn Test & Manual Main Pump Stop',
    category: 'Testing',
    difficulty: 'Standard',
    briefing:
      'Execute a controlled flow test of FP-2 (137 m³/hr) via the Ø150 Test Line back to Compartment-1 without discharging into the building, then perform a compliant manual shutdown.',
    fireOfficerNote:
      'Fire Officer authorizes test shutdown once FM Flow Meter confirms ≥ 125 m³/hr.',
    initialSetup: (base) => {
      const s = structuredClone(base);
      s.headerPressureBar = 7.0;
      s.fireOfficerClearedShutdown = false;
      s.logs = appendLog(
        s.logs,
        0,
        'Weekly test initiated: Open Test Line (NC TS SV), bleed pressure via Ø25 Drain to start FP-2, then restore.',
        'INFO'
      );
      return s;
    },
    timedEvents: [
      {
        triggerAtSec: 18,
        description: 'Fire Officer signs off weekly test shutdown clearance.',
        apply: (s) => {
          const next = { ...s, fireOfficerClearedShutdown: true };
          next.logs = appendLog(
            next.logs,
            s.simTimeSec,
            'FIRE OFFICER RADIO: Flow test verified. You are cleared for manual shutdown of FP-2.',
            'INFO'
          );
          return next;
        },
      },
    ],
    objectives: [
      {
        id: 'm2-test-open',
        label: 'Test FP-2 flow (≥ 110 m³/hr on FM) or complete flow check with Fire Officer clearance',
        check: (s) =>
          s.fireOfficerClearedShutdown || (s.valves.TEST_LINE_NC.isOpen && s.testLineFlowM3h >= 100),
      },
      {
        id: 'm2-close-drain',
        label: 'Ensure Ø25 Drain Valve is CLOSED and header ≥ 6.5 BAR',
        check: (s) => !s.valves.DRAIN_BV.isOpen && s.headerPressureBar >= 6.5,
      },
      {
        id: 'm2-manual-stop',
        label: 'Manually STOP FP-2 after Fire Officer clearance & close NC TS SV Test Line',
        check: (s) =>
          s.fireOfficerClearedShutdown &&
          !s.pumps['FP-2'].running &&
          !s.valves.TEST_LINE_NC.isOpen,
      },
    ],
  },
  {
    id: 'mission-03',
    number: '03',
    title: 'Active Hydrant Fire & Authorized Shutdown',
    category: 'Emergency',
    difficulty: 'Intermediate',
    briefing:
      'An internal hydrant hose line opens (135 m³/hr demand). Verify PS-102 auto-starts FP-2, verify FP-1 Jockey interlocks off, keep sump topped up, and wait for Fire Officer clearance before stopping FP-2.',
    fireOfficerNote:
      'Do NOT stop FP-2 until Fire Officer confirms fire extinguished (at T+24s).',
    initialSetup: (base) => {
      const s = structuredClone(base);
      s.headerPressureBar = 6.2;
      s.hydrantDemandM3h = 135;
      s.fireActive = true;
      s.fireOfficerClearedShutdown = false;
      s.valves.INLET_MUNI.isOpen = false;
      s.sump.compartment1M3 = 32;
      s.logs = appendLog(
        s.logs,
        0,
        'ALARM: Internal Hydrant demand active (135 m³/hr)! Municipal inlet closed — open inlet to protect sump.',
        'CRITICAL'
      );
      return s;
    },
    timedEvents: [
      {
        triggerAtSec: 24,
        description: 'Fire extinguished — Fire Officer authorizes manual shutdown.',
        apply: (s) => {
          const next = {
            ...s,
            hydrantDemandM3h: 0,
            fireActive: false,
            fireOfficerClearedShutdown: true,
          };
          next.logs = appendLog(
            next.logs,
            s.simTimeSec,
            'FIRE OFFICER RADIO: Fire knocked down, hydrants closed. Authorized to manually STOP FP-2.',
            'INFO'
          );
          return next;
        },
      },
    ],
    objectives: [
      {
        id: 'm3-inlet',
        label: 'Open Municipal Inlet Valve to replenish fire water sumps',
        check: (s) => s.valves.INLET_MUNI.isOpen,
      },
      {
        id: 'm3-pressure',
        label: 'Hold header pressure ≥ 5.8 BAR during hydrant response',
        check: (s) => s.headerPressureBar >= 5.8,
      },
      {
        id: 'm3-shutdown',
        label: 'Wait for Fire Officer clearance, then manually STOP FP-2 & return to AUTO',
        check: (s) =>
          s.fireOfficerClearedShutdown &&
          !s.pumps['FP-2'].running &&
          s.pumps['FP-2'].mode === 'AUTO',
      },
    ],
    failConditions: [
      {
        label: 'Stopped FP-2 before Fire Officer clearance while fire was active',
        check: (s) => s.metrics.prematureShutdownViolation,
      },
    ],
  },
  {
    id: 'mission-04',
    number: '04',
    title: 'Grid Blackout & Diesel Standby Cut-Over',
    category: 'Emergency',
    difficulty: 'Intermediate',
    briefing:
      'Sprinklers activate (135 m³/hr) and utility power fails! MCC goes dark, tripping FP-2. Ensure FP-3 Standby Diesel carries the load, open its cooling water return, and execute DECP shutdown once cleared.',
    fireOfficerNote:
      'Watch Diesel Coolant Temp! Cooling return valve (DN25 COOL) was left closed.',
    initialSetup: (base) => {
      const s = structuredClone(base);
      s.headerPressureBar = 4.6;
      s.sprinklerDemandM3h = 135;
      s.fireActive = true;
      s.fireOfficerClearedShutdown = false;
      s.mccPowerOn = false;
      s.valves.DIESEL_COOLING_BV.isOpen = false;
      s.logs = appendLog(
        s.logs,
        0,
        'EMERGENCY: Sprinkler demand 135 m³/hr + MCC Utility Blackout! FP-3 Diesel auto-cranking on PS-103.',
        'CRITICAL'
      );
      return s;
    },
    timedEvents: [
      {
        triggerAtSec: 26,
        description: 'Fire suppressed and MCC grid power restored.',
        apply: (s) => {
          const next = {
            ...s,
            sprinklerDemandM3h: 0,
            fireActive: false,
            mccPowerOn: true,
            fireOfficerClearedShutdown: true,
          };
          next.logs = appendLog(
            next.logs,
            s.simTimeSec,
            'FIRE OFFICER RADIO: Sprinklers isolated, grid power restored. Stop FP-3 Diesel at DECP.',
            'INFO'
          );
          return next;
        },
      },
    ],
    objectives: [
      {
        id: 'm4-cooling',
        label: 'Open DN25 Cooling Return Valve to prevent diesel engine overheat',
        check: (s) => s.valves.DIESEL_COOLING_BV.isOpen && !s.dieselAux.overheated,
      },
      {
        id: 'm4-diesel-carry',
        label: 'Sustain header pressure ≥ 5.5 BAR via FP-3 Diesel Standby',
        check: (s) => s.headerPressureBar >= 5.5,
      },
      {
        id: 'm4-stop-diesel',
        label: 'After clearance, STOP FP-3 on DECP & reset FP-2 trip on MCC',
        check: (s) =>
          s.fireOfficerClearedShutdown &&
          !s.pumps['FP-3'].running &&
          s.pumps['FP-3'].mode === 'AUTO' &&
          !s.pumps['FP-2'].tripped,
      },
    ],
    failConditions: [
      {
        label: 'Diesel engine overheated (>108°C) due to closed cooling return',
        check: (s) => s.dieselAux.overheated,
      },
      {
        label: 'Stopped FP-3 prematurely before Fire Officer clearance',
        check: (s) => s.metrics.prematureShutdownViolation,
      },
    ],
  },
  {
    id: 'mission-05',
    number: '05',
    title: 'Dead-Head Overpressure Emergency',
    category: 'Fault Recovery',
    difficulty: 'Advanced',
    briefing:
      'FP-2 is manually latched ON while both Hydrant and Sprinkler outlets were shut! Header pressure is surging past 8.8 BAR toward pipe rupture at 9.8 BAR. Relieve pressure immediately and restore safe standby.',
    fireOfficerNote: 'No fire active — immediate emergency shutdown & pressure relief authorized.',
    initialSetup: (base) => {
      const s = structuredClone(base);
      s.headerPressureBar = 8.45;
      s.pressureHistory = Array(40).fill(8.3);
      s.fireOfficerClearedShutdown = true;
      s.valves.OUT_HYDRANT.isOpen = false;
      s.valves.OUT_SPRINKLER.isOpen = false;
      s.pumps['FP-2'].mode = 'MANUAL';
      s.pumps['FP-2'].manualLatched = true;
      s.pumps['FP-2'].running = true;
      s.logs = appendLog(
        s.logs,
        0,
        'CRITICAL OVERPRESSURE: 8.45 BAR and climbing! Outlets closed while FP-2 latched in MANUAL.',
        'CRITICAL'
      );
      return s;
    },
    objectives: [
      {
        id: 'm5-stop-fp2',
        label: 'STOP FP-2 Main Electric Pump immediately on MCC',
        check: (s) => !s.pumps['FP-2'].running,
      },
      {
        id: 'm5-relieve',
        label: 'Bleed excess pressure below 7.6 BAR via Test Line / Drain',
        check: (s) => s.headerPressureBar <= 7.6 && s.headerPressureBar >= 6.0,
      },
      {
        id: 'm5-restore',
        label: 'Close Drain/Test Line, reopen Hydrant & Sprinkler Lock-Open valves, set FP-2 AUTO',
        check: (s) =>
          !s.valves.TEST_LINE_NC.isOpen &&
          !s.valves.DRAIN_BV.isOpen &&
          s.valves.OUT_HYDRANT.isOpen &&
          s.valves.OUT_SPRINKLER.isOpen &&
          s.pumps['FP-2'].mode === 'AUTO',
      },
    ],
    failConditions: [
      {
        label: 'Header ruptured (> 9.8 BAR overpressure)',
        check: (s) => s.pipeRuptured,
      },
    ],
  },
  {
    id: 'mission-06',
    number: '06',
    title: 'Dual Demand & Suction Cavitation Failover',
    category: 'Fault Recovery',
    difficulty: 'Advanced',
    briefing:
      'Dual Hydrant + Sprinkler emergency (210 m³/hr), but FP-2 Y-Strainer is clogged! FP-2 is cavitating while pressure plummets. Isolate/stop FP-2, flush its Y-Strainer, run FP-3 Diesel alongside FP-2, and complete authorized shutdown.',
    fireOfficerNote: 'Hold ≥ 5.5 BAR until Fire Officer clears shutdown at T+30s.',
    initialSetup: (base) => {
      const s = structuredClone(base);
      s.headerPressureBar = 4.3;
      s.hydrantDemandM3h = 110;
      s.sprinklerDemandM3h = 100;
      s.fireActive = true;
      s.fireOfficerClearedShutdown = false;
      s.pumps['FP-2'].running = true;
      s.pumps['FP-2'].strainerClogged = true;
      s.pumps['FP-2'].cavitating = true;
      s.logs = appendLog(
        s.logs,
        0,
        'DUAL ALARM: 210 m³/hr fire demand! FP-2 cavitating due to blocked Y-Strainer (STR-2).',
        'CRITICAL'
      );
      return s;
    },
    timedEvents: [
      {
        triggerAtSec: 30,
        description: 'Fire extinguished — Fire Officer authorizes pump shutdown.',
        apply: (s) => {
          const next = {
            ...s,
            hydrantDemandM3h: 0,
            sprinklerDemandM3h: 0,
            fireActive: false,
            fireOfficerClearedShutdown: true,
          };
          next.logs = appendLog(
            next.logs,
            s.simTimeSec,
            'FIRE OFFICER RADIO: Incident contained. Authorized to manually stop FP-2 and FP-3.',
            'INFO'
          );
          return next;
        },
      },
    ],
    objectives: [
      {
        id: 'm6-flush-strainer',
        label: 'Flush clogged FP-2 Y-Strainer (click STR-2 on schematic) & clear trip if needed',
        check: (s) => !s.pumps['FP-2'].strainerClogged && !s.pumps['FP-2'].tripped,
      },
      {
        id: 'm6-pressure',
        label: 'Maintain ≥ 5.5 BAR delivery with FP-3 Diesel & cleared FP-2',
        check: (s) => s.headerPressureBar >= 5.5,
      },
      {
        id: 'm6-shutdown',
        label: 'After Fire Officer clearance, manually STOP all main pumps & restore AUTO',
        check: (s) =>
          s.fireOfficerClearedShutdown &&
          !s.pumps['FP-2'].running &&
          !s.pumps['FP-3'].running &&
          s.pumps['FP-2'].mode === 'AUTO' &&
          s.pumps['FP-3'].mode === 'AUTO',
      },
    ],
    failConditions: [
      {
        label: 'Stopped all main pumps before Fire Officer clearance during active fire',
        check: (s) => s.metrics.prematureShutdownViolation,
      },
    ],
  },
  {
    id: 'sandbox',
    number: 'SB',
    title: 'Free Sandbox Plant Operations',
    category: 'Sandbox',
    difficulty: 'Open',
    briefing:
      'Unrestricted Fire Pump Room control. Test PS-101/102/103 cut-in thresholds, trigger Hydrant/Sprinkler flow demands, simulate grid blackouts, isolate valves, and practice emergency shutdown drills.',
    fireOfficerNote: 'Free operations — toggle Fire Officer clearance manually in Control Deck.',
    isSandbox: true,
    initialSetup: (base) => {
      const s = structuredClone(base);
      s.fireOfficerClearedShutdown = true;
      s.logs = appendLog(
        s.logs,
        0,
        'Sandbox Mode active: All valves nominal. Use Control Deck or schematic to test scenarios.',
        'INFO'
      );
      return s;
    },
    objectives: [],
  },
];
