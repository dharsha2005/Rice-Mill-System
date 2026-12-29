import Sales from '@/lib/models/Sales';
import Expense from '@/lib/models/Expense';
import connectDB from '@/lib/mongodb';
import { windows, summary } from './financials';

export async function profitReport(period: string) {
  await connectDB();
  const periods = windows(period);
  const range = { $gte: periods[0].from, $lt: periods[periods.length - 1].to };
  const month = (field: string) => ({
    $dateToString: { format: '%Y-%m', date: field, timezone: 'Asia/Kolkata' }
  });
  const [sales, expenses] = await Promise.all([
    Sales.aggregate([
      { $match: { sale_date: range } },
      { $group: {
        _id: month('$sale_date'), revenue: { $sum: '$total_amount' },
        cost: { $sum: '$cost_of_goods_sold' },
        missing: { $sum: { $cond: [
          { $and: [{ $isNumber: '$cost_of_goods_sold' }, { $gte: ['$cost_of_goods_sold', 0] }] }, 0, 1
        ] } }
      } }
    ]),
    Expense.aggregate([
      { $match: { expense_date: range } },
      { $group: { _id: month('$expense_date'), total: { $sum: '$amount' } } }
    ])
  ]);
  return periods.map(({ from }) => {
    const key = new Date(from.getTime() + 330 * 60_000).toISOString().slice(0, 7);
    const sale = sales.find(row => row._id === key);
    const expense = expenses.find(row => row._id === key);
    return { month: key, ...summary(sale?.revenue ?? 0, sale?.cost ?? 0, expense?.total ?? 0, sale?.missing ?? 0) };
  });
}
