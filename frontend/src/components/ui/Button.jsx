import React from 'react';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  className = '',
  disabled = false,
  onClick,
  ...props
}) => {
  const variantStyles = {
    primary:
      'bg-cyan-400 hover:bg-cyan-300 text-black font-semibold border border-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.25)]',
    secondary:
      'bg-[#0A0A0A] hover:bg-white/5 text-white border border-white/15 hover:border-white/30',
    cyan:
      'bg-cyan-400 hover:bg-cyan-300 text-black font-semibold border border-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.25)]',
    danger:
      'bg-red-950/70 hover:bg-red-900/70 text-red-200 border border-red-500/40 hover:border-red-400/70',
    outline:
      'bg-transparent border border-cyan-500/40 hover:border-cyan-400 text-cyan-300 hover:bg-cyan-950/30'
  };

  const sizeStyles = {
    sm: 'px-3.5 py-1.5 text-xs rounded-lg',
    md: 'px-4 py-2 text-sm rounded-lg',
    lg: 'px-6 py-3 text-base rounded-xl font-semibold'
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 transition-all duration-200 font-medium active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {Icon && <Icon className="w-4 h-4" />}
      {children}
    </button>
  );
};

export default Button;
