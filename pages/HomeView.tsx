
import React from 'react';
import { CalculationSummary } from '../types';
import { ICONS } from '../constants';

interface Props {
  summary: CalculationSummary;
}

const HomeView: React.FC<Props> = ({ summary }) => {
  return (
    <div className="space-y-4">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center text-center">
        <div className="bg-blue-50 p-3 rounded-full text-blue-600 mb-3">
          {ICONS.Meal}
        </div>
        <span className="text-slate-500 text-sm font-medium uppercase tracking-wider">Meal Rate</span>
        <h2 className="text-3xl font-bold text-slate-800">
          ৳{summary.mealRate.toFixed(2)}
        </h2>
        <p className="text-xs text-slate-400 mt-1">(Shared Cost / Total Meals)</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-2 mb-2 text-blue-600">
            {ICONS.Meal}
            <span className="text-slate-500 text-xs font-semibold uppercase">Total Meals</span>
          </div>
          <p className="text-2xl font-bold text-slate-800">{summary.totalMeals}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-2 mb-2 text-green-600">
            {ICONS.Total}
            <span className="text-slate-500 text-xs font-semibold uppercase">Total Expense</span>
          </div>
          <p className="text-2xl font-bold text-slate-800">৳{summary.totalExpense}</p>
        </div>
      </div>

      <div className="bg-indigo-600 text-white p-5 rounded-2xl shadow-lg mt-6">
        <h3 className="font-semibold mb-2">Calculation Logic</h3>
        <ul className="text-sm space-y-2 opacity-90">
          <li>• Meal Rate = (Total Expense - Bazar Cost) ÷ Total Meal</li>
          <li>• Shared Costs are divided equally among members.</li>
          <li>• Individual Bazar Cost helps calculate given/take balance.</li>
        </ul>
      </div>
    </div>
  );
};

export default HomeView;
