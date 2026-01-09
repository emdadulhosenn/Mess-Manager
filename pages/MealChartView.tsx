
import React, { useState } from 'react';
import { MessMonthData, Member, DailyMeal } from '../types';
import { ICONS } from '../constants';

interface Props {
  activeData: MessMonthData;
  updateData: (updates: Partial<MessMonthData>) => void;
}

const MealChartView: React.FC<Props> = ({ activeData, updateData }) => {
  const [expandedDay, setExpandedDay] = useState<number | null>(new Date().getDate());

  const daysInMonth = 31; // Simplification
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const updateDailyMeal = (memberId: string, day: number, type: 'lunch' | 'dinner', value: string) => {
    const num = parseFloat(value) || 0;
    const updatedMembers = activeData.members.map(m => {
      if (m.id === memberId) {
        const dailyMeals = { ...(m.dailyMeals || {}) };
        const dayEntry = { ...(dailyMeals[day] || { lunch: 0, dinner: 0 }) };
        dayEntry[type] = num;
        dailyMeals[day] = dayEntry;
        return { ...m, dailyMeals };
      }
      return m;
    });
    updateData({ members: updatedMembers });
  };

  const getDayTotal = (day: number) => {
    return activeData.members.reduce((sum, m) => {
      const entry = m.dailyMeals?.[day] || { lunch: 0, dinner: 0 };
      return sum + entry.lunch + entry.dinner;
    }, 0);
  };

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800">Monthly Meal Chart</h2>
        <div className="bg-blue-50 px-3 py-1 rounded-full text-[10px] font-bold text-blue-600 uppercase">
          Lunch & Dinner
        </div>
      </div>

      <div className="space-y-2">
        {days.map(day => {
          const isExpanded = expandedDay === day;
          const totalForDay = getDayTotal(day);

          return (
            <div key={day} className={`bg-white rounded-2xl shadow-sm border transition-all duration-200 overflow-hidden ${isExpanded ? 'border-blue-500 ring-2 ring-blue-500/10' : 'border-slate-100'}`}>
              <button 
                onClick={() => setExpandedDay(isExpanded ? null : day)}
                className={`w-full flex items-center justify-between p-4 ${isExpanded ? 'bg-blue-50/50' : 'hover:bg-slate-50'}`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${isExpanded ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                    {day}
                  </div>
                  <span className="font-semibold text-slate-700">Day {day}</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-tighter leading-none">Meals</span>
                    <span className="font-bold text-blue-600">{totalForDay}</span>
                  </div>
                  <div className={`transition-transform duration-300 ${isExpanded ? 'rotate-180 text-blue-600' : 'text-slate-300'}`}>
                    {ICONS.Left}
                  </div>
                </div>
              </button>

              {isExpanded && (
                <div className="p-4 bg-white divide-y divide-slate-50 animate-in slide-in-from-top-1 duration-200">
                  {activeData.members.length === 0 && (
                    <p className="text-xs text-slate-400 text-center py-2 italic">No members added yet</p>
                  )}
                  {activeData.members.map(member => {
                    const entry = member.dailyMeals?.[day] || { lunch: 0, dinner: 0 };
                    return (
                      <div key={member.id} className="py-3 last:pb-0 flex items-center justify-between gap-4">
                        <span className="text-sm font-medium text-slate-600 truncate flex-1">{member.name}</span>
                        <div className="flex items-center gap-2">
                          <div className="flex flex-col items-center">
                            <span className="text-[9px] text-slate-400 font-bold uppercase mb-1">Lunch</span>
                            <input 
                              type="number"
                              step="0.5"
                              className="w-12 h-9 text-center bg-slate-50 rounded-lg border-b-2 border-transparent focus:border-blue-500 outline-none font-bold text-sm transition-all"
                              value={entry.lunch || ''}
                              onChange={(e) => updateDailyMeal(member.id, day, 'lunch', e.target.value)}
                              placeholder="0"
                            />
                          </div>
                          <div className="flex flex-col items-center">
                            <span className="text-[9px] text-slate-400 font-bold uppercase mb-1">Dinner</span>
                            <input 
                              type="number"
                              step="0.5"
                              className="w-12 h-9 text-center bg-slate-50 rounded-lg border-b-2 border-transparent focus:border-blue-500 outline-none font-bold text-sm transition-all"
                              value={entry.dinner || ''}
                              onChange={(e) => updateDailyMeal(member.id, day, 'dinner', e.target.value)}
                              placeholder="0"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  
                  <div className="mt-4 pt-4 border-t flex justify-between items-center text-[10px]">
                    <span className="text-slate-400 uppercase font-bold">Quick Toggles</span>
                    <div className="flex gap-1">
                      {[0, 0.5, 1].map(val => (
                        <button 
                          key={val} 
                          onClick={() => {
                            // Quick fill for all members for this day if they are empty
                            const updatedMembers = activeData.members.map(m => {
                              const dailyMeals = { ...(m.dailyMeals || {}) };
                              dailyMeals[day] = { lunch: val, dinner: val };
                              return { ...m, dailyMeals };
                            });
                            updateData({ members: updatedMembers });
                          }}
                          className="px-2 py-1 rounded bg-slate-100 hover:bg-blue-100 hover:text-blue-600 transition-colors font-bold"
                        >
                          Fill {val}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MealChartView;
