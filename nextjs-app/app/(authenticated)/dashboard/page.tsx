"use client";
import { useState, useEffect } from "react";
import {
  Database,
  Wheat,
  Package,
  IndianRupee,
  ArrowLeftRight,
  RefreshCw,
} from "lucide-react";
import { getDashboardMetrics } from "@/lib/api";
import AlertsWidget from "@/components/AlertsWidget";

type Overview = Awaited<ReturnType<typeof getDashboardMetrics>>;
const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});
const monthLabel = (key: string) =>
  new Date(key + "-01T00:00:00Z").toLocaleDateString("en-IN", {
    month: "short",
    year: "2-digit",
    timeZone: "Asia/Kolkata",
  });

function Connection() {
  const [status, setStatus] = useState("Checking");
  useEffect(() => {
    const controller = new AbortController();
    async function check() {
      try {
        const response = await fetch("/api/db-status", {
          signal: controller.signal,
          cache: "no-store",
        });
        const data = await response.json();
        setStatus(
          response.ok && data.status === "connected"
            ? "Connected"
            : "Unavailable",
        );
      } catch {
        if (!controller.signal.aborted) setStatus("Unavailable");
      }
    }
    check();
    const timer = setInterval(check, 30000);
    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, []);
  return (
    <span className="db">
      <Database size={15} /> {status}
    </span>
  );
}

function Trading({ rows }: { rows: Overview["chartData"] }) {
  const [table, setTable] = useState(false);
  const max = Math.max(1, ...rows.flatMap((row) => [row.sales, row.purchases]));
  return (
    <section className="glass-panel trend">
      <div className="panel-top">
        <h2>Sales &amp; purchases</h2>
        <button onClick={() => setTable(!table)}>
          {table ? "Show chart" : "View table"}
        </button>
      </div>
      {table ? (
        <div className="ledger">
          <table>
            <thead>
              <tr>
                <th>Month</th>
                <th>Sales</th>
                <th>Purchases</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.month}>
                  <td>{monthLabel(r.month)}</td>
                  <td>{money.format(r.sales)}</td>
                  <td>{money.format(r.purchases)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          <p className="legend">
            <i /> Sales <i /> Purchases
          </p>
          <div className="harvest-chart">
            {rows.map((r) => (
              <div className="month" key={r.month}>
                <div className="bars">
                  {(["sales", "purchases"] as const).map((k) => (
                    <span
                      key={k}
                      style={{ height: (r[k] / max) * 100 + "%" }}
                      title={k + " " + money.format(r[k])}
                    />
                  ))}
                </div>
                <small>{monthLabel(r.month)}</small>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState<Overview | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(true);
  const [revision, refresh] = useState(0);
  useEffect(() => {
    let active = true;
    getDashboardMetrics()
      .then((result) => {
        if (active) setData(result);
      })
      .catch(() => {
        if (active) setFailed(true);
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, [revision]);
  const m = data?.metrics;
  const cards = m
    ? [
        {
          name: "Paddy stock",
          value: m.totalPaddyStock.toLocaleString("en-IN") + " t",
          icon: Wheat,
        },
        {
          name: "Finished rice",
          value: m.finishedRiceStock.toLocaleString("en-IN") + " t",
          icon: Package,
        },
        {
          name: "Purchases today",
          value: money.format(m.todayCost),
          icon: IndianRupee,
        },
        {
          name: "Sales less purchases",
          value: money.format(m.netProfit),
          icon: ArrowLeftRight,
        },
      ]
    : [];
  return (
    <div className="dashboard-container">
      <header className="dashboard-top">
        <div>
          <p className="mill-label">Golden Rice</p>
          <h1>Mill overview</h1>
        </div>
        <div className="health">
          <Connection />
          <button
            disabled={busy}
            aria-label="Refresh dashboard"
            onClick={() => {
              setFailed(false);
              setBusy(true);
              refresh((v) => v + 1);
            }}
          >
            <RefreshCw size={17} />
          </button>
        </div>
      </header>
      {busy && <p role="status">Updating mill data…</p>}
      {failed && (
        <p role="alert">
          Couldn’t refresh the dashboard.{" "}
          {data ? "Showing the previous figures. " : ""}Use the refresh button
          to retry.
        </p>
      )}
      {m && data && (
        <>
          <section className="grain-stats">
            {cards.map(({ name, value, icon: Icon }) => (
              <article key={name} className="glass-panel">
                <span>
                  <Icon size={18} />
                  {name}
                </span>
                <strong>{value}</strong>
              </article>
            ))}
          </section>
          <div className="overview-panels">
            <Trading rows={data.chartData} />
            <section className="glass-panel yield">
              <h2>Milling efficiency</h2>
              <p>Average yield across batches</p>
              <strong>{m.avgEfficiency.toFixed(1)}%</strong>
            </section>
          </div>
          <AlertsWidget key={revision} />
        </>
      )}
    </div>
  );
}
