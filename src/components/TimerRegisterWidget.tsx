import { memo, useCallback, useEffect, useId, useReducer, useState, type FormEvent, type ReactNode } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import type { TimerRegisterWidgetProps } from '../types/portfolio';

/* ------------------------------------------------------------------ */
/* Peripheral model: pure state, advanced in whole 10 Hz ticks         */
/* ------------------------------------------------------------------ */

const TICK_MS = 100;
const MAX16 = 0xffff;
const LOG_LENGTH = 6;

type Address = 0x70 | 0x71 | 0x72 | 0x73 | 0x74;

interface BusEntry {
  id: number;
  op: 'IN' | 'OUT';
  address: Address;
  value: number;
  note: string;
}

interface TimerState {
  ticks: number;
  ch0: { running: boolean; elapsed: number };
  ch1: { armed: boolean; remaining: number };
  ch2: { period: number; phase: number; events: number };
  log: BusEntry[];
  nextId: number;
}

type TimerAction =
  | { type: 'tick'; count: number }
  | { type: 'out'; address: Address; value: number }
  | { type: 'in'; address: Address };

const POWER_ON: TimerState = {
  ticks: 0,
  ch0: { running: false, elapsed: 0 },
  ch1: { armed: false, remaining: 0 },
  ch2: { period: 0, phase: 0, events: 0 },
  log: [],
  nextId: 1,
};

function statusWord({ ch0, ch1, ch2 }: TimerState): number {
  return (
    (ch0.running ? 0b001 : 0) |
    (ch1.armed && ch1.remaining === 0 ? 0b010 : 0) |
    (ch2.events > 0 ? 0b100 : 0)
  );
}

function readRegister(state: TimerState, address: Address): number {
  switch (address) {
    case 0x70:
      return state.ch0.elapsed;
    case 0x71:
      return state.ch1.remaining;
    case 0x72:
      return state.ch2.period;
    case 0x73:
      return state.ch2.events;
    case 0x74:
      return statusWord(state);
  }
}

function logged(state: TimerState, entry: Omit<BusEntry, 'id'>): TimerState {
  return {
    ...state,
    log: [{ ...entry, id: state.nextId }, ...state.log].slice(0, LOG_LENGTH),
    nextId: state.nextId + 1,
  };
}

function advance(state: TimerState, count: number): TimerState {
  const { ch0, ch1, ch2 } = state;
  const phase = ch2.phase + count;
  return {
    ...state,
    ticks: state.ticks + count,
    // Saturating increment: stops at 0xFFFF instead of wrapping to 0x0000.
    ch0: ch0.running ? { ...ch0, elapsed: Math.min(MAX16, ch0.elapsed + count) } : ch0,
    // Saturating decrement: stops at 0x0000 instead of wrapping to 0xFFFF.
    ch1: ch1.remaining > 0 ? { ...ch1, remaining: Math.max(0, ch1.remaining - count) } : ch1,
    ch2:
      ch2.period > 0
        ? {
            ...ch2,
            phase: phase % ch2.period,
            events: Math.min(MAX16, ch2.events + Math.floor(phase / ch2.period)),
          }
        : ch2,
  };
}

function writeRegister(state: TimerState, address: Address, value: number): TimerState {
  const entry = { op: 'OUT' as const, address, value };
  switch (address) {
    case 0x70: {
      const running = (value & 0b01) !== 0;
      const clear = (value & 0b10) !== 0;
      return logged(
        { ...state, ch0: { running, elapsed: clear ? 0 : state.ch0.elapsed } },
        { ...entry, note: `${clear ? 'cleared, ' : ''}${running ? 'running' : 'holding'}` }
      );
    }
    case 0x71:
      return logged(
        { ...state, ch1: { armed: value > 0, remaining: value } },
        { ...entry, note: value > 0 ? `loaded ${value} ticks` : 'countdown off' }
      );
    case 0x72:
      return logged(
        { ...state, ch2: { ...state.ch2, period: value, phase: 0 } },
        { ...entry, note: value > 0 ? `period ${value} ticks` : 'period timer off' }
      );
    case 0x73:
      return logged(state, { ...entry, note: 'ignored, read-only' });
    case 0x74:
      return logged(
        { ...POWER_ON, ticks: state.ticks, log: state.log, nextId: state.nextId },
        { ...entry, note: 'all channels reset' }
      );
  }
}

