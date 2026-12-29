'use client';

import { useState, useEffect } from 'react';
import ProfitCharts from '@/components/ProfitCharts';
import { getProfitSummary, getProfitTrend } from '@/lib/api';

type Summary = Awaited<ReturnType<typeof getProfitSummary>>;
type Trend = Awaited<ReturnType<typeof getProfitTrend>>;
const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
function amount(n: number | null) {
  return n == null ? 'Cost data missing' : rupees.format(n);
}

export default function ProfitLossPage() {
  const [period, setPeriod] = useState('monthly');
  const [data, setData] = useState<{ report: Summary, trend: Trend } | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    setData(null);
    setError(false);
    Promise.all([getProfitSummary(period), getProfitTrend()])
      .then(([report, trend]) => { if (active) setData({ report, trend }); })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [period]);
  const report = data?.report;
  return <section style={{ maxWidth: 1100, margin: 'auto' }}>
    <h1>Profit &amp; Loss</h1>
    <p>Current period in India Standard Time</p>
    {['daily', 'monthly'].map(p => <button key={p} aria-pressed={p === period}
      style={{ padding: '10px 20px', marginRight: 8, fontWeight: p === period ? 700 : 400 }}
      onClick={() => setPeriod(p)}>{p === 'daily' ? 'Today' : 'This month'}</button>)}
    {error && <p role="alert">Could not load the report. Please try again.</p>}
    {!error && !report && <p>Loading financials…</p>}
    {report && data && <>
      {report.missingCosts > 0 && <p role="status">Missing cost for {report.missingCosts} invoice(s). Profit is unavailable until costs are recorded.</p>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(165px,1fr))', gap: 12, margin: '20px 0' }}>
        {Object.entries({ Revenue: report.totalRevenue, 'Cost of goods sold': report.totalCost,
          'Gross profit': report.grossProfit, Expenses: report.totalExpenses, 'Net profit': report.netProfit })
          .map(([label, value]) => <div key={label} className="glass-panel" style={{padding:16}}>
            <p>{label}</p><strong>{amount(value)}</strong></div>)}
      </div>
      <p>Net margin {report.profitMargin == null ? 'unavailable' : report.profitMargin + '%'}</p>
      <h2>Six-month trend</h2>
      <ProfitCharts />
      <div style={{overflowX:'auto'}}><table style={{width:'100%',textAlign:'left',lineHeight:2}}>
        <thead><tr>{['Month','Revenue','COGS','Expenses','Net profit'].map(h => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{data.trend.map(row => <tr key={row.month}><td>{row.month}</td>
          <td>{amount(row.revenue)}</td><td>{amount(row.cost)}</td>
          <td>{amount(row.expenses)}</td><td>{amount(row.profit)}</td></tr>)}</tbody>
      </table></div>
    </>}
  </section>;
}
