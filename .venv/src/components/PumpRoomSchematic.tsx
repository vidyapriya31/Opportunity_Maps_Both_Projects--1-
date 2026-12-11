import React, { useState } from 'react';
import { PumpId, SimulationState, ValveId } from '../types/simulation';

interface PumpRoomSchematicProps {
  state: SimulationState;
  onToggleValve: (valveId: ValveId) => void;
  onFlushStrainer: (pumpId: PumpId) => void;
  onSelectPump: (pumpId: PumpId) => void;
  selectedPump: PumpId;
}

interface InspectInfo {
  tag: string;
  title: string;
  detail: string;
  statusText: string;
  actionHint: string;
}

export const PumpRoomSchematic: React.FC<PumpRoomSchematicProps> = ({
  state,
  onToggleValve,
  onFlushStrainer,
  onSelectPump,
  selectedPump,
}) => {
  const [hovered, setHovered] = useState<InspectInfo | null>(null);

  const v = state.valves;
  const fp1 = state.pumps['FP-1'];
  const fp2 = state.pumps['FP-2'];
  const fp3 = state.pumps['FP-3'];

  const headerOverpressure = state.headerPressureBar >= 8.4 || state.pipeRuptured;
  const headerPressurized = state.headerPressureBar > 0.8;

  const getPipeColor = (activeFlow: boolean, pressurized: boolean, alarm = false) => {
    if (alarm) return '#EF4444';
    if (activeFlow) return '#38BDF8';
    if (pressurized) return '#0284C7';
    return '#334155';
  };

  const getFlowClass = (flowM3h: number) => {
    if (flowM3h >= 80) return 'animate-pipe-fast';
    if (flowM3h >= 12) return 'animate-pipe-medium';
    if (flowM3h > 0.5) return 'animate-pipe-slow';
    return '';
  };

  const sump1Pct = Math.max(0, Math.min(100, (state.sump.compartment1M3 / 50) * 100));
  const sump2Pct = Math.max(0, Math.min(100, (state.sump.compartment2M3 / 50) * 100));

  const hydrantFlow =
    v.OUT_HYDRANT.isOpen && state.hydrantDemandM3h > 0 ? state.hydrantDemandM3h : 0;
  const sprinklerFlow =
    v.OUT_SPRINKLER.isOpen && state.sprinklerDemandM3h > 0 ? state.sprinklerDemandM3h : 0;
  const testFlow = v.TEST_LINE_NC.isOpen ? state.testLineFlowM3h : 0;
  const drainFlow = v.DRAIN_BV.isOpen && state.headerPressureBar > 0.5 ? 15 : 0;

  const totalOutflow = hydrantFlow + sprinklerFlow + testFlow + drainFlow;

  const suctionActive =
    (v.SUCT_C1.isOpen && state.sump.compartment1M3 > 0.6) ||
    (v.SUCT_C2.isOpen && state.sump.compartment2M3 > 0.6);

  const renderValve = (
    id: ValveId,
    x: number,
    y: number,
    orientation: 'H' | 'V',
    labelPos: 'left' | 'right' | 'top' | 'bottom' = 'right'
  ) => {
    const valve = v[id];
    const isTamperAlert = valve.hasTamperSwitch && valve.isOpen !== valve.normalOpen;
    const fill = valve.isOpen
      ? isTamperAlert
        ? '#F59E0B'
        : '#10B981'
      : isTamperAlert
      ? '#EF4444'
      : '#64748B';
    const stroke = isTamperAlert ? '#FCA5A5' : '#0F172A';

    const labelOffset =
      labelPos === 'right'
        ? { dx: 18, dy: -2, anchor: 'start' as const }
        : labelPos === 'left'
        ? { dx: -18, dy: -2, anchor: 'end' as const }
        : labelPos === 'top'
        ? { dx: 0, dy: -20, anchor: 'middle' as const }
        : { dx: 0, dy: 24, anchor: 'middle' as const };

    return (
      <g
        key={id}
        transform={`translate(${x}, ${y})`}
        className="cursor-pointer group"
        role="button"
        tabIndex={0}
        aria-label={`${valve.tag} ${valve.label}: ${valve.isOpen ? 'Open' : 'Closed'}`}
        onClick={() => onToggleValve(id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggleValve(id);
          }
        }}
        onMouseEnter={() =>
          setHovered({
            tag: valve.tag,
            title: valve.label,
            detail: valve.description,
            statusText: `${valve.isOpen ? 'OPEN' : 'CLOSED'}${
              isTamperAlert ? ' · TAMPER ALARM' : ''
            }`,
            actionHint: `Click to ${valve.isOpen ? 'CLOSE' : 'OPEN'}`,
          })
        }
        onMouseLeave={() => setHovered(null)}
      >
        {/* Invisible large touch/click target */}
        <circle cx={0} cy={0} r={22} fill="transparent" />
        {/* Hover halo */}
        <circle
          cx={0}
          cy={0}
          r={16}
          fill="transparent"
          className="group-hover:fill-sky-400/15 transition-colors"
        />
        {/* Tamper alarm outer ring */}
        {isTamperAlert && (
          <circle
            cx={0}
            cy={0}
            r={15}
            fill="none"
            stroke="#F59E0B"
            strokeWidth={1.75}
            strokeDasharray="3 3"
          />
        )}
        {/* Valve bowtie symbol */}
        <g transform={orientation === 'V' ? 'rotate(90)' : undefined}>
          <polygon
            points="-11,-7 0,0 -11,7"
            fill={fill}
            stroke={stroke}
            strokeWidth={1.3}
          />
          <polygon
            points="11,-7 0,0 11,7"
            fill={fill}
            stroke={stroke}
            strokeWidth={1.3}
          />
          {/* Stem & handwheel */}
          <line x1={0} y1={0} x2={0} y2={-11} stroke="#CBD5E1" strokeWidth={1.6} />
          <line x1={-6} y1={-11} x2={6} y2={-11} stroke="#E2E8F0" strokeWidth={2} />
        </g>
        {/* Tag & explicit OPEN/SHUT text (no hue-only state) */}
        <text
          x={labelOffset.dx}
          y={labelOffset.dy}
          textAnchor={labelOffset.anchor}
          className="fill-slate-200 text-[9.5px] font-mono font-medium select-none"
        >
          {valve.tag}
        </text>
        <text
          x={labelOffset.dx}
          y={labelOffset.dy + 10}
          textAnchor={labelOffset.anchor}
          className={`text-[8.5px] font-mono font-semibold select-none ${
            isTamperAlert
              ? 'fill-amber-300'
              : valve.isOpen
              ? 'fill-emerald-400'
              : 'fill-slate-400'
          }`}
        >
          {valve.isOpen ? 'OPEN' : 'SHUT'}
        </text>
      </g>
    );
  };

  const renderPumpTrain = (
    pid: PumpId,
    x: number,
    label: string,
    subLabel: string,
    suctValveId: ValveId,
    discValveId: ValveId,
    gaugeTag: string,
    isDiesel = false
  ) => {
    const p = state.pumps[pid];
    const isSelected = selectedPump === pid;
    const suctOpen = v[suctValveId].isOpen && suctionActive && !p.strainerClogged;
    const discOpen = v[discValveId].isOpen;
    const flowing = p.running && suctOpen && discOpen;
    const pipeColor = getPipeColor(flowing, headerPressurized && discOpen, p.cavitating);

    const statusBadgeColor = p.tripped
      ? '#EF4444'
      : p.cavitating
      ? '#F59E0B'
      : p.running
      ? '#10B981'
      : p.interlockLocked
      ? '#64748B'
      : '#334155';

    return (
      <g key={pid}>
        {/* Vertical Riser: Suction Header (y=460) -> Pump (y=320) -> Delivery Header (y=130) */}
        <line
          x1={x}
          y1={460}
          x2={x}
          y2={342}
          stroke={suctOpen ? '#0284C7' : '#334155'}
          strokeWidth={isDiesel || pid === 'FP-2' ? 6 : 4}
        />
        {flowing && (
          <line
            x1={x}
            y1={460}
            x2={x}
            y2={342}
            stroke="#7DD3FC"
            strokeWidth={isDiesel || pid === 'FP-2' ? 3 : 2}
            strokeDasharray="8 10"
            className={getFlowClass(p.currentFlowM3h)}
          />
        )}

        {/* Discharge Riser */}
        <line
          x1={x}
          y1={296}
          x2={x}
          y2={130}
          stroke={pipeColor}
          strokeWidth={isDiesel || pid === 'FP-2' ? 6 : 4}
        />
        {flowing && (
          <line
            x1={x}
            y1={296}
            x2={x}
            y2={130}
            stroke="#7DD3FC"
            strokeWidth={isDiesel || pid === 'FP-2' ? 3 : 2}
            strokeDasharray="8 10"
            className={getFlowClass(p.currentFlowM3h)}
          />
        )}

        {/* Suction Valve (TS SV) */}
        {renderValve(suctValveId, x, 424, 'V', 'right')}

        {/* Y-Strainer (STR) - clickable to flush if clogged */}
        <g
          transform={`translate(${x}, 376)`}
          className="cursor-pointer group"
          onClick={() => onFlushStrainer(pid)}
          onMouseEnter={() =>
            setHovered({
              tag: `STR-${pid.slice(-1)}`,
              title: `${pid} "Y" Type Strainer`,
              detail: 'Filters debris from Ø150 positive suction header before pump impeller.',
              statusText: p.strainerClogged ? 'CLOGGED · CAVITATION RISK' : 'CLEAN',
              actionHint: p.strainerClogged ? 'Click to FLUSH strainer' : 'Nominal — no flush needed',
            })
          }
          onMouseLeave={() => setHovered(null)}
        >
          <circle cx={0} cy={0} r={18} fill="transparent" />
          <rect
            x={-11}
            y={-8}
            width={22}
            height={16}
            rx={3}
            fill={p.strainerClogged ? '#78350F' : '#1E293B'}
            stroke={p.strainerClogged ? '#F59E0B' : '#475569'}
            strokeWidth={1.5}
          />
          <line x1={-6} y1={-4} x2={6} y2={4} stroke="#94A3B8" strokeWidth={1.2} />
          <line x1={6} y1={-4} x2={-6} y2={4} stroke="#94A3B8" strokeWidth={1.2} />
          <text
            x={-16}
            y={3}
            textAnchor="end"
            className={`text-[9px] font-mono ${
              p.strainerClogged ? 'fill-amber-300 font-semibold' : 'fill-slate-400'
            }`}
          >
            {p.strainerClogged ? 'STR CLOG!' : 'STR'}
          </text>
        </g>

        {/* Pump Unit Housing (clickable to focus in MCC/DECP panel) */}
        <g
          transform={`translate(${x}, 320)`}
          className="cursor-pointer"
          onClick={() => onSelectPump(pid)}
          onMouseEnter={() =>
            setHovered({
              tag: pid,
              title: p.name,
              detail: `${p.type} · Rated ${p.ratedFlow} m³/hr @ ${p.ratedHead.toFixed(1)} BAR`,
              statusText: p.tripped
                ? `TRIPPED (${p.tripReason})`
                : p.cavitating
                ? 'CAVITATING'
                : p.running
                ? `RUNNING · ${p.currentFlowM3h.toFixed(1)} m³/hr`
                : p.interlockLocked
                ? 'INTERLOCK LOCKED (Note 7)'
                : `STANDBY (${p.mode})`,
              actionHint: 'Click to inspect in MCC/DECP Control Deck',
            })
          }
          onMouseLeave={() => setHovered(null)}
        >
          {/* Selection ring */}
          {isSelected && (
            <rect
              x={-48}
              y={-30}
              width={96}
              height={62}
              rx={8}
              fill="none"
              stroke="#38BDF8"
              strokeWidth={1.5}
              strokeDasharray="4 3"
            />
          )}
          {/* Pump body */}
          <circle
            cx={0}
            cy={0}
            r={22}
            fill="#0F172A"
            stroke={statusBadgeColor}
            strokeWidth={2.5}
          />
          {/* Rotating impeller */}
          <g className={p.running ? (pid === 'FP-1' ? 'animate-impeller-slow' : 'animate-impeller') : ''}>
            <line x1={-13} y1={0} x2={13} y2={0} stroke={p.running ? '#38BDF8' : '#64748B'} strokeWidth={2.5} />
            <line x1={0} y1={-13} x2={0} y2={13} stroke={p.running ? '#38BDF8' : '#64748B'} strokeWidth={2.5} />
            <circle cx={0} cy={0} r={4.5} fill="#E2E8F0" />
          </g>

          {/* Motor / Diesel Driver box */}
          <rect
            x={-44}
            y={-12}
            width={20}
            height={24}
            rx={3}
            fill={isDiesel ? '#312E81' : '#1E293B'}
            stroke={p.running ? '#38BDF8' : '#475569'}
            strokeWidth={1.3}
          />
          <text
            x={-34}
            y={4}
            textAnchor="middle"
            className="fill-slate-100 text-[10px] font-mono font-semibold select-none"
          >
            {isDiesel ? 'DE' : 'M'}
          </text>

          {/* Pump label to the right */}
          <text x={28} y={-8} className="fill-slate-100 text-[11px] font-display font-semibold select-none">
            {label}
          </text>
          <text x={28} y={4} className="fill-slate-400 text-[9px] font-mono select-none">
            {subLabel}
          </text>
          <text
            x={28}
            y={16}
            className={`text-[9px] font-mono font-semibold select-none ${
              p.tripped || p.cavitating
                ? 'fill-rose-400'
                : p.running
                ? 'fill-emerald-400'
                : 'fill-slate-400'
            }`}
          >
            {p.tripped
              ? 'TRIP'
              : p.cavitating
              ? 'CAVITATING'
              : p.running
              ? `${p.currentFlowM3h.toFixed(0)} m³/h`
              : p.interlockLocked
              ? 'INTERLOCK'
              : p.mode}
          </text>
        </g>

        {/* Local Pressure Gauge (PG101 / PG102 / PG103) */}
        <g transform={`translate(${x - 32}, 256)`}>
          <line x1={12} y1={0} x2={32} y2={0} stroke="#64748B" strokeWidth={1.5} />
          <rect
            x={-24}
            y={-12}
            width={42}
            height={24}
            rx={4}
            fill="#0F172A"
            stroke={p.dischargeGaugeBar >= 8.4 ? '#EF4444' : '#475569'}
            strokeWidth={1.2}
          />
          <text x={-3} y={-2} textAnchor="middle" className="fill-slate-400 text-[7.5px] font-mono">
            {gaugeTag}
          </text>
          <text x={-3} y={8} textAnchor="middle" className="fill-sky-300 text-[9.5px] font-mono font-semibold">
            {p.dischargeGaugeBar.toFixed(1)}B
          </text>
        </g>

        {/* Non-Return Valve (NRV) */}
        <g transform={`translate(${x}, 220)`}>
          <circle cx={0} cy={0} r={9} fill="#1E293B" stroke="#64748B" strokeWidth={1.3} />
          <polyline
            points="-4,3 0,-4 4,3"
            fill="none"
            stroke={flowing ? '#38BDF8' : '#94A3B8'}
            strokeWidth={1.8}
          />
          <text x={14} y={3} className="fill-slate-400 text-[8.5px] font-mono">
            NRV
          </text>
        </g>

        {/* Discharge Sluice Valve (SV) */}
        {renderValve(discValveId, x, 174, 'V', 'right')}
      </g>
    );
  };

  return (
    <div className="flex flex-col h-full bg-[#0E1624] border border-slate-800 rounded-xl overflow-hidden">
      {/* Schematic Sub-header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-slate-800 bg-[#121C2D]">
        <div className="flex items-center gap-3 text-xs text-slate-300">
          <span className="font-display font-semibold text-sm text-slate-100">
            Fire Pump House P&amp;ID
          </span>
          <span className="text-slate-600" aria-hidden="true">·</span>
          <span className="font-mono text-slate-400">DWG O25163-F-SP-00-PI-0008</span>
          <span className="text-slate-600" aria-hidden="true">·</span>
          <span className="font-mono text-sky-300 tabular-nums">
            Header: {state.headerPressureBar.toFixed(2)} BAR
          </span>
        </div>

        <div className="flex items-center gap-4 text-[11px] font-mono text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500 inline-block" />
            Valve Open
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-slate-500 inline-block" />
            Valve Shut
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-sky-400 inline-block" />
            Active Flow
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-400 inline-block" />
            Tamper / Fault
          </span>
        </div>
      </div>

      {/* Main Interactive SVG Canvas */}
      <div className="relative flex-1 min-h-[430px] w-full overflow-hidden bg-[#0A101B]">
        <svg
          viewBox="0 0 1100 630"
          className="w-full h-full select-none"
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Subtle technical blueprint grid */}
          <defs>
            <pattern id="pidGrid" width="28" height="28" patternUnits="userSpaceOnUse">
              <path
                d="M 28 0 L 0 0 0 28"
                fill="none"
                stroke="#1E293B"
                strokeWidth="0.6"
                opacity="0.55"
              />
            </pattern>
          </defs>
          <rect width="1100" height="630" fill="url(#pidGrid)" />

          {/* ==================== TOP-RIGHT SYSTEM OUTLETS ==================== */}
          {/* Ø150 DELIVERY HEADER MAIN HORIZONTAL */}
          <line
            x1={190}
            y1={130}
            x2={980}
            y2={130}
            stroke={getPipeColor(state.totalFlowM3h > 1 || totalOutflow > 1, headerPressurized, headerOverpressure)}
            strokeWidth={7}
          />
          {(state.totalFlowM3h > 2 || totalOutflow > 2) && (
            <line
              x1={190}
              y1={130}
              x2={980}
              y2={130}
              stroke={headerOverpressure ? '#FCA5A5' : '#7DD3FC'}
              strokeWidth={3}
              strokeDasharray="10 10"
              className={getFlowClass(Math.max(state.totalFlowM3h, totalOutflow))}
            />
          )}
          <text x={580} y={116} textAnchor="middle" className="fill-slate-400 text-[10px] font-mono">
            Ø150 DELIVERY HEADER
          </text>

          {/* Outlet 1: TO INTERNAL HYDRANT */}
          <line
            x1={920}
            y1={130}
            x2={920}
            y2={48}
            stroke={getPipeColor(hydrantFlow > 0, headerPressurized && v.OUT_HYDRANT.isOpen, state.fireActive && state.hydrantDemandM3h > 0 && !v.OUT_HYDRANT.isOpen)}
            strokeWidth={6}
          />
          <line
            x1={920}
            y1={48}
            x2={1060}
            y2={48}
            stroke={getPipeColor(hydrantFlow > 0, headerPressurized && v.OUT_HYDRANT.isOpen)}
            strokeWidth={6}
          />
          {hydrantFlow > 0 && (
            <polyline
              points="920,130 920,48 1060,48"
              fill="none"
              stroke="#FCA5A5"
              strokeWidth={3}
              strokeDasharray="8 10"
              className={getFlowClass(hydrantFlow)}
            />
          )}
          {renderValve('OUT_HYDRANT', 920, 86, 'V', 'left')}
          <rect
            x={950}
            y={28}
            width={136}
            height={36}
            rx={5}
            fill={hydrantFlow > 0 ? '#450A0A' : '#131E31'}
            stroke={hydrantFlow > 0 ? '#EF4444' : '#334155'}
            strokeWidth={1.2}
          />
          <text x={1018} y={43} textAnchor="middle" className="fill-slate-100 text-[9.5px] font-mono font-semibold">
            INTERNAL HYDRANT
          </text>
          <text
            x={1018}
            y={56}
            textAnchor="middle"
            className={`text-[9px] font-mono ${hydrantFlow > 0 ? 'fill-rose-300 font-semibold' : 'fill-slate-400'}`}
          >
            {hydrantFlow > 0 ? `DEMAND ${hydrantFlow.toFixed(0)} m³/h` : 'Ø150 STANDBY'}
          </text>

          {/* Outlet 2: TO SPRINKLER SYSTEM */}
          <line
            x1={980}
            y1={130}
            x2={980}
            y2={92}
            stroke={getPipeColor(sprinklerFlow > 0, headerPressurized && v.OUT_SPRINKLER.isOpen)}
            strokeWidth={6}
          />
          <line
            x1={980}
            y1={92}
            x2={1060}
            y2={92}
            stroke={getPipeColor(sprinklerFlow > 0, headerPressurized && v.OUT_SPRINKLER.isOpen)}
            strokeWidth={6}
          />
          {sprinklerFlow > 0 && (
            <polyline
              points="980,130 980,92 1060,92"
              fill="none"
              stroke="#FCA5A5"
              strokeWidth={3}
              strokeDasharray="8 10"
              className={getFlowClass(sprinklerFlow)}
            />
          )}
          {renderValve('OUT_SPRINKLER', 980, 114, 'V', 'left')}
          <rect
            x={950}
            y={74}
            width={136}
            height={36}
            rx={5}
            fill={sprinklerFlow > 0 ? '#450A0A' : '#131E31'}
            stroke={sprinklerFlow > 0 ? '#EF4444' : '#334155'}
            strokeWidth={1.2}
          />
          <text x={1018} y={89} textAnchor="middle" className="fill-slate-100 text-[9.5px] font-mono font-semibold">
            SPRINKLER SYSTEM
          </text>
          <text
            x={1018}
            y={102}
            textAnchor="middle"
            className={`text-[9px] font-mono ${sprinklerFlow > 0 ? 'fill-rose-300 font-semibold' : 'fill-slate-400'}`}
          >
            {sprinklerFlow > 0 ? `DEMAND ${sprinklerFlow.toFixed(0)} m³/h` : 'Ø150 ALARM VLV'}
          </text>

          {/* ==================== AIR VESSEL & PRESSURE SWITCH MANIFOLD (TOP-LEFT) ==================== */}
          <polyline
            points="270,130 270,74 370,74"
            fill="none"
            stroke={getPipeColor(false, headerPressurized && v.AV_ISOL.isOpen)}
            strokeWidth={3.5}
          />
          {renderValve('AV_ISOL', 270, 102, 'V', 'left')}

          {/* Air Vessel (AV) cylinder */}
          <g transform="translate(388, 60)">
            <rect
              x={-16}
              y={-26}
              width={32}
              height={44}
              rx={14}
              fill="#1E293B"
              stroke={v.AV_ISOL.isOpen ? '#38BDF8' : '#64748B'}
              strokeWidth={1.6}
            />
            <text x={0} y={-3} textAnchor="middle" className="fill-slate-100 text-[10px] font-mono font-semibold">
              AV
            </text>
            <text x={0} y={9} textAnchor="middle" className="fill-slate-400 text-[8px] font-mono">
              CUSHION
            </text>
          </g>

          {/* PG104 Main Header Gauge + PS-101/102/103 Pressure Switches */}
          <g transform="translate(150, 52)">
            <rect
              x={-68}
              y={-28}
              width={162}
              height={74}
              rx={6}
              fill="#111A2B"
              stroke={headerOverpressure ? '#EF4444' : '#334155'}
              strokeWidth={1.5}
            />
            <text x={-58} y={-11} className="fill-slate-400 text-[9px] font-mono">
              PG104 HEADER
            </text>
            <text
              x={-58}
              y={10}
              className={`text-[18px] font-mono font-semibold tabular-nums ${
                headerOverpressure
                  ? 'fill-rose-400'
                  : state.headerPressureBar < 5.1
                  ? 'fill-amber-300'
                  : 'fill-sky-300'
              }`}
            >
              {state.headerPressureBar.toFixed(2)} BAR
            </text>
            {/* PS-101 / 102 / 103 lamps */}
            <text
              x={-58}
              y={30}
              className={`text-[8.5px] font-mono ${state.ps101Active ? 'fill-amber-300 font-semibold' : 'fill-slate-500'}`}
            >
              PS101(6B)
            </text>
            <text
              x={-4}
              y={30}
              className={`text-[8.5px] font-mono ${state.ps102Active ? 'fill-rose-400 font-semibold' : 'fill-slate-500'}`}
            >
              PS102(5B)
            </text>
            <text
              x={48}
              y={30}
              className={`text-[8.5px] font-mono ${state.ps103Active ? 'fill-rose-400 font-semibold' : 'fill-slate-500'}`}
            >
              PS103(4B)
            </text>
          </g>

          {/* Drain Valve (Ø25 BV TO DRAIN) */}
          <polyline
            points="270,74 190,74 190,100"
            fill="none"
            stroke={drainFlow > 0 ? '#38BDF8' : '#334155'}
            strokeWidth={3}
          />
          {renderValve('DRAIN_BV', 228, 74, 'H', 'bottom')}

          {/* ==================== Ø150 TEST LINE TO SUMP ==================== */}
          <polyline
            points="840,130 840,492 730,492"
            fill="none"
            stroke={getPipeColor(testFlow > 0, headerPressurized && v.TEST_LINE_NC.isOpen)}
            strokeWidth={5.5}
          />
          {testFlow > 0 && (
            <polyline
              points="840,130 840,492 730,492"
              fill="none"
              stroke="#7DD3FC"
              strokeWidth={2.5}
              strokeDasharray="8 10"
              className={getFlowClass(testFlow)}
            />
          )}
          {renderValve('TEST_LINE_NC', 840, 215, 'V', 'right')}

          {/* Flow Meter (FM) on Test Line */}
          <g transform="translate(840, 322)">
            <rect
              x={-34}
              y={-18}
              width={68}
              height={36}
              rx={5}
              fill="#0F172A"
              stroke={testFlow > 0 ? '#38BDF8' : '#475569'}
              strokeWidth={1.4}
            />
            <text x={0} y={-4} textAnchor="middle" className="fill-slate-400 text-[8.5px] font-mono">
              FM FLOW
            </text>
            <text
              x={0}
              y={10}
              textAnchor="middle"
              className={`text-[10.5px] font-mono font-semibold tabular-nums ${
                testFlow > 0 ? 'fill-sky-300' : 'fill-slate-500'
              }`}
            >
              {testFlow.toFixed(0)} m³/h
            </text>
          </g>
          <text x={852} y={404} className="fill-slate-400 text-[9px] font-mono">
            Ø150 TEST LINE
          </text>
          <text x={852} y={416} className="fill-slate-500 text-[8.5px] font-mono">
            TO SUMP C-1
          </text>

          {/* ==================== Ø150 SUCTION HEADER ==================== */}
          <line
            x1={320}
            y1={460}
            x2={720}
            y2={460}
            stroke={suctionActive ? '#0284C7' : '#334155'}
            strokeWidth={7}
          />
          {state.totalFlowM3h > 2 && suctionActive && (
            <line
              x1={320}
              y1={460}
              x2={720}
              y2={460}
              stroke="#7DD3FC"
              strokeWidth={3}
              strokeDasharray="10 10"
              className={getFlowClass(state.totalFlowM3h)}
            />
          )}
          <text x={520} y={448} textAnchor="middle" className="fill-slate-400 text-[10px] font-mono">
            Ø150 POSITIVE SUCTION HEADER
          </text>

          {/* ==================== THREE PUMP TRAINS (FP-3, FP-2, FP-1) ==================== */}
          {renderPumpTrain(
            'FP-3',
            345,
            'FP-3 DIESEL',
            '137 m³/h · 7.0B',
            'SUCT_FP3',
            'DISC_FP3',
            'PG103',
            true
          )}
          {renderPumpTrain(
            'FP-2',
            520,
            'FP-2 MAIN ELEC',
            '137 m³/h · 7.0B',
            'SUCT_FP2',
            'DISC_FP2',
            'PG102',
            false
          )}
          {renderPumpTrain(
            'FP-1',
            685,
            'FP-1 JOCKEY',
            '10.8 m³/h · 7.0B',
            'SUCT_FP1',
            'DISC_FP1',
            'PG101',
            false
          )}

          {/* ==================== DIESEL DAY TANK & AUXILIARIES (BOTTOM LEFT) ==================== */}
          <g transform="translate(46, 290)">
            <rect
              x={0}
              y={0}
              width={160}
              height={166}
              rx={8}
              fill="#111A2B"
              stroke="#334155"
              strokeWidth={1.3}
            />
            <text x={12} y={20} className="fill-slate-200 text-[10.5px] font-display font-semibold">
              Diesel Day Tank &amp; DECP
            </text>
            {/* Fuel level bar */}
            <rect x={12} y={32} width={136} height={14} rx={3} fill="#0F172A" stroke="#334155" />
            <rect
              x={13}
              y={33}
              width={Math.max(4, (134 * state.dieselAux.fuelLevelPct) / 100)}
              height={12}
              rx={2}
              fill={state.dieselAux.fuelLevelPct < 20 ? '#EF4444' : '#D97706'}
            />
            <text x={80} y={43} textAnchor="middle" className="fill-slate-100 text-[8.5px] font-mono font-semibold">
              HSD FUEL: {state.dieselAux.fuelLevelPct.toFixed(0)}%
            </text>

            {/* Battery & Coolant stats */}
            <text x={12} y={66} className="fill-slate-400 text-[9px] font-mono">
              2x12V BATT:
            </text>
            <text x={148} y={66} textAnchor="end" className="fill-emerald-400 text-[9px] font-mono font-semibold">
              {state.dieselAux.batteryVoltage.toFixed(1)}V
            </text>
            <text x={12} y={82} className="fill-slate-400 text-[9px] font-mono">
              COOLANT TEMP:
            </text>
            <text
              x={148}
              y={82}
              textAnchor="end"
              className={`text-[9px] font-mono font-semibold ${
                state.dieselAux.coolantTempC > 95 ? 'fill-rose-400' : 'fill-sky-300'
              }`}
            >
              {Math.round(state.dieselAux.coolantTempC)}°C
            </text>
            <text x={12} y={98} className="fill-slate-400 text-[9px] font-mono">
              EXHAUST:
            </text>
            <text x={148} y={98} textAnchor="end" className="fill-slate-300 text-[9px] font-mono">
              {fp3.running ? 'ACTIVE VENT' : 'IDLE'}
            </text>
          </g>

          {/* Diesel Fuel & Cooling Return clickable valves */}
          <line x1={206} y1={356} x2={300} y2={356} stroke={v.DIESEL_FUEL_SV.isOpen ? '#D97706' : '#475569'} strokeWidth={2.5} />
          {renderValve('DIESEL_FUEL_SV', 246, 356, 'H', 'bottom')}

          <line x1={206} y1={418} x2={320} y2={418} stroke={v.DIESEL_COOLING_BV.isOpen ? '#0284C7' : '#475569'} strokeWidth={2.5} />
          {renderValve('DIESEL_COOLING_BV', 246, 418, 'H', 'bottom')}

          {/* ==================== FIRE WATER STORAGE SUMPS (50 + 50 = 100 Cu.m) ==================== */}
          {/* Suction Draw-out Pipes from Compartment-2 & Compartment-1 */}
          <line
            x1={380}
            y1={460}
            x2={380}
            y2={530}
            stroke={v.SUCT_C2.isOpen && state.sump.compartment2M3 > 0 ? '#0284C7' : '#334155'}
            strokeWidth={5.5}
          />
          {renderValve('SUCT_C2', 380, 495, 'V', 'left')}

          <line
            x1={660}
            y1={460}
            x2={660}
            y2={530}
            stroke={v.SUCT_C1.isOpen && state.sump.compartment1M3 > 0 ? '#0284C7' : '#334155'}
            strokeWidth={5.5}
          />
          {renderValve('SUCT_C1', 660, 495, 'V', 'left')}

          {/* Compartment-2 Tank */}
          <g transform="translate(275, 520)">
            <rect x={0} y={0} width={210} height={86} rx={6} fill="#0F172A" stroke="#475569" strokeWidth={1.6} />
            <rect
              x={2}
              y={84 - (80 * sump2Pct) / 100}
              width={206}
              height={(80 * sump2Pct) / 100}
              rx={4}
              fill="#0369A1"
              opacity={0.55}
            />
            <text x={105} y={24} textAnchor="middle" className="fill-slate-100 text-[10.5px] font-display font-semibold">
              FIRE WATER SUMP · COMPARTMENT-2
            </text>
            <text x={105} y={44} textAnchor="middle" className="fill-sky-200 text-[13px] font-mono font-semibold tabular-nums">
              {state.sump.compartment2M3.toFixed(1)} / 50.0 m³
            </text>
            <text x={105} y={64} textAnchor="middle" className="fill-slate-400 text-[8.5px] font-mono">
              FOOT VALVE · Ø100 DRAW OUT · Ø150 FBI
            </text>
          </g>

          {/* Overflow Pipe between Compartment-1 and Compartment-2 */}
          <line x1={485} y1={542} x2={545} y2={542} stroke="#0284C7" strokeWidth={3} strokeDasharray="4 3" />
          <text x={515} y={534} textAnchor="middle" className="fill-slate-400 text-[8px] font-mono">
            OVERFLOW
          </text>

          {/* Compartment-1 Tank */}
          <g transform="translate(545, 520)">
            <rect x={0} y={0} width={210} height={86} rx={6} fill="#0F172A" stroke="#475569" strokeWidth={1.6} />
            <rect
              x={2}
              y={84 - (80 * sump1Pct) / 100}
              width={206}
              height={(80 * sump1Pct) / 100}
              rx={4}
              fill="#0369A1"
              opacity={0.55}
            />
            <text x={105} y={24} textAnchor="middle" className="fill-slate-100 text-[10.5px] font-display font-semibold">
              FIRE WATER SUMP · COMPARTMENT-1
            </text>
            <text x={105} y={44} textAnchor="middle" className="fill-sky-200 text-[13px] font-mono font-semibold tabular-nums">
              {state.sump.compartment1M3.toFixed(1)} / 50.0 m³
            </text>
            <text x={105} y={64} textAnchor="middle" className="fill-slate-400 text-[8.5px] font-mono">
              FOOT VALVE · TEST RETURN · TOTAL 100 m³
            </text>
          </g>

          {/* Municipal Water & Tanker Inlet (Bottom Right into C-1) */}
          <polyline
            points="920,564 755,564"
            fill="none"
            stroke={v.INLET_MUNI.isOpen ? '#0284C7' : '#334155'}
            strokeWidth={5}
          />
          {v.INLET_MUNI.isOpen && (
            <line
              x1={920}
              y1={564}
              x2={755}
              y2={564}
              stroke="#7DD3FC"
              strokeWidth={2.5}
              strokeDasharray="6 8"
              className="animate-pipe-medium"
            />
          )}
          {renderValve('INLET_MUNI', 835, 564, 'H', 'top')}
          <text x={930} y={559} className="fill-slate-200 text-[9.5px] font-mono font-semibold">
            MUNICIPAL &amp; TANKER INLET
          </text>
          <text x={930} y={572} className="fill-slate-400 text-[8.5px] font-mono">
            {v.INLET_MUNI.isOpen ? 'REFILLING 110 m³/h' : 'ISOLATED'}
          </text>

          {/* Pipe Rupture Banner if overpressure failed */}
          {state.pipeRuptured && (
            <g transform="translate(550, 200)">
              <rect x={-190} y={-24} width={380} height={48} rx={6} fill="#7F1D1D" stroke="#F87171" strokeWidth={2} />
              <text x={0} y={-2} textAnchor="middle" className="fill-white text-[13px] font-display font-bold">
                HEADER RUPTURE (&gt;9.8 BAR OVERPRESSURE)
              </text>
              <text x={0} y={14} textAnchor="middle" className="fill-rose-200 text-[10px] font-mono">
                Reset Plant or Retry Mission to restore piping integrity
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Interactive Component Inspector Footer */}
      <div className="px-4 py-2.5 border-t border-slate-800 bg-[#121C2D] flex items-center justify-between gap-4 min-h-[44px]">
        {hovered ? (
          <>
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-mono text-xs font-semibold text-sky-300 shrink-0">
                {hovered.tag}
              </span>
              <span className="text-xs font-medium text-slate-100 truncate">
                {hovered.title}
              </span>
              <span className="text-slate-600 hidden sm:inline" aria-hidden="true">·</span>
              <span className="text-xs text-slate-400 truncate hidden sm:inline">
                {hovered.detail}
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0 text-xs font-mono">
              <span className="text-slate-200">{hovered.statusText}</span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span className="text-sky-400">{hovered.actionHint}</span>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-between w-full text-xs text-slate-400">
            <span>
              Click any valve, Y-strainer, or pump on the schematic to operate or inspect.
            </span>
            <span className="font-mono text-slate-300 tabular-nums shrink-0">
              Total Supply: {state.totalFlowM3h.toFixed(1)} m³/h · Sump: {(state.sump.compartment1M3 + state.sump.compartment2M3).toFixed(1)} m³
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
