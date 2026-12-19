import React from 'react';

export const Input = ({
  label,
  error,
  icon: Icon,
  className = '',
  mono = false,
  ...props
}) => {
  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label className="block text-[11px] font-semibold uppercase tracking-widest text-zinc-400 font-mono-id">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {Icon && (
          <div className="absolute left-3 text-zinc-500 pointer-events-none">
            <Icon className="w-4 h-4" />
          </div>
        )}
        <input
          className={`w-full bg-[#0A0A0A] text-zinc-100 placeholder-zinc-600 border border-white/10 focus:border-cyan-400/70 focus:ring-1 focus:ring-cyan-400/30 rounded-lg px-3 py-2 text-sm transition-all outline-none ${
            Icon ? 'pl-9' : ''
          } ${mono ? 'font-mono-id' : ''} ${
            error ? 'border-red-500 focus:ring-red-500' : ''
          } ${className}`}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
    </div>
  );
};

export default Input;