function reducer(state: TimerState, action: TimerAction): TimerState {
  switch (action.type) {
    case 'tick':
      return advance(state, action.count);
    case 'out':
      return writeRegister(state, action.address, action.value & MAX16);
    case 'in': {
      const value = readRegister(state, action.address);
      if (action.address !== 0x73) {
        return logged(state, { op: 'IN', address: action.address, value, note: 'state unchanged' });
      }
      // Reading acknowledges: the latch clears, the phase counter keeps its place.
      return logged(
        { ...state, ch2: { ...state.ch2, events: 0 } },
        { op: 'IN', address: 0x73, value, note: 'acknowledged, latch cleared' }
      );
    }
  }
}

/* ------------------------------------------------------------------ */
/* Register documentation                                              */
/* ------------------------------------------------------------------ */

interface BitField {
  bits: string;
  name: string;
  meaning: string;
}

interface RegisterDoc {
  address: Address;
  name: string;
  access: 'R' | 'R/W';
  onIn: string;
  onOut: string;
  fields: readonly BitField[];
}

const REGISTERS: readonly RegisterDoc[] = [
  {
    address: 0x70,
    name: 'CH0_STOPWATCH',
    access: 'R/W',
    onIn: 'Returns elapsed ticks.',
    onOut: 'Bit 0 runs or pauses the count. Bit 1 clears it.',
    fields: [
      { bits: 'IN 15:0', name: 'ELAPSED', meaning: 'Ticks counted while running; saturates at 0xFFFF' },
      { bits: 'OUT 1', name: 'CLEAR', meaning: 'Write 1 to zero the count' },
      { bits: 'OUT 0', name: 'RUN', meaning: '1 counts, 0 holds' },
    ],
  },
  {
    address: 0x71,
    name: 'CH1_COUNTDOWN',
    access: 'R/W',
    onIn: 'Returns ticks remaining.',
    onOut: 'Loads a new target and starts counting down.',
    fields: [
      { bits: 'IN 15:0', name: 'REMAINING', meaning: 'Stops at 0x0000, never underflows' },
      { bits: 'OUT 15:0', name: 'LOAD', meaning: 'Target in ticks, 10 per second' },
    ],
  },
  {
    address: 0x72,
    name: 'CH2_PERIOD',
    access: 'R/W',
    onIn: 'Returns the configured period.',
    onOut: 'Sets the period in ticks and restarts the interval. 0 turns it off.',
    fields: [{ bits: 'IN/OUT 15:0', name: 'PERIOD', meaning: 'Ticks per event' }],
  },
  {
    address: 0x73,
    name: 'CH2_EVENTS',
    access: 'R',
    onIn: 'Returns unread events, then clears them. The running counter is untouched.',
    onOut: 'No effect. This register is read-only.',
    fields: [{ bits: 'IN 15:0', name: 'EVENTS', meaning: 'Periods completed since the last read' }],
  },
  {
    address: 0x74,
    name: 'TIMER_STATUS',
    access: 'R/W',
    onIn: 'Returns three flags. Reading does not clear them.',
    onOut: 'Any value resets every channel.',
    fields: [
      { bits: 'IN 2', name: 'CH2_EVENT', meaning: 'Unread events waiting in 0x73' },
      { bits: 'IN 1', name: 'CH1_DONE', meaning: 'Countdown reached zero' },
      { bits: 'IN 0', name: 'CH0_RUN', meaning: 'Stopwatch is running' },
    ],
  },
];

const hex4 = (n: number) => `0x${n.toString(16).toUpperCase().padStart(4, '0')}`;
const hexAddress = (n: Address) => `0x${n.toString(16)}`;
const toBits = (n: number) => n.toString(2).padStart(16, '0').split('');
const seconds = (ticks: number) => `${(ticks / 10).toFixed(1)} s`;

