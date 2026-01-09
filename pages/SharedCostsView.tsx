
import React from 'react';
import { SharedCosts, MessMonthData } from '../types';

interface Props {
  sharedCosts: SharedCosts;
  updateData: (updates: Partial<MessMonthData>) => void;
}

const SharedCostsView: React.FC<Props> = ({ sharedCosts, updateData }) => {
  const handleChange = (field: keyof SharedCosts, value: string) => {
    const num = parseFloat(value) || 0;
    updateData({
      sharedCosts: { ...sharedCosts, [field]: num }
    });
  };

  const fields = [
    { id: 'rent', label: 'Bua / House Rent', color: 'border-blue-500' },
    { id: 'wifi', label: 'Wifi Bill', color: 'border-cyan-500' },
    { id: 'electricity', label: 'Electricity Bill', color: 'border-yellow-500' },
    { id: 'gas', label: 'Gas Bill', color: 'border-orange-500' }
  ];

  // Fix: Explicitly sum properties to avoid TypeScript 'unknown' operator error from Object.values usage
  const total = (sharedCosts.rent || 0) + (sharedCosts.wifi || 0) + (sharedCosts.electricity || 0) + (sharedCosts.gas || 0);

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white p-6 rounded-2xl shadow-lg">
        <span className="text-blue-100 text-sm font-medium uppercase tracking-wider">Total Shared Bill</span>
        <h2 className="text-4xl font-bold mt-1">৳{total}</h2>
      </div>

      <div className="grid gap-4">
        {fields.map(field => (
          <div key={field.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
            <div className="space-y-1">
              <label htmlFor={field.id} className="text-xs font-bold text-slate-400 uppercase tracking-tight">
                {field.label}
              </label>
              <input 
                id={field.id}
                type="number"
                className={`block w-full text-xl font-bold text-slate-800 outline-none border-b-2 ${field.color} bg-transparent`}
                value={sharedCosts[field.id as keyof SharedCosts] || ''}
                onChange={(e) => handleChange(field.id as keyof SharedCosts, e.target.value)}
                placeholder="0"
              />
            </div>
            <div className="text-slate-200">
               {/* Decorative icon could go here */}
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 bg-slate-100 rounded-xl">
        <p className="text-xs text-slate-500 italic text-center">
          Shared costs update the meal rate and member totals automatically.
        </p>
      </div>
    </div>
  );
};

export default SharedCostsView;
