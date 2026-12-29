// Reports follow the mill's local business calendar, independent of host timezone.
const offset = 330 * 60_000;

export function windows(period: string, now = new Date()) {
  const local = new Date(now.getTime() + offset);
  const year = local.getUTCFullYear(), month = local.getUTCMonth();
  const start = (m: number, d = 1) => new Date(Date.UTC(year, m, d) - offset);
  const today = local.getUTCDate();
  if (period === 'daily') return [{ from: start(month, today), to: start(month, today + 1) }];
  if (period === 'monthly') return [{ from: start(month), to: start(month + 1) }];
  if (period !== 'trend') throw new Error('Invalid reporting period');
  return Array.from({ length: 6 }, (_, i) => ({
    from: start(month - 5 + i), to: start(month - 4 + i)
  }));
}

export function summary(revenue: number, cost: number, expenses: number, missingCosts: number) {
  const money = (value: number) => Math.round(value * 100) / 100;
  const gross = money(revenue - cost);
  const net = money(gross - expenses);
  return {
    totalRevenue: money(revenue), totalExpenses: money(expenses), missingCosts,
    totalCost: missingCosts ? null : money(cost),
    grossProfit: missingCosts ? null : gross,
    netProfit: missingCosts ? null : net,
    profitMargin: missingCosts || !revenue ? null : (100 * net / revenue).toFixed(2)
  };
}