/* ------------------------------------------------------------------ */
/* UI pieces                                                           */
/* ------------------------------------------------------------------ */

// Container query, because the widget's width depends on the card it is mounted in.
const LAYOUT_CSS = `
.trw{container-type:inline-size}
.trw-panel{border-bottom:1px solid #242C3D}
@container (min-width:44rem){
.trw-body{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);grid-template-rows:auto 1fr}
.trw-panel{grid-column:2;grid-row:1/3;border-bottom:0;border-left:1px solid #242C3D}
.trw-trace{grid-column:1;grid-row:2}
}`;

const FOCUS =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8FAFC]';

function BitCells({ value, showIndex = false }: { value: number; showIndex?: boolean }) {
  return (
    <span aria-hidden="true" className="flex gap-1.5">
      {[0, 4, 8, 12].map((start) => (
        <span key={start} className="flex flex-1 border border-[#242C3D]">
          {toBits(value)
            .slice(start, start + 4)
            .map((bit, i) => (
              <span
                key={i}
                className={`flex min-w-0 flex-1 flex-col items-center border-l border-[#242C3D] py-1 text-xs leading-none first:border-l-0 ${
                  bit === '1' ? 'bg-[#D4AF37] font-bold text-[#0B0E14]' : 'bg-[#0B0E14] text-[#94A3B8]'
                }`}
              >
                {showIndex && (
                  <span className={`mb-1.5 text-[10px] font-normal ${bit === '1' ? 'text-[#0B0E14]' : 'text-[#94A3B8]'}`}>
                    {15 - start - i}
                  </span>
                )}
                {bit}
              </span>
            ))}
        </span>
      ))}
    </span>
  );
}

function ActionButton({
  onClick,
  type = 'button',
  tone = 'plain',
  children,
}: {
  onClick?: () => void;
  type?: 'button' | 'submit';
  tone?: 'plain' | 'gold' | 'copper';
  children: ReactNode;
}) {
  const tones = {
    plain: 'border-[#3A465C] bg-[#121722] text-[#E2E8F0] hover:border-[#D4AF37]',
    gold: 'border-[#D4AF37] bg-[#D4AF37] text-[#0B0E14] hover:bg-[#E4C355]',
    copper: 'border-[#B87333] bg-[#2A1B0E] text-[#F3C79B] hover:bg-[#3B2613]',
  } as const;
  return (
    <button
      type={type}
      onClick={onClick}
      className={`inline-flex min-h-[2.5rem] items-center justify-center gap-2 border px-3.5 text-xs font-semibold transition-transform duration-100 active:scale-[0.985] ${tones[tone]} ${FOCUS}`}
    >
      {children}
    </button>
  );
}

function TickLoader({
  label,
  action,
  initial,
  presets,
  onLoad,
}: {
  label: string;
  action: string;
  initial: number;
  presets: readonly number[];
  onLoad: (ticks: number) => void;
}) {
  const inputId = useId();
  const [draft, setDraft] = useState(String(initial));
  const parsed = Number.parseInt(draft, 10);
  const ticks = Number.isNaN(parsed) ? 0 : Math.min(MAX16, Math.max(0, parsed));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setDraft(String(ticks));
    onLoad(ticks);
  };

  return (
    <form noValidate onSubmit={submit} className="space-y-3">
      <label htmlFor={inputId} className="block text-xs text-[#CBD5E1]">
        {label}
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <input
          id={inputId}
          type="number"
          inputMode="numeric"
          min={0}
          max={MAX16}
          step={1}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          className={`h-10 w-28 border border-[#3A465C] bg-[#0B0E14] px-3 text-sm tabular-nums text-[#F8FAFC] ${FOCUS}`}
        />
        <ActionButton type="submit" tone="gold">
          {action}
        </ActionButton>
        <span className="text-xs text-[#94A3B8]">
          {hex4(ticks)}, {seconds(ticks)}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {presets.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => {
              setDraft(String(preset));
              onLoad(preset);
            }}
            className={`border border-[#242C3D] px-2.5 py-1.5 text-xs text-[#CBD5E1] transition-colors hover:border-[#D4AF37] hover:text-[#F8FAFC] ${FOCUS}`}
          >
            {seconds(preset)}
          </button>
        ))}
      </div>
    </form>
  );
}

