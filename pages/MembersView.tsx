
import React, { useState } from 'react';
import { MessMonthData, Member, CalculationSummary } from '../types';
import { ICONS } from '../constants';

interface Props {
  activeData: MessMonthData;
  updateData: (updates: Partial<MessMonthData>) => void;
  summary: CalculationSummary;
}

const MembersView: React.FC<Props> = ({ activeData, updateData, summary }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');

  const addMember = () => {
    if (!newName.trim()) return;
    const newMember: Member = {
      id: Date.now().toString(),
      name: newName,
      totalMeal: 0,
      bazarCost: 0
    };
    updateData({ members: [...activeData.members, newMember] });
    setNewName('');
    setIsAdding(false);
  };

  const removeMember = (id: string) => {
    updateData({ members: activeData.members.filter(m => m.id !== id) });
  };

  const updateMember = (id: string, field: keyof Member, value: string | number) => {
    updateData({
      members: activeData.members.map(m => m.id === id ? { ...m, [field]: value } : m)
    });
  };

  const sharedPerHead = activeData.members.length > 0 ? summary.totalSharedCosts / activeData.members.length : 0;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center px-1">
        <h2 className="text-lg font-bold text-slate-700">Members Sheet</h2>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 flex items-center gap-1 text-sm font-medium"
        >
          {ICONS.Plus} Add Member
        </button>
      </div>

      {isAdding && (
        <div className="bg-white p-4 rounded-xl shadow-md border border-blue-100 flex gap-2">
          <input 
            className="flex-1 border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Name..."
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addMember()}
            autoFocus
          />
          <button 
            onClick={addMember}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold"
          >
            Add
          </button>
        </div>
      )}

      <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-slate-100">
        <div className="min-w-[600px]">
          <div className="grid grid-cols-7 gap-2 bg-slate-50 p-3 text-[10px] font-bold uppercase text-slate-500 border-b">
            <div className="col-span-1">Name</div>
            <div className="text-center">Meals</div>
            <div className="text-center">Bazar Cost</div>
            <div className="text-center">Meal Cost</div>
            <div className="text-center">Shared</div>
            <div className="text-center">Total Owe</div>
            <div className="text-center">Balance</div>
          </div>

          <div className="divide-y">
            {activeData.members.map(member => {
              // Meal Cost calculation based on prompt logic (Meal Rate * Member Meals)
              const memberMealCost = member.totalMeal * summary.mealRate;
              const memberTotalCost = memberMealCost + sharedPerHead;
              const balance = member.bazarCost - memberTotalCost;

              return (
                <div key={member.id} className="grid grid-cols-7 gap-2 p-3 items-center text-xs group relative">
                  <div className="col-span-1 font-semibold text-slate-700 flex items-center gap-1">
                     <button 
                       onClick={() => removeMember(member.id)}
                       className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-50 rounded"
                     >
                       {ICONS.Trash}
                     </button>
                     <span className="truncate">{member.name}</span>
                  </div>
                  <div className="text-center px-1">
                    <input 
                      type="number"
                      className="w-full text-center border-b border-transparent hover:border-slate-300 focus:border-blue-500 outline-none bg-transparent"
                      value={member.totalMeal || ''}
                      onChange={(e) => updateMember(member.id, 'totalMeal', parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div className="text-center px-1">
                    <input 
                      type="number"
                      className="w-full text-center border-b border-transparent hover:border-slate-300 focus:border-blue-500 outline-none bg-transparent"
                      value={member.bazarCost || ''}
                      onChange={(e) => updateMember(member.id, 'bazarCost', parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div className="text-center text-slate-500 font-medium">
                    {memberMealCost.toFixed(1)}
                  </div>
                  <div className="text-center text-slate-500 font-medium">
                    {sharedPerHead.toFixed(1)}
                  </div>
                  <div className="text-center font-bold text-slate-700">
                    {memberTotalCost.toFixed(0)}
                  </div>
                  <div className={`text-center font-bold ${balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {balance >= 0 ? 'TAKE' : 'GIVEN'}
                    <div className="text-[10px] opacity-80">{Math.abs(balance).toFixed(0)}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl border border-dashed border-slate-300">
        <h4 className="text-sm font-bold text-slate-500 mb-2 uppercase">Member Summary</h4>
        <p className="text-xs text-slate-600">
          Shared costs like House Rent, Wifi, Gas, and Electricity are divided equally by <span className="font-bold">{activeData.members.length}</span> members.
          Each member's meal cost is calculated using the shared-rate-per-meal: <span className="font-bold text-blue-600">৳{summary.mealRate.toFixed(2)}</span>
        </p>
      </div>
    </div>
  );
};

export default MembersView;
