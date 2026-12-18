/** Small form primitives shared by the Security tab panels. */
import type { FC, ReactNode } from 'react';

// ---- UI helpers ----

export const Panel: FC<{ title: string; children: ReactNode }> = ({ title, children }) => (
  <div className="bg-zinc-900 border border-zinc-700 rounded p-3">
    <h3 className="text-sm font-semibold text-zinc-300 mb-3 border-b border-zinc-700 pb-1">{title}</h3>
    {children}
  </div>
);

export const Checkbox: FC<{
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}> = ({ label, checked, onChange, disabled }) => (
  <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      disabled={disabled}
      className="accent-blue-500"
    />
    <span>{label}</span>
  </label>
);

export const Select: FC<{
  value: string;
  onChange: (v: string) => void;
  options: Array<{ value: string; label: string }>;
  disabled?: boolean;
  className?: string;
}> = ({ value, onChange, options, disabled, className }) => (
  <select
    value={value}
    onChange={(e) => onChange(e.target.value)}
    disabled={disabled}
    className={`bg-zinc-800 border border-zinc-600 rounded px-2 py-1 text-xs text-zinc-200 disabled:opacity-50 focus:border-blue-500 focus:outline-none ${className ?? ''}`}
  >
    {options.map((o) => (
      <option key={o.value} value={o.value}>{o.label}</option>
    ))}
  </select>
);

export const NumberInput: FC<{
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  className?: string;
  step?: string;
}> = ({ value, onChange, disabled, className, step }) => (
  <input
    type="number"
    value={value}
    step={step}
    onChange={(e) => onChange(e.target.value)}
    disabled={disabled}
    className={`bg-zinc-800 border border-zinc-600 rounded px-2 py-1 text-xs text-zinc-200 disabled:opacity-50 focus:border-blue-500 focus:outline-none ${className ?? ''}`}
  />
);

export const TextInput: FC<{
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  className?: string;
  maxLength?: number;
}> = ({ value, onChange, disabled, className, maxLength }) => (
  <input
    type="text"
    value={value}
    maxLength={maxLength}
    onChange={(e) => onChange(e.target.value)}
    disabled={disabled}
    className={`bg-zinc-800 border border-zinc-600 rounded px-2 py-1 text-xs text-zinc-200 disabled:opacity-50 focus:border-blue-500 focus:outline-none ${className ?? ''}`}
  />
);