function Meter({ label, value, max }: { label: string; value: number; max: number }) {
  const fraction = max > 0 ? value / max : 0;
  return (
    <div>
      <div className="flex justify-between text-xs text-[#CBD5E1]">
        <span>{label}</span>
        <span>{max > 0 ? `${value} / ${max}` : 'off'}</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden bg-[#242C3D]">
        <div className="h-full origin-left bg-[#B87333]" style={{ transform: `scaleX(${fraction})` }} />
      </div>
    </div>
  );
}

interface ControlsProps {
  address: Address;
  state: TimerState;
  onOut: (address: Address, value: number) => void;
  onIn: (address: Address) => void;
}

function RegisterControls({ address, state, onOut, onIn }: ControlsProps) {
  const { ch0, ch1, ch2 } = state;

  switch (address) {
    case 0x70:
      return (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <ActionButton tone="gold" onClick={() => onOut(0x70, ch0.running ? 0b00 : 0b01)}>
              {ch0.running ? <Pause aria-hidden="true" className="h-3.5 w-3.5" /> : <Play aria-hidden="true" className="h-3.5 w-3.5" />}
              Bit 0: {ch0.running ? 'Pause' : 'Run'}
            </ActionButton>
            <ActionButton onClick={() => onOut(0x70, 0b10 | (ch0.running ? 0b01 : 0b00))}>Bit 1: Clear</ActionButton>
            <ActionButton onClick={() => onIn(0x70)}>Read 0x70</ActionButton>
          </div>
          <p className="text-xs text-[#CBD5E1]">
            {ch0.elapsed} ticks, {seconds(ch0.elapsed)},{' '}
            {ch0.elapsed === MAX16 ? 'saturated at 0xFFFF' : ch0.running ? 'counting' : 'holding'}
          </p>
        </div>
      );
    case 0x71:
      return (
        <div className="space-y-3">
          <TickLoader
            label="Target in ticks (10 per second)"
            action="Load 0x71"
            initial={50}
            presets={[30, 100, 300]}
            onLoad={(ticks) => onOut(0x71, ticks)}
          />
          <div className="flex flex-wrap items-center gap-3">
            <ActionButton onClick={() => onIn(0x71)}>Read 0x71</ActionButton>
            <p className="text-xs text-[#CBD5E1]">
              {!ch1.armed && 'Nothing loaded'}
              {ch1.armed && ch1.remaining > 0 && `${seconds(ch1.remaining)} left`}
              {ch1.armed && ch1.remaining === 0 && 'Done, holding at 0x0000'}
            </p>
          </div>
        </div>
      );
    case 0x72:
      return (
        <div className="space-y-4">
          <TickLoader
            label="Period in ticks (0 turns it off)"
            action="Set 0x72"
            initial={10}
            presets={[5, 10, 20]}
            onLoad={(ticks) => onOut(0x72, ticks)}
          />
          <Meter label="Running counter" value={ch2.phase} max={ch2.period} />
          <div className="flex flex-wrap items-center gap-3">
            <ActionButton onClick={() => onIn(0x72)}>Read 0x72</ActionButton>
            <p className="text-xs text-[#CBD5E1]">Unread events in 0x73: {ch2.events}</p>
          </div>
        </div>
      );
    case 0x73:
      return (
        <div className="space-y-4">
          <ActionButton tone="gold" onClick={() => onIn(0x73)}>
            Read 0x73 (Acknowledge &amp; Clear)
          </ActionButton>
          <Meter label="Running counter, unaffected by the read" value={ch2.phase} max={ch2.period} />
          {ch2.period === 0 && (
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-xs text-[#CBD5E1]">No period set, so no events will arrive.</p>
              <ActionButton onClick={() => onOut(0x72, 10)}>Set 0x72 to 1.0 s</ActionButton>
            </div>
          )}
        </div>
      );
    case 0x74: {
      const status = statusWord(state);
      const flags = [
        { name: 'CH0_RUN', on: (status & 0b001) !== 0 },
        { name: 'CH1_DONE', on: (status & 0b010) !== 0 },
        { name: 'CH2_EVENT', on: (status & 0b100) !== 0 },
      ];
      return (
        <div className="space-y-4">
          <ul className="grid grid-cols-3 gap-2">
            {flags.map(({ name, on }) => (
              <li
                key={name}
                className={`border px-2 py-2 text-center text-xs ${
                  on ? 'border-[#D4AF37] bg-[#241D0A] text-[#F1D77A]' : 'border-[#242C3D] text-[#94A3B8]'
                }`}
              >
                <span className="block break-words">{name}</span>
                <span className="mt-1 block text-sm font-bold">{on ? 1 : 0}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <ActionButton tone="copper" onClick={() => onOut(0x74, 0x0001)}>
              <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
              OUT 0x74 — MASTER RESET
            </ActionButton>
            <ActionButton onClick={() => onIn(0x74)}>Read 0x74</ActionButton>
          </div>
        </div>
      );
    }
  }
}

/* ------------------------------------------------------------------ */
/* Widget                                                              */
/* ------------------------------------------------------------------ */

export const TimerRegisterWidget = memo(function TimerRegisterWidget({ className }: TimerRegisterWidgetProps) {
  const [state, dispatch] = useReducer(reducer, POWER_ON);
  const [selected, setSelected] = useState<Address>(0x70);
  const panelId = useId();

  // Count whole ticks from the wall clock, so timer jitter and throttled
  // background tabs never make the peripheral drift from a true 10 Hz.
  useEffect(() => {
    let last = performance.now();
    const timer = window.setInterval(() => {
      const count = Math.floor((performance.now() - last) / TICK_MS);
      if (count > 0) {
        last += count * TICK_MS;
        dispatch({ type: 'tick', count });
      }
    }, TICK_MS / 2);
    return () => window.clearInterval(timer);
  }, []);

  const onOut = useCallback((address: Address, value: number) => dispatch({ type: 'out', address, value }), []);
  const onIn = useCallback((address: Address) => dispatch({ type: 'in', address }), []);

  const doc = REGISTERS.find((register) => register.address === selected);
  const value = readRegister(state, selected);
  const beat = state.ticks % 10;

  return (
    <section
      aria-label="Timer peripheral register inspector"
      className={`trw border border-[#242C3D] bg-[#0B0E14] font-mono tabular-nums text-[#E2E8F0] ${className ?? ''}`}
      style={{ fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace' }}
    >
      <style>{LAYOUT_CSS}</style>
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-[#242C3D] bg-[#121722] px-4 py-3">
        <h4 className="text-sm font-semibold text-[#F8FAFC]">Timer registers, live</h4>
        <div className="flex items-center gap-3 text-xs text-[#94A3B8]">
          <span aria-hidden="true" className="flex gap-0.5">
            {Array.from({ length: 10 }, (_, i) => (
              <span key={i} className={`h-2.5 w-1 ${i <= beat ? 'bg-[#D4AF37]' : 'bg-[#242C3D]'}`} />
            ))}
          </span>
          <span>10 Hz clock, 16-bit bus</span>
        </div>
      </header>

      <div className="trw-body">
        {/* Register blocks */}
        <div className="min-w-0">
          <ul>
            {REGISTERS.map((register) => {
              const active = register.address === selected;
              const live = readRegister(state, register.address);
              return (
                <li key={register.address} className="border-b border-[#242C3D]">
                  <button
                    type="button"
                    aria-pressed={active}
                    aria-controls={panelId}
                    aria-label={`${hexAddress(register.address)} ${register.name}, ${register.access === 'R' ? 'read only' : 'read and write'}`}
                    data-register={hexAddress(register.address)}
                    onClick={() => setSelected(register.address)}
                    className={`block w-full border-l-2 px-4 py-3 text-left transition-transform duration-100 active:scale-[0.985] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#F8FAFC] ${
                      active ? 'border-l-[#D4AF37] bg-[#171A1C]' : 'border-l-transparent hover:bg-[#121722]'
                    }`}
                  >
                    <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className={`text-sm font-bold ${active ? 'text-[#D4AF37]' : 'text-[#D08B4C]'}`}>
                        {hexAddress(register.address)}
                      </span>
                      <span className="text-xs text-[#E2E8F0]">{register.name}</span>
                      <span className="text-xs text-[#94A3B8]">{register.access}</span>
                      <span data-hex className="ml-auto text-sm font-bold text-[#F8FAFC]">
                        {hex4(live)}
                      </span>
                    </span>
                    <span className="mt-2 block">
                      <BitCells value={live} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Inspector */}
        {doc && (
          <div
            id={panelId}
            role="region"
            aria-label={`${hexAddress(doc.address)} ${doc.name} details`}
            className="trw-panel min-w-0 space-y-5 p-4 sm:p-5"
          >
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h5 className="text-base font-bold text-[#F8FAFC]">
                  {hexAddress(doc.address)} {doc.name}
                </h5>
                <span className="text-base font-bold text-[#D4AF37]">{hex4(value)}</span>
              </div>
              <div className="mt-3">
                <BitCells value={value} showIndex />
              </div>
            </div>

            <RegisterControls key={doc.address} address={doc.address} state={state} onOut={onOut} onIn={onIn} />

            <dl className="space-y-1.5 border-t border-[#242C3D] pt-4 text-xs leading-relaxed">
              <div className="flex gap-3">
                <dt className="w-9 shrink-0 font-bold text-[#D08B4C]">IN</dt>
                <dd className="text-[#CBD5E1]">{doc.onIn}</dd>
              </div>
              <div className="flex gap-3">
                <dt className="w-9 shrink-0 font-bold text-[#D08B4C]">OUT</dt>
                <dd className="text-[#CBD5E1]">{doc.onOut}</dd>
              </div>
            </dl>

            <table className="w-full border-collapse text-left text-xs">
              <caption className="sr-only">Bit fields of {doc.name}</caption>
              <thead className="text-[#94A3B8]">
                <tr>
                  <th scope="col" className="border-b border-[#242C3D] py-1.5 pr-3 font-normal">Bits</th>
                  <th scope="col" className="border-b border-[#242C3D] py-1.5 pr-3 font-normal">Field</th>
                  <th scope="col" className="border-b border-[#242C3D] py-1.5 font-normal">Meaning</th>
                </tr>
              </thead>
              <tbody>
                {doc.fields.map((field) => (
                  <tr key={field.name} className="align-top">
                    <td className="whitespace-nowrap border-b border-[#1A2130] py-2 pr-3 text-[#CBD5E1]">{field.bits}</td>
                    <td className="border-b border-[#1A2130] py-2 pr-3 font-bold text-[#E2E8F0]">{field.name}</td>
                    <td className="border-b border-[#1A2130] py-2 text-[#CBD5E1]">{field.meaning}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Bus trace */}
        <div className="trw-trace min-w-0 px-4 py-3">
          <p className="text-xs text-[#94A3B8]">Bus trace, newest first</p>
          <ol aria-live="polite" aria-relevant="additions" className="mt-2 min-h-[7.5rem] space-y-1 text-xs">
            {state.log.length === 0 && <li className="text-[#94A3B8]">No bus traffic yet. Run the stopwatch to send the first OUT.</li>}
            {state.log.map((entry, i) => (
              <li key={entry.id} className={`flex flex-wrap gap-x-3 ${i === 0 ? 'text-[#F8FAFC]' : 'text-[#94A3B8]'}`}>
                <span className="w-[4.5rem] font-bold">
                  {entry.op} {hexAddress(entry.address)}
                </span>
                <span>{hex4(entry.value)}</span>
                <span>{entry.note}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
});

export default TimerRegisterWidget;
