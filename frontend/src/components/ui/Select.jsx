import React from 'react';

export const Select = ({
  label,
  options = [],
  value,
  onChange,
  className = '',
  ...props
}) => {
  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label className="block text-[11px] font-semibold uppercase tracking-widest text-zinc-400 font-mono-id">
          {label}
        </label>
      )}
      <select
        value={value}
        onChange={onChange}
        className={`w-full bg-[#0A0A0A] text-zinc-100 border border-white/10 focus:border-cyan-400/70 focus:ring-1 focus:ring-cyan-400/30 rounded-lg px-3 py-2 text-sm transition-all outline-none cursor-pointer ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-[#111111] text-zinc-100">
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default Select;
