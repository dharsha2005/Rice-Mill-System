import { NextResponse } from 'next/server';
import { profitReport } from '@/lib/profitReport';

export const dynamic = 'force-dynamic';

export async function GET() {
  const rows = await profitReport('trend');
  return NextResponse.json(rows.map(row => ({
    month: row.month, revenue: row.totalRevenue, expenses: row.totalExpenses,
    cost: row.totalCost, profit: row.netProfit, missingCosts: row.missingCosts
  })));
}
