/**
 * Fueling shifts (PMPSCHD1..2): pumps dispense only inside an enabled shift.
 * Pure UI — the parent tab owns reading/writing the device.
 */
import type { FC } from 'react';
import { useI18n } from '../../../i18n';
import type { Translations } from '../../../i18n/types';
import {
  PUMP_SCHEDULE_TZ_OPTIONS,
  normalizeScheduleTime,
  type PumpScheduleParams,
} from '../../../lib/commands';
import { Panel, Checkbox, Select } from './ui';

/** Display order Mon…Sun; `bit` is the device bitmask position (bit0 = Sunday). */
const WEEKDAYS: Array<{ bit: number; labelKey: keyof Translations }> = [
  { bit: 1, labelKey: 'sec.dayMon' },
  { bit: 2, labelKey: 'sec.dayTue' },
  { bit: 3, labelKey: 'sec.dayWed' },
  { bit: 4, labelKey: 'sec.dayThu' },
  { bit: 5, labelKey: 'sec.dayFri' },
  { bit: 6, labelKey: 'sec.daySat' },
  { bit: 0, labelKey: 'sec.daySun' },
];

const TimeInput: FC<{
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}> = ({ value, onChange, disabled }) => {
  const valid = normalizeScheduleTime(value) !== null;
  return (
    <input
      type="text"
      value={value}
      maxLength={5}
      placeholder="HH:MM"
      onChange={(e) => onChange(e.target.value.replace(/[^\d:]/g, ''))}
      onBlur={() => {
        const n = normalizeScheduleTime(value);
        if (n && n !== value) onChange(n);
      }}
      disabled={disabled}
      className={`w-16 bg-zinc-800 border rounded px-2 py-1 text-xs font-mono text-zinc-200 disabled:opacity-50 focus:outline-none ${
        valid ? 'border-zinc-600 focus:border-blue-500' : 'border-red-500'
      }`}
    />
  );
};

const ShiftEditor: FC<{
  index: number;
  value: PumpScheduleParams;
  onChange: (v: PumpScheduleParams) => void;
  disabled: boolean;
}> = ({ index, value, onChange, disabled }) => {
  const { t } = useI18n();
  const set = <K extends keyof PumpScheduleParams>(k: K, v: PumpScheduleParams[K]) =>
    onChange({ ...value, [k]: v });

  // Keep an unexpected device value (e.g. a half-hour zone) selectable.
  const tzOptions = PUMP_SCHEDULE_TZ_OPTIONS.some((o) => o.value === value.timeZone)
    ? PUMP_SCHEDULE_TZ_OPTIONS
    : [...PUMP_SCHEDULE_TZ_OPTIONS, { value: value.timeZone, label: `GMT${value.timeZone}` }];

  const toggleDay = (bit: number) => set('weekdays', value.weekdays ^ (1 << bit));

  return (
    <div className="flex items-center gap-2 flex-wrap min-h-[26px]">
      <div className="w-20 shrink-0">
        <Checkbox
          label={`${t('sec.scheduleShift')} ${index}`}
          checked={value.enabled}
          onChange={(v) => set('enabled', v)}
          disabled={disabled}
        />
      </div>
      {value.enabled && (
        <>
          <Select
            value={value.timeZone}
            onChange={(v) => set('timeZone', v)}
            options={tzOptions}
            disabled={disabled}
            className="w-[84px]"
          />
          <TimeInput value={value.startTime} onChange={(v) => set('startTime', v)} disabled={disabled} />
          <span className="text-xs text-zinc-500">–</span>
          <TimeInput value={value.stopTime} onChange={(v) => set('stopTime', v)} disabled={disabled} />
          <div className="flex gap-0.5 ml-1">
            {WEEKDAYS.map(({ bit, labelKey }) => {
              const on = (value.weekdays & (1 << bit)) !== 0;
              return (
                <button
                  key={bit}
                  type="button"
                  onClick={() => toggleDay(bit)}
                  disabled={disabled}
                  className={`w-7 py-1 text-[10px] rounded border disabled:opacity-50 ${
                    on
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-zinc-800 border-zinc-600 text-zinc-400 hover:border-zinc-400'
                  }`}
                >
                  {t(labelKey)}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export const PumpSchedulePanel: FC<{
  schedules: PumpScheduleParams[];
  onChange: (index: number, value: PumpScheduleParams) => void;
  disabled: boolean;
}> = ({ schedules, onChange, disabled }) => {
  const { t } = useI18n();
  return (
    <Panel title={t('sec.panelSchedule')}>
      <div className="space-y-2" title={t('sec.scheduleHint')}>
        {schedules.map((s, i) => (
          <ShiftEditor
            key={i}
            index={i + 1}
            value={s}
            onChange={(v) => onChange(i, v)}
            disabled={disabled}
          />
        ))}
      </div>
    </Panel>
  );
};

/** True when every shift's start/stop time is a valid HH:MM. */
export function schedulesValid(schedules: PumpScheduleParams[]): boolean {
  return schedules.every(
    (s) => normalizeScheduleTime(s.startTime) !== null && normalizeScheduleTime(s.stopTime) !== null,
  );
}
