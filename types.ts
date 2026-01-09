
export interface DailyMeal {
  lunch: number;
  dinner: number;
}

export interface Member {
  id: string;
  name: string;
  totalMeal: number; // Sum of dailyMeals if available, otherwise manual
  bazarCost: number;
  dailyMeals?: Record<number, DailyMeal>; // Key is day of month (1-31)
}

export interface SharedCosts {
  rent: number;
  wifi: number;
  electricity: number;
  gas: number;
}

export interface MessMonthData {
  month: string; // Format: 'Sep-25'
  members: Member[];
  sharedCosts: SharedCosts;
}

export interface CalculationSummary {
  totalMeals: number;
  totalBazarCost: number;
  totalSharedCosts: number;
  totalExpense: number;
  mealRate: number;
}
