export type ControlMode = 'AUTO' | 'OFF' | 'MANUAL';

export type PumpId = 'FP-1' | 'FP-2' | 'FP-3';

export type ValveId =
  | 'INLET_MUNI'
  | 'SUCT_C1'
  | 'SUCT_C2'
  | 'SUCT_FP1'
  | 'SUCT_FP2'
  | 'SUCT_FP3'
  | 'DISC_FP1'
  | 'DISC_FP2'
  | 'DISC_FP3'
  | 'TEST_LINE_NC'
  | 'AV_ISOL'
  | 'DRAIN_BV'
  | 'OUT_HYDRANT'
  | 'OUT_SPRINKLER'
  | 'DIESEL_FUEL_SV'
  | 'DIESEL_COOLING_BV';

export interface ValveConfig {
  id: ValveId;
  tag: string;
  label: string;
  description: string;
  hasTamperSwitch: boolean;
  normalOpen: boolean; // True = Lock Open (Note 8), False = Normally Closed
  isOpen: boolean;
}

export interface PumpState {
  id: PumpId;
  name: string;
  service: string;
  type: string;
  ratedFlow: number; // m3/hr (10.8 or 137)
  ratedHead: number; // BAR (7.0)
  mode: ControlMode;
  running: boolean;
  manualLatched: boolean;
  autoTriggered: boolean;
  interlockLocked: boolean; // Note 7: Jockey FP-1 locked out when FP-2 or FP-3 runs
  cavitating: boolean;
  cavitationTimer: number; // seconds cavitating (damages/trips at threshold)
  tripped: boolean;
  tripReason: string | null;
  strainerClogged: boolean;
  dischargeGaugeBar: number; // PG101, PG102, PG103
  currentFlowM3h: number;
  rpmRatio: number; // 0..1 smooth spin-up/down
}

export interface DieselAuxState {
  batteryVoltage: number; // 2x12V nominal ~24.8V
  fuelLevelPct: number; // 0..100% Day Tank
  coolantTempC: number; // 28..115C
  overheated: boolean;
}

export interface SumpState {
  compartment1M3: number; // Max 50 Cu.m
  compartment2M3: number; // Max 50 Cu.m
  municipalRefillM3h: number;
}

export type AlarmSeverity = 'INFO' | 'WARNING' | 'CRITICAL';

export interface AlarmItem {
  id: string;
  code: string;
  title: string;
  detail: string;
  severity: AlarmSeverity;
}

export interface LogEntry {
  id: string;
  simTimeSec: number;
  message: string;
  severity: AlarmSeverity;
}

export interface SimulationState {
  simTimeSec: number;
  headerPressureBar: number; // PG104
  pressureHistory: number[]; // recent samples for trendline
  airVesselCushionBar: number;
  totalFlowM3h: number;
  testLineFlowM3h: number; // FM Flow Meter
  hydrantDemandM3h: number;
  sprinklerDemandM3h: number;
  leakageM3h: number;
  mccPowerOn: boolean;
  fireOfficerClearedShutdown: boolean;
  fireActive: boolean;
  ps101Active: boolean; // <= 6.0 BAR
  ps102Active: boolean; // <= 5.0 BAR
  ps103Active: boolean; // <= 4.0 BAR
  pipeRuptured: boolean;
  pumps: Record<PumpId, PumpState>;
  valves: Record<ValveId, ValveConfig>;
  dieselAux: DieselAuxState;
  sump: SumpState;
  alarms: AlarmItem[];
  logs: LogEntry[];
  // Metrics for mission grading
  metrics: {
    safePressureSec: number;
    totalMissionSec: number;
    prematureShutdownViolation: boolean;
    overpressureSpikeCount: number;
    cavitationSec: number;
    tamperWarningSec: number;
  };
}

export interface MissionObjective {
  id: string;
  label: string;
  check: (state: SimulationState) => boolean;
}

export interface MissionTimedEvent {
  triggerAtSec: number;
  description: string;
  apply: (state: SimulationState) => SimulationState;
}

export interface MissionDefinition {
  id: string;
  number: string;
  title: string;
  category: 'Commissioning' | 'Testing' | 'Emergency' | 'Fault Recovery' | 'Sandbox';
  difficulty: 'Standard' | 'Intermediate' | 'Advanced' | 'Open';
  briefing: string;
  fireOfficerNote: string;
  initialSetup: (base: SimulationState) => SimulationState;
  timedEvents?: MissionTimedEvent[];
  objectives: MissionObjective[];
  failConditions?: {
    label: string;
    check: (state: SimulationState) => boolean;
  }[];
  isSandbox?: boolean;
}

export interface MissionReport {
  missionId: string;
  missionTitle: string;
  passed: boolean;
  failReason?: string;
  durationSec: number;
  pressureStabilityPct: number;
  proceduralViolations: number;
  overpressureEvents: number;
  grade: 'Pass with Distinction' | 'Certified' | 'Needs Retraining';
}
