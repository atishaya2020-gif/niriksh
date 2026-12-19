import React from 'react';

export const Table = ({ headers = [], children, className = '' }) => {
  return (
    <div className={`w-full overflow-x-auto rounded-2xl border border-white/10 bg-[#0E0E0E] ${className}`}>
      <table className="w-full text-left text-sm border-collapse">
        <thead className="border-b border-white/10 text-xs font-semibold uppercase tracking-widest text-zinc-400 font-mono-id">
          <tr>
            {headers.map((h, i) => (
              <th key={i} className="px-5 py-5 whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5 text-zinc-200">
          {children}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
