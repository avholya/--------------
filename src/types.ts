export interface BusinessData {
  averageCheck: number;
  clientsCount: number;
  niche: string;
  currency: string;
  expenses: {
    marketing: number;
    rent: number;
    salary: number;
    other: number;
  };
}

export interface CalculationResult {
  revenue: number;
  totalExpenses: number;
  netProfit: number;
  breakEvenPoint: number;
  profitMargin: number;
}
