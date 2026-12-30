import { NextResponse } from "next/server";
import { windows } from "@/lib/financials";
import connectDB from "@/lib/mongodb";
import Sales from "@/lib/models/Sales";
import Procurement from "@/lib/models/Procurement";
import Milling from "@/lib/models/Milling";

export async function GET() {
  try {
    await connectDB();

    // Helper for Sum Aggregation
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const getSum = async (model: any, field: string) => {
      const result = await model.aggregate([
        { $group: { _id: null, total: { $sum: `$${field}` } } },
      ]);
      return result[0]?.total || 0;
    };

    // 1. Total Paddy Stock (Procurement - Consumed in Milling)
    const totalProcured = await getSum(Procurement, "quantity");
    const totalMilled = await getSum(Milling, "input_paddy_qty");
    const totalPaddyStock = totalProcured - totalMilled;

    // 2. Total Finished Rice (Milled Output - Sales)
    const totalRiceProduced = await getSum(Milling, "output_rice_qty");
    const totalSoldBags = await getSum(Sales, "quantity_bags");
    const soldTons = totalSoldBags * 0.05 || 0;
    const finishedRiceStock = totalRiceProduced - soldTons;

    // 3. Today's Procurement Cost
    const now = new Date();
    const [today] = windows("daily", now);
    const periods = windows("trend", now);
    const todayCostResult = await Procurement.aggregate([
      { $match: { purchase_date: { $gte: today.from, $lt: today.to } } },
      { $group: { _id: null, total: { $sum: "$total_amount" } } },
    ]);
    const todayCost = todayCostResult[0]?.total || 0;

    // 4. Sales less procurement, before other expenses
    const totalSales = await getSum(Sales, "total_amount");
    const totalProcurementCost = await getSum(Procurement, "total_amount");
    const netProfit = totalSales - totalProcurementCost;

    // 5. Real Efficiency Calculation
    const efficiencyResult = await Milling.aggregate([
      {
        $group: {
          _id: null,
          avgEfficiency: { $avg: "$efficiency_percentage" },
        },
      },
    ]);
    const avgEfficiency = efficiencyResult[0]?.avgEfficiency || 0;

    // 6. Chart Data: Monthly Purchase vs Sales (Last 6 months)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const getMonthlySum = async (model: any, dateField: string) => {
      const sixMonthsAgo = periods[0].from;

      return await model.aggregate([
        { $match: { [dateField]: { $gte: sixMonthsAgo, $lt: periods[5].to } } },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m",
                timezone: "Asia/Kolkata",
                date: `$${dateField}`,
              },
            },
            total: { $sum: "$total_amount" },
          },
        },
        { $sort: { _id: 1 } },
      ]);
    };

    const purchaseTrends = await getMonthlySum(Procurement, "purchase_date");
    const salesTrends = await getMonthlySum(Sales, "sale_date");

    const chartData = periods.map(({ from }) => {
      const month = new Date(from.getTime() + 330 * 60000)
        .toISOString()
        .slice(0, 7);
      return {
        month,
        purchases:
          purchaseTrends.find(
            (row: { _id: string; total: number }) => row._id === month,
          )?.total ?? 0,
        sales:
          salesTrends.find(
            (row: { _id: string; total: number }) => row._id === month,
          )?.total ?? 0,
      };
    });
    return NextResponse.json({
      metrics: {
        totalPaddyStock,
        finishedRiceStock,
        todayCost,
        netProfit,
        avgEfficiency,
      },
      chartData,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Could not load dashboard metrics" },
      { status: 500 },
    );
  }
}
